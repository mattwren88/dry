// Days are 'YYYY-MM-DD' strings in the person's local calendar.
// Arithmetic runs on UTC so daylight saving can't add or drop a day.
const DAY_MS = 86_400_000;

const toUtc = (day) => Date.parse(`${day}T00:00:00Z`);
const fromUtc = (ms) => new Date(ms).toISOString().slice(0, 10);

/** The local calendar day for a moment in time. */
export function localDay(date = new Date()) {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const addDays = (day, count) => fromUtc(toUtc(day) + count * DAY_MS);

/** Whole days from `from` to `to`. Negative if `to` is earlier. */
export const daysBetween = (from, to) => (toUtc(to) - toUtc(from)) / DAY_MS;

/** 0 is Sunday, 6 is Saturday. */
export const weekday = (day) => new Date(toUtc(day)).getUTCDay();

/** Whether a value is a real calendar day, so not '2026-02-30'. */
export function isDay(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const ms = toUtc(value);
  return !Number.isNaN(ms) && fromUtc(ms) === value;
}

/** A day as text, such as formatDay(day, { month: 'long', day: 'numeric' }). */
export const formatDay = (day, options) =>
  new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' }).format(toUtc(day));

/** Moves a 'YYYY-MM' month forward or back. */
export function addMonths(month, count) {
  const [year, number] = month.split('-').map(Number);
  return fromUtc(Date.UTC(year, number - 1 + count, 1)).slice(0, 7);
}

/** Every day in a 'YYYY-MM' month. */
export function daysInMonth(month) {
  const first = `${month}-01`;
  const count = daysBetween(first, `${addMonths(month, 1)}-01`);
  return Array.from({ length: count }, (_, i) => addDays(first, i));
}
