import { benefits } from '../data/benefits.js';
import { currentStreak } from '../logic/streak.js';
import { $, element } from './dom.js';

function stage({ days, name, text }, streak) {
  const reached = days <= streak;
  return element(
    'li',
    `timeline__stage${reached ? ' timeline__stage--reached' : ''}`,
    element('h2', 'timeline__name', name),
    element('p', 'timeline__text', text),
  );
}

function marker(streak) {
  const text = streak ? `You’re here, day ${streak}` : 'You’re here';
  return element('li', 'timeline__here', element('span', 'timeline__pill', text));
}

export function benefitsScreen() {
  return {
    render({ records, today }) {
      const streak = currentStreak(records, today);
      const items = benefits.map((benefit) => stage(benefit, streak));
      items.splice(benefits.filter(({ days }) => days <= streak).length, 0, marker(streak));
      $('timeline').replaceChildren(...items);
    },
  };
}
