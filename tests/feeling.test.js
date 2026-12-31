import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compareFeeling, compareWithFirstDay } from '../src/js/logic/feeling.js';

const compare = (yesterday, today) =>
  compareFeeling(
    { '2026-12-31': { feeling: yesterday }, '2027-01-01': { feeling: today } },
    '2027-01-01',
  );

test('compares today with yesterday', () => {
  assert.equal(compare(6, 7), '1 point better than yesterday');
  assert.equal(compare(4, 7), '3 points better than yesterday');
  assert.equal(compare(7, 7), 'Holding steady with yesterday');
  assert.equal(compare(7, 3), 'A harder day than yesterday');
});

test('leaves the comparison out when a score is missing', () => {
  assert.equal(compare(undefined, 7), null);
  assert.equal(compare(7, undefined), null);
  assert.equal(compareFeeling({ '2026-12-30': { feeling: 5 } }, '2027-01-01'), null);
});

test('compares with day 1 of the streak, or encourages on a harder day', () => {
  const line = (first, yesterday, today, status) =>
    compareWithFirstDay(
      {
        '2026-12-29': { status: 'none', feeling: first },
        '2026-12-31': { status: 'none', feeling: yesterday },
        '2027-01-01': { status, feeling: today },
      },
      '2027-01-01',
    );
  assert.equal(line(2, 6, 7), 'And 5 better than your first day');
  assert.equal(line(5, 6, 3), 'Hard days count toward your streak too');
  assert.equal(line(undefined, 6, 7), null);
  assert.equal(line(7, 6, 7), null);
  assert.equal(line(2, 6, undefined), null);
  assert.equal(line(5, 6, 3, 'drank'), null);
});

test('does not repeat yesterday when yesterday was day 1', () => {
  const records = { '2026-12-31': { status: 'none', feeling: 4 }, '2027-01-01': { feeling: 6 } };
  assert.equal(compareWithFirstDay(records, '2027-01-01'), null);
});
