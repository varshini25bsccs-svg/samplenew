import {
  createSample,
  isValidSample,
  REQUIRED_SAMPLE_FIELDS,
} from '../src/models/sample';
import { SAMPLE_DATA } from '../src/utils/sampleData';
import {
  validateEmail,
  validateLoginForm,
  validatePassword,
  validateRegistrationForm,
} from '../src/utils/validation';

describe('Sample Validation', () => {
  test('all 6 demonstration samples satisfy isValidSample with 11 required fields', () => {
    expect(SAMPLE_DATA).toHaveLength(6);
    expect(REQUIRED_SAMPLE_FIELDS).toHaveLength(11);

    const ids = new Set();
    const barcodes = new Set();

    for (const sample of SAMPLE_DATA) {
      expect(isValidSample(sample)).toBe(true);
      ids.add(sample.sampleId);
      barcodes.add(sample.barcodeNumber);
    }

    expect(ids.size).toBe(6);
    expect(barcodes.size).toBe(6);
  });

  test('isValidSample rejects missing or blank required fields', () => {
    const valid = createSample({
      sampleId: 'LAB-2026-2001',
      barcodeNumber: '8901234502001',
      patientReference: 'PT-9001 · Test Patient',
      testType: 'CBC',
      collectionDate: '2026-12-28T07:00:00Z',
      receivedDate: '2026-12-28T07:30:00Z',
      expectedCompletionTime: '2026-12-28T13:00:00Z',
    });

    expect(isValidSample(valid)).toBe(true);
    expect(isValidSample(null)).toBe(false);
    expect(isValidSample({ ...valid, sampleId: '   ' })).toBe(false);
    expect(isValidSample({ ...valid, barcodeNumber: '' })).toBe(false);
    expect(isValidSample({ ...valid, patientReference: undefined })).toBe(false);
  });

  test('authentication validation enforces email format, 8+ char password, and matching confirmation', () => {
    expect(validateEmail('bad-email')).toBeTruthy();
    expect(validateEmail('tech@lablink.org')).toBe('');
    expect(validatePassword('1234567')).toBeTruthy();
    expect(validatePassword('12345678')).toBe('');

    expect(
      validateLoginForm({ email: 'bad', password: 'short' }).isValid
    ).toBe(false);
    expect(
      validateLoginForm({ email: 'tech@lablink.org', password: 'password123' })
        .isValid
    ).toBe(true);

    expect(
      validateRegistrationForm({
        staffName: 'Dr. Test',
        email: 'doc@lablink.org',
        password: 'password123',
        confirmPassword: 'differentPassword',
        staffRole: 'Pathologist',
      }).isValid
    ).toBe(false);

    expect(
      validateRegistrationForm({
        staffName: 'Dr. Test',
        email: 'doc@lablink.org',
        password: 'password123',
        confirmPassword: 'password123',
        staffRole: 'Pathologist',
      }).isValid
    ).toBe(true);
  });
});
