/**
 * Authentication Module (Mock Enterprise Auth)
 * Wyntrix Innovation OPC Private Limited — Password Security Analyzer
 *
 * PRIVACY NOTE:
 * Credentials entered on the login form are validated purely in-memory for
 * this demonstration build. The login password is never stored or logged.
 */

const SESSION_KEY = 'wyntrix_psa_session_v1';

/**
 * Demo credentials displayed as helper text on the Sign In screen.
 * Replace or remove when integrating a real authentication backend.
 */
export const DEMO_CREDENTIALS = {
  email: 'intern@wyntrix.com',
  password: 'Wyntrix@2026',
  displayName: 'Naresh Kumar G',
  initials: 'NK',
  role: 'Cyber Security Intern'
};

/**
 * Basic RFC-like email format check for inline form validation.
 */
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

/**
 * Authenticate a user asynchronously.
 *
 * =========================================================================
 * INTEGRATION POINT — REAL AUTHENTICATION
 * Replace the mock check below with a `fetch('/api/auth/login', ...)` call
 * to your identity provider (OIDC, SAML SSO, Auth0, or corporate API),
 * returning { ok: true, user: { name, email, initials, role } } on success
 * or { ok: false, error: '...' } on failure. Never log raw passwords.
 * =========================================================================
 */
export async function authenticate({ email, password, rememberMe }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const rawPassword = String(password || '');

  // Simulated short network latency for realistic button loading state
  await new Promise((resolve) => setTimeout(resolve, 420));

  if (!isValidEmail(normalizedEmail)) {
    return { ok: false, field: 'email', error: 'Enter a valid corporate email address.' };
  }

  if (rawPassword.length === 0) {
    return { ok: false, field: 'password', error: 'Enter your password to continue.' };
  }

  const isDemoMatch =
    normalizedEmail === DEMO_CREDENTIALS.email &&
    rawPassword === DEMO_CREDENTIALS.password;

  if (!isDemoMatch) {
    return {
      ok: false,
      field: 'form',
      error: 'Invalid credentials. Use the demo credentials listed below to sign in.'
    };
  }

  const user = {
    name: DEMO_CREDENTIALS.displayName,
    email: DEMO_CREDENTIALS.email,
    initials: DEMO_CREDENTIALS.initials,
    role: DEMO_CREDENTIALS.role,
    signedInAt: new Date().toISOString()
  };

  saveSession(user, rememberMe);
  return { ok: true, user };
}

/**
 * Persist non-sensitive user profile metadata (never credentials).
 */
export function saveSession(user, rememberMe) {
  try {
    const payload = JSON.stringify(user);
    if (rememberMe) {
      window.localStorage.setItem(SESSION_KEY, payload);
      window.sessionStorage.removeItem(SESSION_KEY);
    } else {
      window.sessionStorage.setItem(SESSION_KEY, payload);
      window.localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Storage may be unavailable in strict private browsing; ignore gracefully.
  }
}

/**
 * Restore an active session if present.
 */
export function getStoredSession() {
  try {
    const raw =
      window.sessionStorage.getItem(SESSION_KEY) ||
      window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.email && parsed.initials) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Clear session metadata on logout.
 */
export function clearSession() {
  try {
    window.sessionStorage.removeItem(SESSION_KEY);
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage access errors
  }
}
