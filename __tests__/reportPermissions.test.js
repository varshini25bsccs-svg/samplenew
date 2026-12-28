import {
  canPatientAccessReport,
  getVisibleReportsForUser,
  isAuthorizedToPublishReport,
  isPatientRole,
  REPORT_DELIVERY_STATUSES,
  RESULT_VERIFICATION_STATUSES,
} from '../src/models/sample';

describe('Report Delivery Permissions & Patient Isolation', () => {
  const patientA = {
    id: 'patient-a',
    email: 'ananya@example.com',
    name: 'Ananya Rao',
    role: 'Patient',
  };

  const patientImpostor = {
    id: 'patient-x',
    email: 'impostor@example.com',
    name: 'a', // Attempts substring match against patientReference
    role: 'Patient',
  };

  const staff = {
    id: 'staff-1',
    email: 'tech@lablink.org',
    name: 'Lab Tech',
    role: 'Lab Technician',
  };

  const deliveredForA = {
    sampleId: 'LAB-2026-1003',
    patientReference: 'PT-4023 · Ananya Rao (F, 41)',
    testResult: { verificationStatus: RESULT_VERIFICATION_STATUSES.VERIFIED },
    reportDelivery: {
      deliveryStatus: REPORT_DELIVERY_STATUSES.DELIVERED,
      patientAccountId: 'PT-4023',
      patientEmail: 'ananya@example.com',
    },
  };

  const verifiedUndelivered = {
    sampleId: 'LAB-2026-1005',
    testResult: { verificationStatus: RESULT_VERIFICATION_STATUSES.VERIFIED },
  };

  const pendingSample = {
    sampleId: 'LAB-2026-1001',
    testResult: { verificationStatus: RESULT_VERIFICATION_STATUSES.PENDING },
  };

  const rejectedSample = {
    sampleId: 'LAB-2026-1004',
    testResult: { verificationStatus: RESULT_VERIFICATION_STATUSES.REJECTED },
  };

  const allSamples = [
    deliveredForA,
    verifiedUndelivered,
    pendingSample,
    rejectedSample,
  ];

  test('identifies patient role and blocks patients from publishing reports', () => {
    expect(isPatientRole(patientA)).toBe(true);
    expect(isAuthorizedToPublishReport(patientA)).toBe(false);
    expect(isAuthorizedToPublishReport(staff)).toBe(true);
  });

  test('blocks substring name collisions so impostors cannot access another patient report', () => {
    expect(canPatientAccessReport(deliveredForA, patientA)).toBe(true);
    expect(canPatientAccessReport(deliveredForA, patientImpostor)).toBe(false);
  });

  test('never exposes pending, rejected, or undelivered results to patients', () => {
    expect(canPatientAccessReport(pendingSample, patientA)).toBe(false);
    expect(canPatientAccessReport(rejectedSample, patientA)).toBe(false);
    expect(canPatientAccessReport(verifiedUndelivered, patientA)).toBe(false);
    expect(
      getVisibleReportsForUser(allSamples, patientA).map((s) => s.sampleId)
    ).toEqual(['LAB-2026-1003']);
    expect(getVisibleReportsForUser(allSamples, patientImpostor)).toEqual([]);
  });

  test('staff only see verified reports in the publishable queue', () => {
    expect(
      getVisibleReportsForUser(allSamples, staff).map((s) => s.sampleId)
    ).toEqual(['LAB-2026-1003', 'LAB-2026-1005']);
  });
});
