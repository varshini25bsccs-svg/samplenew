/**
 * LabLink Diagnostic Sample Data Model & 8-Stage Processing Workflow
 * Defines standardized stages, transition rules, authorization checks,
 * a sample factory function, and validation helpers.
 */

export const SAMPLE_STAGES = {
  REGISTERED: 'Registered',
  COLLECTED: 'Collected',
  RECEIVED: 'Received',
  PROCESSING: 'Processing',
  QUALITY_CHECK: 'Quality Check',
  AWAITING_VERIFICATION: 'Awaiting Verification',
  VERIFIED: 'Verified',
  REPORT_DELIVERED: 'Report Delivered',
};

export const SAMPLE_STAGE_LIST = [
  SAMPLE_STAGES.REGISTERED,
  SAMPLE_STAGES.COLLECTED,
  SAMPLE_STAGES.RECEIVED,
  SAMPLE_STAGES.PROCESSING,
  SAMPLE_STAGES.QUALITY_CHECK,
  SAMPLE_STAGES.AWAITING_VERIFICATION,
  SAMPLE_STAGES.VERIFIED,
  SAMPLE_STAGES.REPORT_DELIVERED,
];

/**
 * Strict forward-only transition rules to prevent skipping or reversing stages.
 */
export const ALLOWED_STAGE_TRANSITIONS = {
  [SAMPLE_STAGES.REGISTERED]: [SAMPLE_STAGES.COLLECTED],
  [SAMPLE_STAGES.COLLECTED]: [SAMPLE_STAGES.RECEIVED],
  [SAMPLE_STAGES.RECEIVED]: [SAMPLE_STAGES.PROCESSING],
  [SAMPLE_STAGES.PROCESSING]: [SAMPLE_STAGES.QUALITY_CHECK],
  [SAMPLE_STAGES.QUALITY_CHECK]: [SAMPLE_STAGES.AWAITING_VERIFICATION],
  [SAMPLE_STAGES.AWAITING_VERIFICATION]: [SAMPLE_STAGES.VERIFIED],
  [SAMPLE_STAGES.VERIFIED]: [SAMPLE_STAGES.REPORT_DELIVERED],
  [SAMPLE_STAGES.REPORT_DELIVERED]: [],
};

export const DEFAULT_LAB_ID = 'LAB-CENTRAL-01';
export const DEFAULT_LAB_NAME = 'LabLink Central Diagnostics';

export const AUTHORIZED_STAGE_ROLES = [
  'lab technician',
  'pathologist',
  'phlebotomist',
  'admin',
];

export const AUTHORIZED_REVIEWER_ROLES = [
  'pathologist',
  'admin',
  'reviewer',
  'supervisor',
  'lab manager',
  'lab technician',
];

export const RESULT_VERIFICATION_STATUSES = {
  PENDING: 'Pending Verification',
  VERIFIED: 'Verified',
  RETURNED: 'Returned for Correction',
  REJECTED: 'Rejected',
};

export const REPORT_DELIVERY_STATUSES = {
  PENDING: 'Ready for Delivery',
  DELIVERED: 'Delivered',
};

export const AUTHORIZED_PUBLISHER_ROLES = [
  'pathologist',
  'admin',
  'lab technician',
  'supervisor',
  'lab manager',
];

export const SAMPLE_PRIORITIES = {
  ROUTINE: 'Routine',
  URGENT: 'Urgent',
  STAT: 'STAT',
};

export const SAMPLE_STATUSES = {
  REGISTERED: 'Registered',
  IN_PROGRESS: 'In Progress',
  PROCESSING: 'Processing',
  DELAYED: 'Delayed',
  AWAITING_VERIFICATION: 'Awaiting Verification',
  COMPLETED: 'Completed',
  REPORT_DELIVERED: 'Report Delivered',
  REJECTED: 'Rejected',
};

export const SAMPLE_PRIORITY_LIST = Object.values(SAMPLE_PRIORITIES);
export const SAMPLE_STATUS_LIST = Object.values(SAMPLE_STATUSES);

export function getNextAllowedStages(currentStage) {
  return ALLOWED_STAGE_TRANSITIONS[currentStage] || [];
}

export function canTransitionStage(fromStage, toStage) {
  const allowed = getNextAllowedStages(fromStage);
  return allowed.includes(toStage);
}

export function isAuthorizedToUpdateStage(user) {
  if (!user || !user.role) {
    return false;
  }

  const normalizedRole = String(user.role).trim().toLowerCase();
  return AUTHORIZED_STAGE_ROLES.some((allowed) =>
    normalizedRole.includes(allowed)
  );
}

export function isAuthorizedReviewer(user) {
  if (!user || !user.role) {
    return false;
  }

  const normalizedRole = String(user.role).trim().toLowerCase();
  return AUTHORIZED_REVIEWER_ROLES.some((allowed) =>
    normalizedRole.includes(allowed)
  );
}

export function isEligibleForReportDelivery(sample) {
  return Boolean(
    sample?.testResult &&
      sample.testResult.verificationStatus ===
        RESULT_VERIFICATION_STATUSES.VERIFIED
  );
}

export function isPatientRole(user) {
  if (!user || !user.role) {
    return false;
  }
  return String(user.role).trim().toLowerCase().includes('patient');
}

export function isAuthorizedToPublishReport(user) {
  if (!user || !user.role || isPatientRole(user)) {
    return false;
  }
  const normalizedRole = String(user.role).trim().toLowerCase();
  return AUTHORIZED_PUBLISHER_ROLES.some((allowed) =>
    normalizedRole.includes(allowed)
  );
}

/**
 * Ensures a patient can ONLY access their own verified, delivered reports.
 * Pending, returned, or rejected results are strictly denied.
 */
export function canPatientAccessReport(sample, user) {
  if (!sample || !user || !isEligibleForReportDelivery(sample)) {
    return false;
  }

  const delivery = sample.reportDelivery;
  if (
    !delivery ||
    delivery.deliveryStatus !== REPORT_DELIVERY_STATUSES.DELIVERED
  ) {
    return false;
  }

  const userId = String(user.id || '').trim().toLowerCase();
  const userEmail = String(user.email || '').trim().toLowerCase();
  const userName = String(user.name || '').trim().toLowerCase();

  const targetAccountId = String(delivery.patientAccountId || '')
    .trim()
    .toLowerCase();
  const targetEmail = String(delivery.patientEmail || '').trim().toLowerCase();

  if (userId && targetAccountId && userId === targetAccountId) {
    return true;
  }
  if (userEmail && targetEmail && userEmail === targetEmail) {
    return true;
  }
  if (
    userName &&
    targetAccountId &&
    String(sample.patientReference || '').toLowerCase().startsWith(targetAccountId) &&
    String(sample.patientReference || '').toLowerCase().includes(userName)
  ) {
    return true;
  }

  return false;
}

/**
 * Returns only the reports a given user is authorised to view:
 * - Patients: exclusively their own Verified + Delivered reports.
 * - Lab staff: Verified reports eligible for publishing / delivery tracking.
 * Pending, returned, and rejected results are never included.
 */
export function getVisibleReportsForUser(samples = [], user = null) {
  if (!Array.isArray(samples) || !user) {
    return [];
  }

  if (isPatientRole(user)) {
    return samples.filter((sample) => canPatientAccessReport(sample, user));
  }

  return samples.filter((sample) => isEligibleForReportDelivery(sample));
}

export function getStatusForStage(stage) {
  switch (stage) {
    case SAMPLE_STAGES.REGISTERED:
    case SAMPLE_STAGES.COLLECTED:
    case SAMPLE_STAGES.RECEIVED:
      return SAMPLE_STATUSES.REGISTERED;
    case SAMPLE_STAGES.PROCESSING:
    case SAMPLE_STAGES.QUALITY_CHECK:
      return SAMPLE_STATUSES.PROCESSING;
    case SAMPLE_STAGES.AWAITING_VERIFICATION:
      return SAMPLE_STATUSES.AWAITING_VERIFICATION;
    case SAMPLE_STAGES.VERIFIED:
    case SAMPLE_STAGES.REPORT_DELIVERED:
      return SAMPLE_STATUSES.REPORT_DELIVERED;
    default:
      return SAMPLE_STATUSES.PROCESSING;
  }
}

export function buildInitialStageHistory(
  currentStage,
  timestamps = {},
  staffName = 'LabLink System',
  staffRole = 'Automated Entry'
) {
  const stageIndex = SAMPLE_STAGE_LIST.indexOf(currentStage);
  if (stageIndex === -1) {
    return [
      {
        stage: currentStage,
        previousStage: null,
        timestamp: timestamps.createdDate || new Date().toISOString(),
        staffName,
        staffRole,
        note: 'Initial stage recorded.',
      },
    ];
  }

  const baseTime = new Date(
    timestamps.collectionDate ||
      timestamps.receivedDate ||
      timestamps.createdDate ||
      new Date().toISOString()
  ).getTime();

  return SAMPLE_STAGE_LIST.slice(0, stageIndex + 1).map((stage, idx) => {
    let ts = new Date(baseTime + idx * 20 * 60 * 1000).toISOString();
    if (stage === SAMPLE_STAGES.REGISTERED && timestamps.createdDate) {
      ts = timestamps.createdDate;
    } else if (stage === SAMPLE_STAGES.COLLECTED && timestamps.collectionDate) {
      ts = timestamps.collectionDate;
    } else if (stage === SAMPLE_STAGES.RECEIVED && timestamps.receivedDate) {
      ts = timestamps.receivedDate;
    }

    return {
      stage,
      previousStage: idx > 0 ? SAMPLE_STAGE_LIST[idx - 1] : null,
      timestamp: ts,
      staffName,
      staffRole,
      note: idx === 0 ? 'Sample registered in LabLink.' : `Moved to ${stage}.`,
    };
  });
}

/**
 * Creates a normalized diagnostic sample record.
 */
export function createSample({
  sampleId,
  barcodeNumber,
  patientReference,
  testType,
  collectionDate,
  receivedDate,
  currentStage = SAMPLE_STAGES.REGISTERED,
  priority = SAMPLE_PRIORITIES.ROUTINE,
  expectedCompletionTime,
  sampleStatus = SAMPLE_STATUSES.REGISTERED,
  notes = '',
  laboratoryId = DEFAULT_LAB_ID,
  laboratoryName = DEFAULT_LAB_NAME,
  createdByStaffId = 'system-demo',
  createdByStaffName = 'LabLink System',
  createdByStaffEmail = '',
  stageHistory,
  createdDate = new Date().toISOString(),
}) {
  const history =
    Array.isArray(stageHistory) && stageHistory.length > 0
      ? stageHistory
      : buildInitialStageHistory(
          currentStage,
          {
            createdDate,
            collectionDate,
            receivedDate,
          },
          createdByStaffName,
          createdByStaffId === 'system-demo' ? 'Automated Entry' : 'Staff'
        );

  return {
    sampleId,
    barcodeNumber,
    patientReference,
    testType,
    collectionDate,
    receivedDate,
    currentStage,
    priority,
    expectedCompletionTime,
    sampleStatus,
    notes,
    laboratoryId,
    laboratoryName,
    createdByStaffId,
    createdByStaffName,
    createdByStaffEmail,
    stageHistory: history,
    createdDate,
  };
}

export const REQUIRED_SAMPLE_FIELDS = [
  'sampleId',
  'barcodeNumber',
  'patientReference',
  'testType',
  'collectionDate',
  'receivedDate',
  'currentStage',
  'priority',
  'expectedCompletionTime',
  'sampleStatus',
  'createdDate',
];

export function isValidSample(sample) {
  if (!sample || typeof sample !== 'object') {
    return false;
  }

  return REQUIRED_SAMPLE_FIELDS.every((field) => {
    const value = sample[field];
    return typeof value === 'string' && value.trim().length > 0;
  });
}

export default {
  SAMPLE_STAGES,
  SAMPLE_STAGE_LIST,
  ALLOWED_STAGE_TRANSITIONS,
  AUTHORIZED_STAGE_ROLES,
  AUTHORIZED_REVIEWER_ROLES,
  AUTHORIZED_PUBLISHER_ROLES,
  RESULT_VERIFICATION_STATUSES,
  REPORT_DELIVERY_STATUSES,
  SAMPLE_PRIORITIES,
  SAMPLE_STATUSES,
  SAMPLE_PRIORITY_LIST,
  SAMPLE_STATUS_LIST,
  REQUIRED_SAMPLE_FIELDS,
  getNextAllowedStages,
  canTransitionStage,
  isAuthorizedToUpdateStage,
  isAuthorizedReviewer,
  isEligibleForReportDelivery,
  isPatientRole,
  isAuthorizedToPublishReport,
  canPatientAccessReport,
  getVisibleReportsForUser,
  getStatusForStage,
  buildInitialStageHistory,
  createSample,
  isValidSample,
};
