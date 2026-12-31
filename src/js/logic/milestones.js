import { milestones as allMilestones } from '../data/milestones.js';
import { addDays, daysBetween, weekday } from './dates.js';
import { streaks } from './streak.js';

/** The streak day a count or hours milestone falls on. */
const targetDay = ({ days, hours }) => days ?? Math.floor(hours / 24) + 1;

/** Whether `day` is the last of the milestone's weekdays, with the rest just before it. */
function endsWeekdays({ weekdays }, day, isNone) {
  return weekdays.every((wanted, i) => {
    const date = addDays(day, i - weekdays.length + 1);
    return weekday(date) === wanted && isNone(date);
  });
}

/** The days in one streak when a milestone was reached. Yearly dates can repeat. */
function reachedOn(milestone, streak) {
  if (milestone.date) return streak.filter((day) => day.endsWith(`-${milestone.date}`));
  const day = milestone.weekdays
    ? streak.find((date) => endsWeekdays(milestone, date, (d) => streak.includes(d)))
    : streak[targetDay(milestone) - 1];
  return day ? [day] : [];
}

const visible = (milestones, hidden) => milestones.filter(({ id }) => !hidden.includes(id));

// Array sort is stable, so ties keep the order of the data file.
const byDate = (a, b) => a.date.localeCompare(b.date);

/**
 * Milestones reached in any streak, oldest first. A drink doesn't remove them.
 * Each is listed once, on the latest day it was reached, so reaching one again in
 * a new streak counts. Yearly dates are listed once per year.
 */
export function reachedMilestones(records, today, { hidden = [], milestones = allMilestones } = {}) {
  const all = streaks(records, today);
  return visible(milestones, hidden)
    .flatMap((milestone) => {
      const hits = all.flatMap((streak) =>
        reachedOn(milestone, streak).map((date) => ({
          id: milestone.id,
          name: milestone.name,
          date,
          streakDay: streak.indexOf(date) + 1,
        })),
      );
      return milestone.date ? hits : hits.slice(-1);
    })
    .sort(byDate);
}

/**
 * Milestones ahead of the current streak, soonest first, assuming every day
 * from here is 'none'. After a drink they all come round again. `daysAway` is 0
 * when marking today would reach it.
 */
export function upcomingMilestones(records, today, { hidden = [], milestones = allMilestones } = {}) {
  const streak = streaks(records, today).at(-1);
  const nextDay = records[today]?.status ? addDays(today, 1) : today;

  const dateOf = (milestone) => {
    if (milestone.date) {
      const year = Number(nextDay.slice(0, 4));
      const date = `${year}-${milestone.date}`;
      return date >= nextDay ? date : `${year + 1}-${milestone.date}`;
    }
    if (reachedOn(milestone, streak).length) return null;
    if (milestone.weekdays) {
      const isNone = (day) => day >= nextDay || streak.includes(day);
      let date = nextDay;
      while (!endsWeekdays(milestone, date, isNone)) date = addDays(date, 1);
      return date;
    }
    return addDays(nextDay, targetDay(milestone) - streak.length - 1);
  };

  return visible(milestones, hidden)
    .map((milestone) => ({ id: milestone.id, name: milestone.name, date: dateOf(milestone) }))
    .filter(({ date }) => date)
    .map((milestone) => ({
      ...milestone,
      streakDay: streak.length + daysBetween(nextDay, milestone.date) + 1,
      daysAway: daysBetween(today, milestone.date),
    }))
    .sort(byDate);
}

export const nextMilestone = (records, today, options) =>
  upcomingMilestones(records, today, options)[0] ?? null;
