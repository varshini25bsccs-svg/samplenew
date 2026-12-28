/**
 * LabLink Authentication Form Validation Utilities
 */

export const MIN_PASSWORD_LENGTH = 8;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(email = '') {
  const trimmed = String(email).trim();

  if (!trimmed) {
    return 'Email address is required.';
  }

  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Enter a valid email address.';
  }

  return '';
}

export function validatePassword(password = '') {
  const value = String(password);

  if (!value) {
    return 'Password is required.';
  }

  if (value.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }

  return '';
}

export function validateConfirmPassword(password = '', confirmPassword = '') {
  const value = String(confirmPassword);

  if (!value) {
    return 'Please confirm your password.';
  }

  if (value !== String(password)) {
    return 'Passwords do not match.';
  }

  return '';
}

export function validateStaffName(staffName = '') {
  const trimmed = String(staffName).trim();

  if (!trimmed) {
    return 'Staff name is required.';
  }

  return '';
}

export function validateStaffRole(staffRole = '') {
  const trimmed = String(staffRole).trim();

  if (!trimmed) {
    return 'Staff role is required.';
  }

  return '';
}

export function validateLoginForm({ email = '', password = '' } = {}) {
  const errors = {};

  const emailError = validateEmail(email);
  if (emailError) {
    errors.email = emailError;
  }

  const passwordError = validatePassword(password);
  if (passwordError) {
    errors.password = passwordError;
  }

  return {
    errors,
    isValid: Object.keys(errors).length === 0,
  };
}

export function validateRegistrationForm({
  staffName = '',
  email = '',
  password = '',
  confirmPassword = '',
  staffRole = '',
} = {}) {
  const errors = {};

  const nameError = validateStaffName(staffName);
  if (nameError) {
    errors.staffName = nameError;
  }

  const emailError = validateEmail(email);
  if (emailError) {
    errors.email = emailError;
  }

  const passwordError = validatePassword(password);
  if (passwordError) {
    errors.password = passwordError;
  }

  const confirmPasswordError = validateConfirmPassword(
    password,
    confirmPassword
  );
  if (confirmPasswordError) {
    errors.confirmPassword = confirmPasswordError;
  }

  const roleError = validateStaffRole(staffRole);
  if (roleError) {
    errors.staffRole = roleError;
  }

  return {
    errors,
    isValid: Object.keys(errors).length === 0,
  };
}
