/**
 * Taiwanese Hokkien (Tâi-lô) Tone Sandhi Reference Engine.
 * Pure, zero-dependency ESM — runs identically in Node 22+ and modern browsers.
 */

const VALID_CITATION_TONES = new Set([0, 1, 2, 3, 4, 5, 7, 8]);
const CHECKED_TONES = new Set([4, 8]);
const PTK_CODAS = new Set(['p', 't', 'k']);
const VALID_CODAS = new Set(['p', 't', 'k', 'h']);
const VALID_POSITIONS = new Set(['non-final', 'final', 'pre-neutral', 'neutral']);
const VALID_ACCENTS = new Set(['general', 'northern']);

function normalizeAccent(accent) {
  if (accent === undefined || accent === null) return 'general';
  if (typeof accent !== 'string') {
    throw new Error(`Invalid accent: ${String(accent)}. Expected 'general' or 'northern'.`);
  }
  const trimmed = accent.trim().toLowerCase();
  if (trimmed === '') return 'general';
  if (!VALID_ACCENTS.has(trimmed)) {
    throw new Error(`Invalid accent: ${String(accent)}. Expected 'general' or 'northern'.`);
  }
  return trimmed;
}

const NON_CHECKED_CIRCLE = {
  1: { primary: 7, accepted: [7], ruleKey: '1->7' },
  7: { primary: 3, accepted: [3], ruleKey: '7->3' },
  3: { primary: 2, accepted: [2], ruleKey: '3->2' },
  2: { primary: 1, accepted: [1], ruleKey: '2->1' },
};

/**
 * Infer checked coda (-p, -t, -k, -h) from a Tâi-lô syllable string when not explicitly provided.
 * @param {string} text
 * @returns {string | undefined}
 */
function inferCodaFromText(text) {
  if (typeof text !== 'string' || text.length === 0) return undefined;
  const cleaned = text.trim().toLowerCase().replace(/[^a-z]/g, '');
  if (cleaned.length === 0) return undefined;
  const lastChar = cleaned[cleaned.length - 1];
  return VALID_CODAS.has(lastChar) ? lastChar : undefined;
}

/**
 * Compute the expected surface tone for a Taiwanese Hokkien syllable.
 *
 * @param {number} citationTone - One of 0, 1, 2, 3, 4, 5, 7, 8
 * @param {object} [options]
 * @param {'p'|'t'|'k'|'h'} [options.coda] - Required for non-final checked tones (4, 8)
 * @param {'non-final'|'final'|'pre-neutral'|'neutral'} [options.position='non-final']
 * @param {'general'|'northern'} [options.accent='general']
 * @returns {{ primary: number, accepted: number[], ruleKey: string }}
 */
export function getSurfaceTone(citationTone, options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { coda, position = 'non-final', accent } = opts;

  if (typeof citationTone !== 'number' || !VALID_CITATION_TONES.has(citationTone)) {
    throw new Error(
      `Invalid Taiwanese Hokkien citationTone: ${String(citationTone)}. Expected one of 0, 1, 2, 3, 4, 5, 7, 8.`
    );
  }
  if (!VALID_POSITIONS.has(position)) {
    throw new Error(
      `Invalid syllable position: ${String(position)}. Expected one of non-final, final, pre-neutral, neutral.`
    );
  }
  const normalizedAccent = normalizeAccent(accent);

  if (citationTone === 0 || position === 'neutral') {
    return { primary: 0, accepted: [0], ruleKey: 'neutral' };
  }
  if (position === 'final') {
    return { primary: citationTone, accepted: [citationTone], ruleKey: 'final' };
  }
  if (position === 'pre-neutral') {
    return { primary: citationTone, accepted: [citationTone], ruleKey: 'pre-neutral' };
  }

  // Non-final sandhi position
  if (citationTone === 5) {
    if (normalizedAccent === 'northern') {
      return { primary: 3, accepted: [3, 7], ruleKey: '5->3' };
    }
    return { primary: 7, accepted: [7, 3], ruleKey: '5->7' };
  }

  if (NON_CHECKED_CIRCLE[citationTone]) {
    const rule = NON_CHECKED_CIRCLE[citationTone];
    return {
      primary: rule.primary,
      accepted: [...rule.accepted],
      ruleKey: rule.ruleKey,
    };
  }

  if (CHECKED_TONES.has(citationTone)) {
    const normalizedCoda = typeof coda === 'string' ? coda.trim().toLowerCase() : '';
    if (!VALID_CODAS.has(normalizedCoda)) {
      throw new Error(
        `Checked tone ${citationTone} in non-final position requires a valid coda ('p', 't', 'k', or 'h'); received: ${String(coda)}`
      );
    }

    if (citationTone === 4) {
      if (PTK_CODAS.has(normalizedCoda)) {
        return { primary: 8, accepted: [8], ruleKey: '4p->8' };
      }
      return { primary: 2, accepted: [2], ruleKey: '4h->2' };
    }

    // citationTone === 8
    if (PTK_CODAS.has(normalizedCoda)) {
      return { primary: 4, accepted: [4], ruleKey: '8p->4' };
    }
    return { primary: 3, accepted: [3], ruleKey: '8h->3' };
  }

  throw new Error(`Unhandled citationTone: ${citationTone}`);
}

/**
 * Validate a learner's detected surface tone against expected Taiwanese Hokkien sandhi rules.
 * Accepts dialectal Tone 5 variants (5->7 General and 5->3 Northern) while flagging dialect variants.
 *
 * @param {number} citationTone
 * @param {number} detectedTone
 * @param {object} [options]
 * @returns {{ isValid: boolean, matchedRule: string | null, isDialectVariant: boolean }}
 */
export function validateSurfaceTone(citationTone, detectedTone, options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { primary, accepted, ruleKey } = getSurfaceTone(citationTone, opts);
  const isValid = accepted.includes(detectedTone);
  if (!isValid) {
    return { isValid: false, matchedRule: null, isDialectVariant: false };
  }

  const isDialectVariant = detectedTone !== primary;
  let matchedRule = ruleKey;
  if (isDialectVariant && citationTone === 5) {
    matchedRule = detectedTone === 3 ? '5->3' : '5->7';
  }
  return { isValid: true, matchedRule, isDialectVariant };
}

/**
 * Analyze a phrase (array of syllable descriptors) and annotate each syllable with
 * inferred boundary position, expected surface tone, accepted variants, and sandhi rule key.
 *
 * @param {Array<{ text: string, citationTone: number, coda?: string, position?: string, isNeutral?: boolean }>} syllables
 * @param {object} [options]
 * @param {'general'|'northern'} [options.accent='general']
 * @returns {Array<object>}
 */
export function analyzePhrase(syllables, options = {}) {
  if (!Array.isArray(syllables)) {
    throw new Error('analyzePhrase expects an array of syllable objects.');
  }
  for (let i = 0; i < syllables.length; i += 1) {
    if (!syllables[i] || typeof syllables[i] !== 'object' || Array.isArray(syllables[i])) {
      throw new Error(`analyzePhrase expects every syllable (index ${i}) to be a non-null object.`);
    }
  }
  const opts = options && typeof options === 'object' ? options : {};
  const accent = normalizeAccent(opts.accent);

  const isNeutralAt = (idx) => {
    const s = syllables[idx];
    if (!s) return false;
    return (
      s.citationTone === 0 ||
      s.isNeutral === true ||
      s.position === 'neutral' ||
      (typeof s.text === 'string' && s.text.trim().startsWith('--'))
    );
  };

  let lastNonNeutralIndex = -1;
  for (let i = syllables.length - 1; i >= 0; i -= 1) {
    if (!isNeutralAt(i)) {
      lastNonNeutralIndex = i;
      break;
    }
  }

  return syllables.map((syl, index) => {
    let position = syl.position;
    if (!position) {
      if (isNeutralAt(index)) {
        position = 'neutral';
      } else if (index + 1 < syllables.length && isNeutralAt(index + 1)) {
        position = 'pre-neutral';
      } else if (index === lastNonNeutralIndex) {
        position = 'final';
      } else {
        position = 'non-final';
      }
    }

    const coda =
      syl.coda ||
      (CHECKED_TONES.has(syl.citationTone) ? inferCodaFromText(syl.text) : undefined);

    const { primary, accepted, ruleKey } = getSurfaceTone(syl.citationTone, {
      coda,
      position,
      accent,
    });

    return {
      ...syl,
      ...(coda ? { coda } : {}),
      position,
      expectedSurfaceTone: primary,
      acceptedSurfaceTones: accepted,
      ruleKey,
    };
  });
}
