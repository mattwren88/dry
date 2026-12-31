import { addDays } from '../src/js/logic/dates.js';

/** Records for `count` days in a row from `start`. */
export function run(start, count, status = 'none') {
  return Object.fromEntries(
    Array.from({ length: count }, (_, i) => [addDays(start, i), { status }]),
  );
}
