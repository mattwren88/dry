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
  { id: 'days-75', name: '75 days', days: 75 },
  { id: 'days-100', name: '100 days', days: 100 },
  { id: 'days-150', name: '150 days', days: 150 },
  { id: 'days-175', name: '175 days', days: 175 },
  { id: 'days-200', name: '200 days', days: 200 },
  { id: 'days-225', name: '225 days', days: 225 },
  { id: 'days-250', name: '250 days', days: 250 },
  { id: 'days-275', name: '275 days', days: 275 },
  { id: 'days-300', name: '300 days', days: 300 },
  { id: 'days-325', name: '325 days', days: 325 },
  { id: 'days-350', name: '350 days', days: 350 },
  { id: 'days-365', name: '1 year', days: 365 },
  { id: 'days-400', name: '400 days', days: 400 },
  { id: 'days-500', name: '500 days', days: 500 },
  { id: 'days-600', name: '600 days', days: 600 },
  { id: 'days-730', name: '2 years', days: 730 },
  { id: 'days-1000', name: '1,000 days', days: 1000 },
  { id: 'days-1095', name: '3 years', days: 1095 },

  { id: 'hours-500', name: '500 hours', hours: 500 },
  { id: 'hours-1000', name: '1,000 hours', hours: 1000 },
  { id: 'hours-2000', name: '2,000 hours', hours: 2000 },
  { id: 'hours-3000', name: '3,000 hours', hours: 3000 },
  { id: 'hours-4000', name: '4,000 hours', hours: 4000 },
  { id: 'hours-5000', name: '5,000 hours', hours: 5000 },
  { id: 'hours-7000', name: '7,000 hours', hours: 7000 },
  { id: 'hours-8000', name: '8,000 hours', hours: 8000 },
  { id: 'hours-10000', name: '10,000 hours', hours: 10000 },

  { id: 'new-years-eve', name: 'New Year’s Eve', date: '12-31' },
  { id: 'valentines-day', name: 'Valentine’s Day', date: '02-14' },
  { id: 'st-patricks-day', name: 'St. Patrick’s Day', date: '03-17' },
  { id: 'spring', name: 'First day of spring', date: '03-20' },
  { id: 'fourth-of-july', name: 'Fourth of July', date: '07-04' },
  { id: 'halloween', name: 'Halloween', date: '10-31' },
  { id: 'christmas', name: 'Christmas Day', date: '12-25' },

  { id: 'moon', name: 'Once around the moon', days: 30 },
];
