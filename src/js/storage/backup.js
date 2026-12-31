import { isDay } from '../logic/dates.js';
import { cleanRecord, defaultSettings, isObject, isRecord, isSettings } from './schema.js';

const FORMAT_VERSION = 1;

/** An import problem, with a message that can be shown as it is. */
export class BackupError extends Error {
  name = 'BackupError';
}

export const backupFilename = (today) => `dry-${today}.json`;

export function toBackup({ records, settings }, today) {
  const file = { app: 'dry', version: FORMAT_VERSION, exported: today, settings, days: records };
  return `${JSON.stringify(file, null, 2)}\n`;
}

/**
 * Reads an export file into { records, settings }. Throws a BackupError if any
 * part is wrong, so a damaged file never replaces someone's history.
 */
export function fromBackup(text) {
  let file;
  try {
    file = JSON.parse(text.replace(/^\uFEFF/, ''));
  } catch {
    throw new BackupError("This file can't be read. Choose a file you exported from Dry.");
  }
  if (!isObject(file) || file.app !== 'dry' || !Number.isInteger(file.version)) {
    throw new BackupError("This isn't a Dry export file.");
  }
  if (file.version > FORMAT_VERSION) {
    throw new BackupError('This file is from a newer version of Dry. Update the app and try again.');
  }

  const settings = isObject(file.settings) ? { ...defaultSettings(), ...file.settings } : null;
  const daysAreValid =
    isObject(file.days) &&
    Object.entries(file.days).every(([day, record]) => isDay(day) && isRecord(record));
  if (!daysAreValid || !isSettings(settings)) {
    throw new BackupError('This file is damaged, so nothing was imported.');
  }

  return {
    records: Object.fromEntries(
      Object.entries(file.days).map(([day, record]) => [day, cleanRecord(record)]),
    ),
    settings: { startDate: settings.startDate, hidden: settings.hidden },
  };
}
