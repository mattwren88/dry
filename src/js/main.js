import { localDay } from './logic/dates.js';
import { calendarScreen } from './screens/calendar.js';
import { todayScreen } from './screens/today.js';
import { openStore } from './storage/store.js';

const TITLES = {
  today: 'Today',
  calendar: 'Calendar',
  milestones: 'Milestones',
  better: 'What gets better',
  support: 'Get support',
};

const problem = document.getElementById('problem');

async function start() {
  const store = await openStore();
  const state = { today: localDay(), ...(await store.load()) };

  /** Shows a change to a day straight away, then saves it. */
  async function changeDay(day, changes) {
    problem.textContent = '';
    state.records = { ...state.records, [day]: { ...state.records[day], ...changes } };
    render();
    try {
      await store.updateDay(day, changes);
    } catch {
      problem.textContent = 'That didn’t save. Please try again.';
      Object.assign(state, await store.load());
      render();
    }
  }

  const screens = { today: todayScreen(changeDay), calendar: calendarScreen(changeDay) };

  const currentRoute = () => {
    const name = location.hash.slice(1);
    return Object.hasOwn(TITLES, name) ? name : 'today';
  };

  const render = () => screens[currentRoute()]?.render(state);

  function showScreen({ moveFocus }) {
    const route = currentRoute();
    const shown = screens[route] ? route : 'later';
    document.title = `${TITLES[route]} · Dry`;
    document.getElementById('later-title').textContent = TITLES[route];

    for (const screen of document.querySelectorAll('[data-screen]')) {
      screen.hidden = screen.dataset.screen !== shown;
    }
    for (const link of document.querySelectorAll('.nav a')) {
      if (link.hash === `#${route}`) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }

    screens[route]?.open?.(state);
    render();
    if (moveFocus) {
      window.scrollTo(0, 0);
      document.querySelector(`[data-screen="${shown}"] h1`).focus({ preventScroll: true });
    }
  }

  window.addEventListener('hashchange', () => showScreen({ moveFocus: true }));

  // Coming back to the app may mean a new day, or changes made in another tab.
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden) return;
    Object.assign(state, await store.load(), { today: localDay() });
    render();
  });

  showScreen({ moveFocus: false });

  // Ask the browser not to clear this data when the device runs low on space.
  navigator.storage?.persist?.();
}

start().catch(() => {
  problem.textContent = 'Dry can’t open its storage, so nothing can be saved. Try closing and opening it again.';
});
