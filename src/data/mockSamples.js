/**
 * Demonstration diagnostic laboratory sample dataset for LabLink.
 * Dashboard metrics and filtered section screens derive their counts
 * directly from this array so totals always stay consistent.
 */

export const MOCK_SAMPLES = [
  {
    id: 'LAB-2026-0491',
    patientName: 'Ananya Rao',
    testName: 'Complete Blood Count (CBC)',
    department: 'Hematology',
    status: 'processing',
    priority: 'routine',
    receivedAt: '08:15 AM',
    dueAt: '12:30 PM',
    collectedBy: 'Phleb. K. Patel',
  },
  {
    id: 'LAB-2026-0490',
    patientName: 'Marcus Chen',
    testName: 'Comprehensive Metabolic Panel',
    department: 'Biochemistry',
    status: 'delayed',
    priority: 'urgent',
    receivedAt: '07:40 AM',
    dueAt: '10:00 AM',
    collectedBy: 'Phleb. R. Nair',
  },
  {
    id: 'LAB-2026-0489',
    patientName: 'Priya Menon',
    testName: 'HbA1c Glycated Hemoglobin',
    department: 'Biochemistry',
    status: 'completed',
    priority: 'routine',
    receivedAt: '07:25 AM',
    dueAt: '11:00 AM',
    collectedBy: 'Phleb. K. Patel',
  },
  {
    id: 'LAB-2026-0488',
    patientName: 'David Miller',
    testName: 'Blood Culture & Sensitivity',
    department: 'Microbiology',
    status: 'delayed',
    priority: 'stat',
    receivedAt: '06:50 AM',
    dueAt: '09:30 AM',
    collectedBy: 'Phleb. S. Verma',
  },
  {
    id: 'LAB-2026-0487',
    patientName: 'Sofia Alvarez',
    testName: 'Thyroid Profile (TSH, T3, T4)',
    department: 'Endocrinology',
    status: 'processing',
    priority: 'routine',
    receivedAt: '08:05 AM',
    dueAt: '01:00 PM',
    collectedBy: 'Phleb. R. Nair',
  },
  {
    id: 'LAB-2026-0486',
    patientName: 'Vikram Singh',
    testName: 'Lipid Profile',
    department: 'Biochemistry',
    status: 'completed',
    priority: 'routine',
    receivedAt: '07:10 AM',
    dueAt: '10:30 AM',
    collectedBy: 'Phleb. S. Verma',
  },
  {
    id: 'LAB-2026-0485',
    patientName: 'Emily Brooks',
    testName: 'D-Dimer Quantitative',
    department: 'Coagulation',
    status: 'processing',
    priority: 'urgent',
    receivedAt: '08:42 AM',
    dueAt: '10:45 AM',
    collectedBy: 'Phleb. K. Patel',
  },
  {
    id: 'LAB-2026-0484',
    patientName: 'Omar Hassan',
    testName: 'Liver Function Test (LFT)',
    department: 'Biochemistry',
    status: 'completed',
    priority: 'routine',
    receivedAt: '06:55 AM',
    dueAt: '10:15 AM',
    collectedBy: 'Phleb. R. Nair',
  },
  {
    id: 'LAB-2026-0483',
    patientName: 'Hannah Kim',
    testName: 'Urinalysis Complete',
    department: 'Clinical Pathology',
    status: 'completed',
    priority: 'routine',
    receivedAt: '07:05 AM',
    dueAt: '09:45 AM',
    collectedBy: 'Phleb. S. Verma',
  },
  {
    id: 'LAB-2026-0482',
    patientName: 'Arjun Kapoor',
    testName: 'Cardiac Troponin-I',
    department: 'Immunology',
    status: 'processing',
    priority: 'stat',
    receivedAt: '08:50 AM',
    dueAt: '09:50 AM',
    collectedBy: 'Phleb. K. Patel',
  },
  {
    id: 'LAB-2026-0481',
    patientName: 'Grace Okafor',
    testName: 'C-Reactive Protein (CRP)',
    department: 'Immunology',
    status: 'processing',
    priority: 'routine',
    receivedAt: '08:20 AM',
    dueAt: '12:00 PM',
    collectedBy: 'Phleb. R. Nair',
  },
  {
    id: 'LAB-2026-0480',
    patientName: 'Daniel Park',
    testName: 'Vitamin D (25-OH)',
    department: 'Endocrinology',
    status: 'completed',
    priority: 'routine',
    receivedAt: '06:40 AM',
    dueAt: '10:00 AM',
    collectedBy: 'Phleb. S. Verma',
  },
];

export function getSampleCounts(samples = MOCK_SAMPLES) {
  return {
    total: samples.length,
    inProgress: samples.filter((s) => s.status === 'processing').length,
    delayed: samples.filter((s) => s.status === 'delayed').length,
    reportsReady: samples.filter((s) => s.status === 'completed').length,
  };
}

export function filterSamples(samples = MOCK_SAMPLES, filter = 'all') {
  if (filter === 'all') {
    return samples;
  }
  return samples.filter((sample) => sample.status === filter);
}
