'use client';

import { useEffect, useRef } from 'react';
import { useChristmas } from '@/lib/season';
import './season.css';

type Flake = {
  x: number;
  y: number;
  // 0 is far away (small, slow, faint), 1 is close (big, quicker, soft).
  depth: number;
  phase: number;
  swaySpeed: number;
};

const MAX_FLAKES = 130;

// A soft round flake, drawn once and stamped for every flake. On a light
// background it gets a faint blue rim, so white still reads as snow.
function makeFlake(rim: boolean) {
  const size = 64;
  const sprite = document.createElement('canvas');
  sprite.width = size;
  sprite.height = size;
  const context = sprite.getContext('2d');
  if (!context) return sprite;

  const half = size / 2;
  const glow = context.createRadialGradient(half, half, 0, half, half, half);
  glow.addColorStop(0, 'rgba(255, 255, 255, 1)');
  glow.addColorStop(0.45, 'rgba(255, 255, 255, 0.95)');
  if (rim) {
    glow.addColorStop(0.68, 'rgba(190, 211, 238, 0.4)');
    glow.addColorStop(1, 'rgba(170, 198, 232, 0)');
  } else {
    glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  }
  context.fillStyle = glow;
  context.fillRect(0, 0, size, size);
  return sprite;
}

/**
 * Gentle snow over its parent (which must be positioned), in season only.
 * Stops while off screen, and isn't shown to people who ask for less motion.
 */
export default function Snowfall({
  on,
  density = 1,
  className = '',
}: {
  // What it falls on: decides whether the flakes need a rim.
  on: 'light' | 'dark';
  density?: number;
  className?: string;
}) {
  const christmas = useChristmas();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!christmas || !canvas || !context) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const sprite = makeFlake(on === 'light');
    let flakes: Flake[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let previous = 0;
    let time = 0;

    const newFlake = (y: number): Flake => ({
      x: Math.random() * width,
      y,
      // Squared: many far flakes, only a few close ones.
      depth: Math.random() ** 2,
      phase: Math.random() * Math.PI * 2,
      swaySpeed: 0.4 + Math.random() * 0.6,
    });

    const resize = () => {
      const nextWidth = canvas.clientWidth;
      const nextHeight = canvas.clientHeight;
      if (!nextWidth || !nextHeight) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(nextWidth * ratio);
      canvas.height = Math.round(nextHeight * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      // Keep the falling flakes where they are when the box changes size
      // (phones do this whenever the address bar hides).
      flakes.forEach(flake => {
        flake.x *= width ? nextWidth / width : 1;
      });
      width = nextWidth;
      height = nextHeight;

      const count = Math.min(
        MAX_FLAKES,
        Math.round(((width * height) / 7000) * density),
      );
      flakes.length = Math.min(flakes.length, count);
      while (flakes.length < count) {
        flakes.push(newFlake(Math.random() * height));
      }
    };

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      // Capped, so nothing jumps after the tab was in the background.
      const step = Math.min((now - previous) / 1000, 0.05);
      previous = now;
      time += step;

      // One slow breeze moves everything; each flake also sways by itself.
      const breeze = Math.sin(time * 0.17) * 9 + Math.sin(time * 0.41) * 4;
      context.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i += 1) {
        const flake = flakes[i];
        const { depth, phase, swaySpeed } = flake;
        const sway = Math.sin(time * swaySpeed + phase) * (6 + depth * 10);
        flake.x += (breeze * (0.4 + depth) + sway) * step;
        flake.y += (24 + depth * 42) * step;

        const size = 4 + depth * 11;
        if (flake.y > height + size) {
          flakes[i] = newFlake(-size);
          continue;
        }
        if (flake.x < -size) flake.x = width + size;
        else if (flake.x > width + size) flake.x = -size;

        context.globalAlpha = 0.6 + depth * 0.35;
        context.drawImage(
          sprite,
          flake.x - size / 2,
          flake.y - size / 2,
          size,
          size,
        );
      }
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const start = () => {
      if (frame) return;
      previous = performance.now();
      frame = requestAnimationFrame(draw);
    };

    resize();
    const sizeObserver = new ResizeObserver(resize);
    sizeObserver.observe(canvas);
    const viewObserver = new IntersectionObserver(entries => {
      if (entries[entries.length - 1].isIntersecting) start();
      else stop();
    });
    viewObserver.observe(canvas);

    return () => {
      stop();
      sizeObserver.disconnect();
      viewObserver.disconnect();
    };
  }, [christmas, on, density]);

  if (!christmas) return null;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`season-snow ${className}`}
    />
  );
}
