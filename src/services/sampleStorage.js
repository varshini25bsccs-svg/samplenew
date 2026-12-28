import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Persistent Sample Records Storage Service for LabLink.
 * Uses AsyncStorage to persist structured diagnostic sample records across
 * app restarts, with safe fallback to in-memory storage if unavailable.
 */

export const SAMPLES_STORAGE_KEY = 'lablink_samples_v1';

const memoryFallback = new Map();

async function readRaw(key) {
  try {
    return await AsyncStorage.getItem(key);
  } catch {
    return memoryFallback.has(key) ? memoryFallback.get(key) : null;
  }
}

async function writeRaw(key, value) {
  try {
    await AsyncStorage.setItem(key, value);
  } catch {
    memoryFallback.set(key, value);
  }
}

/**
 * Loads all persisted sample records.
 * Returns null if the store has never been initialized yet.
 */
export async function loadAllSamples() {
  try {
    const raw = await readRaw(SAMPLES_STORAGE_KEY);
    if (raw === null) {
      return null;
    }

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Persists the complete array of sample records.
 */
export async function saveAllSamples(samples) {
  const safeArray = Array.isArray(samples) ? samples : [];
  await writeRaw(SAMPLES_STORAGE_KEY, JSON.stringify(safeArray));
  return safeArray;
}

/**
 * Filters persisted samples by laboratory and/or staff account association.
 */
export async function getSamplesForScope({ laboratoryId, staffId } = {}) {
  const all = (await loadAllSamples()) || [];
  return all.filter((sample) => {
    if (laboratoryId && sample.laboratoryId && sample.laboratoryId !== laboratoryId) {
      return false;
    }
    if (staffId && sample.createdByStaffId !== staffId) {
      return false;
    }
    return true;
  });
}

/**
 * Adds a new sample record and persists it immediately.
 */
export async function addSampleRecord(sample) {
  const existing = (await loadAllSamples()) || [];
  const next = [sample, ...existing.filter((s) => s.sampleId !== sample.sampleId)];
  await saveAllSamples(next);
  return sample;
}

/**
 * Retrieves a single sample record by Sample ID.
 */
export async function getSampleRecord(sampleId) {
  const existing = (await loadAllSamples()) || [];
  const normalized = String(sampleId || '').trim().toLowerCase();
  return (
    existing.find(
      (s) => String(s.sampleId || '').trim().toLowerCase() === normalized
    ) || null
  );
}

/**
 * Updates an existing sample record (accepts partial object or updater fn).
 */
export async function updateSampleRecord(sampleId, updater) {
  const existing = (await loadAllSamples()) || [];
  const index = existing.findIndex((s) => s.sampleId === sampleId);

  if (index === -1) {
    return null;
  }

  const current = existing[index];
  const updated =
    typeof updater === 'function' ? updater(current) : { ...current, ...updater };

  const next = existing.map((item, idx) => (idx === index ? updated : item));
  await saveAllSamples(next);
  return updated;
}

/**
 * Searches sample records by Sample ID, Barcode Number, Patient Reference,
 * or Test Type, optionally scoped by laboratoryId / staffId.
 */
export async function searchSampleRecords(
  query = '',
  { laboratoryId, staffId } = {}
) {
  const scoped = await getSamplesForScope({ laboratoryId, staffId });
  const normalized = String(query || '').trim().toLowerCase();

  if (!normalized) {
    return scoped;
  }

  return scoped.filter((sample) => {
    const sampleId = String(sample.sampleId || '').toLowerCase();
    const barcodeNumber = String(sample.barcodeNumber || '').toLowerCase();
    const patientReference = String(sample.patientReference || '').toLowerCase();
    const testType = String(sample.testType || '').toLowerCase();

    return (
      sampleId.includes(normalized) ||
      barcodeNumber.includes(normalized) ||
      patientReference.includes(normalized) ||
      testType.includes(normalized)
    );
  });
}

/**
 * Removes a sample record by Sample ID.
 */
export async function deleteSampleRecord(sampleId) {
  const existing = (await loadAllSamples()) || [];
  const next = existing.filter((s) => s.sampleId !== sampleId);
  await saveAllSamples(next);
  return next.length !== existing.length;
}
