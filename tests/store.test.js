import 'fake-indexeddb/auto';
import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { openStore } from '../src/js/storage/store.js';

let store;
beforeEach(async () => {
  store = await openStore();
});
afterEach(async () => {
  await store.deleteAll();
  store.close();
});

const EMPTY = { records: {}, settings: { startDate: null, hidden: [] } };

test('starts empty', async () => {
  assert.deepEqual(await store.load(), EMPTY);
});

test('keeps data after closing and opening again', async () => {
  await store.updateDay('2026-12-07', { status: 'none' });
  await store.updateSettings({ startDate: '2026-12-07' });
  store.close();
  store = await openStore();
  assert.deepEqual(await store.load(), {
    records: { '2026-12-07': { status: 'none' } },
    settings: { startDate: '2026-12-07', hidden: [] },
  });
});

test('status and feeling change separately, even at the same moment', async () => {
  await Promise.all([
    store.updateDay('2026-12-07', { status: 'none' }),
    store.updateDay('2026-12-07', { feeling: 7 }),
  ]);
  assert.deepEqual((await store.load()).records, { '2026-12-07': { status: 'none', feeling: 7 } });
});

test('undo puts back what changed and keeps the rest', async () => {
  const day = '2026-12-07';
  const first = await store.updateDay(day, { status: 'none' });
  const second = await store.updateDay(day, { status: 'drank' });
  await store.updateDay(day, { feeling: 4 });

  await store.updateDay(day, second);
  assert.deepEqual((await store.load()).records[day], { status: 'none', feeling: 4 });
  await store.updateDay(day, first);
  assert.deepEqual((await store.load()).records[day], { feeling: 4 });
  await store.updateDay(day, { feeling: undefined });
  assert.deepEqual((await store.load()).records, {});
});

test('refuses values that make no sense', async () => {
  await assert.rejects(store.updateDay('2026-02-30', { status: 'none' }), TypeError);
  await assert.rejects(store.updateDay('2026-12-07', { status: 'maybe' }), TypeError);
  await assert.rejects(store.updateDay('2026-12-07', { feeling: 11 }), TypeError);
  await assert.rejects(store.updateSettings({ startDate: 'soon' }), TypeError);
  assert.deepEqual(await store.load(), EMPTY);
});

test('replacing everything leaves nothing old behind', async () => {
  await store.updateDay('2026-12-01', { status: 'drank' });
  const data = {
    records: { '2026-12-07': { status: 'none', feeling: 6 } },
    settings: { startDate: '2026-12-07', hidden: ['christmas'] },
  };
  await store.replaceAll(data);
  assert.deepEqual(await store.load(), data);
});

test('a failed replace keeps the old history', async () => {
  await store.updateDay('2026-12-01', { status: 'none' });
  const before = await store.load();
  // Functions can't be stored, so this fails after the old days were cleared.
  const bad = { records: { '2026-12-07': () => {} }, settings: before.settings };
  await assert.rejects(store.replaceAll(bad));
  assert.deepEqual(await store.load(), before);
});

test('delete everything', async () => {
  await store.updateDay('2026-12-07', { status: 'none' });
  await store.updateSettings({ hidden: ['christmas'] });
  await store.deleteAll();
  assert.deepEqual(await store.load(), EMPTY);
});
