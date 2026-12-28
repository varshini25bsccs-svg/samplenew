import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  checkExpectedCompletion,
  formatDurationMs,
  isSampleOverdue,
} from '../utils/dateUtils';

/**
 * Delayed Sample Alert Service for LabLink.
 * Identifies overdue (non-completed) specimens and tracks unique delay event
 * keys so laboratory staff are never shown duplicate alerts for the same event.
 */

export const SEEN_DELAY_ALERTS_KEY = 'lablink_seen_delay_alerts_v1';

const memorySeenKeys = new Map();

export function buildDelayEventKey(sample) {
  if (!sample) {
    return '';
  }
  const due = sample.expectedCompletionTime || sample.dueDate || 'no-due';
  return `${sample.sampleId}::${due}`;
}

/**
 * Returns all currently delayed (and non-completed) samples enriched with
 * calculated delay metadata, sorted from most overdue to least overdue.
 */
export function getDelayedSamples(samples = [], now = new Date()) {
  if (!Array.isArray(samples)) {
    return [];
  }

  return samples
    .filter((sample) => isSampleOverdue(sample, now))
    .map((sample) => {
      const completion = checkExpectedCompletion(sample, now);
      return {
        ...sample,
        delayEventKey: buildDelayEventKey(sample),
        delayDuration: formatDurationMs(completion.overdueMs),
        overdueMs: completion.overdueMs,
        hoursOverdue:
          completion.hoursUntilDue !== null
            ? Math.abs(completion.hoursUntilDue)
            : 0,
        delaySummary: completion.summaryText,
      };
    })
    .sort((a, b) => b.overdueMs - a.overdueMs);
}

/**
 * Filters delayed samples to only those whose delay event key has not yet
 * been notified/acknowledged.
 */
export function findNewDelayAlerts(delayedSamples = [], seenKeys = new Set()) {
  return delayedSamples.filter((sample) => {
    const key = sample.delayEventKey || buildDelayEventKey(sample);
    return key && !seenKeys.has(key);
  });
}

export async function loadSeenDelayAlertKeys() {
  try {
    const raw = await AsyncStorage.getItem(SEEN_DELAY_ALERTS_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return memorySeenKeys.get(SEEN_DELAY_ALERTS_KEY) || [];
  }
}

export async function saveSeenDelayAlertKeys(keys = []) {
  const uniqueKeys = Array.from(new Set(keys));
  try {
    await AsyncStorage.setItem(
      SEEN_DELAY_ALERTS_KEY,
      JSON.stringify(uniqueKeys)
    );
  } catch {
    memorySeenKeys.set(SEEN_DELAY_ALERTS_KEY, uniqueKeys);
  }
  return uniqueKeys;
}
