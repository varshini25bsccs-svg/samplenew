/**
 * LabLink Date, Time-Zone & Sample Delay Calculation Utilities.
 *
 * All duration and overdue comparisons operate strictly on UTC epoch
 * milliseconds (Date.prototype.getTime) so ISO-8601 strings with different
 * time-zone offsets (e.g. "Z", "+05:30", "-04:00") compare accurately.
 */

const MS_PER_MINUTE = 60 * 1000;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;
const MS_PER_DAY = 24 * MS_PER_HOUR;

export const DUE_SOON_THRESHOLD_HOURS = 2;

const COMPLETED_STATUS_TOKENS = new Set([
  'completed',
  'report delivered',
  'report ready',
]);

/**
 * Safely parses a Date object, timestamp, ISO-8601 string (with timezone),
 * or "YYYY-MM-DD HH:MM" local date-time string.
 * Returns null if the value cannot be parsed into a valid Date.
 */
export function parseDateSafe(value) {
  if (!value) {
    return null;
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : new Date(value.getTime());
  }

  if (typeof value === 'number') {
    const fromNumber = new Date(value);
    return Number.isNaN(fromNumber.getTime()) ? null : fromNumber;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) {
      return null;
    }

    // Normalize space-separated date-times ("YYYY-MM-DD HH:MM") to ISO local format.
    const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(trimmed)
      ? trimmed.replace(' ', 'T')
      : trimmed;

    const parsed = new Date(normalized);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  return null;
}

/**
 * Determines whether a sample has completed its workflow so it is never
 * flagged as overdue or delayed.
 */
export function isSampleCompleted(sample) {
  if (!sample) {
    return false;
  }

  const status = String(sample.sampleStatus || sample.status || '')
    .trim()
    .toLowerCase();
  const stage = String(sample.currentStage || '').trim().toLowerCase();

  return (
    COMPLETED_STATUS_TOKENS.has(status) ||
    stage === 'report delivered'
  );
}

/**
 * Returns a new Date set to the start of the local day (00:00:00.000).
 * Never mutates the passed date instance.
 */
export function getStartOfDay(input = new Date()) {
  const date = parseDateSafe(input) || new Date();
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    0,
    0,
    0,
    0
  );
}

/**
 * Returns a new Date set to the start of the UTC day (00:00:00.000Z).
 */
export function getStartOfDayUTC(input = new Date()) {
  const date = parseDateSafe(input) || new Date();
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 0, 0, 0, 0)
  );
}

/**
 * Checks whether a sample is overdue relative to `now`.
 * Completed samples are ALWAYS considered not overdue.
 */
export function isSampleOverdue(sample, now = new Date()) {
  if (!sample || isSampleCompleted(sample)) {
    return false;
  }

  const dueDate = parseDateSafe(
    sample.expectedCompletionTime || sample.dueDate
  );
  const currentDate = parseDateSafe(now);

  if (!dueDate || !currentDate) {
    return false;
  }

  return currentDate.getTime() > dueDate.getTime();
}

/**
 * Calculates signed hours until the expected completion time.
 * Positive = hours remaining; negative = hours overdue.
 * Returns null for invalid dates or completed samples.
 */
export function getHoursUntilDue(
  expectedCompletionTime,
  now = new Date(),
  sample = null
) {
  if (sample && isSampleCompleted(sample)) {
    return null;
  }

  const dueDate = parseDateSafe(expectedCompletionTime);
  const currentDate = parseDateSafe(now);

  if (!dueDate || !currentDate) {
    return null;
  }

  const diffHours = (dueDate.getTime() - currentDate.getTime()) / MS_PER_HOUR;
  return Math.round(diffHours * 10) / 10;
}

/**
 * Formats a duration in milliseconds into compact human-readable text
 * (e.g. "45m", "2h 15m", "1d 4h").
 */
export function formatDurationMs(durationMs) {
  const absMs = Math.max(0, Math.abs(durationMs));
  const totalMinutes = Math.floor(absMs / MS_PER_MINUTE);

  if (totalMinutes < 1) {
    return '<1m';
  }

  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) {
    return hours > 0 ? `${days}d ${hours}h` : `${days}d`;
  }

  if (hours > 0) {
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }

  return `${minutes}m`;
}

/**
 * Formats elapsed time between `fromDate` and `now` (e.g. "3h 15m ago").
 * Pass `{ suffix: false }` to omit "ago" / "In".
 */
export function formatElapsedTime(
  fromDate,
  now = new Date(),
  { suffix = true } = {}
) {
  const start = parseDateSafe(fromDate);
  const current = parseDateSafe(now);

  if (!start || !current) {
    return '—';
  }

  const diffMs = current.getTime() - start.getTime();
  if (Math.abs(diffMs) < MS_PER_MINUTE) {
    return suffix ? 'Just now' : '<1m';
  }

  const formatted = formatDurationMs(diffMs);

  if (!suffix) {
    return formatted;
  }

  return diffMs >= 0 ? `${formatted} ago` : `In ${formatted}`;
}

/**
 * Evaluates a sample's expected completion state safely across time zones.
 * Completed samples are never reported as delayed or overdue.
 */
export function checkExpectedCompletion(sample, now = new Date()) {
  if (!sample) {
    return {
      isCompleted: false,
      isOverdue: false,
      isDueSoon: false,
      hoursUntilDue: null,
      overdueMs: 0,
      statusLabel: 'Unknown',
      summaryText: '—',
    };
  }

  if (isSampleCompleted(sample)) {
    return {
      isCompleted: true,
      isOverdue: false,
      isDueSoon: false,
      hoursUntilDue: null,
      overdueMs: 0,
      statusLabel: 'Completed',
      summaryText: 'Report completed',
    };
  }

  const dueDate = parseDateSafe(
    sample.expectedCompletionTime || sample.dueDate
  );
  const currentDate = parseDateSafe(now);

  if (!dueDate || !currentDate) {
    return {
      isCompleted: false,
      isOverdue: false,
      isDueSoon: false,
      hoursUntilDue: null,
      overdueMs: 0,
      statusLabel: 'No Due Date',
      summaryText: 'No target completion time set',
    };
  }

  const diffMs = dueDate.getTime() - currentDate.getTime();
  const hoursUntilDue = Math.round((diffMs / MS_PER_HOUR) * 10) / 10;

  if (diffMs < 0) {
    const overdueMs = Math.abs(diffMs);
    return {
      isCompleted: false,
      isOverdue: true,
      isDueSoon: false,
      hoursUntilDue,
      overdueMs,
      statusLabel: 'Delayed',
      summaryText: `Overdue by ${formatDurationMs(overdueMs)}`,
    };
  }

  const isDueSoon = hoursUntilDue <= DUE_SOON_THRESHOLD_HOURS;
  return {
    isCompleted: false,
    isOverdue: false,
    isDueSoon,
    hoursUntilDue,
    overdueMs: 0,
    statusLabel: isDueSoon ? 'Due Soon' : 'On Track',
    summaryText: `Due in ${formatDurationMs(diffMs)}`,
  };
}

/**
 * Computes the effective display status of a sample so completed specimens
 * never display as Delayed, while active overdue specimens show as Delayed.
 */
export function getEffectiveSampleStatus(sample, now = new Date()) {
  if (!sample) {
    return 'Registered';
  }

  if (isSampleCompleted(sample)) {
    return sample.sampleStatus || 'Report Delivered';
  }

  if (isSampleOverdue(sample, now)) {
    return 'Delayed';
  }

  return sample.sampleStatus || 'Registered';
}

export default {
  DUE_SOON_THRESHOLD_HOURS,
  parseDateSafe,
  isSampleCompleted,
  getStartOfDay,
  getStartOfDayUTC,
  isSampleOverdue,
  getHoursUntilDue,
  formatDurationMs,
  formatElapsedTime,
  checkExpectedCompletion,
  getEffectiveSampleStatus,
};
