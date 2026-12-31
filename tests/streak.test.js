import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  currentStreak,
  longestStreak,
  monthTotals,
  unmarkedDays,
} from '../src/js/logic/streak.js';
import { run } from './helpers.js';

test('no records', () => {
  assert.equal(currentStreak({}, '2026-12-07'), 0);
  assert.equal(longestStreak({}, '2026-12-07'), 0);
  assert.deepEqual(unmarkedDays({}, '2026-12-07'), []);
});

test('counts marked days, and today only once it is marked', () => {
  const records = run('2026-12-07', 4);
  assert.equal(currentStreak(records, '2026-12-11'), 4);
  records['2026-12-11'] = { status: 'none' };
  assert.equal(currentStreak(records, '2026-12-11'), 5);
});

test('unmarked days add nothing and break nothing', () => {
  const records = run('2026-12-07', 10);
  delete records['2026-12-09'];
  records['2026-12-12'] = { feeling: 6 };
  assert.equal(currentStreak(records, '2026-12-16'), 8);
  assert.deepEqual(unmarkedDays(records, '2026-12-16'), ['2026-12-09', '2026-12-12']);
});

test('today is not offered as a gap, and gaps before the last drink are left alone', () => {
  const records = {
    '2026-12-01': { status: 'none' },
    '2026-12-05': { status: 'drank' },
    '2026-12-07': { status: 'none' },
  };
  assert.deepEqual(unmarkedDays(records, '2026-12-08'), ['2026-12-06']);
});

test('a drink ends the streak but keeps the longest streak and month totals', () => {
  const records = { ...run('2026-12-07', 12), '2026-12-19': { status: 'drank' } };
  assert.equal(currentStreak(records, '2026-12-19'), 0);
  assert.equal(longestStreak(records, '2026-12-19'), 12);
  assert.deepEqual(monthTotals(records, '2026-12', '2026-12-19'), { none: 12, drank: 1 });
});

test('editing a past day splits or rejoins the streak', () => {
  const records = run('2026-12-07', 10);
  records['2026-12-12'] = { status: 'drank' };
  assert.equal(currentStreak(records, '2026-12-16'), 4);
  assert.equal(longestStreak(records, '2026-12-16'), 5);
  records['2026-12-12'] = { status: 'none' };
  assert.equal(currentStreak(records, '2026-12-16'), 10);
});

test('ignores days after today', () => {
  assert.equal(currentStreak(run('2026-12-07', 10), '2026-12-09'), 3);
});

test('a streak runs through a daylight saving change', () => {
  assert.equal(currentStreak(run('2027-03-10', 10), '2027-03-19'), 10);
});
