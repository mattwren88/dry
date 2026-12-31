import assert from 'node:assert/strict';
import { test } from 'node:test';
import { milestones } from '../src/js/data/milestones.js';
import { daysBetween } from '../src/js/logic/dates.js';
import {
  nextMilestone,
  reachedMilestones,
  upcomingMilestones,
} from '../src/js/logic/milestones.js';
import { run } from './helpers.js';

const START = '2026-12-07';
const summary = (list) => list.map(({ id, date, streakDay }) => [id, date, streakDay]);
const ids = (list) => list.map(({ id }) => id);

// The test case from the brief.
const EXPECTED = [
  ['first-friday', '2026-12-11', 5],
  ['first-weekend', '2026-12-13', 7],
  ['days-10', '2026-12-16', 10],
  ['christmas', '2026-12-25', 19],
  ['hours-500', '2026-12-27', 21],
  ['new-years-eve', '2026-12-31', 25],
  ['moon', '2027-01-05', 30],
  ['hours-1000', '2027-01-17', 42],
];

test('brief test case, looking ahead from day 1', () => {
  assert.deepEqual(summary(upcomingMilestones({}, START)).slice(0, 8), EXPECTED);
});

test('brief test case, looking back from day 42', () => {
  assert.deepEqual(summary(reachedMilestones(run(START, 42), '2027-01-17')), EXPECTED);
});

test('is reached only once its day is marked', () => {
  const today = '2026-12-11';
  const before = run(START, 4);
  assert.deepEqual(reachedMilestones(before, today), []);
  assert.equal(nextMilestone(before, today).id, 'first-friday');
  assert.equal(nextMilestone(before, today).daysAway, 0);

  const after = run(START, 5);
  assert.deepEqual(ids(reachedMilestones(after, today)), ['first-friday']);
  assert.equal(nextMilestone(after, today).id, 'first-weekend');
  assert.equal(nextMilestone(after, today).daysAway, 2);
});

test('unmarked days push day and hour milestones back until filled in', () => {
  const records = run(START, 9);
  delete records['2026-12-08'];
  delete records['2026-12-09'];
  const find = (id) => upcomingMilestones(records, '2026-12-15').find((m) => m.id === id);
  assert.equal(find('days-10').date, '2026-12-18');
  assert.equal(find('hours-500').date, '2026-12-29');
  assert.equal(find('christmas').date, '2026-12-25');

  Object.assign(records, run('2026-12-08', 2));
  assert.equal(find('days-10').date, '2026-12-16');
});

test('a drink keeps reached milestones and starts the next ones again', () => {
  const records = { ...run(START, 12), '2026-12-19': { status: 'drank' } };
  const reached = ['first-friday', 'first-weekend', 'days-10'];
  assert.deepEqual(ids(reachedMilestones(records, '2026-12-19')), reached);
  const next = upcomingMilestones(records, '2026-12-19');
  assert.deepEqual(summary(next).slice(0, 2), [
    ['first-friday', '2026-12-25', 6],
    ['christmas', '2026-12-25', 6],
  ]);
  assert.equal(next.find((m) => m.id === 'days-10').date, '2026-12-29');

  // Reached again in the new streak: still listed once, on the latest date.
  const later = { ...records, ...run('2026-12-20', 10) };
  const tens = reachedMilestones(later, '2026-12-29').filter((m) => m.id === 'days-10');
  assert.deepEqual(summary(tens), [['days-10', '2026-12-29', 10]]);
});

test('matches the milestones mockup', () => {
  const records = {
    ...run('2026-12-01', 4),
    ...run('2026-12-05', 2, 'drank'),
    ...run(START, 22),
  };
  const today = '2026-12-29';
  assert.deepEqual(
    reachedMilestones(records, today).reverse().map(({ name, date }) => [name, date]),
    [
      ['500 hours', '2026-12-27'],
      ['Christmas Day', '2026-12-25'],
      ['Double digits', '2026-12-16'],
      ['First whole weekend', '2026-12-13'],
      ['First Friday night', '2026-12-11'],
    ],
  );
  assert.deepEqual(
    upcomingMilestones(records, today).slice(0, 4).map(({ name, date }) => [name, date]),
    [
      ['New Year’s Eve', '2026-12-31'],
      ['Once around the moon', '2027-01-05'],
      ['1,000 hours', '2027-01-17'],
      ['50 days', '2027-01-25'],
    ],
  );
});

test('correcting a day takes back milestones that depended on it', () => {
  const records = run(START, 10);
  records['2026-12-11'] = { status: 'drank' };
  assert.deepEqual(ids(reachedMilestones(records, '2026-12-16')), ['first-weekend']);
  delete records['2026-12-11'];
  assert.deepEqual(ids(reachedMilestones(records, '2026-12-16')), ['first-weekend']);
  records['2026-12-11'] = { status: 'none' };
  assert.equal(reachedMilestones(records, '2026-12-16').length, 3);
});

test('a whole weekend needs both days', () => {
  const next = (records, today) =>
    upcomingMilestones(records, today).find((m) => m.id === 'first-weekend').date;
  assert.equal(next(run('2026-12-13', 1), '2026-12-13'), '2026-12-20');
  assert.equal(next(run('2026-12-12', 1), '2026-12-13'), '2026-12-13');
  assert.equal(next({}, '2026-12-13'), '2026-12-20');
});

test('yearly dates come round again and are kept for each year', () => {
  const records = run(START, 390);
  const christmases = reachedMilestones(records, '2027-12-31').filter((m) => m.id === 'christmas');
  assert.deepEqual(christmases.map((m) => m.date), ['2026-12-25', '2027-12-25']);
  assert.equal(
    upcomingMilestones(records, '2027-12-31').find((m) => m.id === 'christmas').date,
    '2028-12-25',
  );
});

test('hidden milestones are left out everywhere', () => {
  const hidden = ['christmas'];
  assert.ok(!ids(upcomingMilestones({}, START, { hidden })).includes('christmas'));
  assert.ok(!ids(reachedMilestones(run(START, 42), '2027-01-17', { hidden })).includes('christmas'));
});

test('there is always another milestone within a few weeks in the first year', () => {
  const records = run(START, 365);
  const dates = [START, ...reachedMilestones(records, '2027-12-06').map(({ date }) => date)];
  const gaps = dates.slice(1).map((date, i) => daysBetween(dates[i], date));
  assert.ok(Math.max(...gaps) <= 25, `longest gap is ${Math.max(...gaps)} days`);
});

test('every milestone has its own id', () => {
  assert.equal(new Set(milestones.map(({ id }) => id)).size, milestones.length);
});

test('no milestones left gives null', () => {
  assert.equal(nextMilestone({}, START, { milestones: [] }), null);
});
