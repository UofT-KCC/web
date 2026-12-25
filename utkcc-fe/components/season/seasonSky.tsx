'use client';

import { useChristmas } from '@/lib/season';
import './season.css';

// The homepage intro's winter sky, in season only.
export default function SeasonSky() {
  return useChristmas() ? <div className="season-sky" /> : null;
}
