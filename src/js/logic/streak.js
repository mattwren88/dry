import { addDays } from './dates.js';

// `records` maps a day to { status?: 'none' | 'drank', feeling?: 1-10 }.
// A day with no status is unmarked. Nothing here is stored: every value is
// worked out from the records, so editing a past day corrects everything.

const markedDays = (records, today) =>
  Object.keys(records)
    .filter((day) => day <= today && records[day].status)
    .sort();

/**
 * Every streak, oldest first, each as a list of its 'none' days.
 * The last one is the current streak, and is empty right after a drink.
 */
export function streaks(records, today) {
  const all = [[]];
  for (const day of markedDays(records, today)) {
    if (records[day].status === 'drank') all.push([]);
    else all.at(-1).push(day);
  }
  return all;
}

export const currentStreak = (records, today) => streaks(records, today).at(-1).length;

export const longestStreak = (records, today) =>
  Math.max(...streaks(records, today).map((days) => days.length));

/** Totals for a month given as 'YYYY-MM'. */
export function monthTotals(records, month, today) {
  const totals = { none: 0, drank: 0 };
  for (const day of markedDays(records, today)) {
    if (day.startsWith(`${month}-`)) totals[records[day].status] += 1;
  }
  return totals;
}

/**
 * Past days we can offer to fill in: gaps since the last drink, or since the
 * first marked day if there hasn't been one. Older gaps don't affect the
 * current streak, so we leave them alone. Today isn't a gap yet.
 */
export function unmarkedDays(records, today) {
  const marked = markedDays(records, today);
  const start = marked.findLast((day) => records[day].status === 'drank') ?? marked[0];
  const gaps = [];
  if (!start) return gaps;
  for (let day = addDays(start, 1); day < today; day = addDays(day, 1)) {
    if (!records[day]?.status) gaps.push(day);
  }
  return gaps;
}
