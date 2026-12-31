import { daysBetween } from '../logic/dates.js';
import { recordsSince } from '../logic/setup.js';
import { $, plural } from './dom.js';

function summary(startDate, today) {
  const count = daysBetween(startDate, today);
  if (!count) return 'Today is day 1.';
  return `That’s ${count} ${plural(count, 'day', 'days')} so far. If you had a drink on any of them, you can change it on the calendar.`;
}

export function setupScreen({ replaceAll }) {
  const input = $('start-date');
  let state;

  const showSummary = () => {
    $('start-summary').textContent = input.validity.valid ? summary(input.value, state.today) : '';
  };
  input.addEventListener('input', showSummary);

  $('setup').addEventListener('submit', (event) => {
    event.preventDefault();
    const startDate = input.value;
    location.replace('#today');
    replaceAll({
      records: recordsSince(startDate, state.today),
      settings: { ...state.settings, startDate },
    });
  });

  return {
    open: ({ today }) => {
      input.value = today;
    },
    render: (newState) => {
      state = newState;
      input.max = state.today;
      showSummary();
    },
  };
}
