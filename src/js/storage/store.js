import { isDay } from '../logic/dates.js';
import { cleanRecord, defaultSettings, isRecord, isSettings } from './schema.js';

const DB_NAME = 'dry';
const DB_VERSION = 1;
const SETTINGS_KEY = 'settings';

const result = (request) =>
  new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

function openDatabase() {
  const request = indexedDB.open(DB_NAME, DB_VERSION);
  request.onupgradeneeded = () => {
    request.result.createObjectStore('days');
    request.result.createObjectStore('settings');
  };
  return result(request);
}

/** Opens the on-device store. All of someone's history lives here. */
export async function openStore() {
  const db = await openDatabase();
  // Let a newer version of the app, open in another tab, upgrade the database.
  db.onversionchange = () => db.close();

  // Runs `work` in one transaction and waits until it is really saved.
  // If anything fails, none of it is saved.
  async function transact(mode, work) {
    const tx = db.transaction(['days', 'settings'], mode);
    const done = new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onabort = () => reject(tx.error ?? new Error('Saving was cancelled'));
    });
    try {
      const value = await work(tx.objectStore('days'), tx.objectStore('settings'));
      await done;
      return value;
    } catch (error) {
      done.catch(() => {});
      try {
        tx.abort();
      } catch {
        // It had already ended.
      }
      throw error;
    }
  }

  const readSettings = async (settings) => ({
    ...defaultSettings(),
    ...(await result(settings.get(SETTINGS_KEY))),
  });

  return {
    /** Everything: { records, settings }. */
    load: () =>
      transact('readonly', async (days, settings) => {
        const [keys, values, saved] = await Promise.all([
          result(days.getAllKeys()),
          result(days.getAll()),
          readSettings(settings),
        ]);
        return {
          records: Object.fromEntries(keys.map((day, i) => [day, values[i]])),
          settings: saved,
        };
      }),

    /**
     * Changes a day's status, feeling or both, leaving the rest alone.
     * Pass undefined to clear one. Returns the changed fields as they were, ready to
     * pass back in to undo.
     */
    updateDay: (day, changes) =>
      transact('readwrite', async (days) => {
        const before = (await result(days.get(day))) ?? {};
        const after = { ...before, ...changes };
        if (!isDay(day) || !isRecord(after)) throw new TypeError('Not a valid day');
        const record = cleanRecord(after);
        if (Object.keys(record).length) days.put(record, day);
        else days.delete(day);
        return Object.fromEntries(Object.keys(changes).map((field) => [field, before[field]]));
      }),

    updateSettings: (changes) =>
      transact('readwrite', async (_, settings) => {
        const after = { ...(await readSettings(settings)), ...changes };
        if (!isSettings(after)) throw new TypeError('Not valid settings');
        settings.put(after, SETTINGS_KEY);
      }),

    /** Swaps everything for `data`, as read from an export file. */
    replaceAll: (data) =>
      transact('readwrite', async (days, settings) => {
        days.clear();
        settings.put(data.settings, SETTINGS_KEY);
        for (const [day, record] of Object.entries(data.records)) days.put(record, day);
      }),

    deleteAll: () =>
      transact('readwrite', async (days, settings) => {
        days.clear();
        settings.clear();
      }),

    close: () => db.close(),
  };
}
