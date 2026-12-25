'use client';

import { useEffect, useState } from 'react';

/**
 * The Christmas look (snow, santa hats, footer greeting) turns itself on and
 * off every year. Both days are included and use the visitor's own date.
 */
const CHRISTMAS_START = { month: 12, day: 1 };
const CHRISTMAS_END = { month: 1, day: 5 };

export function isChristmasSeason(date: Date) {
  const today = (date.getMonth() + 1) * 100 + date.getDate();
  const start = CHRISTMAS_START.month * 100 + CHRISTMAS_START.day;
  const end = CHRISTMAS_END.month * 100 + CHRISTMAS_END.day;
  // The season runs over New Year, so it's either side of the year's end.
  return today >= start || today <= end;
}

/**
 * True during the Christmas season. Pages are built ahead of time, so the
 * date is checked in the browser: false on the server and the first render.
 */
export function useChristmas() {
  const [christmas, setChristmas] = useState(false);
  useEffect(() => setChristmas(isChristmasSeason(new Date())), []);
  return christmas;
}
