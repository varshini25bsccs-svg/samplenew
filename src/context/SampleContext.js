import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Alert } from 'react-native';
import {
  canTransitionStage,
  createSample,
  DEFAULT_LAB_ID,
  DEFAULT_LAB_NAME,
  getNextAllowedStages,
  getStatusForStage,
  isAuthorizedReviewer,
  isAuthorizedToPublishReport,
  isAuthorizedToUpdateStage,
  isEligibleForReportDelivery,
  REPORT_DELIVERY_STATUSES,
  RESULT_VERIFICATION_STATUSES,
  SAMPLE_PRIORITIES,
  SAMPLE_STAGES,
} from '../models/sample';
import {
  findNewDelayAlerts,
  getDelayedSamples,
  loadSeenDelayAlertKeys,
  saveSeenDelayAlertKeys,
} from '../services/delayAlertService';
import {
  loadAllSamples,
  saveAllSamples,
} from '../services/sampleStorage';
import { SAMPLE_DATA } from '../utils/sampleData';
import { useAuth } from './AuthContext';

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
  const { user } = useAuth();
  const [allSamples, setAllSamples] = useState([]);
  const [isLoadingSamples, setIsLoadingSamples] = useState(true);
  const [seenDelayKeys, setSeenDelayKeys] = useState(() => new Set());
  const [unacknowledgedDelayKeys, setUnacknowledgedDelayKeys] = useState(
    () => new Set()
  );
  const [delayTick, setDelayTick] = useState(() => Date.now());

  const samplesRef = useRef([]);
  samplesRef.current = allSamples;
  const seenDelayKeysRef = useRef(new Set());
  const alertsHydratedRef = useRef(false);

  const persistSamples = useCallback((nextSamples) => {
    samplesRef.current = nextSamples;
    setAllSamples(nextSamples);
    // Persist asynchronously in AsyncStorage so records survive app restarts.
    saveAllSamples(nextSamples).catch(() => {});
  }, []);

  const refreshSamples = useCallback(async () => {
    try {
      const stored = await loadAllSamples();
      if (stored === null) {
        // Seed initial demonstration samples once on first launch.
        await saveAllSamples(SAMPLE_DATA);
        samplesRef.current = SAMPLE_DATA;
        setAllSamples(SAMPLE_DATA);
        return SAMPLE_DATA;
      }

      samplesRef.current = stored;
      setAllSamples(stored);
      return stored;
    } catch {
      samplesRef.current = SAMPLE_DATA;
      setAllSamples(SAMPLE_DATA);
      return SAMPLE_DATA;
    } finally {
      setIsLoadingSamples(false);
    }
  }, []);

  useEffect(() => {
    refreshSamples();
  }, [refreshSamples]);

  // Restore previously notified delay event keys so duplicate alerts never re-fire.
  useEffect(() => {
    let active = true;
    loadSeenDelayAlertKeys().then((keys) => {
      if (!active) {
        return;
      }
      const nextSet = new Set(keys);
      seenDelayKeysRef.current = nextSet;
      setSeenDelayKeys(nextSet);
      alertsHydratedRef.current = true;
    });

    return () => {
      active = false;
    };
  }, []);

  // Periodically recalculate overdue samples while the app is open.
  useEffect(() => {
    const interval = setInterval(() => {
      setDelayTick(Date.now());
    }, 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  // Scope visible samples to the signed-in staff member's laboratory.
  const activeLabId = user?.laboratoryId || DEFAULT_LAB_ID;
  const activeLabName = user?.laboratoryName || DEFAULT_LAB_NAME;

  // Fail closed: scope visible samples strictly to the active laboratory.
  const samples = useMemo(() => {
    return allSamples.filter((sample) => sample.laboratoryId === activeLabId);
  }, [allSamples, activeLabId]);

  const belongsToActiveLab = useCallback(
    (sample, staffUser) => {
      if (!sample || !sample.laboratoryId) {
        return false;
      }
      const staffLabId = staffUser?.laboratoryId || activeLabId;
      return sample.laboratoryId === staffLabId;
    },
    [activeLabId]
  );

  const mySamples = useMemo(() => {
    if (!user?.id) {
      return [];
    }
    return samples.filter((sample) => sample.createdByStaffId === user.id);
  }, [samples, user?.id]);

  const delayedSamples = useMemo(
    () => getDelayedSamples(samples, new Date(delayTick)),
    [samples, delayTick]
  );

  const checkForDelayedSamples = useCallback(() => {
    setDelayTick(Date.now());
  }, []);

  const acknowledgeDelayAlert = useCallback((eventKey) => {
    if (!eventKey) {
      return;
    }

    setUnacknowledgedDelayKeys((prev) => {
      const next = new Set(prev);
      next.delete(eventKey);
      return next;
    });

    setSeenDelayKeys((prev) => {
      const next = new Set(prev);
      next.add(eventKey);
      seenDelayKeysRef.current = next;
      saveSeenDelayAlertKeys(Array.from(next)).catch(() => {});
      return next;
    });
  }, []);

  // Notify signed-in staff once per unique delay event (no duplicate alerts).
  useEffect(() => {
    if (!user || isLoadingSamples || !alertsHydratedRef.current) {
      return;
    }

    const newlyDelayed = findNewDelayAlerts(
      delayedSamples,
      seenDelayKeysRef.current
    );

    if (newlyDelayed.length === 0) {
      return;
    }

    const nextSeen = new Set(seenDelayKeysRef.current);
    for (const item of newlyDelayed) {
      nextSeen.add(item.delayEventKey);
    }

    seenDelayKeysRef.current = nextSeen;
    setSeenDelayKeys(nextSeen);
    setUnacknowledgedDelayKeys((prev) => {
      const nextUnack = new Set(prev);
      for (const item of newlyDelayed) {
        nextUnack.add(item.delayEventKey);
      }
      return nextUnack;
    });
    saveSeenDelayAlertKeys(Array.from(nextSeen)).catch(() => {});

    const preview = newlyDelayed
      .slice(0, 3)
      .map((s) => `• ${s.sampleId} (${s.testType}) — Overdue by ${s.delayDuration}`)
      .join('\n');

    const extra =
      newlyDelayed.length > 3
        ? `\n+ ${newlyDelayed.length - 3} more delayed sample(s)`
        : '';

    Alert.alert(
      newlyDelayed.length === 1
        ? 'Delayed Sample Alert'
        : `${newlyDelayed.length} Delayed Sample Alerts`,
      `${preview}${extra}`,
      [{ text: 'OK' }]
    );
  }, [user, isLoadingSamples, delayedSamples]);

  const addSample = useCallback(
    (
      {
        patientReference,
        testType,
        collectionDate,
        priority = SAMPLE_PRIORITIES.ROUTINE,
        notes = '',
      },
      staffOverride
    ) => {
      const activeStaff = staffOverride || user;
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

      const labId = activeStaff?.laboratoryId || activeLabId;
      const labName = activeStaff?.laboratoryName || activeLabName;
      const staffId = activeStaff?.id || 'system-demo';
      const staffName =
        activeStaff?.name || activeStaff?.email || 'LabLink Staff';
      const staffEmail = activeStaff?.email || '';
      const staffRole = activeStaff?.role || 'Laboratory Staff';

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
        laboratoryId: labId,
        laboratoryName: labName,
        createdByStaffId: staffId,
        createdByStaffName: staffName,
        createdByStaffEmail: staffEmail,
        stageHistory: [
          {
            stage: SAMPLE_STAGES.REGISTERED,
            previousStage: null,
            timestamp: now.toISOString(),
            staffName,
            staffRole,
            note: 'Sample registered in LabLink.',
          },
        ],
        createdDate: now.toISOString(),
      });

      persistSamples([createdRecord, ...currentSamples]);
      return createdRecord;
    },
    [user, activeLabId, activeLabName, persistSamples]
  );

  const updateSample = useCallback(
    (sampleId, updates = {}) => {
      const currentSamples = samplesRef.current;
      const targetIndex = currentSamples.findIndex(
        (s) => s.sampleId === sampleId
      );

      if (targetIndex === -1) {
        return { success: false, error: 'Sample Not Found' };
      }

      const currentSample = currentSamples[targetIndex];
      if (!belongsToActiveLab(currentSample, user)) {
        return {
          success: false,
          error: 'Access denied: sample belongs to a different laboratory.',
        };
      }

      const updatedSample = {
        ...currentSample,
        ...updates,
        sampleId: currentSample.sampleId,
        laboratoryId: currentSample.laboratoryId,
        createdByStaffId: currentSample.createdByStaffId,
      };

      const nextSamples = currentSamples.map((item, idx) =>
        idx === targetIndex ? updatedSample : item
      );
      persistSamples(nextSamples);

      return { success: true, sample: updatedSample };
    },
    [user, belongsToActiveLab, persistSamples]
  );

  const updateSampleStage = useCallback(
    (sampleId, nextStage, staffUser, note = '') => {
      const activeStaff = staffUser || user;
      const currentSamples = samplesRef.current;
      const targetIndex = currentSamples.findIndex(
        (s) => s.sampleId === sampleId
      );

      if (targetIndex === -1) {
        return { success: false, error: 'Sample Not Found' };
      }

      if (!isAuthorizedToUpdateStage(activeStaff)) {
        return {
          success: false,
          error: 'You are not authorised to update sample processing stages.',
        };
      }

      const currentSample = currentSamples[targetIndex];
      if (!belongsToActiveLab(currentSample, activeStaff)) {
        return {
          success: false,
          error: 'Access denied: sample belongs to a different laboratory.',
        };
      }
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

      if (
        nextStage === SAMPLE_STAGES.REPORT_DELIVERED &&
        !isEligibleForReportDelivery(currentSample)
      ) {
        return {
          success: false,
          error:
            'Only verified results are eligible for patient report delivery.',
        };
      }

      const nowIso = new Date().toISOString();
      const historyEntry = {
        stage: nextStage,
        previousStage: currentStage,
        timestamp: nowIso,
        staffName:
          activeStaff?.name || activeStaff?.email || 'Laboratory Staff',
        staffRole: activeStaff?.role || 'Laboratory Staff',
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
      persistSamples(nextSamples);

      return { success: true, sample: updatedSample, entry: historyEntry };
    },
    [user, belongsToActiveLab, persistSamples]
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

  const searchSamples = useCallback(
    (query = '') => {
      const normalized = String(query || '').trim().toLowerCase();
      if (!normalized) {
        return samples;
      }

      return samples.filter((s) => {
        const sampleId = String(s.sampleId || '').toLowerCase();
        const barcodeNumber = String(s.barcodeNumber || '').toLowerCase();
        const patientReference = String(s.patientReference || '').toLowerCase();
        const testType = String(s.testType || '').toLowerCase();

        return (
          sampleId.includes(normalized) ||
          barcodeNumber.includes(normalized) ||
          patientReference.includes(normalized) ||
          testType.includes(normalized)
        );
      });
    },
    [samples]
  );

  const saveTestResult = useCallback(
    (sampleId, resultPayload = {}, staffUser) => {
      const activeStaff = staffUser || user;
      const currentSamples = samplesRef.current;
      const targetIndex = currentSamples.findIndex(
        (s) => s.sampleId === sampleId
      );

      if (targetIndex === -1) {
        return { success: false, error: 'Sample Not Found' };
      }

      if (!isAuthorizedToUpdateStage(activeStaff)) {
        return {
          success: false,
          error: 'Only authorised laboratory technicians can enter test results.',
        };
      }

      const testName = String(resultPayload.testName || '').trim();
      const resultValue = String(resultPayload.resultValue || '').trim();
      const measurementUnit = String(resultPayload.measurementUnit || '').trim();
      const referenceRange = String(resultPayload.referenceRange || '').trim();
      const remarks = String(resultPayload.remarks || '').trim();

      if (!testName || !resultValue || !measurementUnit || !referenceRange) {
        return {
          success: false,
          error: 'Please complete all required test result fields.',
        };
      }

      const nowIso = new Date().toISOString();
      const operatorName =
        activeStaff?.name || activeStaff?.email || 'Lab Technician';
      const operatorRole = activeStaff?.role || 'Lab Technician';

      const testResult = {
        testName,
        resultValue,
        measurementUnit,
        referenceRange,
        remarks,
        operatorId: activeStaff?.id || 'system',
        operatorName,
        operatorRole,
        operatorEmail: activeStaff?.email || '',
        verificationStatus: 'Pending Verification',
        enteredAt: nowIso,
      };

      const currentSample = currentSamples[targetIndex];
      if (!belongsToActiveLab(currentSample, activeStaff)) {
        return {
          success: false,
          error: 'Access denied: sample belongs to a different laboratory.',
        };
      }
      const existingHistory = Array.isArray(currentSample.stageHistory)
        ? currentSample.stageHistory
        : [];

      const updatedSample = {
        ...currentSample,
        testResult,
        resultStatus: 'Pending Verification',
        stageHistory: [
          ...existingHistory,
          {
            stage: currentSample.currentStage,
            previousStage: currentSample.currentStage,
            timestamp: nowIso,
            staffName: operatorName,
            staffRole: operatorRole,
            note: `Test result entered for ${testName} (${resultValue} ${measurementUnit}) — Pending Verification.`,
          },
        ],
      };

      const nextSamples = currentSamples.map((item, idx) =>
        idx === targetIndex ? updatedSample : item
      );
      persistSamples(nextSamples);

      return { success: true, sample: updatedSample, testResult };
    },
    [user, belongsToActiveLab, persistSamples]
  );

  const verifyTestResult = useCallback(
    (sampleId, { action, reason = '' } = {}, reviewerUser) => {
      const activeReviewer = reviewerUser || user;
      const currentSamples = samplesRef.current;
      const targetIndex = currentSamples.findIndex(
        (s) => s.sampleId === sampleId
      );

      if (targetIndex === -1) {
        return { success: false, error: 'Sample Not Found' };
      }

      if (!isAuthorizedReviewer(activeReviewer)) {
        return {
          success: false,
          error: 'Only authorised laboratory reviewers can verify test results.',
        };
      }

      const currentSample = currentSamples[targetIndex];
      if (!belongsToActiveLab(currentSample, activeReviewer)) {
        return {
          success: false,
          error: 'Access denied: sample belongs to a different laboratory.',
        };
      }
      if (!currentSample.testResult) {
        return {
          success: false,
          error: 'No test results have been entered for this sample yet.',
        };
      }

      const isApprove = action === 'approve';
      const trimmedReason = String(reason || '').trim();

      if (!isApprove && !trimmedReason) {
        return {
          success: false,
          error: 'A reason is required when returning a result for correction.',
        };
      }

      const nowIso = new Date().toISOString();
      const reviewerName =
        activeReviewer?.name || activeReviewer?.email || 'Lab Reviewer';
      const reviewerRole = activeReviewer?.role || 'Reviewer';
      const verificationStatus = isApprove
        ? RESULT_VERIFICATION_STATUSES.VERIFIED
        : RESULT_VERIFICATION_STATUSES.RETURNED;

      const updatedTestResult = {
        ...currentSample.testResult,
        verificationStatus,
        reviewerId: activeReviewer?.id || 'system',
        reviewerName,
        reviewerRole,
        reviewerEmail: activeReviewer?.email || '',
        verifiedAt: nowIso,
        correctionReason: isApprove ? '' : trimmedReason,
      };

      const existingHistory = Array.isArray(currentSample.stageHistory)
        ? currentSample.stageHistory
        : [];

      const shouldAdvanceToVerified =
        isApprove &&
        canTransitionStage(currentSample.currentStage, SAMPLE_STAGES.VERIFIED);

      const nextStage = shouldAdvanceToVerified
        ? SAMPLE_STAGES.VERIFIED
        : currentSample.currentStage;

      const historyEntry = {
        stage: nextStage,
        previousStage: currentSample.currentStage,
        timestamp: nowIso,
        staffName: reviewerName,
        staffRole: reviewerRole,
        note: isApprove
          ? 'Result approved and verified — eligible for patient report delivery.'
          : `Result returned for correction: ${trimmedReason}`,
      };

      const updatedSample = {
        ...currentSample,
        currentStage: nextStage,
        sampleStatus: shouldAdvanceToVerified
          ? getStatusForStage(SAMPLE_STAGES.VERIFIED)
          : currentSample.sampleStatus,
        testResult: updatedTestResult,
        resultStatus: verificationStatus,
        reportDeliveryEligible: isApprove,
        stageHistory: [...existingHistory, historyEntry],
      };

      const nextSamples = currentSamples.map((item, idx) =>
        idx === targetIndex ? updatedSample : item
      );
      persistSamples(nextSamples);

      return {
        success: true,
        sample: updatedSample,
        testResult: updatedTestResult,
        entry: historyEntry,
      };
    },
    [user, belongsToActiveLab, persistSamples]
  );

  const publishReport = useCallback(
    (
      sampleId,
      { patientAccountId = '', patientEmail = '', patientName = '' } = {},
      publisherUser
    ) => {
      const activePublisher = publisherUser || user;
      const currentSamples = samplesRef.current;
      const targetIndex = currentSamples.findIndex(
        (s) => s.sampleId === sampleId
      );

      if (targetIndex === -1) {
        return { success: false, error: 'Sample Not Found' };
      }

      if (!isAuthorizedToPublishReport(activePublisher)) {
        return {
          success: false,
          error: 'Only authorised laboratory staff can publish verified reports.',
        };
      }

      const currentSample = currentSamples[targetIndex];
      if (!belongsToActiveLab(currentSample, activePublisher)) {
        return {
          success: false,
          error: 'Access denied: sample belongs to a different laboratory.',
        };
      }
      if (!isEligibleForReportDelivery(currentSample)) {
        return {
          success: false,
          error:
            'Pending or rejected results must never be delivered as verified reports.',
        };
      }
      if (
        currentSample.reportDelivery?.deliveryStatus ===
        REPORT_DELIVERY_STATUSES.DELIVERED
      ) {
        return {
          success: false,
          error: 'This verified report has already been delivered to a patient.',
        };
      }
      if (
        !canTransitionStage(
          currentSample.currentStage,
          SAMPLE_STAGES.REPORT_DELIVERED
        )
      ) {
        return {
          success: false,
          error: `Cannot publish report from stage "${currentSample.currentStage}". Sample must be at "Verified" stage first.`,
        };
      }

      const normalizedAccountId = String(patientAccountId || '').trim();
      const normalizedEmail = String(patientEmail || '').trim().toLowerCase();

      if (!normalizedAccountId && !normalizedEmail) {
        return {
          success: false,
          error: 'Enter the target patient account ID or email address.',
        };
      }

      const nowIso = new Date().toISOString();
      const publisherName =
        activePublisher?.name || activePublisher?.email || 'Lab Staff';
      const publisherRole = activePublisher?.role || 'Laboratory Staff';

      const reportDelivery = {
        reportStatus: RESULT_VERIFICATION_STATUSES.VERIFIED,
        deliveryStatus: REPORT_DELIVERY_STATUSES.DELIVERED,
        verificationDate: currentSample.testResult?.verifiedAt || nowIso,
        deliveryDate: nowIso,
        patientAccountId: normalizedAccountId,
        patientEmail: normalizedEmail,
        patientName: String(patientName || '').trim(),
        publishedById: activePublisher?.id || 'system',
        publishedByName: publisherName,
        publishedByRole: publisherRole,
      };

      const existingHistory = Array.isArray(currentSample.stageHistory)
        ? currentSample.stageHistory
        : [];

      const updatedSample = {
        ...currentSample,
        currentStage: SAMPLE_STAGES.REPORT_DELIVERED,
        sampleStatus: SAMPLE_STAGES.REPORT_DELIVERED,
        reportDelivery,
        reportDeliveryEligible: true,
        stageHistory: [
          ...existingHistory,
          {
            stage: SAMPLE_STAGES.REPORT_DELIVERED,
            previousStage: currentSample.currentStage,
            timestamp: nowIso,
            staffName: publisherName,
            staffRole: publisherRole,
            note: `Verified report published to patient account (${
              normalizedEmail || normalizedAccountId
            }).`,
          },
        ],
      };

      const nextSamples = currentSamples.map((item, idx) =>
        idx === targetIndex ? updatedSample : item
      );
      persistSamples(nextSamples);

      return { success: true, sample: updatedSample, reportDelivery };
    },
    [user, belongsToActiveLab, persistSamples]
  );

  const value = useMemo(
    () => ({
      samples,
      allSamples,
      mySamples,
      delayedSamples,
      unacknowledgedDelayKeys,
      seenDelayKeys,
      isLoadingSamples,
      addSample,
      updateSample,
      updateSampleStage,
      saveTestResult,
      verifyTestResult,
      publishReport,
      getSampleById,
      getSampleByBarcodeOrId,
      searchSamples,
      refreshSamples,
      checkForDelayedSamples,
      acknowledgeDelayAlert,
    }),
    [
      samples,
      allSamples,
      mySamples,
      delayedSamples,
      unacknowledgedDelayKeys,
      seenDelayKeys,
      isLoadingSamples,
      addSample,
      updateSample,
      updateSampleStage,
      saveTestResult,
      verifyTestResult,
      publishReport,
      getSampleById,
      getSampleByBarcodeOrId,
      searchSamples,
      refreshSamples,
      checkForDelayedSamples,
      acknowledgeDelayAlert,
    ]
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
