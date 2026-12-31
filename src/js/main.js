/* global OFFLINE */
import { handleBackButton, isAndroidApp, setDarkScreen } from './device.js';
import { localDay } from './logic/dates.js';
import { needsSetup } from './logic/setup.js';
import { benefitsScreen } from './screens/benefits.js';
import { calendarScreen } from './screens/calendar.js';
import { drinkScreen } from './screens/drink.js';
import { milestonesScreen } from './screens/milestones.js';
import { settingsScreen } from './screens/settings.js';
import { setupScreen } from './screens/setup.js';
import { todayScreen } from './screens/today.js';
import { defaultSettings } from './storage/schema.js';
import { openStore } from './storage/store.js';

const TITLES = {
  today: 'Today',
  calendar: 'Calendar',
  milestones: 'Milestones',
  better: 'What gets better',
  support: 'Get support',
  drink: 'Thanks for being honest',
  settings: 'Settings',
  setup: 'Welcome',
};

// Screens that sit under one of the three main links.
const PARENT = { better: 'milestones', settings: 'calendar' };

const problem = document.getElementById('problem');
const themeColor = document.querySelector('meta[name="theme-color"]');

async function start() {
  const store = await openStore();
  const state = { today: localDay(), ...(await store.load()) };

  /** Shows a change straight away, then saves it. Resolves to whether it saved. */
  async function save(change, write) {
    problem.textContent = '';
    Object.assign(state, change);
    render();
    try {
      await write();
      return true;
    } catch {
      problem.textContent = 'That didn’t save. Please try again.';
      Object.assign(state, await store.load());
      render();
      return false;
    }
  }

  const actions = {
    changeDay: (day, changes) =>
      save(
        { records: { ...state.records, [day]: { ...state.records[day], ...changes } } },
        () => store.updateDay(day, changes),
      ),
    changeSettings: (changes) =>
      save({ settings: { ...state.settings, ...changes } }, () => store.updateSettings(changes)),
    replaceAll: (data) => save(data, () => store.replaceAll(data)),
    deleteAll: () => save({ records: {}, settings: defaultSettings() }, () => store.deleteAll()),
  };

  const screens = {
    today: todayScreen(actions),
    calendar: calendarScreen(actions),
    milestones: milestonesScreen(),
    better: benefitsScreen(),
    drink: drinkScreen(actions),
    settings: settingsScreen(actions),
    setup: setupScreen(actions),
  };
  let shownRoute;

  const currentRoute = () => {
    const name = location.hash.slice(1);
    // Support is always open to people, even before setup.
    if (needsSetup(state) && name !== 'support') return 'setup';
    if (name === 'setup') return 'today';
    // This screen is only true on the day of the drink, and until it's undone.
    if (name === 'drink' && state.records[state.today]?.status !== 'drank') return 'today';
    return Object.hasOwn(TITLES, name) ? name : 'today';
  };

  function render() {
    const route = currentRoute();
    if (route === shownRoute) screens[route]?.render(state);
    else showScreen({ moveFocus: true });
  }

  function showScreen({ moveFocus }) {
    const route = currentRoute();
    shownRoute = route;
    document.title = `${TITLES[route]} · Dry`;

    for (const screen of document.querySelectorAll('[data-screen]')) {
      screen.hidden = screen.dataset.screen !== route;
    }
    for (const link of document.querySelectorAll('.nav a')) {
      if (link.hash === `#${PARENT[route] ?? route}`) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }

    document.getElementById('nav').hidden = route === 'drink' || route === 'setup';
    document.body.classList.toggle('after-drink', route === 'drink');
    themeColor.content = getComputedStyle(document.body).backgroundColor;

    setDarkScreen(route === 'drink');

    screens[route]?.open?.(state);
    render();
    if (moveFocus) {
      window.scrollTo(0, 0);
      document.querySelector(`[data-screen="${route}"] h1`).focus({ preventScroll: true });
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

  handleBackButton(() => ['today', 'setup'].includes(shownRoute));

  // Only in the built app: a saved copy would hide changes during development.
  // The Android app already carries its own files.
  if (OFFLINE && !isAndroidApp) navigator.serviceWorker?.register('service-worker.js').catch(() => {});

  // Ask the browser not to clear this data when the device runs low on space.
  navigator.storage?.persist?.();
}

start().catch(() => {
  problem.textContent = 'Dry can’t open its storage, so nothing can be saved. Try closing and opening it again.';
});
