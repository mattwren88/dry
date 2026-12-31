import assert from 'node:assert/strict';
import { test } from 'node:test';
import { needsSetup, recordsSince } from '../src/js/logic/setup.js';
import { currentStreak } from '../src/js/logic/streak.js';

test('fills in the days since the start date, but not today', () => {
  const records = recordsSince('2026-12-07', '2026-12-29');
  assert.equal(currentStreak(records, '2026-12-29'), 22);
  assert.equal(records['2026-12-29'], undefined);
  assert.deepEqual(recordsSince('2026-12-29', '2026-12-29'), {});
});

test('is only needed with no start date and no history', () => {
  const settings = { startDate: null, hidden: [] };
  assert.equal(needsSetup({ records: {}, settings }), true);
  assert.equal(needsSetup({ records: { '2026-12-07': { feeling: 5 } }, settings }), false);
  assert.equal(needsSetup({ records: {}, settings: { ...settings, startDate: '2026-12-07' } }), false);
});
