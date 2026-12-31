import { addDays, formatDay } from '../logic/dates.js';
import { compareFeeling, compareWithFirstDay } from '../logic/feeling.js';
import { nextMilestone, reachedMilestones } from '../logic/milestones.js';
import { currentStreak, unmarkedDays } from '../logic/streak.js';
import { $, plural } from './dom.js';

// Where the slider sits before there's a score.
const UNSCORED = 5;

function milestoneText({ name, daysAway }) {
  if (daysAway === 0) return `${name} is today`;
  return `${daysAway} ${plural(daysAway, 'day', 'days')} until ${name}`;
}

function fillInText(gaps, today) {
  if (gaps.length > 1) return `Fill in ${gaps.length} days you missed`;
  if (gaps[0] === addDays(today, -1)) return 'Fill in yesterday';
  return `Fill in ${formatDay(gaps[0], { month: 'long', day: 'numeric' })}`;
}

function bar(day, today, feeling) {
  const item = document.createElement('li');
  item.className = 'bars__day';
  const isToday = day === today;
  if (isToday) item.classList.add('bars__day--today');

  const fill = document.createElement('span');
  fill.className = 'bars__bar';
  if (feeling) fill.style.setProperty('--score', feeling);
  else fill.classList.add('bars__bar--empty');

  const name = document.createElement('span');
  name.textContent = isToday ? 'Today' : formatDay(day, { weekday: 'short' });
  const score = document.createElement('span');
  score.className = 'visually-hidden';
  score.textContent = feeling ? `, ${feeling} of 10` : ', no score';

  item.append(fill, name, score);
  return item;
}

export function todayScreen({ changeDay }) {
  const feel = $('feel');
  let today;

  const answer = (status, focusOn) => {
    changeDay(today, { status });
    // The button just pressed is now hidden, so move on to what replaced it.
    $(focusOn).focus();
  };
  $('no-drinks').addEventListener('click', () => answer('none', 'answered-text'));
  $('had-drink').addEventListener('click', () => {
    changeDay(today, { status: 'drank' });
    location.hash = 'drink';
  });
  $('undo').addEventListener('click', () => answer(undefined, 'no-drinks'));

  const score = () => changeDay(today, { feeling: Number(feel.value) });
  feel.addEventListener('input', score);
  // Tapping the spot where the slider already sits sends no input event.
  feel.addEventListener('click', score);

  function render(state) {
    const { records, settings } = state;
    today = state.today;
    const { status, feeling } = records[today] ?? {};
    const streak = currentStreak(records, today);

    $('today-date').textContent = formatDay(today, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    });
    $('streak-count').textContent = streak;
    $('streak').classList.toggle('streak--long', streak > 99);
    $('streak-label').textContent = `${plural(streak, 'day', 'days')} without\na drink`;

    const next = nextMilestone(records, today, { hidden: settings.hidden });
    $('next-milestone').textContent = next ? milestoneText(next) : '';

    const gaps = unmarkedDays(records, today);
    $('fill-in').hidden = !gaps.length;
    $('fill-in').textContent = gaps.length ? fillInText(gaps, today) : '';

    const compare = compareFeeling(records, today);
    const compareFirst = compareWithFirstDay(records, today);
    $('comparison').hidden = !compare;
    $('compare').textContent = compare ?? '';
    $('compare-first').textContent = compareFirst ?? '';

    const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
    $('bars').replaceChildren(...week.map((day) => bar(day, today, records[day]?.feeling)));

    feel.value = feeling ?? UNSCORED;
    feel.classList.toggle('feel--unscored', !feeling);
    feel.setAttribute('aria-valuetext', feeling ? `${feeling} of 10` : 'No score yet');
    $('feel-value').textContent = feeling ? `${feeling} of 10` : 'Slide to score';

    $('ask').hidden = Boolean(status);
    $('answered').hidden = !status;
    $('answered-day').textContent =
      status === 'drank' ? 'Your streak starts again tomorrow.' : `That’s day ${streak}.`;
    const reachedToday = reachedMilestones(records, today, { hidden: settings.hidden })
      .filter(({ date }) => date === today)
      .map(({ name }) => name);
    $('answered-milestone').textContent = reachedToday.length
      ? `You reached ${new Intl.ListFormat('en-US').format(reachedToday)}.`
      : '';
  }

  return { render };
}
