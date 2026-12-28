import {
  buildInitialStageHistory,
  canTransitionStage,
  getNextAllowedStages,
  getStatusForStage,
  isAuthorizedToUpdateStage,
  SAMPLE_STAGE_LIST,
  SAMPLE_STAGES,
} from '../src/models/sample';

describe('Sample Stage Transitions', () => {
  test('defines the exact 8-stage workflow in order', () => {
    expect(SAMPLE_STAGE_LIST).toEqual([
      'Registered',
      'Collected',
      'Received',
      'Processing',
      'Quality Check',
      'Awaiting Verification',
      'Verified',
      'Report Delivered',
    ]);
  });

  test('allows only strict sequential forward transitions', () => {
    for (let i = 0; i < SAMPLE_STAGE_LIST.length - 1; i += 1) {
      const current = SAMPLE_STAGE_LIST[i];
      const next = SAMPLE_STAGE_LIST[i + 1];
      expect(canTransitionStage(current, next)).toBe(true);
      expect(getNextAllowedStages(current)).toEqual([next]);
    }
  });

  test('blocks skipping stages and backward transitions', () => {
    expect(
      canTransitionStage(SAMPLE_STAGES.REGISTERED, SAMPLE_STAGES.PROCESSING)
    ).toBe(false);
    expect(
      canTransitionStage(SAMPLE_STAGES.RECEIVED, SAMPLE_STAGES.VERIFIED)
    ).toBe(false);
    expect(
      canTransitionStage(SAMPLE_STAGES.PROCESSING, SAMPLE_STAGES.COLLECTED)
    ).toBe(false);
    expect(
      canTransitionStage(SAMPLE_STAGES.REPORT_DELIVERED, SAMPLE_STAGES.VERIFIED)
    ).toBe(false);
    expect(getNextAllowedStages(SAMPLE_STAGES.REPORT_DELIVERED)).toEqual([]);
  });

  test('enforces staff authorization for stage updates', () => {
    expect(isAuthorizedToUpdateStage({ role: 'Lab Technician' })).toBe(true);
    expect(isAuthorizedToUpdateStage({ role: 'Pathologist' })).toBe(true);
    expect(isAuthorizedToUpdateStage({ role: 'Phlebotomist' })).toBe(true);
    expect(isAuthorizedToUpdateStage({ role: 'Admin' })).toBe(true);
    expect(isAuthorizedToUpdateStage({ role: 'Patient' })).toBe(false);
    expect(isAuthorizedToUpdateStage({ role: 'Courier' })).toBe(false);
    expect(isAuthorizedToUpdateStage(null)).toBe(false);
  });

  test('builds complete initial stage history and maps statuses', () => {
    const history = buildInitialStageHistory(SAMPLE_STAGES.PROCESSING, {
      createdDate: '2026-12-28T07:00:00Z',
      collectionDate: '2026-12-28T07:15:00Z',
      receivedDate: '2026-12-28T07:45:00Z',
    });

    expect(history.map((h) => h.stage)).toEqual([
      'Registered',
      'Collected',
      'Received',
      'Processing',
    ]);
    expect(getStatusForStage(SAMPLE_STAGES.REPORT_DELIVERED)).toBe(
      'Report Delivered'
    );
  });
});
