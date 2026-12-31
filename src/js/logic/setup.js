import { addDays } from './dates.js';

/** Setup is just a start date. Someone with any history doesn't need it. */
export const needsSetup = ({ records, settings }) =>
  !settings.startDate && !Object.keys(records).length;

/**
 * The first records for someone who started on `startDate`: every day since then
 * is 'none'. Today is left out, so they still answer for it themselves.
 */
export function recordsSince(startDate, today) {
  const records = {};
  for (let day = startDate; day < today; day = addDays(day, 1)) records[day] = { status: 'none' };
  return records;
}
