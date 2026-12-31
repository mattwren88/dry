import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { addDays, daysBetween, localDay, weekday } from '../src/js/logic/dates.js';

const originalZone = process.env.TZ;
afterEach(() => {
  if (originalZone === undefined) delete process.env.TZ;
  else process.env.TZ = originalZone;
});

test('uses the local calendar day, not the UTC one', () => {
  const moment = new Date('2026-12-08T03:30:00Z');
  process.env.TZ = 'America/New_York';
  assert.equal(localDay(moment), '2026-12-07');
  process.env.TZ = 'Asia/Tokyo';
  assert.equal(localDay(moment), '2026-12-08');
});

for (const [name, day, next] of [
  ['spring', '2027-03-14', '2027-03-15'],
  ['fall', '2027-11-07', '2027-11-08'],
]) {
  test(`${name} daylight saving change is one ordinary day`, () => {
    process.env.TZ = 'America/New_York';
    const [y, m, d] = day.split('-').map(Number);
    assert.equal(localDay(new Date(y, m - 1, d, 0, 0)), day);
    assert.equal(localDay(new Date(y, m - 1, d, 23, 59)), day);
    assert.equal(localDay(new Date(y, m - 1, d + 1, 0, 0)), next);
    assert.equal(addDays(day, 1), next);
    assert.equal(addDays(next, -1), day);
    assert.equal(daysBetween(day, next), 1);
  });
}

test('crosses months, years and leap days', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(daysBetween('2027-01-05', '2026-12-31'), -5);
  assert.equal(weekday('2026-12-11'), 5);
});
