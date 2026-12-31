import { localDay } from './logic/dates.js';
import { benefitsScreen } from './screens/benefits.js';
import { calendarScreen } from './screens/calendar.js';
import { drinkScreen } from './screens/drink.js';
import { milestonesScreen } from './screens/milestones.js';
import { todayScreen } from './screens/today.js';
import { openStore } from './storage/store.js';

const TITLES = {
  today: 'Today',
  calendar: 'Calendar',
  milestones: 'Milestones',
  better: 'What gets better',
  support: 'Get support',
  drink: 'Thanks for being honest',
};

// Screens that sit under one of the three main links.
const PARENT = { better: 'milestones' };

const problem = document.getElementById('problem');
const themeColor = document.querySelector('meta[name="theme-color"]');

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

  const screens = {
    today: todayScreen(changeDay),
    calendar: calendarScreen(changeDay),
    milestones: milestonesScreen(),
    better: benefitsScreen(),
    drink: drinkScreen(changeDay),
  };
  let shownRoute;

  const currentRoute = () => {
    const name = location.hash.slice(1);
    // This screen is only true on the day of the drink, and until it's undone.
    if (name === 'drink' && state.records[state.today]?.status !== 'drank') return 'today';
    return Object.hasOwn(TITLES, name) ? name : 'today';
  };

  function render() {
    const route = currentRoute();
    if (route === shownRoute) screens[route]?.render(state);
    else showScreen({ moveFocus: false });
  }

  function showScreen({ moveFocus }) {
    const route = currentRoute();
    const shown = screens[route] ? route : 'unbuilt';
    shownRoute = route;
    document.title = `${TITLES[route]} · Dry`;
    document.getElementById('unbuilt-title').textContent = TITLES[route];

    for (const screen of document.querySelectorAll('[data-screen]')) {
      screen.hidden = screen.dataset.screen !== shown;
    }
    for (const link of document.querySelectorAll('.nav a')) {
      if (link.hash === `#${PARENT[route] ?? route}`) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }

    document.body.classList.toggle('after-drink', route === 'drink');
    themeColor.content = getComputedStyle(document.body).backgroundColor;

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
