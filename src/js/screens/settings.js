import { milestones } from '../data/milestones.js';
import { BackupError, backupFilename, fromBackup, toBackup } from '../storage/backup.js';
import { $, element, plural } from './dom.js';

const dayCount = (records) => {
  const count = Object.keys(records).length;
  return `${count} ${plural(count, 'day', 'days')}`;
};

/** Asks before something that can't be undone. Resolves to true or false. */
function confirm({ title, text, action }) {
  const dialog = $('confirm');
  $('confirm-title').textContent = title;
  $('confirm-text').textContent = text;
  $('confirm-yes').textContent = action;
  dialog.returnValue = '';
  dialog.showModal();
  return new Promise((resolve) => {
    dialog.addEventListener('close', () => resolve(dialog.returnValue === 'yes'), { once: true });
  });
}

function download(filename, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function settingsScreen({ changeSettings, replaceAll, deleteAll }) {
  const status = $('data-status');
  const file = $('import-file');
  let state;

  $('export').addEventListener('click', () => {
    const filename = backupFilename(state.today);
    download(filename, toBackup(state, state.today));
    status.textContent = `Exported ${dayCount(state.records)} to ${filename}.`;
  });

  $('import').addEventListener('click', () => file.click());
  file.addEventListener('change', async () => {
    const [chosen] = file.files;
    if (!chosen) return;
    status.textContent = '';
    try {
      const data = fromBackup(await chosen.text());
      const hasHistory = Object.keys(state.records).length > 0;
      const agreed =
        !hasHistory ||
        (await confirm({
          title: 'Replace what’s here?',
          text: `This file has ${dayCount(data.records)}. Importing it replaces the ${dayCount(state.records)} on this device.`,
          action: 'Replace',
        }));
      if (agreed && (await replaceAll(data))) {
        status.textContent = `Imported ${dayCount(data.records)}.`;
      }
    } catch (error) {
      status.textContent =
        error instanceof BackupError ? error.message : 'That file couldn’t be opened. Please try again.';
    } finally {
      // So choosing the same file again still counts as a change.
      file.value = '';
    }
  });

  $('delete-all').addEventListener('click', async () => {
    const agreed = await confirm({
      title: 'Delete everything?',
      text: 'This removes every day, score and setting from this device. It can’t be undone, unless you’ve exported a copy.',
      action: 'Delete',
    });
    if (agreed) deleteAll();
  });

  const dates = milestones.filter(({ date }) => date);
  $('date-milestones').append(
    ...dates.map(({ id, name }) => {
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.className = 'choice__box';
      box.dataset.id = id;
      box.addEventListener('change', () => {
        const hidden = state.settings.hidden.filter((other) => other !== id);
        changeSettings({ hidden: box.checked ? hidden : [...hidden, id] });
      });
      return element('label', 'choice', box, name);
    }),
  );

  return {
    open: () => {
      status.textContent = '';
    },
    render: (newState) => {
      state = newState;
      for (const box of $('date-milestones').querySelectorAll('input')) {
        box.checked = !state.settings.hidden.includes(box.dataset.id);
      }
    },
  };
}
