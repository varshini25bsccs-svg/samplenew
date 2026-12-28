import {
  checkExpectedCompletion,
  isSampleCompleted,
  isSampleOverdue,
  parseDateSafe,
} from './dateUtils.js';

const PRIORITY_RANK = {
  stat: 0,
  urgent: 1,
  routine: 2,
};

function getPriorityRank(sample) {
  const key = String(sample?.priority || 'routine')
    .trim()
    .toLowerCase();
  return Object.prototype.hasOwnProperty.call(PRIORITY_RANK, key)
    ? PRIORITY_RANK[key]
    : 3;
}

function getDueTimestamp(sample) {
  const parsed = parseDateSafe(
    sample?.expectedCompletionTime || sample?.dueDate
  );
  return parsed ? parsed.getTime() : Number.POSITIVE_INFINITY;
}

/**
 * Sorts samples by urgency (STAT → Urgent → Routine) and then by
 * expected completion time ascending (earliest / most overdue first).
 */
export function sortSamplesByUrgencyAndDue(samples = []) {
  return [...samples].sort((a, b) => {
    const rankDiff = getPriorityRank(a) - getPriorityRank(b);
    if (rankDiff !== 0) {
      return rankDiff;
    }

    return getDueTimestamp(a) - getDueTimestamp(b);
  });
}

export const WORKFLOW_SECTION_DEFS = [
  {
    key: 'newlyReceived',
    title: 'Newly Received',
    tone: 'primary',
  },
  {
    key: 'inProcessing',
    title: 'In Processing',
    tone: 'warning',
  },
  {
    key: 'qualityCheck',
    title: 'Quality Check',
    tone: 'info',
  },
  {
    key: 'awaitingVerification',
    title: 'Awaiting Verification',
    tone: 'secondary',
  },
  {
    key: 'delayed',
    title: 'Delayed Samples',
    tone: 'danger',
  },
  {
    key: 'completed',
    title: 'Completed Samples',
    tone: 'success',
  },
];

/**
 * Groups samples into the 6 dashboard workflow sections, sorts each section
 * by urgency and expected completion time, and omits empty sections.
 */
export function buildWorkflowSections(samples = [], now = new Date()) {
  const buckets = {
    newlyReceived: [],
    inProcessing: [],
    qualityCheck: [],
    awaitingVerification: [],
    delayed: [],
    completed: [],
  };

  for (const sample of samples) {
    if (!sample) {
      continue;
    }

    const enriched = {
      ...sample,
      completionInfo: checkExpectedCompletion(sample, now),
    };

    if (isSampleCompleted(sample)) {
      buckets.completed.push(enriched);
      continue;
    }

    if (isSampleOverdue(sample, now)) {
      buckets.delayed.push(enriched);
      continue;
    }

    const stage = String(sample.currentStage || '').trim().toLowerCase();

    if (
      stage === 'registered' ||
      stage === 'collected' ||
      stage === 'received'
    ) {
      buckets.newlyReceived.push(enriched);
    } else if (stage === 'processing') {
      buckets.inProcessing.push(enriched);
    } else if (stage === 'quality check') {
      buckets.qualityCheck.push(enriched);
    } else if (
      stage === 'awaiting verification' ||
      stage === 'verified'
    ) {
      buckets.awaitingVerification.push(enriched);
    } else {
      buckets.inProcessing.push(enriched);
    }
  }

  return WORKFLOW_SECTION_DEFS.map((def) => {
    const sorted = sortSamplesByUrgencyAndDue(buckets[def.key]);
    return {
      ...def,
      count: sorted.length,
      samples: sorted,
    };
  }).filter((section) => section.count > 0);
}

/**
 * Computes consistent dashboard KPI totals from the live sample list.
 */
export function getDashboardCounts(samples = [], now = new Date()) {
  let inProgress = 0;
  let delayed = 0;
  let reportsReady = 0;

  for (const sample of samples) {
    if (isSampleCompleted(sample)) {
      reportsReady += 1;
    } else if (isSampleOverdue(sample, now)) {
      delayed += 1;
    } else {
      inProgress += 1;
    }
  }

  return {
    total: samples.length,
    inProgress,
    delayed,
    reportsReady,
  };
}

export default {
  WORKFLOW_SECTION_DEFS,
  sortSamplesByUrgencyAndDue,
  buildWorkflowSections,
  getDashboardCounts,
};
