'use client';

import { useEffect, useRef } from 'react';
import { useChristmas } from '@/lib/season';
import { SURFACE_MARGIN, SnowSurface, snowSurfaces } from './snowSurface';
import './season.css';

/**
 * Put this inside a text element (which must be positioned) and the snow
 * falling in the same section settles on its letters, in season only.
 */
export default function SnowCap() {
  const christmas = useChristmas();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const text = canvas?.parentElement;
    if (!christmas || !canvas || !text) return;

    const surface = new SnowSurface(canvas, text);
    let gone = false;
    let size = '';
    const measure = () => {
      const next = `${text.offsetWidth}x${text.offsetHeight}`;
      if (gone || next === size) return;
      size = next;
      surface.measure();
    };
    const observer = new ResizeObserver(measure);
    // The letters' shapes are only right once the site's font is in.
    document.fonts.ready.then(() => {
      if (gone) return;
      measure();
      observer.observe(text);
      snowSurfaces.push(surface);
    });

    return () => {
      gone = true;
      observer.disconnect();
      const index = snowSurfaces.indexOf(surface);
      if (index >= 0) snowSurfaces.splice(index, 1);
    };
  }, [christmas]);

  if (!christmas) return null;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="season-cap"
      style={{
        left: -SURFACE_MARGIN,
        top: -SURFACE_MARGIN,
        width: `calc(100% + ${SURFACE_MARGIN * 2}px)`,
        height: `calc(100% + ${SURFACE_MARGIN * 2}px)`,
      }}
    />
  );
}
