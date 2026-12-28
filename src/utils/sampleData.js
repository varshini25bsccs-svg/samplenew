import {
  createSample,
  SAMPLE_PRIORITIES,
  SAMPLE_STAGES,
  SAMPLE_STATUSES,
} from '../models/sample.js';

/**
 * Six fictional demonstration diagnostic laboratory sample records for LabLink.
 * All patient references are entirely fabricated for testing and display.
 */
export const SAMPLE_DATA = [
  createSample({
    sampleId: 'LAB-2026-1001',
    barcodeNumber: '8901234501001',
    patientReference: 'PT-4021 · Ananya Rao (F, 34)',
    testType: 'Complete Blood Count (CBC)',
    collectionDate: '2026-12-28T07:30:00Z',
    receivedDate: '2026-12-28T08:15:00Z',
    currentStage: SAMPLE_STAGES.PROCESSING,
    priority: SAMPLE_PRIORITIES.ROUTINE,
    expectedCompletionTime: '2026-12-28T12:30:00Z',
    sampleStatus: SAMPLE_STATUSES.PROCESSING,
    createdDate: '2026-12-28T07:25:00Z',
  }),
  createSample({
    sampleId: 'LAB-2026-1002',
    barcodeNumber: '8901234501002',
    patientReference: 'PT-4022 · Marcus Chen (M, 52)',
    testType: 'Comprehensive Metabolic Panel (CMP)',
    collectionDate: '2026-12-28T06:55:00Z',
    receivedDate: '2026-12-28T07:40:00Z',
    currentStage: SAMPLE_STAGES.PROCESSING,
    priority: SAMPLE_PRIORITIES.URGENT,
    expectedCompletionTime: '2026-12-28T10:00:00Z',
    sampleStatus: SAMPLE_STATUSES.DELAYED,
    createdDate: '2026-12-28T06:50:00Z',
  }),
  createSample({
    sampleId: 'LAB-2026-1003',
    barcodeNumber: '8901234501003',
    patientReference: 'PT-4023 · Priya Menon (F, 41)',
    testType: 'Thyroid Profile (TSH, T3, T4)',
    collectionDate: '2026-12-28T06:20:00Z',
    receivedDate: '2026-12-28T07:05:00Z',
    currentStage: SAMPLE_STAGES.REPORT_DELIVERED,
    priority: SAMPLE_PRIORITIES.ROUTINE,
    expectedCompletionTime: '2026-12-28T11:00:00Z',
    sampleStatus: SAMPLE_STATUSES.REPORT_DELIVERED,
    createdDate: '2026-12-28T06:15:00Z',
  }),
  createSample({
    sampleId: 'LAB-2026-1004',
    barcodeNumber: '8901234501004',
    patientReference: 'PT-4024 · David Miller (M, 63)',
    testType: 'Blood Culture & Sensitivity',
    collectionDate: '2026-12-28T06:10:00Z',
    receivedDate: '2026-12-28T06:50:00Z',
    currentStage: SAMPLE_STAGES.QUALITY_CHECK,
    priority: SAMPLE_PRIORITIES.STAT,
    expectedCompletionTime: '2026-12-28T09:30:00Z',
    sampleStatus: SAMPLE_STATUSES.DELAYED,
    createdDate: '2026-12-28T06:05:00Z',
  }),
  createSample({
    sampleId: 'LAB-2026-1005',
    barcodeNumber: '8901234501005',
    patientReference: 'PT-4025 · Emily Brooks (F, 29)',
    testType: 'D-Dimer Quantitative',
    collectionDate: '2026-12-28T08:05:00Z',
    receivedDate: '2026-12-28T08:42:00Z',
    currentStage: SAMPLE_STAGES.AWAITING_VERIFICATION,
    priority: SAMPLE_PRIORITIES.URGENT,
    expectedCompletionTime: '2026-12-28T11:15:00Z',
    sampleStatus: SAMPLE_STATUSES.AWAITING_VERIFICATION,
    createdDate: '2026-12-28T08:00:00Z',
  }),
  createSample({
    sampleId: 'LAB-2026-1006',
    barcodeNumber: '8901234501006',
    patientReference: 'PT-4026 · Arjun Kapoor (M, 47)',
    testType: 'Cardiac Troponin-I',
    collectionDate: '2026-12-28T06:35:00Z',
    receivedDate: '2026-12-28T07:10:00Z',
    currentStage: SAMPLE_STAGES.REPORT_DELIVERED,
    priority: SAMPLE_PRIORITIES.STAT,
    expectedCompletionTime: '2026-12-28T08:30:00Z',
    sampleStatus: SAMPLE_STATUSES.REPORT_DELIVERED,
    createdDate: '2026-12-28T06:30:00Z',
  }),
];

export function getSampleStats(samples = SAMPLE_DATA) {
  return {
    total: samples.length,
    inProgress: samples.filter(
      (s) =>
        s.sampleStatus === SAMPLE_STATUSES.IN_PROGRESS ||
        s.sampleStatus === SAMPLE_STATUSES.PROCESSING ||
        s.sampleStatus === SAMPLE_STATUSES.AWAITING_VERIFICATION
    ).length,
    delayed: samples.filter((s) => s.sampleStatus === SAMPLE_STATUSES.DELAYED)
      .length,
    completed: samples.filter(
      (s) =>
        s.sampleStatus === SAMPLE_STATUSES.COMPLETED ||
        s.sampleStatus === SAMPLE_STATUSES.REPORT_DELIVERED
    ).length,
    rejected: samples.filter((s) => s.sampleStatus === SAMPLE_STATUSES.REJECTED)
      .length,
  };
}

export function findSampleById(sampleId, samples = SAMPLE_DATA) {
  return samples.find((s) => s.sampleId === sampleId) || null;
}

export function findSampleByBarcode(barcodeNumber, samples = SAMPLE_DATA) {
  const normalized = String(barcodeNumber).trim();
  return samples.find((s) => s.barcodeNumber === normalized) || null;
}

export function filterSamplesByStatus(status, samples = SAMPLE_DATA) {
  if (!status || status === 'All') {
    return samples;
  }
  return samples.filter((s) => s.sampleStatus === status);
}

export default SAMPLE_DATA;
