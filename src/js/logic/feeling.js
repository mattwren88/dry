import { addDays } from './dates.js';
import { streaks } from './streak.js';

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

/**
 * The quieter line under the comparison: today against day 1 of the streak, or
 * some encouragement on a harder day. Null when there's nothing true to say.
 */
export function compareWithFirstDay(records, today) {
  const { status, feeling: now } = records[today] ?? {};
  if (now == null || status === 'drank') return null;

  const yesterday = addDays(today, -1);
  const firstDay = streaks(records, today).at(-1)[0];
  if (firstDay && firstDay < yesterday) {
    const change = now - (records[firstDay].feeling ?? now);
    if (change > 0) return `And ${change} better than your first day`;
  }
  return now < records[yesterday]?.feeling ? 'Hard days count toward your streak too' : null;
}
