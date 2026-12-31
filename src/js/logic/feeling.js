import { addDays } from './dates.js';

/** Today's score against yesterday's, or null if either is missing. */
export function compareFeeling(records, today) {
  const now = records[today]?.feeling;
  const before = records[addDays(today, -1)]?.feeling;
  if (now == null || before == null) return null;

  const change = now - before;
  if (change === 0) return 'Holding steady with yesterday';
  if (change < 0) return 'A harder day than yesterday';
  return `${change} ${change === 1 ? 'point' : 'points'} better than yesterday`;
}
