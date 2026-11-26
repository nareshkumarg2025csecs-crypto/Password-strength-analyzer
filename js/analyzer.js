/**
 * Password Strength Analyzer Engine (Pure Module)
 * Wyntrix Innovation OPC Private Limited
 *
 * Design invariants:
 * - Pure deterministic analysis: zero network calls, zero persistence, zero console logging.
 * - Never echoes or embeds the raw password string in any returned field.
 * - Combines entropy modeling, complexity checks, dictionary + leetspeak normalization,
 *   keyboard walk detection, sequence/repeat penalties, and date/year pattern checks.
 */

import { COMMON_PASSWORD_SET, KEYBOARD_WALKS } from './commonPasswords.js';

/**
 * Leetspeak character substitution map.
 * Note: '1' can stand for 'i' (adm1n -> admin) or 'l' (l3tm31n -> letmein / 1etmein).
 * We test both canonical candidates during dictionary matching.
 */
const LEET_MAP_I = {
  '@': 'a',
  '4': 'a',
  '^': 'a',
  '8': 'b',
  '(': 'c',
  '<': 'c',
  '3': 'e',
  '6': 'g',
  '9': 'g',
  '#': 'h',
  '!': 'i',
  '1': 'i',
  '|': 'i',
  '0': 'o',
  '5': 's',
  '$': 's',
  '7': 't',
  '+': 't',
  '2': 'z'
};

const LEET_MAP_L = {
  ...LEET_MAP_I,
  '1': 'l',
  '|': 'l'
};

/**
 * Generate normalized leetspeak candidate forms for dictionary lookup.
 * Returns unique lowercase candidates alongside trimmed alphabetic cores.
 */
function getNormalizedCandidates(rawLower) {
  const applyMap = (str, map) =>
    Array.from(str, (ch) => map[ch] ?? ch).join('');

  const candI = applyMap(rawLower, LEET_MAP_I);
  const candL = applyMap(rawLower, LEET_MAP_L);

  const candidates = new Set([rawLower, candI, candL]);

  // Also test stripped trailing/leading digits or symbols (e.g., "P@ssw0rd!23" -> "password")
  for (const cand of [rawLower, candI, candL]) {
    const stripped = cand.replace(/^[^a-z]+|[^a-z]+$/g, '');
    if (stripped.length >= 4) {
      candidates.add(stripped);
    }
    const alphaOnly = cand.replace(/[^a-z]/g, '');
    if (alphaOnly.length >= 4) {
      candidates.add(alphaOnly);
    }
  }

  return Array.from(candidates);
}

/**
 * Detect 3+ consecutive identical characters (e.g. "aaa", "111", "!!!")
 * or repeated multi-character blocks (e.g. "abcabc", "123123", "ababab").
 */
function detectRepeats(password) {
  const consecutiveMatch = password.match(/(.)\1{2,}/);
  const blockMatch = password.match(/^(.{2,6})\1+$/);
  const blockSubMatch = password.match(/(.{3,5})\1/);

  if (consecutiveMatch) {
    return {
      found: true,
      type: 'consecutive',
      sampleLength: consecutiveMatch[0].length
    };
  }
  if (blockMatch || blockSubMatch) {
    return {
      found: true,
      type: 'block',
      sampleLength: (blockMatch || blockSubMatch)[0].length
    };
  }
  return { found: false, type: null, sampleLength: 0 };
}

/**
 * Detect ascending or descending alphanumeric sequences of length >= 3
 * (e.g., "abc", "cba", "123", "987", "xyz").
 */
function detectAlphanumericSequences(password) {
  const lower = password.toLowerCase();
  const matches = [];

  for (let i = 0; i <= lower.length - 3; i++) {
    const c0 = lower.charCodeAt(i);
    const c1 = lower.charCodeAt(i + 1);
    const c2 = lower.charCodeAt(i + 2);

    const isAllDigits =
      c0 >= 48 && c0 <= 57 && c1 >= 48 && c1 <= 57 && c2 >= 48 && c2 <= 57;
    const isAllAlpha =
      c0 >= 97 && c0 <= 122 && c1 >= 97 && c1 <= 122 && c2 >= 97 && c2 <= 122;

    if (!isAllDigits && !isAllAlpha) continue;

    const d1 = c1 - c0;
    const d2 = c2 - c1;
    if ((d1 === 1 && d2 === 1) || (d1 === -1 && d2 === -1)) {
      // Extend sequence length
      let end = i + 2;
      while (end + 1 < lower.length) {
        const nextCode = lower.charCodeAt(end + 1);
        const prevCode = lower.charCodeAt(end);
        const sameClass = isAllDigits
          ? nextCode >= 48 && nextCode <= 57
          : nextCode >= 97 && nextCode <= 122;
        if (sameClass && nextCode - prevCode === d1) {
          end++;
        } else {
          break;
        }
      }
      matches.push({
        start: i,
        length: end - i + 1,
        kind: isAllDigits ? 'numeric-sequence' : 'alpha-sequence'
      });
      i = end;
    }
  }

  return matches;
}

/**
 * Detect keyboard walks (length >= 4) forward or reverse across QWERTY/AZERTY/QWERTZ rows.
 */
function detectKeyboardWalk(password) {
  const lower = password.toLowerCase();
  if (lower.length < 4) return null;

  for (const row of KEYBOARD_WALKS) {
    const rev = row.split('').reverse().join('');
    for (let len = Math.min(row.length, lower.length); len >= 4; len--) {
      for (let idx = 0; idx <= lower.length - len; idx++) {
        const sub = lower.slice(idx, idx + len);
        if (row.includes(sub) || rev.includes(sub)) {
          return {
            matchedLength: len,
            pattern: sub
          };
        }
      }
    }
  }
  return null;
}

/**
 * Detect common year (1950-2039) or 6/8-digit date patterns (DDMMYYYY, MMDDYYYY, YYYYMMDD).
 */
function detectDateOrYearPattern(password) {
  const yearMatch = password.match(/(?:19[5-9]\d|20[0-3]\d)/);
  if (yearMatch) {
    return { found: true, kind: 'year', token: yearMatch[0] };
  }
  const fullDateMatch = password.match(
    /(?:0[1-9]|[12]\d|3[01])(?:0[1-9]|1[0-2])(?:19\d{2}|20\d{2})|(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])(?:19\d{2}|20\d{2})/
  );
  if (fullDateMatch) {
    return { found: true, kind: 'date', token: fullDateMatch[0] };
  }
  return { found: false, kind: null, token: null };
}

/**
 * Detect dictionary match: exact match, leetspeak variant, or embedded common base word.
 */
function detectCommonPassword(password) {
  const lower = password.toLowerCase();

  // 1. Direct match in built-in 550+ common password corpus
  if (COMMON_PASSWORD_SET.has(lower)) {
    return {
      isCommon: true,
      matchType: 'exact',
      matchedPattern: lower,
      reason: 'Matches a known high-frequency breached password.'
    };
  }

  // 2. Leetspeak / character-substituted variant (e.g. "p@ssw0rd", "Adm1n@2025")
  const candidates = getNormalizedCandidates(lower);
  for (const cand of candidates) {
    if (cand !== lower && COMMON_PASSWORD_SET.has(cand)) {
      return {
        isCommon: true,
        matchType: 'leetspeak',
        matchedPattern: cand,
        reason: `Predictable leetspeak or suffix variant of "${cand}".`
      };
    }
    // Also catch exact common word stripped of trailing digits/symbols (e.g. "dragon99!")
    if (cand !== lower && cand.length >= 5 && COMMON_PASSWORD_SET.has(cand)) {
      return {
        isCommon: true,
        matchType: 'variant',
        matchedPattern: cand,
        reason: `Derived directly from common password "${cand}".`
      };
    }
  }

  // 3. Embedded common dictionary token >= 6 chars making up most of the password
  const alphaCore = lower.replace(/[^a-z]/g, '');
  if (alphaCore.length >= 6 && COMMON_PASSWORD_SET.has(alphaCore) && lower.length <= alphaCore.length + 4) {
    return {
      isCommon: true,
      matchType: 'variant',
      matchedPattern: alphaCore,
      reason: `Built around common word "${alphaCore}" with minor additions.`
    };
  }

  return {
    isCommon: false,
    matchType: null,
    matchedPattern: null,
    reason: null
  };
}

/**
 * Estimate cracking time under a transparent offline GPU cluster model.
 * Assumptions: 10^10 guesses/sec (typical fast unsalted / weak KDF offline attack).
 * Uses effective entropy reduced for structural predictability.
 */
export function estimateCrackTime(effectiveEntropyBits) {
  if (effectiveEntropyBits <= 0) {
    return {
      display: 'Instantly',
      seconds: 0,
      modelLabel: 'Model-based offline attack estimate (10B guesses/sec)'
    };
  }

  // Average search space is 2^(entropy - 1) guesses
  const guessesPerSecond = 1e10;
  const seconds = Math.pow(2, Math.max(0, effectiveEntropyBits - 1)) / guessesPerSecond;

  let display;
  if (seconds < 1) {
    display = 'Instantly (< 1s)';
  } else if (seconds < 60) {
    display = `${Math.round(seconds)} seconds`;
  } else if (seconds < 3600) {
    display = `${Math.round(seconds / 60)} minutes`;
  } else if (seconds < 86400) {
    display = `${Math.round(seconds / 3600)} hours`;
  } else if (seconds < 86400 * 30) {
    display = `${Math.round(seconds / 86400)} days`;
  } else if (seconds < 86400 * 365) {
    display = `${Math.round(seconds / (86400 * 30))} months`;
  } else {
    const years = seconds / (86400 * 365.25);
    if (years < 100) {
      display = `${Math.round(years)} years`;
    } else if (years < 1000) {
      display = `${Math.round(years / 10) * 10} years`;
    } else if (years < 1e6) {
      display = `${Math.round(years / 1000).toLocaleString('en-US')}k years`;
    } else if (years < 1e9) {
      display = `${Math.round(years / 1e6).toLocaleString('en-US')}M years`;
    } else {
      display = 'Billions of years';
    }
  }

  return {
    display,
    seconds,
    modelLabel: 'Model-based offline attack estimate (10B guesses/sec)'
  };
}

/**
 * Map numeric score (0-100) to semantic rating tier.
 */
export function getRatingForScore(score) {
  if (score < 20) return { label: 'Very Weak', tier: 'very-weak', colorGroup: 'danger' };
  if (score < 40) return { label: 'Weak', tier: 'weak', colorGroup: 'danger' };
  if (score < 60) return { label: 'Fair', tier: 'fair', colorGroup: 'warning' };
  if (score < 80) return { label: 'Strong', tier: 'strong', colorGroup: 'success' };
  return { label: 'Very Strong', tier: 'very-strong', colorGroup: 'success' };
}

/**
 * Analyze a password completely locally and return structured results.
 * Never returns or logs the input password.
 *
 * @param {string} password
 * @returns {object} Analysis report without raw password
 */
export function analyzePassword(password) {
  if (typeof password !== 'string' || password.length === 0) {
    return {
      isEmpty: true,
      length: 0,
      score: 0,
      rating: getRatingForScore(0),
      entropyBits: 0,
      effectiveEntropyBits: 0,
      crackTime: estimateCrackTime(0),
      checks: {
        minLength: false,
        hasUpper: false,
        hasLower: false,
        hasDigit: false,
        hasSymbol: false,
        noRepeats: false,
        noSequences: false,
        notCommon: false
      },
      commonCheck: {
        isCommon: false,
        matchType: null,
        matchedPattern: null,
        keyboardWalk: null,
        datePattern: null,
        reason: null
      },
      penalties: [],
      recommendations: []
    };
  }

  const length = password.length;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);

  const uniqueChars = new Set(password).size;
  const repeatInfo = detectRepeats(password);
  const sequences = detectAlphanumericSequences(password);
  const keyboardWalk = detectKeyboardWalk(password);
  const datePattern = detectDateOrYearPattern(password);
  const commonMatch = detectCommonPassword(password);

  const noRepeats = !repeatInfo.found && (length < 4 || uniqueChars > Math.max(2, Math.floor(length * 0.25)));
  const noSequences = sequences.length === 0 && !keyboardWalk;
  const notCommon = !commonMatch.isCommon && !keyboardWalk;

  const checks = {
    minLength: length >= 12,
    hasUpper,
    hasLower,
    hasDigit,
    hasSymbol,
    noRepeats,
    noSequences,
    notCommon
  };

  // 1. Character pool size & raw entropy calculation
  let poolSize = 0;
  if (hasLower) poolSize += 26;
  if (hasUpper) poolSize += 26;
  if (hasDigit) poolSize += 10;
  if (hasSymbol) poolSize += 32;
  if (poolSize === 0) poolSize = 1;

  const rawEntropyBits = Math.round(length * Math.log2(poolSize) * 10) / 10;

  // Adjust effective entropy downward when diversity is artificially low or patterns exist
  const diversityRatio = Math.min(1, uniqueChars / Math.max(1, length * 0.65));
  let effectiveEntropyBits = rawEntropyBits * (0.45 + 0.55 * diversityRatio);

  if (commonMatch.isCommon) {
    effectiveEntropyBits = Math.min(effectiveEntropyBits, 18);
  } else {
    if (keyboardWalk) effectiveEntropyBits -= 18;
    if (sequences.length > 0) effectiveEntropyBits -= 12 * sequences.length;
    if (!noRepeats) effectiveEntropyBits -= 14;
    if (datePattern.found) effectiveEntropyBits -= 10;
  }
  effectiveEntropyBits = Math.max(0, Math.round(effectiveEntropyBits * 10) / 10);

  // 2. Base score from length, character class variety, and effective entropy
  const classCount = [hasUpper, hasLower, hasDigit, hasSymbol].filter(Boolean).length;

  // Length points (up to 38 pts): rewards >= 12 chars strongly, continues up to 20 chars
  let lengthPoints = 0;
  if (length >= 20) lengthPoints = 38;
  else if (length >= 16) lengthPoints = 33 + Math.round(((length - 16) / 4) * 5);
  else if (length >= 12) lengthPoints = 24 + Math.round(((length - 12) / 4) * 9);
  else if (length >= 8) lengthPoints = 12 + Math.round(((length - 8) / 4) * 12);
  else lengthPoints = Math.round((length / 8) * 12);

  // Variety points (up to 24 pts)
  const varietyPoints = classCount === 4 ? 24 : classCount === 3 ? 17 : classCount === 2 ? 10 : 4;

  // Entropy points (up to 38 pts, saturating around 90 bits)
  const entropyPoints = Math.min(38, Math.round((effectiveEntropyBits / 90) * 38));

  let score = lengthPoints + varietyPoints + entropyPoints;

  // 3. Penalties
  const penalties = [];

  if (commonMatch.isCommon) {
    penalties.push({
      code: 'common-password',
      deduction: 55,
      message: commonMatch.reason
    });
    score -= 55;
  }

  if (keyboardWalk) {
    penalties.push({
      code: 'keyboard-walk',
      deduction: 22,
      message: `Contains keyboard walk pattern ("${keyboardWalk.pattern}").`
    });
    score -= 22;
  }

  if (sequences.length > 0) {
    const deduction = Math.min(24, sequences.length * 12);
    penalties.push({
      code: 'sequence',
      deduction,
      message: 'Contains predictable sequential characters (e.g., abc or 123).'
    });
    score -= deduction;
  }

  if (!noRepeats) {
    penalties.push({
      code: 'repeated-chars',
      deduction: 18,
      message: 'Contains repeated characters or repeating patterns.'
    });
    score -= 18;
  }

  if (datePattern.found) {
    penalties.push({
      code: 'date-pattern',
      deduction: 12,
      message: `Contains a recognizable year or date pattern (${datePattern.token}).`
    });
    score -= 12;
  }

  if (length < 8) {
    penalties.push({
      code: 'very-short',
      deduction: 15,
      message: 'Under 8 characters is vulnerable to rapid brute-force cracking.'
    });
    score -= 15;
  }

  // Clamp and enforce common-password ceiling (max 20)
  score = Math.max(0, Math.min(100, Math.round(score)));
  if (commonMatch.isCommon) {
    score = Math.min(score, 20);
  }
  if (keyboardWalk && length < 12) {
    score = Math.min(score, 32);
  }

  const rating = getRatingForScore(score);
  const crackTime = estimateCrackTime(effectiveEntropyBits);

  // 4. Prioritized, actionable recommendations
  const recommendations = buildRecommendations({
    length,
    checks,
    commonMatch,
    keyboardWalk,
    sequences,
    datePattern,
    score
  });

  const commonCheck = {
    isCommon: commonMatch.isCommon || Boolean(keyboardWalk),
    matchType: commonMatch.matchType || (keyboardWalk ? 'keyboard-walk' : null),
    matchedPattern: commonMatch.matchedPattern || (keyboardWalk ? keyboardWalk.pattern : null),
    keyboardWalk,
    datePattern: datePattern.found ? datePattern : null,
    reason:
      commonMatch.reason ||
      (keyboardWalk ? `Keyboard walk "${keyboardWalk.pattern}" is easily guessed by rule-based attacks.` : null)
  };

  return {
    isEmpty: false,
    length,
    score,
    rating,
    entropyBits: rawEntropyBits,
    effectiveEntropyBits,
    crackTime,
    checks,
    commonCheck,
    penalties,
    recommendations
  };
}

/**
 * Generate prioritized, specific recommendations based on detected weaknesses.
 */
function buildRecommendations({
  length,
  checks,
  commonMatch,
  keyboardWalk,
  sequences,
  datePattern,
  score
}) {
  const recs = [];

  if (commonMatch.isCommon) {
    recs.push({
      id: 'avoid-common',
      priority: 'high',
      icon: 'alert-triangle',
      title: 'Replace breached or dictionary pattern',
      description:
        'Automated credential-stuffing tools test common words and leetspeak substitutions first. Switch to 4+ unrelated random words.'
    });
  }

  if (keyboardWalk) {
    recs.push({
      id: 'remove-walk',
      priority: 'high',
      icon: 'grid',
      title: 'Eliminate keyboard walk patterns',
      description:
        'Adjacent key sequences like "qwerty" or "1qaz2wsx" are indexed in standard cracking rulesets.'
    });
  }

  if (!checks.minLength) {
    recs.push({
      id: 'increase-length',
      priority: length < 8 ? 'high' : 'medium',
      icon: 'maximize',
      title: `Increase length to at least 12–16 characters (currently ${length})`,
      description:
        'Every additional random character exponentially increases offline cracking cost.'
    });
  }

  if (!checks.hasUpper || !checks.hasLower) {
    recs.push({
      id: 'mix-case',
      priority: 'medium',
      icon: 'type',
      title: 'Combine uppercase and lowercase letters',
      description:
        'Distribute uppercase letters unpredictably rather than capitalizing only the first letter.'
    });
  }

  if (!checks.hasDigit) {
    recs.push({
      id: 'add-digits',
      priority: 'medium',
      icon: 'hash',
      title: 'Include non-sequential numbers',
      description:
        'Avoid appending single digits or years at the end; place digits inside the phrase or use a generator.'
    });
  }

  if (!checks.hasSymbol) {
    recs.push({
      id: 'add-symbols',
      priority: 'medium',
      icon: 'shield',
      title: 'Add special characters or separators',
      description:
        'Symbols such as !, %, &, or hyphens expand the character search space across 94 printable ASCII characters.'
    });
  }

  if (!checks.noRepeats) {
    recs.push({
      id: 'remove-repeats',
      priority: 'medium',
      icon: 'repeat',
      title: 'Remove repeated characters or blocks',
      description:
        'Repeated runs like "aaa" or "111" add length without adding meaningful entropy.'
    });
  }

  if (sequences.length > 0) {
    recs.push({
      id: 'remove-sequences',
      priority: 'medium',
      icon: 'arrow-right',
      title: 'Break up sequential characters',
      description:
        'Replace ascending or descending runs (e.g., "123", "abc") with non-adjacent characters.'
    });
  }

  if (datePattern.found) {
    recs.push({
      id: 'remove-dates',
      priority: 'low',
      icon: 'calendar',
      title: 'Avoid years and calendar dates',
      description:
        'Attackers routinely append recent years (2020–2026) and birth dates to base words.'
    });
  }

  if (recs.length === 0 && score >= 80) {
    recs.push({
      id: 'strong-hygiene',
      priority: 'low',
      icon: 'check-circle',
      title: 'Strong composition achieved',
      description:
        'Ensure this password is unique to this account, stored in a password manager, and paired with MFA.'
    });
  } else if (score >= 60 && score < 80 && recs.length < 2) {
    recs.push({
      id: 'reach-very-strong',
      priority: 'low',
      icon: 'key',
      title: 'Extend to 16+ characters for long-term resilience',
      description:
        'Adding one more random word or 4 random characters moves this into the Very Strong tier.'
    });
  }

  return recs;
}
