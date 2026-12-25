'use client';

import { useEffect, useRef } from 'react';
import { useChristmas } from '@/lib/season';
import { snowSurfaces } from './snowSurface';
import type { SnowSurface } from './snowSurface';
import './season.css';

type Flake = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  // 0 is far away (tiny, slow, faint), 1 is right in front (big, out of focus).
  depth: number;
  size: number;
  fall: number;
  // Flakes rock from side to side as they come down.
  rock: number;
  rockSpeed: number;
  angle: number;
  spin: number;
  sprite: number;
};

const MAX_FLAKES = 210;
const SPRITE = 64;
const SPRITES = 8;
// Flakes this far away fall in line with the text and can settle on it.
const TEXT_NEAR = 0.2;
const TEXT_FAR = 0.78;
// Closer than this, a flake is out of focus.
const BLURRED = 0.86;
// Let the homepage title finish its entrance before snow lands on it.
const SETTLE_AFTER = 3;

function blob(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  alpha: number,
) {
  const glow = context.createRadialGradient(x, y, 0, x, y, radius);
  glow.addColorStop(0, `rgba(${color}, ${alpha})`);
  glow.addColorStop(0.5, `rgba(${color}, ${alpha * 0.72})`);
  glow.addColorStop(1, `rgba(${color}, 0)`);
  context.fillStyle = glow;
  context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

// Real flakes are loose clumps of crystals, no two alike. On a light sky the
// clump gets a little blue shade underneath, or it would vanish.
function makeClump(shaded: boolean) {
  const sprite = document.createElement('canvas');
  sprite.width = SPRITE;
  sprite.height = SPRITE;
  const context = sprite.getContext('2d');
  if (!context) return sprite;

  const half = SPRITE / 2;
  const stretch = 0.65 + Math.random() * 0.35;
  const parts: { x: number; y: number; r: number }[] = [];
  const count = 9 + Math.floor(Math.random() * 8);
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const away = Math.random() ** 0.8 * half * 0.56;
    parts.push({
      x: half + Math.cos(angle) * away,
      y: half + Math.sin(angle) * away * stretch,
      r: half * (0.2 + Math.random() * 0.24),
    });
  }
  if (shaded) {
    parts.forEach(({ x, y, r }) =>
      blob(context, x + 1.5, y + 3, r * 1.25, '118, 148, 196', 0.2),
    );
  }
  blob(context, half, half, half * 0.62, '255, 255, 255', 0.75);
  parts.forEach(({ x, y, r }) => blob(context, x, y, r, '255, 255, 255', 0.95));
  return sprite;
}

// A flake right in front of the lens: a soft, see-through disc.
function makeBlur() {
  const sprite = document.createElement('canvas');
  sprite.width = SPRITE;
  sprite.height = SPRITE;
  const context = sprite.getContext('2d');
  if (!context) return sprite;
  const half = SPRITE / 2;
  const glow = context.createRadialGradient(half, half, 0, half, half, half);
  glow.addColorStop(0, 'rgba(255, 255, 255, 0.62)');
  glow.addColorStop(0.45, 'rgba(255, 255, 255, 0.5)');
  glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  context.fillStyle = glow;
  context.fillRect(0, 0, SPRITE, SPRITE);
  return sprite;
}

/**
 * Snow over its parent (which must be positioned), in season only. It settles
 * on any text in there that has a <SnowCap />. Stops while off screen, and
 * isn't shown to people who ask for less motion.
 */
export default function Snowfall({
  on,
  density = 1,
  className = '',
}: {
  // What it falls on: decides whether the flakes need shading.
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

    const clumps: HTMLCanvasElement[] = [];
    for (let i = 0; i < SPRITES; i += 1) clumps.push(makeClump(on === 'light'));
    const blur = makeBlur();

    let flakes: Flake[] = [];
    let surfaces: { surface: SnowSurface; x: number; y: number }[] = [];
    let sinceLook = Infinity;
    let width = 0;
    let height = 0;
    let ratio = 1;
    let frame = 0;
    let previous = 0;
    let time = 0;

    const newFlake = (y?: number): Flake => {
      // Many far flakes, only a few close ones.
      const depth = Math.random() ** 1.6;
      const size =
        depth > BLURRED
          ? 13 + Math.random() * 13
          : (2.6 + depth * 8) * (0.8 + Math.random() * 0.45);
      const fall = (20 + depth * 62) * (0.85 + Math.random() * 0.3);
      return {
        x: Math.random() * (width + 80) - 40,
        y: y ?? -size - Math.random() * 30,
        vx: 0,
        vy: fall,
        depth,
        size,
        fall,
        rock: Math.random() * Math.PI * 2,
        rockSpeed: 1.1 + Math.random() * 1.6,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 1.6,
        sprite: Math.floor(Math.random() * SPRITES),
      };
    };

    const resize = () => {
      const nextWidth = canvas.clientWidth;
      const nextHeight = canvas.clientHeight;
      if (!nextWidth || !nextHeight) return;
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(nextWidth * ratio);
      canvas.height = Math.round(nextHeight * ratio);

      // Keep the falling flakes where they are when the box changes size
      // (phones do this whenever the address bar hides).
      flakes.forEach(flake => {
        flake.x *= width ? nextWidth / width : 1;
      });
      width = nextWidth;
      height = nextHeight;
      sinceLook = Infinity;

      const count = Math.min(
        MAX_FLAKES,
        Math.round(((width * height) / 4700) * density),
      );
      flakes = flakes.slice(0, count);
      while (flakes.length < count) {
        flakes.push(newFlake(Math.random() * height));
      }
    };

    // Where the text to settle on is, relative to this canvas.
    const findSurfaces = () => {
      const box = canvas.getBoundingClientRect();
      surfaces = snowSurfaces
        .filter(({ canvas: cap }) => canvas.parentElement?.contains(cap))
        .map(surface => {
          const cap = surface.canvas.getBoundingClientRect();
          return { surface, x: cap.left - box.left, y: cap.top - box.top };
        });
    };

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      // Capped, so nothing jumps after the tab was in the background.
      const step = Math.min((now - previous) / 1000, 0.05);
      previous = now;
      time += step;
      sinceLook += step;
      if (sinceLook > 0.5) {
        sinceLook = 0;
        findSurfaces();
      }

      // A light wind that comes and goes over the whole picture.
      const wind =
        11 * Math.sin(time * 0.13) + 7 * Math.sin(time * 0.31 + 1.3) + 5;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < flakes.length; i += 1) {
        const flake = flakes[i];
        const { depth, size } = flake;

        // Slow eddies: neighbouring flakes drift together, not each alone.
        const eddyX =
          Math.sin(flake.y * 0.011 + time * 0.5) +
          Math.sin(flake.x * 0.007 - time * 0.36 + flake.y * 0.004);
        const eddyY = Math.sin(flake.x * 0.012 + time * 0.42);
        flake.rock += flake.rockSpeed * step;
        const swing = Math.cos(flake.rock);

        // Light flakes take a moment to follow the air around them.
        const near = 0.35 + depth;
        const targetX = (wind + eddyX * 9) * near + swing * (5 + depth * 15);
        // Quickest in the middle of a swing, almost floating at its ends.
        const targetY =
          flake.fall * (0.84 + 0.3 * swing * swing) + eddyY * 7 * near;
        const follow = Math.min(1, step * 2.6);
        flake.vx += (targetX - flake.vx) * follow;
        flake.vy += (targetY - flake.vy) * follow;

        const fromY = flake.y;
        flake.x += flake.vx * step;
        flake.y += flake.vy * step;
        flake.angle += (flake.spin + swing * 0.5) * step;

        if (time > SETTLE_AFTER && depth > TEXT_NEAR && depth < TEXT_FAR) {
          const landed = surfaces.some(({ surface, x, y }) =>
            surface.land(flake.x - x, fromY - y, flake.y - y, size),
          );
          if (landed) {
            flakes[i] = newFlake();
            continue;
          }
        }
        if (flake.y > height + size) {
          flakes[i] = newFlake();
          continue;
        }
        if (flake.x < -40) flake.x = width + 40;
        else if (flake.x > width + 40) flake.x = -40;

        // Tumbling: seen a little edge-on as it rocks.
        const squash = 0.78 + 0.22 * Math.abs(swing);
        const cos = Math.cos(flake.angle) * ratio;
        const sin = Math.sin(flake.angle) * ratio;
        context.setTransform(
          cos,
          sin,
          -sin * squash,
          cos * squash,
          flake.x * ratio,
          flake.y * ratio,
        );
        const blurred = depth > BLURRED;
        context.globalAlpha = blurred ? 0.55 : Math.min(1, 0.5 + depth * 0.9);
        // The clump fills about two thirds of its sprite.
        const drawn = blurred ? size : size * 1.45;
        context.drawImage(
          blurred ? blur : clumps[flake.sprite],
          -drawn / 2,
          -drawn / 2,
          drawn,
          drawn,
        );
      }

      if (time > SETTLE_AFTER) {
        surfaces.forEach(({ surface }) => surface.step(step));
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
