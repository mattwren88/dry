import { addMonths, daysInMonth, formatDay, weekday } from '../logic/dates.js';
import { monthTotals, unmarkedDays } from '../logic/streak.js';

const $ = (id) => document.getElementById(id);

// What a tap changes a day to. The third tap clears a day marked by mistake.
const NEXT_STATUS = { undefined: 'none', none: 'drank', drank: undefined };
const STATUS_TEXT = { undefined: 'not marked', none: 'no drinks', drank: 'had a drink' };

const monthDay = (day) => formatDay(day, { month: 'long', day: 'numeric' });

function dayLabel(day, today, status) {
  if (day > today) return `${monthDay(day)}, upcoming`;
  return `${monthDay(day)}, ${day === today ? 'today, ' : ''}${STATUS_TEXT[status]}`;
}

function hint(records, today) {
  const gaps = unmarkedDays(records, today);
  if (gaps.length === 1) return `${monthDay(gaps[0])} isn’t marked. Tap it to fill it in.`;
  if (gaps.length) return `${gaps.length} days aren’t marked. Tap them to fill them in.`;
  return 'Forgot to mark a day? Tap it to change it.';
}

export function calendarScreen(changeDay) {
  const grid = $('days');
  let month;
  let state;

  $('previous-month').addEventListener('click', () => showMonth(-1));
  $('next-month').addEventListener('click', () => showMonth(1));

  grid.addEventListener('click', ({ target }) => {
    const button = target.closest('button');
    if (!button) return;
    const { day } = button.dataset;
    changeDay(day, { status: NEXT_STATUS[state.records[day]?.status] });
    $('day-changed').textContent = dayLabel(day, state.today, state.records[day]?.status);
  });

  function showMonth(step) {
    month = addMonths(month, step);
    $('day-changed').textContent = '';
    render(state);
  }

  // Buttons are only rebuilt for a new month, so a tapped day keeps focus.
  function buildDays() {
    const buttons = daysInMonth(month).map((day) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'day';
      button.dataset.day = day;
      button.textContent = Number(day.slice(8));
      return button;
    });
    buttons[0].style.gridColumnStart = weekday(buttons[0].dataset.day) + 1;
    grid.replaceChildren(...buttons);
    grid.dataset.month = month;
  }

  function render(newState) {
    state = newState;
    const { records, today } = state;
    const isThisMonth = month === today.slice(0, 7);
    const isThisYear = month.slice(0, 4) === today.slice(0, 4);
    const first = `${month}-01`;
    const name = formatDay(first, { month: 'long' });

    const title = isThisYear ? name : `${name} ${month.slice(0, 4)}`;
    if ($('month').textContent !== title) $('month').textContent = title;
    $('next-month').disabled = month >= today.slice(0, 7);

    if (grid.dataset.month !== month) buildDays();
    for (const button of grid.children) {
      const { day } = button.dataset;
      const status = records[day]?.status;
      button.disabled = day > today;
      button.className = 'day';
      if (day === today) button.classList.add('day--today');
      if (day <= today && status) button.classList.add(`day--${status}`);
      button.setAttribute('aria-label', dayLabel(day, today, status));
    }

    const { none, drank } = monthTotals(records, month, today);
    const when = isThisMonth ? 'this month' : `in ${name}`;
    $('month-total').textContent =
      none || drank
        ? `${none} ${none === 1 ? 'day' : 'days'} without a drink ${when}`
        : `Nothing marked ${when}`;
    $('calendar-hint').textContent = hint(records, today);
  }

  return {
    /** Always opens on the current month. */
    open: ({ today }) => {
      month = today.slice(0, 7);
      $('day-changed').textContent = '';
    },
    render,
  };
}
