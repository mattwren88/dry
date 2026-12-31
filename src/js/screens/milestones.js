import { formatDay } from '../logic/dates.js';
import { reachedMilestones, upcomingMilestones } from '../logic/milestones.js';
import { currentStreak } from '../logic/streak.js';
import { $, element } from './dom.js';

// How many to list after the next one.
const COMING_UP = 3;

const SVG = 'http://www.w3.org/2000/svg';

function icon(name) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', 'milestone__icon');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(SVG, 'use');
  use.setAttribute('href', `#icon-${name}`);
  svg.append(use);
  return svg;
}

// Only past years need naming. Everything ahead is within the next 12 months.
function shortDate(day, today) {
  const pastYear = day.slice(0, 4) < today.slice(0, 4);
  return formatDay(day, { month: 'short', day: 'numeric', ...(pastYear && { year: 'numeric' }) });
}

const row = ({ name, date }, iconName, today) =>
  element(
    'li',
    'milestone',
    icon(iconName),
    element('span', 'milestone__name', name),
    element('span', 'milestone__date', shortDate(date, today)),
  );

function whenText({ daysAway, streakDay }) {
  const when =
    daysAway === 0 ? 'today' : daysAway === 1 ? 'tomorrow' : `in ${daysAway} days`;
  return `Next up, ${when}. That’s day ${streakDay}.`;
}

export function milestonesScreen() {
  return {
    render({ records, settings, today }) {
      const options = { hidden: settings.hidden };
      const streak = currentStreak(records, today);
      const [next, ...later] = upcomingMilestones(records, today, options);
      const reached = reachedMilestones(records, today, options).reverse();

      $('next').hidden = !next;
      if (next) {
        $('next-name').textContent = next.name;
        $('next-when').textContent = whenText(next);
        $('next-progress').setAttribute('aria-label', `${streak} of ${next.streakDay} days done`);
        $('next-progress').style.setProperty('--done', streak / next.streakDay);
      }

      $('reached').hidden = !reached.length;
      $('reached-list').replaceChildren(...reached.map((m) => row(m, 'reached', today)));
      $('later').hidden = !later.length;
      $('later-list').replaceChildren(
        ...later.slice(0, COMING_UP).map((m) => row(m, 'ahead', today)),
      );
    },
  };
}
