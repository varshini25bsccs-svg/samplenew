import {
  isAuthorizedReviewer,
  isEligibleForReportDelivery,
  RESULT_VERIFICATION_STATUSES,
} from '../src/models/sample';

describe('Result Verification Rules', () => {
  test('only authorised reviewers can approve or return results', () => {
    expect(isAuthorizedReviewer({ role: 'Pathologist' })).toBe(true);
    expect(isAuthorizedReviewer({ role: 'Admin' })).toBe(true);
    expect(isAuthorizedReviewer({ role: 'Lab Technician' })).toBe(true);
    expect(isAuthorizedReviewer({ role: 'Phlebotomist' })).toBe(false);
    expect(isAuthorizedReviewer({ role: 'Patient' })).toBe(false);
    expect(isAuthorizedReviewer({ role: 'Courier' })).toBe(false);
  });

  test('only Verified results are eligible for patient report delivery', () => {
    expect(isEligibleForReportDelivery({})).toBe(false);
    expect(
      isEligibleForReportDelivery({
        testResult: {
          verificationStatus: RESULT_VERIFICATION_STATUSES.PENDING,
        },
      })
    ).toBe(false);
    expect(
      isEligibleForReportDelivery({
        testResult: {
          verificationStatus: RESULT_VERIFICATION_STATUSES.RETURNED,
        },
      })
    ).toBe(false);
    expect(
      isEligibleForReportDelivery({
        testResult: {
          verificationStatus: RESULT_VERIFICATION_STATUSES.REJECTED,
        },
      })
    ).toBe(false);
    expect(
      isEligibleForReportDelivery({
        testResult: {
          verificationStatus: RESULT_VERIFICATION_STATUSES.VERIFIED,
        },
      })
    ).toBe(true);
  });
});
