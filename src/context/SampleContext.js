import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  canTransitionStage,
  createSample,
  getNextAllowedStages,
  getStatusForStage,
  isAuthorizedToUpdateStage,
  SAMPLE_PRIORITIES,
  SAMPLE_STAGES,
} from '../models/sample';
import { SAMPLE_DATA } from '../utils/sampleData';

const PRIORITY_TURNAROUND_HOURS = {
  [SAMPLE_PRIORITIES.STAT]: 2,
  [SAMPLE_PRIORITIES.URGENT]: 4,
  [SAMPLE_PRIORITIES.ROUTINE]: 6,
};

function getNextSequenceNumber(existingSamples) {
  let maxNumber = 1000;

  for (const sample of existingSamples) {
    const match = String(sample.sampleId || '').match(/(\d+)$/);
    if (match) {
      const numeric = parseInt(match[1], 10);
      if (!Number.isNaN(numeric) && numeric > maxNumber) {
        maxNumber = numeric;
      }
    }
  }

  return maxNumber + 1;
}

export function generateUniqueSampleId(existingSamples = []) {
  const year = new Date().getFullYear();
  const existingIds = new Set(existingSamples.map((s) => s.sampleId));
  let sequence = getNextSequenceNumber(existingSamples);
  let candidate = `LAB-${year}-${sequence}`;

  while (existingIds.has(candidate)) {
    sequence += 1;
    candidate = `LAB-${year}-${sequence}`;
  }

  return candidate;
}

export function generateUniqueBarcode(existingSamples = []) {
  const existingBarcodes = new Set(existingSamples.map((s) => s.barcodeNumber));
  let sequence = getNextSequenceNumber(existingSamples);
  let candidate = `890123450${String(sequence).padStart(4, '0')}`;

  while (existingBarcodes.has(candidate)) {
    sequence += 1;
    candidate = `890123450${String(sequence).padStart(4, '0')}`;
  }

  return candidate;
}

const SampleContext = createContext(null);

export function SampleProvider({ children }) {
  const [samples, setSamples] = useState(SAMPLE_DATA);
  const samplesRef = useRef(samples);
  samplesRef.current = samples;

  const addSample = useCallback(
    ({
      patientReference,
      testType,
      collectionDate,
      priority = SAMPLE_PRIORITIES.ROUTINE,
      notes = '',
    }) => {
      const currentSamples = samplesRef.current;
      const now = new Date();
      const sampleId = generateUniqueSampleId(currentSamples);
      const barcodeNumber = generateUniqueBarcode(currentSamples);
      const turnaroundHours =
        PRIORITY_TURNAROUND_HOURS[priority] ||
        PRIORITY_TURNAROUND_HOURS[SAMPLE_PRIORITIES.ROUTINE];
      const expectedCompletion = new Date(
        now.getTime() + turnaroundHours * 60 * 60 * 1000
      );

      const createdRecord = createSample({
        sampleId,
        barcodeNumber,
        patientReference: String(patientReference).trim(),
        testType: String(testType).trim(),
        collectionDate: String(collectionDate).trim(),
        receivedDate: now.toISOString(),
        currentStage: SAMPLE_STAGES.REGISTERED,
        priority,
        expectedCompletionTime: expectedCompletion.toISOString(),
        sampleStatus: SAMPLE_STAGES.REGISTERED,
        notes: String(notes || '').trim(),
        createdDate: now.toISOString(),
      });

      const nextSamples = [createdRecord, ...currentSamples];
      samplesRef.current = nextSamples;
      setSamples(nextSamples);

      return createdRecord;
    },
    []
  );

  const getSampleById = useCallback(
    (sampleId) => samples.find((s) => s.sampleId === sampleId) || null,
    [samples]
  );

  const getSampleByBarcodeOrId = useCallback(
    (rawCode) => {
      const normalized = String(rawCode || '').trim().toLowerCase();
      if (!normalized) {
        return null;
      }

      return (
        samples.find(
          (s) =>
            String(s.barcodeNumber || '').trim().toLowerCase() === normalized ||
            String(s.sampleId || '').trim().toLowerCase() === normalized
        ) || null
      );
    },
    [samples]
  );

  const updateSampleStage = useCallback((sampleId, nextStage, staffUser, note = '') => {
    const currentSamples = samplesRef.current;
    const targetIndex = currentSamples.findIndex((s) => s.sampleId === sampleId);

    if (targetIndex === -1) {
      return { success: false, error: 'Sample Not Found' };
    }

    if (!isAuthorizedToUpdateStage(staffUser)) {
      return {
        success: false,
        error: 'You are not authorised to update sample processing stages.',
      };
    }

    const currentSample = currentSamples[targetIndex];
    const currentStage = currentSample.currentStage;

    if (!canTransitionStage(currentStage, nextStage)) {
      const allowed = getNextAllowedStages(currentStage);
      if (allowed.length === 0) {
        return {
          success: false,
          error: `Sample is already at the final stage (${currentStage}).`,
        };
      }

      return {
        success: false,
        error: `Invalid transition from "${currentStage}" to "${nextStage}". Next allowed stage: "${allowed[0]}".`,
      };
    }

    const nowIso = new Date().toISOString();
    const historyEntry = {
      stage: nextStage,
      previousStage: currentStage,
      timestamp: nowIso,
      staffName: staffUser?.name || staffUser?.email || 'Laboratory Staff',
      staffRole: staffUser?.role || 'Laboratory Staff',
      note: String(note || '').trim(),
    };

    const existingHistory = Array.isArray(currentSample.stageHistory)
      ? currentSample.stageHistory
      : [];

    const updatedSample = {
      ...currentSample,
      currentStage: nextStage,
      sampleStatus: getStatusForStage(nextStage),
      receivedDate:
        nextStage === SAMPLE_STAGES.RECEIVED
          ? nowIso
          : currentSample.receivedDate,
      stageHistory: [...existingHistory, historyEntry],
    };

    const nextSamples = currentSamples.map((item, idx) =>
      idx === targetIndex ? updatedSample : item
    );
    samplesRef.current = nextSamples;
    setSamples(nextSamples);

    return { success: true, sample: updatedSample, entry: historyEntry };
  }, []);

  const value = useMemo(
    () => ({
      samples,
      addSample,
      updateSampleStage,
      getSampleById,
      getSampleByBarcodeOrId,
    }),
    [samples, addSample, updateSampleStage, getSampleById, getSampleByBarcodeOrId]
  );

  return (
    <SampleContext.Provider value={value}>{children}</SampleContext.Provider>
  );
}

export function useSamples() {
  const context = useContext(SampleContext);
  if (!context) {
    throw new Error('useSamples must be used within a SampleProvider.');
  }
  return context;
}

export default SampleContext;
