/**
 * Application UI Controller
 * Wyntrix Innovation OPC Private Limited — Password Security Analyzer
 *
 * Coordinates Login, Navigation, Real-Time Analyzer, Security Awareness Tips,
 * Recommendations Detail, Reports, and strict in-memory password clearing.
 */

import { authenticate, clearSession, DEMO_CREDENTIALS, getStoredSession, isValidEmail } from './auth.js';
import { analyzePassword } from './analyzer.js';
import { downloadTextReport, getChecksBreakdown, printReport } from './report.js';

/* =========================================================================
   APPLICATION STATE (Password is never persisted; wiped on Clear/Logout/Unload)
   ========================================================================= */
const state = {
  user: null,
  activeView: 'analyzer',
  activeTipCategory: 'creating',
  latestAnalysis: null,
  latestTimestamp: null
};

/* =========================================================================
   MONOCHROME LINE ICONS (1.5px stroke, Lucide-style)
   ========================================================================= */
const ICONS = {
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12" /></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>',
  'alert-triangle': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>',
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>',
  maximize: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9" /><polyline points="9 21 3 21 3 15" /><line x1="21" y1="3" x2="14" y2="10" /><line x1="3" y1="21" x2="10" y2="14" /></svg>',
  type: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 7 4 4 20 4 20 7" /><line x1="9" y1="20" x2="15" y2="20" /><line x1="12" y1="4" x2="12" y2="20" /></svg>',
  hash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="9" x2="20" y2="9" /><line x1="4" y1="15" x2="20" y2="15" /><line x1="10" y1="3" x2="8" y2="21" /><line x1="16" y1="3" x2="14" y2="21" /></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>',
  repeat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><polyline points="7 23 3 19 7 15" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></svg>',
  'arrow-right': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>',
  'check-circle': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>',
  key: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="5.5" /><path d="m21 2-9.6 9.6" /><path d="m15.5 7.5 3 3L22 7l-3-3" /></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" /></svg>',
  smartphone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" /><line x1="12" y1="18" x2="12.01" y2="18" /></svg>'
};

/* =========================================================================
   CATEGORIZED SECURITY AWARENESS TIPS DATA
   ========================================================================= */
const AWARENESS_TIPS = {
  creating: [
    {
      icon: 'key',
      title: 'Prefer four-word random passphrases',
      body: 'Combine four or more unrelated dictionary words separated by symbols or spaces. High overall length resists brute-force attacks while remaining memorable without writing passwords down.'
    },
    {
      icon: 'maximize',
      title: 'Target 14+ characters on critical accounts',
      body: 'Every extra character multiplies the search space exponentially. Use at least 14 to 16 characters for email, banking, cloud consoles, and password manager master vaults.'
    },
    {
      icon: 'alert-triangle',
      title: 'Avoid predictable leetspeak patterns',
      body: 'Replacing "a" with "@" or appending "2026!" does not fool modern cracking rulesets. Attackers automatically apply common substitution tables before testing random combinations.'
    }
  ],
  managers: [
    {
      icon: 'lock',
      title: 'Eliminate password reuse everywhere',
      body: 'Credential stuffing replays leaked email-and-password pairs across thousands of services. A password manager lets you generate a distinct 20-character credential for every single login.'
    },
    {
      icon: 'shield',
      title: 'Guard your master password offline',
      body: 'Memorize a strong, unique passphrase solely for your vault and never reuse it anywhere else. Store a sealed emergency recovery kit in a secure physical location.'
    },
    {
      icon: 'check-circle',
      title: 'Audit weak and breached vault entries',
      body: 'Review your vault security dashboard quarterly to rotate legacy passwords, remove duplicate accounts, and replace any credentials flagged in public breach corpuses.'
    }
  ],
  mfa: [
    {
      icon: 'smartphone',
      title: 'Choose authenticator apps or hardware keys',
      body: 'Time-based one-time passwords (TOTP) and FIDO2 hardware keys protect against SIM-swapping attacks. Prefer passkeys or hardware security keys on high-privilege admin accounts.'
    },
    {
      icon: 'alert-triangle',
      title: 'Watch out for MFA prompt fatigue',
      body: 'Never approve an unexpected push notification that you did not initiate moments earlier. Report unsolicited MFA prompts immediately and rotate your account password.'
    },
    {
      icon: 'key',
      title: 'Secure backup recovery codes properly',
      body: 'Store single-use MFA recovery codes in an encrypted vault or printed safe—not in unencrypted cloud notes or email drafts. Treat backup codes with the same sensitivity as your password.'
    }
  ],
  phishing: [
    {
      icon: 'mail',
      title: 'Inspect the exact domain before signing in',
      body: 'Lookalike domains often swap letters or append words like "-login" or "-support". Rely on your password manager auto-fill—it will refuse to populate credentials on spoofed origins.'
    },
    {
      icon: 'shield',
      title: 'Verify urgent credential requests out-of-band',
      body: 'Attackers create artificial urgency around account suspension, payroll changes, or executive requests. Confirm sensitive requests through an established internal channel before acting.'
    },
    {
      icon: 'search',
      title: 'Never enter passwords from email links',
      body: 'When notified of an account issue, navigate to the service manually via bookmarks rather than clicking embedded links. This neutralizes cloned login pages harvesting session tokens.'
    }
  ],
  sharing: [
    {
      icon: 'share',
      title: 'Never send passwords over chat or email',
      body: 'Messaging threads and email inboxes retain plaintext history indefinitely and widen exposure if an account is compromised. Use an encrypted vault share or ephemeral secret link instead.'
    },
    {
      icon: 'lock',
      title: 'Use role-based access instead of shared logins',
      body: 'Shared team credentials destroy auditability and make offboarding risky. Provision individual accounts with least-privilege permissions whenever a platform supports multi-user access.'
    },
    {
      icon: 'repeat',
      title: 'Rotate temporary credentials immediately',
      body: 'Whenever onboarding, support escalation, or vendor troubleshooting requires temporary access, expire and rotate the secret as soon as the session concludes.'
    }
  ]
};

/* =========================================================================
   DOM REFERENCES
   ========================================================================= */
const els = {
  // Screens
  loginScreen: document.getElementById('login-screen'),
  appShell: document.getElementById('app-shell'),

  // Login form
  loginForm: document.getElementById('login-form'),
  loginEmail: document.getElementById('login-email'),
  loginPassword: document.getElementById('login-password'),
  loginRemember: document.getElementById('login-remember'),
  loginTogglePw: document.getElementById('login-toggle-password'),
  loginSubmitBtn: document.getElementById('login-submit-btn'),
  loginEmailError: document.getElementById('login-email-error'),
  loginPasswordError: document.getElementById('login-password-error'),
  loginFormError: document.getElementById('login-form-error'),
  loginFormInfo: document.getElementById('login-form-info'),
  forgotPwBtn: document.getElementById('forgot-password-btn'),
  fillDemoBtn: document.getElementById('fill-demo-btn'),

  // Navbar & Sidebar
  mobileMenuBtn: document.getElementById('mobile-menu-btn'),
  sidebar: document.getElementById('app-sidebar'),
  sidebarBackdrop: document.getElementById('sidebar-backdrop'),
  navItems: document.querySelectorAll('.nav-item'),
  userMenuBtn: document.getElementById('user-menu-btn'),
  userDropdown: document.getElementById('user-dropdown'),
  userInitials: document.getElementById('user-initials'),
  userDisplayName: document.getElementById('user-display-name'),
  dropdownUserName: document.getElementById('dropdown-user-name'),
  dropdownUserEmail: document.getElementById('dropdown-user-email'),
  dropdownUserRole: document.getElementById('dropdown-user-role'),
  logoutBtn: document.getElementById('logout-btn'),

  // Analyzer View
  analyzerInput: document.getElementById('analyzer-password-input'),
  analyzerToggleBtn: document.getElementById('analyzer-toggle-visibility'),
  analyzerClearBtn: document.getElementById('analyzer-clear-btn'),
  charCounter: document.getElementById('char-counter'),
  analyzerEmpty: document.getElementById('analyzer-empty-state'),
  analyzerResults: document.getElementById('analyzer-active-results'),
  scoreValue: document.getElementById('score-value'),
  ratingChip: document.getElementById('rating-chip'),
  strengthMeter: document.getElementById('strength-meter'),
  crackTimeValue: document.getElementById('crack-time-value'),
  crackTimeModel: document.getElementById('crack-time-model'),
  entropyValue: document.getElementById('entropy-value'),
  complexityChecklist: document.getElementById('complexity-checklist'),
  commonCheckCard: document.getElementById('common-check-card'),
  commonCheckIcon: document.getElementById('common-check-icon'),
  commonCheckStatus: document.getElementById('common-check-status'),
  commonCheckDetail: document.getElementById('common-check-detail'),
  analyzerRecsList: document.getElementById('analyzer-recs-list'),
  gotoReportBtn: document.getElementById('goto-report-btn'),
  viewAllRecsBtn: document.getElementById('view-all-recs-btn'),

  // Recommendations Detail View
  recsDetailContainer: document.getElementById('recommendations-detail-container'),

  // Tips View
  tipTabs: document.querySelectorAll('.tip-tab'),
  tipsGrid: document.getElementById('tips-grid'),

  // Reports View
  downloadTxtBtn: document.getElementById('download-txt-btn'),
  printPdfBtn: document.getElementById('print-pdf-btn'),
  reportEmptyState: document.getElementById('report-empty-state'),
  reportSheet: document.getElementById('report-sheet'),
  reportTimestamp: document.getElementById('report-timestamp'),
  reportAnalyst: document.getElementById('report-analyst'),
  reportScore: document.getElementById('report-score'),
  reportRating: document.getElementById('report-rating'),
  reportLength: document.getElementById('report-length'),
  reportCrackTime: document.getElementById('report-crack-time'),
  reportPassedCount: document.getElementById('report-passed-count'),
  reportFailedCount: document.getElementById('report-failed-count'),
  reportPassedList: document.getElementById('report-passed-list'),
  reportFailedList: document.getElementById('report-failed-list'),
  reportFindingsBlock: document.getElementById('report-findings-block'),
  reportFindingsList: document.getElementById('report-findings-list'),
  reportRecsList: document.getElementById('report-recs-list')
};

/* =========================================================================
   PRIVACY & MEMORY WIPE HELPERS
   ========================================================================= */
function wipeSensitiveMemory() {
  if (els.analyzerInput) {
    els.analyzerInput.value = '';
    els.analyzerInput.type = 'password';
  }
  if (els.loginPassword) {
    els.loginPassword.value = '';
    els.loginPassword.type = 'password';
  }
  syncVisibilityToggle(els.analyzerToggleBtn, false, true);
  syncVisibilityToggle(els.loginTogglePw, false, false);

  state.latestAnalysis = null;
  state.latestTimestamp = null;
  renderAnalyzerEmpty();
  renderRecommendationsView();
  renderReportView();
}

function syncVisibilityToggle(button, isVisible, withLabel) {
  if (!button) return;
  button.setAttribute('aria-pressed', String(isVisible));
  button.setAttribute('aria-label', isVisible ? 'Hide password' : 'Show password');
  const eye = button.querySelector('.icon-eye');
  const eyeOff = button.querySelector('.icon-eye-off');
  if (eye) eye.hidden = isVisible;
  if (eyeOff) eyeOff.hidden = !isVisible;
  if (withLabel) {
    const label = button.querySelector('.btn-text-label');
    if (label) label.textContent = isVisible ? 'Hide' : 'Show';
  }
}

/* =========================================================================
   SCREEN & VIEW NAVIGATION
   ========================================================================= */
function showAppForUser(user) {
  state.user = user;
  els.userInitials.textContent = user.initials || 'NK';
  els.userDisplayName.textContent = user.name;
  els.dropdownUserName.textContent = user.name;
  els.dropdownUserEmail.textContent = user.email;
  els.dropdownUserRole.textContent = user.role || 'Security Analyst';

  els.loginScreen.hidden = true;
  els.appShell.hidden = false;
  switchView('analyzer');
}

function showLoginScreen() {
  wipeSensitiveMemory();
  clearSession();
  state.user = null;
  els.appShell.hidden = true;
  els.loginScreen.hidden = false;
  closeUserDropdown();
  closeMobileSidebar();
}

function switchView(viewName) {
  state.activeView = viewName;

  els.navItems.forEach((btn) => {
    const active = btn.dataset.view === viewName;
    btn.classList.toggle('is-active', active);
    if (active) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });

  document.querySelectorAll('.view-section').forEach((sec) => {
    const isTarget = sec.id === `view-${viewName}`;
    sec.hidden = !isTarget;
    sec.classList.toggle('is-active', isTarget);
  });

  if (viewName === 'recommendations') renderRecommendationsView();
  if (viewName === 'tips') renderTipsGrid(state.activeTipCategory);
  if (viewName === 'reports') renderReportView();

  closeMobileSidebar();
}

function openMobileSidebar() {
  els.sidebar.classList.add('is-open');
  els.sidebarBackdrop.hidden = false;
  els.mobileMenuBtn.setAttribute('aria-expanded', 'true');
}

function closeMobileSidebar() {
  els.sidebar.classList.remove('is-open');
  els.sidebarBackdrop.hidden = true;
  els.mobileMenuBtn.setAttribute('aria-expanded', 'false');
}

function closeUserDropdown() {
  els.userDropdown.hidden = true;
  els.userMenuBtn.setAttribute('aria-expanded', 'false');
}

/* =========================================================================
   LOGIN HANDLERS
   ========================================================================= */
function clearLoginErrors() {
  els.loginEmailError.hidden = true;
  els.loginEmailError.textContent = '';
  els.loginPasswordError.hidden = true;
  els.loginPasswordError.textContent = '';
  els.loginFormError.hidden = true;
  els.loginFormError.textContent = '';
  els.loginFormInfo.hidden = true;
  els.loginFormInfo.textContent = '';
  els.loginEmail.classList.remove('is-invalid');
  els.loginPassword.classList.remove('is-invalid');
}

function setLoginLoading(loading) {
  const spinner = els.loginSubmitBtn.querySelector('.btn-spinner');
  const label = els.loginSubmitBtn.querySelector('.btn-label');
  els.loginSubmitBtn.disabled = loading;
  if (spinner) spinner.hidden = !loading;
  if (label) label.textContent = loading ? 'Signing in...' : 'Sign In';
}

function setupLoginEvents() {
  els.loginTogglePw.addEventListener('click', () => {
    const nextVisible = els.loginPassword.type === 'password';
    els.loginPassword.type = nextVisible ? 'text' : 'password';
    syncVisibilityToggle(els.loginTogglePw, nextVisible, false);
  });

  els.fillDemoBtn.addEventListener('click', () => {
    clearLoginErrors();
    els.loginEmail.value = DEMO_CREDENTIALS.email;
    els.loginPassword.value = DEMO_CREDENTIALS.password;
    els.loginEmail.focus();
  });

  els.forgotPwBtn.addEventListener('click', () => {
    clearLoginErrors();
    els.loginFormInfo.textContent =
      'This local build uses demo authentication. Use intern@wyntrix.com / Wyntrix@2026 or contact your Wyntrix administrator in production.';
    els.loginFormInfo.hidden = false;
  });

  els.loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearLoginErrors();

    const email = els.loginEmail.value.trim();
    const password = els.loginPassword.value;
    const rememberMe = els.loginRemember.checked;

    let hasClientError = false;
    if (!isValidEmail(email)) {
      els.loginEmailError.textContent = 'Enter a valid corporate email address.';
      els.loginEmailError.hidden = false;
      els.loginEmail.classList.add('is-invalid');
      hasClientError = true;
    }
    if (!password) {
      els.loginPasswordError.textContent = 'Password is required.';
      els.loginPasswordError.hidden = false;
      els.loginPassword.classList.add('is-invalid');
      hasClientError = true;
    }
    if (hasClientError) return;

    setLoginLoading(true);
    try {
      const result = await authenticate({ email, password, rememberMe });
      if (!result.ok) {
        if (result.field === 'email') {
          els.loginEmailError.textContent = result.error;
          els.loginEmailError.hidden = false;
          els.loginEmail.classList.add('is-invalid');
        } else if (result.field === 'password') {
          els.loginPasswordError.textContent = result.error;
          els.loginPasswordError.hidden = false;
          els.loginPassword.classList.add('is-invalid');
        } else {
          els.loginFormError.textContent = result.error;
          els.loginFormError.hidden = false;
        }
        return;
      }

      // Clear password field immediately after authentication succeeds
      els.loginPassword.value = '';
      els.loginPassword.type = 'password';
      syncVisibilityToggle(els.loginTogglePw, false, false);
      showAppForUser(result.user);
    } finally {
      setLoginLoading(false);
    }
  });
}

/* =========================================================================
   ANALYZER RENDERING
   ========================================================================= */
function renderAnalyzerEmpty() {
  els.charCounter.textContent = '0 chars';
  els.analyzerClearBtn.disabled = true;
  els.gotoReportBtn.disabled = true;
  els.analyzerEmpty.hidden = false;
  els.analyzerResults.hidden = true;

  // Reset Common Password Check card to neutral state
  els.commonCheckCard.classList.remove('is-warning', 'is-safe');
  els.commonCheckCard.classList.add('is-neutral');
  els.commonCheckIcon.innerHTML = ICONS.search;
  els.commonCheckStatus.textContent =
    'Waiting for input to screen 550+ leaked patterns, keyboard walks, and leetspeak variants.';
  els.commonCheckDetail.hidden = true;
  els.commonCheckDetail.textContent = '';

  // Reset Recommendations card
  els.analyzerRecsList.innerHTML =
    '<p class="recs-empty-text">Actionable, prioritized improvements will appear here as you test a password.</p>';
}

function getSemanticBarColor(colorGroup) {
  if (colorGroup === 'success') return 'var(--color-status-success)';
  if (colorGroup === 'warning') return 'var(--color-status-warning)';
  return 'var(--color-status-danger)';
}

function renderSegmentedMeter(score, colorGroup) {
  const segments = els.strengthMeter.querySelectorAll('.meter-fill');
  const activeColor = getSemanticBarColor(colorGroup);
  const activeSegments = Math.max(1, Math.ceil((score / 100) * 5));

  els.strengthMeter.setAttribute('aria-valuenow', String(score));

  segments.forEach((fill, idx) => {
    if (score === 0) {
      fill.style.width = '0%';
      fill.style.backgroundColor = activeColor;
    } else if (idx < activeSegments) {
      fill.style.width = '100%';
      fill.style.backgroundColor = activeColor;
    } else {
      fill.style.width = '0%';
    }
  });
}

function renderAnalyzerResults(analysis) {
  els.charCounter.textContent = `${analysis.length} ${analysis.length === 1 ? 'char' : 'chars'}`;
  els.analyzerClearBtn.disabled = false;
  els.gotoReportBtn.disabled = false;
  els.analyzerEmpty.hidden = true;
  els.analyzerResults.hidden = false;

  // Score & rating chip
  els.scoreValue.textContent = String(analysis.score);
  els.ratingChip.textContent = analysis.rating.label;
  els.ratingChip.className = `rating-chip rating-${analysis.rating.tier}`;

  // Segmented meter
  renderSegmentedMeter(analysis.score, analysis.rating.colorGroup);

  // Crack time & entropy
  els.crackTimeValue.textContent = analysis.crackTime.display;
  els.crackTimeModel.textContent = analysis.crackTime.modelLabel;
  els.entropyValue.textContent = `${analysis.effectiveEntropyBits} bits`;

  // Checklist
  const checkItems = els.complexityChecklist.querySelectorAll('.check-item');
  checkItems.forEach((item) => {
    const key = item.dataset.check;
    const passed = Boolean(analysis.checks[key]);
    item.classList.toggle('is-pass', passed);
    item.classList.toggle('is-fail', !passed);
    const iconBox = item.querySelector('.check-icon');
    if (iconBox) {
      iconBox.innerHTML = passed ? ICONS.check : ICONS.x;
    }
  });

  // Common Password Check Card
  els.commonCheckCard.classList.remove('is-neutral', 'is-warning', 'is-safe');
  if (analysis.commonCheck.isCommon) {
    els.commonCheckCard.classList.add('is-warning');
    els.commonCheckIcon.innerHTML = ICONS['alert-triangle'];
    els.commonCheckStatus.textContent = analysis.commonCheck.reason;
    els.commonCheckDetail.textContent = `Matched pattern (${analysis.commonCheck.matchType}): "${analysis.commonCheck.matchedPattern}"`;
    els.commonCheckDetail.hidden = false;
  } else {
    els.commonCheckCard.classList.add('is-safe');
    els.commonCheckIcon.innerHTML = ICONS['check-circle'];
    els.commonCheckStatus.textContent =
      'No match found in the built-in common password, leetspeak, or keyboard walk dictionary.';
    els.commonCheckDetail.hidden = true;
    els.commonCheckDetail.textContent = '';
  }

  // Recommendations Card (top 4 in sidebar card)
  const visibleRecs = analysis.recommendations.slice(0, 4);
  els.analyzerRecsList.innerHTML = visibleRecs
    .map(
      (rec) => `
      <div class="rec-item">
        <span class="rec-item-icon priority-${rec.priority}" aria-hidden="true">
          ${ICONS[rec.icon] || ICONS.shield}
        </span>
        <div>
          <p class="rec-item-title">${escapeHtml(rec.title)}</p>
          <p class="rec-item-desc">${escapeHtml(rec.description)}</p>
        </div>
      </div>
    `
    )
    .join('');
}

function handlePasswordInput() {
  const value = els.analyzerInput.value;
  if (!value) {
    state.latestAnalysis = null;
    state.latestTimestamp = null;
    renderAnalyzerEmpty();
    return;
  }

  const analysis = analyzePassword(value);
  state.latestAnalysis = analysis;
  state.latestTimestamp = new Date().toISOString();
  renderAnalyzerResults(analysis);
}

/* =========================================================================
   RECOMMENDATIONS DETAIL VIEW
   ========================================================================= */
function renderRecommendationsView() {
  const analysis = state.latestAnalysis;
  if (!analysis || analysis.isEmpty) {
    els.recsDetailContainer.innerHTML = `
      <article class="card card-stagger">
        <h2 class="card-title">Evaluate a password to receive tailored fixes</h2>
        <p class="card-description" style="margin-top:8px;">
          Once you analyze a password, prioritized fixes and structural penalties appear here without storing the password string.
        </p>
        <div style="margin-top:20px;">
          <button type="button" class="btn-primary-orange" id="recs-go-analyzer">Open Password Analyzer</button>
        </div>
      </article>
      <article class="card card-stagger">
        <h2 class="card-title">Enterprise Passphrase Baseline</h2>
        <ul class="report-list" style="margin-top:12px;">
          <li>Use 14–16+ characters across random words or generator output.</li>
          <li>Eliminate keyboard walks, repeated characters, and recent years.</li>
          <li>Pair unique credentials with hardware keys or TOTP MFA.</li>
        </ul>
      </article>
    `;
    const btn = document.getElementById('recs-go-analyzer');
    if (btn) btn.addEventListener('click', () => switchView('analyzer'));
    return;
  }

  const recsHtml = analysis.recommendations
    .map(
      (rec) => `
      <article class="card card-stagger">
        <div class="card-header-row-compact">
          <div style="display:flex;align-items:center;gap:10px;">
            <span class="rec-item-icon priority-${rec.priority}" aria-hidden="true">
              ${ICONS[rec.icon] || ICONS.shield}
            </span>
            <h2 class="card-title" style="font-size:1rem;">${escapeHtml(rec.title)}</h2>
          </div>
          <span class="priority-badge priority-${rec.priority}">${escapeHtml(rec.priority)}</span>
        </div>
        <p class="card-description">${escapeHtml(rec.description)}</p>
      </article>
    `
    )
    .join('');

  const penaltiesHtml = analysis.penalties.length
    ? `
      <article class="card card-stagger" style="grid-column: 1 / -1;">
        <h2 class="card-title">Detected Structural Penalties</h2>
        <ul class="report-list" style="margin-top:12px;">
          ${analysis.penalties
            .map(
              (p) =>
                `<li>${escapeHtml(p.message)} <strong>(-${p.deduction} pts)</strong></li>`
            )
            .join('')}
        </ul>
      </article>
    `
    : '';

  els.recsDetailContainer.innerHTML = recsHtml + penaltiesHtml;
}

/* =========================================================================
   AWARENESS TIPS VIEW
   ========================================================================= */
function renderTipsGrid(category) {
  state.activeTipCategory = category;

  els.tipTabs.forEach((tab) => {
    const active = tab.dataset.category === category;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
  });

  const items = AWARENESS_TIPS[category] || [];
  els.tipsGrid.innerHTML = items
    .map(
      (tip) => `
      <article class="card card-stagger tip-card">
        <div class="tip-card-icon" aria-hidden="true">
          ${ICONS[tip.icon] || ICONS.shield}
        </div>
        <h2 class="tip-card-title">${escapeHtml(tip.title)}</h2>
        <p class="tip-card-body">${escapeHtml(tip.body)}</p>
      </article>
    `
    )
    .join('');
}

/* =========================================================================
   REPORTS VIEW
   ========================================================================= */
function renderReportView() {
  const analysis = state.latestAnalysis;
  const hasAnalysis = Boolean(analysis && !analysis.isEmpty);

  els.downloadTxtBtn.disabled = !hasAnalysis;
  els.printPdfBtn.disabled = !hasAnalysis;
  els.reportEmptyState.hidden = hasAnalysis;
  els.reportSheet.hidden = !hasAnalysis;

  if (!hasAnalysis) return;

  const { passed, failed } = getChecksBreakdown(analysis.checks);

  els.reportTimestamp.textContent = `Generated: ${new Date(state.latestTimestamp).toLocaleString()}`;
  els.reportAnalyst.textContent = `Analyst: ${state.user?.name || 'Naresh Kumar G'}`;
  els.reportScore.textContent = `${analysis.score} / 100`;
  els.reportRating.textContent = analysis.rating.label;
  els.reportLength.textContent = `${analysis.length} chars`;
  els.reportCrackTime.textContent = analysis.crackTime.display;

  els.reportPassedCount.textContent = String(passed.length);
  els.reportFailedCount.textContent = String(failed.length);

  els.reportPassedList.innerHTML = passed.length
    ? passed.map((label) => `<li>${escapeHtml(label)}</li>`).join('')
    : '<li>None</li>';

  els.reportFailedList.innerHTML = failed.length
    ? failed.map((label) => `<li>${escapeHtml(label)}</li>`).join('')
    : '<li>None — all complexity criteria satisfied</li>';

  const findings = [];
  if (analysis.commonCheck.isCommon) {
    findings.push(
      `Common pattern (${analysis.commonCheck.matchType}): ${analysis.commonCheck.reason}`
    );
  }
  for (const p of analysis.penalties) {
    findings.push(`${p.message} (-${p.deduction} pts)`);
  }

  els.reportFindingsBlock.hidden = findings.length === 0;
  els.reportFindingsList.innerHTML = findings
    .map((f) => `<li>${escapeHtml(f)}</li>`)
    .join('');

  els.reportRecsList.innerHTML = analysis.recommendations
    .map(
      (rec) => `
      <li>
        <strong>[${escapeHtml(rec.priority.toUpperCase())}] ${escapeHtml(rec.title)}</strong>
        <span>${escapeHtml(rec.description)}</span>
      </li>
    `
    )
    .join('');
}

/* =========================================================================
   UTILITIES & APP INITIALIZATION
   ========================================================================= */
function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function setupAppEvents() {
  // Sidebar & quick navigation
  els.navItems.forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  document.querySelectorAll('[data-nav-target]').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.navTarget));
  });

  els.gotoReportBtn.addEventListener('click', () => switchView('reports'));
  els.viewAllRecsBtn.addEventListener('click', () => switchView('recommendations'));

  // Mobile sidebar drawer
  els.mobileMenuBtn.addEventListener('click', () => {
    const isOpen = els.sidebar.classList.contains('is-open');
    if (isOpen) closeMobileSidebar();
    else openMobileSidebar();
  });
  els.sidebarBackdrop.addEventListener('click', closeMobileSidebar);

  // User dropdown & Logout
  els.userMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const nextHidden = !els.userDropdown.hidden;
    els.userDropdown.hidden = nextHidden;
    els.userMenuBtn.setAttribute('aria-expanded', String(!nextHidden));
  });

  document.addEventListener('click', (e) => {
    if (!els.userDropdown.hidden && !e.target.closest('.user-menu-wrapper')) {
      closeUserDropdown();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeUserDropdown();
      closeMobileSidebar();
    }
  });

  els.logoutBtn.addEventListener('click', showLoginScreen);

  // Analyzer controls
  els.analyzerInput.addEventListener('input', handlePasswordInput);

  els.analyzerToggleBtn.addEventListener('click', () => {
    const nextVisible = els.analyzerInput.type === 'password';
    els.analyzerInput.type = nextVisible ? 'text' : 'password';
    syncVisibilityToggle(els.analyzerToggleBtn, nextVisible, true);
  });

  els.analyzerClearBtn.addEventListener('click', () => {
    wipeSensitiveMemory();
    els.analyzerInput.focus();
  });

  // Awareness category tabs
  els.tipTabs.forEach((tab) => {
    tab.addEventListener('click', () => renderTipsGrid(tab.dataset.category));
  });

  // Reports export
  els.downloadTxtBtn.addEventListener('click', () => {
    downloadTextReport(state.latestAnalysis, state.latestTimestamp, state.user);
  });
  els.printPdfBtn.addEventListener('click', () => {
    printReport();
  });

  // Wipe password from input and memory on page unload / pagehide
  window.addEventListener('beforeunload', wipeSensitiveMemory);
  window.addEventListener('pagehide', wipeSensitiveMemory);
}

function init() {
  setupLoginEvents();
  setupAppEvents();
  renderTipsGrid(state.activeTipCategory);

  const existingSession = getStoredSession();
  if (existingSession) {
    showAppForUser(existingSession);
  }
}

init();
