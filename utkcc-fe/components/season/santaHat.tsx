'use client';

import santaHat from '@/public/assets/images/season/santa-hat.svg';
import { useChristmas } from '@/lib/season';
import './season.css';

/**
 * A santa hat to sit on a logo, in season only. Put it in a relative box and
 * place it with `className` (left/top/width, in % of the logo, and rotate).
 */
export default function SantaHat({
  className,
  drop = false,
}: {
  className: string;
  // Drops on after the homepage logo has finished building.
  drop?: boolean;
}) {
  const christmas = useChristmas();
  if (!christmas) return null;

  return (
    <span
      aria-hidden="true"
      className={`season-hat ${drop ? 'season-hat-drop' : ''} ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={santaHat.src} alt="" width={120} height={92} />
    </span>
  );
}
