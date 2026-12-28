import {
  buildWorkflowSections,
  getDashboardCounts,
  sortSamplesByUrgencyAndDue,
} from '../src/utils/workflowSections';

describe('Sample Grouping and Sorting', () => {
  const now = new Date('2026-12-28T10:30:00Z');

  const fixtures = [
    {
      sampleId: 'S-ROUTINE-LATE',
      priority: 'Routine',
      currentStage: 'Processing',
      sampleStatus: 'Processing',
      expectedCompletionTime: '2026-12-28T14:00:00Z',
    },
    {
      sampleId: 'S-STAT-LATE',
      priority: 'STAT',
      currentStage: 'Processing',
      sampleStatus: 'Processing',
      expectedCompletionTime: '2026-12-28T15:00:00Z',
    },
    {
      sampleId: 'S-URGENT',
      priority: 'Urgent',
      currentStage: 'Processing',
      sampleStatus: 'Processing',
      expectedCompletionTime: '2026-12-28T12:00:00Z',
    },
    {
      sampleId: 'S-STAT-EARLY',
      priority: 'STAT',
      currentStage: 'Processing',
      sampleStatus: 'Processing',
      expectedCompletionTime: '2026-12-28T11:00:00Z',
    },
    {
      sampleId: 'S-COMPLETED-PAST-DUE',
      priority: 'Routine',
      currentStage: 'Report Delivered',
      sampleStatus: 'Report Delivered',
      expectedCompletionTime: '2026-12-28T07:00:00Z',
    },
    {
      sampleId: 'S-DELAYED',
      priority: 'Urgent',
      currentStage: 'Quality Check',
      sampleStatus: 'Processing',
      expectedCompletionTime: '2026-12-28T09:00:00Z',
    },
  ];

  test('sorts by urgency (STAT -> Urgent -> Routine) then earliest due time', () => {
    const sorted = sortSamplesByUrgencyAndDue(fixtures.slice(0, 4));
    expect(sorted.map((s) => s.sampleId)).toEqual([
      'S-STAT-EARLY',
      'S-STAT-LATE',
      'S-URGENT',
      'S-ROUTINE-LATE',
    ]);
  });

  test('groups into workflow sections and hides empty sections', () => {
    const sections = buildWorkflowSections(fixtures, now);

    // Newly Received, Quality Check (moved to Delayed), and Awaiting Verification are empty -> hidden
    expect(sections.map((sec) => sec.key)).toEqual([
      'inProcessing',
      'delayed',
      'completed',
    ]);
    expect(sections.find((sec) => sec.key === 'inProcessing').count).toBe(4);
    expect(sections.find((sec) => sec.key === 'delayed').samples[0].sampleId).toBe(
      'S-DELAYED'
    );
    expect(sections.find((sec) => sec.key === 'completed').samples[0].sampleId).toBe(
      'S-COMPLETED-PAST-DUE'
    );
  });

  test('computes consistent KPI counts', () => {
    expect(getDashboardCounts(fixtures, now)).toEqual({
      total: 6,
      inProgress: 4,
      delayed: 1,
      reportsReady: 1,
    });
  });
});
