/**
 * Bobamama Persona Feedback Resolver.
 * Pure, zero-dependency ESM — maps tone/sandhi evaluation results to warm, concrete feedback.
 */

const VALID_TONES = new Set([0, 1, 2, 3, 4, 5, 7, 8]);

/**
 * Normalize sandhi rule aliases (e.g., '8->4', '8t->4', '8k->4' -> '8p->4').
 * @param {string | null | undefined} rule
 * @returns {string | null}
 */
function normalizeSandhiRule(rule) {
  if (!rule || typeof rule !== 'string') return null;
  const trimmed = rule.trim().toLowerCase().replace(/\s*->\s*/g, '->');
  if (trimmed === '' || trimmed === 'final' || trimmed === 'neutral') return null;
  if (trimmed === '8->4' || trimmed === '8t->4' || trimmed === '8k->4') return '8p->4';
  if (trimmed === '4->8' || trimmed === '4t->8' || trimmed === '4k->8') return '4p->8';
  return trimmed;
}

/**
 * Format a template object into the public feedback contract shape.
 * @param {object} tpl
 * @returns {{ key: string, title: string, body: string, cue: string, spriteId: string, sfxId: string }}
 */
function toFeedbackPayload(tpl) {
  return {
    key: tpl.key,
    title: tpl.title,
    body: tpl.body,
    cue: tpl.cue,
    spriteId: tpl.spriteId,
    sfxId: tpl.sfxId,
  };
}

/**
 * Resolve Bobamama's feedback template for a tone or sandhi attempt.
 *
 * @param {{ expectedTone?: number, actualTone?: number, sandhiRule?: string | null, isCorrect?: boolean }} input
 * @param {object} templatesData - Loaded feedback-templates.json
 * @returns {{ key: string, title: string, body: string, cue: string, spriteId: string, sfxId: string }}
 */
export function resolveFeedback(input = {}, templatesData) {
  if (!templatesData || typeof templatesData !== 'object' || !templatesData.templates || typeof templatesData.templates !== 'object') {
    throw new Error('resolveFeedback requires valid templatesData with a templates object.');
  }

  const opts = input && typeof input === 'object' ? input : {};
  const { expectedTone, actualTone, sandhiRule = null, isCorrect } = opts;
  const { templates, fallback = {} } = templatesData;
  const safeFallback = fallback && typeof fallback === 'object' ? fallback : {};

  const effectiveCorrect =
    isCorrect === true ||
    (isCorrect === undefined &&
      typeof expectedTone === 'number' &&
      VALID_TONES.has(expectedTone) &&
      expectedTone === actualTone);

  if (effectiveCorrect) {
    return toFeedbackPayload(templates.SUCCESS_CLEAN);
  }

  const normalizedRule = normalizeSandhiRule(sandhiRule);
  const templateList = Object.values(templates);

  // 1. Specific sandhi / boundary rule match
  if (normalizedRule) {
    const exactSandhiMatch = templateList.find((tpl) => {
      if (!tpl || tpl.sandhiRule !== normalizedRule) return false;
      if (actualTone == null || tpl.actualTone == null) return true;
      return Array.isArray(tpl.actualTone)
        ? tpl.actualTone.includes(actualTone)
        : tpl.actualTone === actualTone;
    });
    if (exactSandhiMatch) {
      return toFeedbackPayload(exactSandhiMatch);
    }

    // Rule-level match even if learner produced an unexpected third tone
    const ruleOnlyMatch = templateList.find((tpl) => tpl && tpl.sandhiRule === normalizedRule);
    if (ruleOnlyMatch) {
      return toFeedbackPayload(ruleOnlyMatch);
    }
  }

  // 2. Specific citation tone confusion match
  if (expectedTone != null && actualTone != null) {
    const citationMatch = templateList.find((tpl) => {
      if (!tpl || tpl.category !== 'citation') return false;
      if (tpl.expectedTone !== expectedTone) return false;
      return Array.isArray(tpl.actualTone)
        ? tpl.actualTone.includes(actualTone)
        : tpl.actualTone === actualTone;
    });
    if (citationMatch) {
      return toFeedbackPayload(citationMatch);
    }
  }

  // 3. Warm non-shaming fallback (never fall through to SUCCESS_CLEAN on an incorrect attempt)
  if (normalizedRule && safeFallback.SANDHI_GENERIC) {
    return toFeedbackPayload(safeFallback.SANDHI_GENERIC);
  }
  if (safeFallback.TONE_GENERIC) {
    return toFeedbackPayload(safeFallback.TONE_GENERIC);
  }

  throw new Error('resolveFeedback could not find a matching error template or fallback template.');
}
