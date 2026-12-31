import { formatDay } from '../logic/dates.js';
import { longestStreak, monthTotals } from '../logic/streak.js';
import { $, plural } from './dom.js';

export function drinkScreen({ changeDay }) {
  let today;

  $('drink-undo').addEventListener('click', () => {
    changeDay(today, { status: undefined });
    location.replace('#today');
  });

  return {
    render(state) {
      const { records } = state;
      today = state.today;
      const { none } = monthTotals(records, today.slice(0, 7), today);
      const longest = longestStreak(records, today);

      $('drink-date').textContent = formatDay(today, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      });
      $('drink-text').textContent = longest
        ? 'Your streak starts again tomorrow. The days you’ve already done stay yours.'
        : 'Your streak starts tomorrow.';

      // A zero here would only sting, so leave it out.
      $('drink-month').hidden = !none;
      $('drink-month-count').textContent = none;
      $('drink-month-label').textContent =
        `${plural(none, 'day', 'days')} without a drink this month`;
      $('drink-longest').hidden = !longest;
      $('drink-longest-count').textContent = longest;
      $('drink-longest-label').textContent =
        `${plural(longest, 'day', 'days')} in a row, your longest streak`;
    },
  };
}
