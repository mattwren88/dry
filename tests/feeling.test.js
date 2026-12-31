import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compareFeeling } from '../src/js/logic/feeling.js';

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
