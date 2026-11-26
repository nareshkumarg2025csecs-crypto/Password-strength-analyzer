/**
 * Security Analysis Report Generator
 * Wyntrix Innovation OPC Private Limited — Password Security Analyzer
 *
 * PRIVACY INVARIANT:
 * Reports NEVER include, reference, or reconstruct the analyzed password string.
 * Only password length, complexity metrics, findings, recommendations, and
 * timestamp are exported.
 */

const CHECK_LABELS = [
  { key: 'minLength', label: 'Minimum length (12+ characters)' },
  { key: 'hasUpper', label: 'Uppercase letters (A-Z)' },
  { key: 'hasLower', label: 'Lowercase letters (a-z)' },
  { key: 'hasDigit', label: 'Numeric digits (0-9)' },
  { key: 'hasSymbol', label: 'Special symbols (!@#$...)' },
  { key: 'noRepeats', label: 'No repeated characters or blocks' },
  { key: 'noSequences', label: 'No sequential characters or keyboard walks' },
  { key: 'notCommon', label: 'Not in common password / leetspeak dictionary' }
];

/**
 * Build structured summary lists (passed and failed checks) for UI and export.
 */
export function getChecksBreakdown(checks) {
  const passed = [];
  const failed = [];

  for (const item of CHECK_LABELS) {
    if (checks && checks[item.key]) {
      passed.push(item.label);
    } else {
      failed.push(item.label);
    }
  }

  return { passed, failed };
}

/**
 * Format a clean, auditable plain-text (.txt) summary report.
 */
export function formatTextReport(analysis, timestampIso, user) {
  const { passed, failed } = getChecksBreakdown(analysis.checks);
  const generatedAt = timestampIso
    ? new Date(timestampIso).toLocaleString()
    : new Date().toLocaleString();

  const lines = [
    '====================================================================',
    'WYNTRIX INNOVATION OPC PRIVATE LIMITED',
    'Password Strength & Security Awareness Assessment Report',
    '====================================================================',
    `Generated:         ${generatedAt}`,
    `Analyst / User:    ${user?.name || 'Security Analyst'} (${user?.email || 'local-session'})`,
    'Project:           Cyber Security Internship Project · Naresh Kumar G',
    'Privacy Guarantee: Analyzed locally. Password string omitted by design.',
    '',
    '--- SUMMARY METRICS ------------------------------------------------',
    `Strength Score:    ${analysis.score} / 100`,
    `Strength Rating:   ${analysis.rating.label}`,
    `Password Length:   ${analysis.length} characters`,
    `Effective Entropy: ${analysis.effectiveEntropyBits} bits (raw: ${analysis.entropyBits} bits)`,
    `Crack Time Est.:   ${analysis.crackTime.display}`,
    `Estimation Model:  ${analysis.crackTime.modelLabel}`,
    '',
    `--- CHECKS PASSED (${passed.length}) --------------------------------------------`,
    ...(passed.length ? passed.map((c) => `  [PASS] ${c}`) : ['  None']),
    '',
    `--- CHECKS FAILED (${failed.length}) --------------------------------------------`,
    ...(failed.length ? failed.map((c) => `  [FAIL] ${c}`) : ['  None']),
    ''
  ];

  if (analysis.commonCheck?.isCommon || analysis.penalties?.length) {
    lines.push('--- RISK FINDINGS --------------------------------------------------');
    if (analysis.commonCheck?.isCommon) {
      lines.push(
        `  [WARN] Pattern Match (${analysis.commonCheck.matchType}): ${analysis.commonCheck.reason}`
      );
    }
    for (const p of analysis.penalties || []) {
      lines.push(`  [INFO] ${p.message} (-${p.deduction} pts)`);
    }
    lines.push('');
  }

  lines.push('--- PRIORITIZED RECOMMENDATIONS ------------------------------------');
  if (analysis.recommendations?.length) {
    analysis.recommendations.forEach((rec, idx) => {
      lines.push(
        `  ${idx + 1}. [${rec.priority.toUpperCase()}] ${rec.title}`
      );
      lines.push(`     ${rec.description}`);
    });
  } else {
    lines.push('  No immediate remediation actions required.');
  }

  lines.push('');
  lines.push('====================================================================');
  lines.push('End of Report — Wyntrix Password Security Analyzer (Local-Only)');
  lines.push('====================================================================');

  return lines.join('\n');
}

/**
 * Trigger client-side download of the .txt report without any server request.
 */
export function downloadTextReport(analysis, timestampIso, user) {
  if (!analysis || analysis.isEmpty) return;

  const content = formatTextReport(analysis, timestampIso, user);
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const stamp = (timestampIso ? new Date(timestampIso) : new Date())
    .toISOString()
    .slice(0, 19)
    .replace(/[:T]/g, '-');

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `wyntrix-password-report-${stamp}.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Invoke browser print dialog styled via @media print stylesheet for PDF export.
 */
export function printReport() {
  window.print();
}
