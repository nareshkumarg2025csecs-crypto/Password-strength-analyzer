/**
 * Unit tests for Password Strength Analyzer engine
 * Run with: node tests/analyzer.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { COMMON_PASSWORDS, COMMON_PASSWORD_SET } from '../js/commonPasswords.js';
import { analyzePassword, getRatingForScore } from '../js/analyzer.js';

test('Common passwords dictionary has 500+ entries', () => {
  assert.ok(
    COMMON_PASSWORDS.length >= 500,
    `Expected at least 500 entries, got ${COMMON_PASSWORDS.length}`
  );
  assert.ok(COMMON_PASSWORD_SET.size >= 500, 'Expected at least 500 unique entries');
});

test('Empty input returns empty state with zero score', () => {
  const res = analyzePassword('');
  assert.equal(res.isEmpty, true);
  assert.equal(res.score, 0);
  assert.equal(res.length, 0);
  assert.equal(res.rating.label, 'Very Weak');
  assert.equal(res.checks.minLength, false);
});

test('Common password is detected and capped at max 20', () => {
  const res = analyzePassword('password123');
  assert.equal(res.commonCheck.isCommon, true);
  assert.equal(res.checks.notCommon, false);
  assert.ok(res.score <= 20, `Expected common password score <= 20, got ${res.score}`);
  assert.ok(['Very Weak', 'Weak'].includes(res.rating.label));
});

test('Leetspeak variant of common password is caught and capped', () => {
  const res = analyzePassword('P@ssw0rd!');
  assert.equal(res.commonCheck.isCommon, true);
  assert.equal(res.commonCheck.matchType, 'leetspeak');
  assert.ok(res.score <= 20, `Expected leetspeak score <= 20, got ${res.score}`);
  assert.ok(res.recommendations.some((r) => r.id === 'avoid-common'));
});

test('Keyboard walk is detected and penalized', () => {
  const res = analyzePassword('Qwertyuiop99!');
  assert.equal(res.checks.noSequences, false);
  assert.ok(res.commonCheck.keyboardWalk !== null);
  assert.ok(res.penalties.some((p) => p.code === 'keyboard-walk'));
  assert.ok(res.recommendations.some((r) => r.id === 'remove-walk'));
});

test('Sequential and repeated characters fail respective complexity checks', () => {
  const seqRes = analyzePassword('Abc12345!xyz');
  assert.equal(seqRes.checks.noSequences, false);
  assert.ok(seqRes.penalties.some((p) => p.code === 'sequence'));

  const repRes = analyzePassword('aaaaBBBB1111!');
  assert.equal(repRes.checks.noRepeats, false);
  assert.ok(repRes.penalties.some((p) => p.code === 'repeated-chars'));
});

test('Year / date pattern triggers penalty and recommendation', () => {
  const res = analyzePassword('Kestrel#2025');
  assert.ok(res.commonCheck.datePattern !== null);
  assert.ok(res.penalties.some((p) => p.code === 'date-pattern'));
  assert.ok(res.recommendations.some((r) => r.id === 'remove-dates'));
});

test('Strong high-entropy random password passes all checks and scores Very Strong', () => {
  const res = analyzePassword('V9#kL2$mQ8!xR4&pT7');
  assert.equal(res.isEmpty, false);
  assert.equal(res.checks.minLength, true);
  assert.equal(res.checks.hasUpper, true);
  assert.equal(res.checks.hasLower, true);
  assert.equal(res.checks.hasDigit, true);
  assert.equal(res.checks.hasSymbol, true);
  assert.equal(res.checks.noRepeats, true);
  assert.equal(res.checks.noSequences, true);
  assert.equal(res.checks.notCommon, true);
  assert.ok(res.score >= 80, `Expected score >= 80, got ${res.score}`);
  assert.equal(res.rating.label, 'Very Strong');
});

test('Score-to-rating mapping matches specification boundaries', () => {
  assert.equal(getRatingForScore(0).label, 'Very Weak');
  assert.equal(getRatingForScore(19).label, 'Very Weak');
  assert.equal(getRatingForScore(20).label, 'Weak');
  assert.equal(getRatingForScore(39).label, 'Weak');
  assert.equal(getRatingForScore(40).label, 'Fair');
  assert.equal(getRatingForScore(59).label, 'Fair');
  assert.equal(getRatingForScore(60).label, 'Strong');
  assert.equal(getRatingForScore(79).label, 'Strong');
  assert.equal(getRatingForScore(80).label, 'Very Strong');
  assert.equal(getRatingForScore(100).label, 'Very Strong');
});

test('Privacy invariant: analysis result never contains the raw password string', () => {
  const secret = 'C0rrect!H0rse#Battery99';
  const res = analyzePassword(secret);
  const serialized = JSON.stringify(res);
  assert.equal(serialized.includes(secret), false);
  assert.equal(res.length, secret.length);
});
