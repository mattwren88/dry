// Add a milestone by adding a line. Each needs a unique id, a name and one rule:
//   days: 10             the 10th 'none' day of a streak
//   hours: 500           the day that hour falls in, from midnight starting day 1
//   weekdays: [6, 0]     the first time these days in a row are all 'none' (0 is Sunday)
//   date: '12-25'        that date, every year
// When two land on the same day, the one listed first comes first.
export const milestones = [
  { id: 'first-friday', name: 'First Friday night', weekdays: [5] },
  { id: 'first-weekend', name: 'First whole weekend', weekdays: [6, 0] },

  { id: 'days-10', name: 'Double digits', days: 10 },
  { id: 'days-50', name: '50 days', days: 50 },
  { id: 'days-100', name: '100 days', days: 100 },
  { id: 'days-365', name: '1 year', days: 365 },

  { id: 'hours-500', name: '500 hours', hours: 500 },
  { id: 'hours-1000', name: '1,000 hours', hours: 1000 },

  { id: 'new-years-eve', name: "New Year's Eve", date: '12-31' },
  { id: 'valentines-day', name: "Valentine's Day", date: '02-14' },
  { id: 'spring', name: 'First day of spring', date: '03-20' },
  { id: 'christmas', name: 'Christmas Day', date: '12-25' },

  { id: 'moon', name: 'Once around the moon', days: 30 },
];
