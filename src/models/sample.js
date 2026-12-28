/**
 * LabLink Diagnostic Sample Data Model
 * Defines standardized lifecycle constants, a sample factory function,
 * and validation helpers for diagnostic laboratory specimens.
 */

export const SAMPLE_STAGES = {
  COLLECTED: 'Collected',
  RECEIVED: 'Received',
  PROCESSING: 'Processing',
  QUALITY_CHECK: 'Quality Check',
  REPORT_READY: 'Report Ready',
};

export const SAMPLE_PRIORITIES = {
  ROUTINE: 'Routine',
  URGENT: 'Urgent',
  STAT: 'STAT',
};

export const SAMPLE_STATUSES = {
  IN_PROGRESS: 'In Progress',
  DELAYED: 'Delayed',
  COMPLETED: 'Completed',
  REJECTED: 'Rejected',
};

export const SAMPLE_STAGE_LIST = Object.values(SAMPLE_STAGES);
export const SAMPLE_PRIORITY_LIST = Object.values(SAMPLE_PRIORITIES);
export const SAMPLE_STATUS_LIST = Object.values(SAMPLE_STATUSES);

/**
 * Creates a normalized diagnostic sample record.
 *
 * @param {object} data
 * @param {string} data.sampleId - Unique LabLink sample identifier (e.g. LAB-2026-1001)
 * @param {string} data.barcodeNumber - Numeric/alphanumeric barcode printed on the tube
 * @param {string} data.patientReference - Fictional patient reference code/label
 * @param {string} data.testType - Diagnostic test or panel requested
 * @param {string} data.collectionDate - ISO date-time string when specimen was collected
 * @param {string} data.receivedDate - ISO date-time string when lab received specimen
 * @param {string} data.currentStage - Current processing stage from SAMPLE_STAGES
 * @param {string} data.priority - Priority level from SAMPLE_PRIORITIES
 * @param {string} data.expectedCompletionTime - ISO date-time target completion time
 * @param {string} data.sampleStatus - Status from SAMPLE_STATUSES
 * @param {string} [data.createdDate] - ISO date-time when the record was created
 */
export function createSample({
  sampleId,
  barcodeNumber,
  patientReference,
  testType,
  collectionDate,
  receivedDate,
  currentStage = SAMPLE_STAGES.RECEIVED,
  priority = SAMPLE_PRIORITIES.ROUTINE,
  expectedCompletionTime,
  sampleStatus = SAMPLE_STATUSES.IN_PROGRESS,
  notes = '',
  createdDate = new Date().toISOString(),
}) {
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
  SAMPLE_PRIORITIES,
  SAMPLE_STATUSES,
  SAMPLE_STAGE_LIST,
  SAMPLE_PRIORITY_LIST,
  SAMPLE_STATUS_LIST,
  REQUIRED_SAMPLE_FIELDS,
  createSample,
  isValidSample,
};
