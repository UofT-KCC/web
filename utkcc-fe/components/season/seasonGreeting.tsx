'use client';

import { useChristmas } from '@/lib/season';
import './season.css';

// One quiet line in the footer, in season only.
export default function SeasonGreeting() {
  if (!useChristmas()) return null;
  return (
    <p className="season-fade mb-6 text-sm font-medium text-white/80 lg:mb-8">
      Happy Holidays from all of us at UTKCC
    </p>
  );
}
