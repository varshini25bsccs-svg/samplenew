import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import {
  DEFAULT_LAB_ID,
  DEFAULT_LAB_NAME,
} from '../models/sample';
import {
  validateLoginForm,
  validateRegistrationForm,
} from '../utils/validation';

/**
 * Local Demonstration Authentication Context for LabLink.
 *
 * Uses Expo SecureStore (iOS Keychain / Android Keystore) to store account
 * records and the active session, with per-account salted SHA-256 password
 * hashes via Expo Crypto. Note: For production deployment, replace this local
 * demo store with server-side authentication and password hashing.
 */

const ACCOUNTS_INDEX_KEY = 'lablink_staff_index';
const ACCOUNT_KEY_PREFIX = 'lablink_staff_';
const SESSION_KEY = 'lablink_auth_session';

// Fallback in-memory store for platforms where SecureStore is unavailable (e.g. web).
const memoryStorage = new Map();
let secureStoreAvailabilityPromise = null;

async function isSecureStoreAvailable() {
  if (!secureStoreAvailabilityPromise) {
    secureStoreAvailabilityPromise = SecureStore.isAvailableAsync().catch(
      () => false
    );
  }
  return secureStoreAvailabilityPromise;
}

async function getSecureItem(key) {
  const available = await isSecureStoreAvailable();
  if (available) {
    return SecureStore.getItemAsync(key);
  }
  return memoryStorage.has(key) ? memoryStorage.get(key) : null;
}

async function setSecureItem(key, value) {
  const available = await isSecureStoreAvailable();
  if (available) {
    await SecureStore.setItemAsync(key, value);
    return;
  }
  memoryStorage.set(key, value);
}

async function deleteSecureItem(key) {
  const available = await isSecureStoreAvailable();
  if (available) {
    await SecureStore.deleteItemAsync(key);
    return;
  }
  memoryStorage.delete(key);
}

function normalizeEmail(email = '') {
  return String(email).trim().toLowerCase();
}

function bytesToHex(bytes) {
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
    return false;
  }

  let mismatch = 0;
  for (let i = 0; i < a.length; i += 1) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

async function generateSalt() {
  const randomBytes = await Crypto.getRandomBytesAsync(16);
  return bytesToHex(randomBytes);
}

async function hashPassword(password, salt) {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${salt}:${password}`
  );
}

function sanitizeUser(account) {
  if (!account) {
    return null;
  }

  return {
    id: account.id,
    name: account.name,
    email: account.email,
    role: account.role,
    laboratoryId: account.laboratoryId || DEFAULT_LAB_ID,
    laboratoryName: account.laboratoryName || DEFAULT_LAB_NAME,
    createdAt: account.createdAt,
  };
}

function buildAccountKey(id) {
  return `${ACCOUNT_KEY_PREFIX}${id}`;
}

async function readAccountsIndex() {
  try {
    const raw = await getSecureItem(ACCOUNTS_INDEX_KEY);
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

async function writeAccountsIndex(index) {
  await setSecureItem(ACCOUNTS_INDEX_KEY, JSON.stringify(index));
}

async function readAccountById(id) {
  try {
    const raw = await getSecureItem(buildAccountKey(id));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function saveSession(sessionUser) {
  await setSecureItem(SESSION_KEY, JSON.stringify(sessionUser));
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      try {
        const rawSession = await getSecureItem(SESSION_KEY);
        if (!rawSession) {
          return;
        }

        const parsedSession = JSON.parse(rawSession);
        if (!parsedSession || !parsedSession.id || !parsedSession.email) {
          await deleteSecureItem(SESSION_KEY);
          return;
        }

        // Verify the referenced account still exists and refresh session data.
        const storedAccount = await readAccountById(parsedSession.id);
        if (!storedAccount) {
          await deleteSecureItem(SESSION_KEY);
          return;
        }

        const sessionUser = sanitizeUser(storedAccount);
        if (isMounted) {
          setUser(sessionUser);
        }
      } catch {
        // Clear corrupted session entries and fall back to signed-out state.
        try {
          await deleteSecureItem(SESSION_KEY);
        } catch {
          // Ignore cleanup errors.
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const register = useCallback(async (payload = {}) => {
    const { isValid, errors } = validateRegistrationForm(payload);
    if (!isValid) {
      const firstError =
        Object.values(errors)[0] || 'Please check your registration details.';
      return { success: false, error: firstError, errors };
    }

    const normalizedEmail = normalizeEmail(payload.email);

    try {
      const index = await readAccountsIndex();
      if (index[normalizedEmail]) {
        return { success: false, error: 'Email already registered' };
      }

      const id = Crypto.randomUUID();
      const salt = await generateSalt();
      const passwordHash = await hashPassword(payload.password, salt);

      const newAccount = {
        id,
        name: String(payload.staffName).trim(),
        email: normalizedEmail,
        role: String(payload.staffRole).trim(),
        laboratoryId: payload.laboratoryId || DEFAULT_LAB_ID,
        laboratoryName: payload.laboratoryName || DEFAULT_LAB_NAME,
        salt,
        passwordHash,
        createdAt: new Date().toISOString(),
      };

      await setSecureItem(buildAccountKey(id), JSON.stringify(newAccount));
      await writeAccountsIndex({
        ...index,
        [normalizedEmail]: id,
      });

      const sessionUser = sanitizeUser(newAccount);
      await saveSession(sessionUser);
      setUser(sessionUser);

      return { success: true, user: sessionUser };
    } catch {
      return {
        success: false,
        error: 'Unable to create account right now. Please try again.',
      };
    }
  }, []);

  const login = useCallback(async (payload = {}) => {
    const { isValid, errors } = validateLoginForm(payload);
    if (!isValid) {
      return {
        success: false,
        error: 'Invalid login details',
        errors,
      };
    }

    const normalizedEmail = normalizeEmail(payload.email);

    try {
      const index = await readAccountsIndex();
      const accountId = index[normalizedEmail];

      if (!accountId) {
        return { success: false, error: 'Invalid login details' };
      }

      const account = await readAccountById(accountId);
      if (!account || !account.salt || !account.passwordHash) {
        return { success: false, error: 'Invalid login details' };
      }

      const candidateHash = await hashPassword(payload.password, account.salt);
      if (!constantTimeEqual(candidateHash, account.passwordHash)) {
        return { success: false, error: 'Invalid login details' };
      }

      const sessionUser = sanitizeUser(account);
      await saveSession(sessionUser);
      setUser(sessionUser);

      return { success: true, user: sessionUser };
    } catch {
      return {
        success: false,
        error: 'Unable to sign in right now. Please try again.',
      };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await deleteSecureItem(SESSION_KEY);
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      register,
      login,
      logout,
    }),
    [user, isLoading, register, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
}

export default AuthContext;
