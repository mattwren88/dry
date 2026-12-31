import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BackupError, backupFilename, fromBackup, toBackup } from '../src/js/storage/backup.js';

const data = {
  records: {
    '2026-12-05': { status: 'drank' },
    '2026-12-07': { status: 'none', feeling: 7 },
    '2026-12-08': { feeling: 5 },
  },
  settings: { startDate: '2026-12-07', hidden: ['christmas'] },
};
const file = (changes) =>
  JSON.stringify({ ...JSON.parse(toBackup(data, '2026-12-31')), ...changes });
const refuses = (text, message) =>
  assert.throws(
    () => fromBackup(text),
    (error) => error instanceof BackupError && message.test(error.message),
  );

test('an export imports back unchanged', () => {
  assert.deepEqual(fromBackup(toBackup(data, '2026-12-31')), data);
  assert.equal(backupFilename('2026-12-31'), 'dry-2026-12-31.json');
});

test('refuses files that are not from Dry', () => {
  refuses('', /can't be read/);
  refuses('{"days":', /can't be read/);
  refuses('null', /isn't a Dry/);
  refuses('[]', /isn't a Dry/);
  refuses('{"days":{}}', /isn't a Dry/);
});

test('refuses files from a newer version', () => {
  refuses(file({ version: 2 }), /newer version/);
});

test('refuses the whole file if any part is damaged', () => {
  for (const days of [
    undefined,
    [],
    { '2026-02-30': { status: 'none' } },
    { '12/07/2026': { status: 'none' } },
    { '2026-12-07': { status: 'maybe' } },
    { '2026-12-07': { feeling: 0 } },
    { '2026-12-07': { feeling: '7' } },
    { '2026-12-07': null },
  ]) {
    refuses(file({ days }), /damaged/);
  }
  refuses(file({ settings: undefined }), /damaged/);
  refuses(file({ settings: { startDate: 'soon' } }), /damaged/);
  refuses(file({ settings: { hidden: [1] } }), /damaged/);
});

test('drops fields it does not know', () => {
  const days = { '2026-12-07': { status: 'none', extra: true } };
  assert.deepEqual(fromBackup(file({ days })).records, { '2026-12-07': { status: 'none' } });
});
