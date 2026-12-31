import { isDay } from '../logic/dates.js';

export const STATUSES = ['none', 'drank'];

/** startDate: the day chosen in first-run setup. hidden: ids of hidden milestones. */
export const defaultSettings = () => ({ startDate: null, hidden: [] });

export const isObject = (value) =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isStatus = (value) => value === undefined || STATUSES.includes(value);
const isFeeling = (value) =>
  value === undefined || (Number.isInteger(value) && value >= 1 && value <= 10);

export const isRecord = (value) =>
  isObject(value) && isStatus(value.status) && isFeeling(value.feeling);

export const isSettings = (value) =>
  isObject(value) &&
  (value.startDate === null || isDay(value.startDate)) &&
  Array.isArray(value.hidden) &&
  value.hidden.every((id) => typeof id === 'string');

/** Only the fields we know, without the empty ones. */
export function cleanRecord({ status, feeling }) {
  const record = {};
  if (status !== undefined) record.status = status;
  if (feeling !== undefined) record.feeling = feeling;
  return record;
}
