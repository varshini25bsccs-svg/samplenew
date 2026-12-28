import {
  checkExpectedCompletion,
  formatElapsedTime,
  getEffectiveSampleStatus,
  getHoursUntilDue,
  getStartOfDay,
  getStartOfDayUTC,
  isSampleCompleted,
  isSampleOverdue,
  parseDateSafe,
} from '../src/utils/dateUtils';

describe('Date and Delay Calculation Helpers', () => {
  const nowUtc = new Date('2026-12-28T12:00:00Z');

  test('getStartOfDay returns local midnight without mutating input', () => {
    const original = new Date('2026-12-28T15:30:45Z');
    const originalIso = original.toISOString();
    const start = getStartOfDay(original);

    expect(start.getHours()).toBe(0);
    expect(start.getMinutes()).toBe(0);
    expect(start.getSeconds()).toBe(0);
    expect(start.getMilliseconds()).toBe(0);
    expect(original.toISOString()).toBe(originalIso);

    expect(getStartOfDayUTC(original).toISOString()).toBe(
      '2026-12-28T00:00:00.000Z'
    );
  });

  test('handles different timezone offsets accurately', () => {
    // 15:00+05:30 == 09:30Z -> 2.5 hours overdue relative to 12:00Z
    const sample = {
      sampleStatus: 'Processing',
      currentStage: 'Processing',
      expectedCompletionTime: '2026-12-28T15:00:00+05:30',
    };

    expect(isSampleOverdue(sample, nowUtc)).toBe(true);
    expect(getHoursUntilDue(sample.expectedCompletionTime, nowUtc)).toBe(-2.5);
    expect(checkExpectedCompletion(sample, nowUtc)).toMatchObject({
      isCompleted: false,
      isOverdue: true,
      statusLabel: 'Delayed',
      summaryText: 'Overdue by 2h 30m',
    });
  });

  test('never marks completed samples as delayed or overdue', () => {
    const completed = {
      sampleStatus: 'Report Delivered',
      currentStage: 'Report Delivered',
      expectedCompletionTime: '2026-12-28T06:00:00Z',
    };

    expect(isSampleCompleted(completed)).toBe(true);
    expect(isSampleOverdue(completed, nowUtc)).toBe(false);
    expect(
      getHoursUntilDue(completed.expectedCompletionTime, nowUtc, completed)
    ).toBeNull();
    expect(checkExpectedCompletion(completed, nowUtc).statusLabel).toBe(
      'Completed'
    );
    expect(getEffectiveSampleStatus(completed, nowUtc)).toBe('Report Delivered');
  });

  test('formats elapsed and future times and handles invalid dates', () => {
    expect(formatElapsedTime('2026-12-28T09:45:00Z', nowUtc)).toBe('2h 15m ago');
    expect(formatElapsedTime('2026-12-28T11:59:40Z', nowUtc)).toBe('Just now');
    expect(formatElapsedTime('2026-12-28T13:15:00Z', nowUtc)).toBe('In 1h 15m');
    expect(parseDateSafe('invalid-date')).toBeNull();
    expect(formatElapsedTime('invalid-date', nowUtc)).toBe('—');
  });
});
