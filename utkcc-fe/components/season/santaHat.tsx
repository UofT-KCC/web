'use client';

import santaHat from '@/public/assets/images/season/santa-hat.webp';
import santaHatSmall from '@/public/assets/images/season/santa-hat-small.webp';
import { useChristmas } from '@/lib/season';
import './season.css';

/**
 * A santa hat to sit on a logo, in season only. Put it in a relative box and
 * place it with `className` (left/top/width, in % of the logo, and rotate).
 */
export default function SantaHat({
  className,
  shadowOn,
}: {
  className: string;
  // Homepage: the logo's image files. The hat then drops on once the logo has
  // built itself, and casts a shadow that falls on the logo only.
  shadowOn?: string[];
}) {
  const christmas = useChristmas();
  if (!christmas) return null;

  const hat = shadowOn ? santaHat : santaHatSmall;
  const mask = shadowOn?.map(src => `url("${src}")`).join(', ');

  return (
    <>
      {mask && (
        <span
          aria-hidden="true"
          className="season-hat-shadow"
          style={{ maskImage: mask, WebkitMaskImage: mask }}
        />
      )}
      <span
        aria-hidden="true"
        className={`season-hat ${shadowOn ? 'season-hat-drop' : ''} ${className}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={hat.src} alt="" width={hat.width} height={hat.height} />
      </span>
    </>
  );
}
