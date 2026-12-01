/**
 * Pure ESM Review Card Mapper & Warm-up Generator for Bobamama Leitner SRS.
 * Zero dependencies; runs identically in Node 22+ and modern browsers.
 */

const FALLBACK_CARD_SOURCE = {
  tailo: 'hó-lim',
  hanziRef: '好啉',
  englishGloss: 'delicious (drink)',
  mandarinGloss: '好喝',
  syllables: [
    { text: 'hó', citationTone: 2, position: 'non-final', surfaceTone: 1, sandhiRule: '2->1' },
    { text: 'lim', citationTone: 1, position: 'final', surfaceTone: 1, sandhiRule: 'final' },
  ],
};

function pickTargetSyllable(syllables, targetKey) {
  if (!Array.isArray(syllables) || syllables.length === 0) return null;
  if (typeof targetKey === 'string' && targetKey.length > 0) {
    if (targetKey.startsWith('T')) {
      const toneNum = Number(targetKey.slice(1));
      const byTone = syllables.find((s) => s.surfaceTone === toneNum || s.citationTone === toneNum);
      if (byTone) return byTone;
    } else {
      const byRule = syllables.find((s) => s.sandhiRule === targetKey);
      if (byRule) return byRule;
    }
  }
  return (
    syllables.find(
      (s) =>
        s.sandhiRule &&
        s.sandhiRule !== 'final' &&
        s.sandhiRule !== 'neutral' &&
        s.sandhiRule !== 'pre-neutral'
    ) ||
    syllables.find((s) => s.citationTone !== 0) ||
    syllables[0]
  );
}

function collectSources(datasets) {
  const chapters = [];
  if (datasets?.chapter1Data) chapters.push(datasets.chapter1Data);
  if (datasets?.chapter2Data) chapters.push(datasets.chapter2Data);
  if (datasets?.chapter3Data) chapters.push(datasets.chapter3Data);

  const turnsById = new Map();
  const vocabsById = new Map();
  const allEntries = [];

  for (const ch of chapters) {
    for (const t of ch.dialogue || []) {
      turnsById.set(t.id, t);
      allEntries.push({ kind: 'turn', chapterId: ch.chapterId, data: t });
    }
    for (const v of ch.vocab || ch.vocabulary || []) {
      vocabsById.set(v.id, v);
      allEntries.push({ kind: 'vocab', chapterId: ch.chapterId, data: v });
    }
  }

  return { turnsById, vocabsById, allEntries };
}

function findSourceByTargetKey(allEntries, targetKey) {
  if (typeof targetKey !== 'string' || !targetKey) return null;
  // Prefer vocabulary items (shorter, punchier for quick drills)
  const ordered = [
    ...allEntries.filter((e) => e.kind === 'vocab'),
    ...allEntries.filter((e) => e.kind === 'turn'),
  ];
  for (const entry of ordered) {
    const syls = entry.data.syllables || [];
    if (targetKey.startsWith('T')) {
      const toneNum = Number(targetKey.slice(1));
      if (syls.some((s) => s.surfaceTone === toneNum)) return entry.data;
    } else if (syls.some((s) => s.sandhiRule === targetKey)) {
      return entry.data;
    }
  }
  return null;
}

/**
 * Resolve due Leitner SRS queue items into renderable review drill cards.
 *
 * @param {Array<object>} dueItems
 * @param {{ chapter1Data?: object, chapter2Data?: object }} datasets
 * @returns {Array<object>}
 */
export function buildReviewCards(dueItems, datasets = {}) {
  if (!Array.isArray(dueItems) || dueItems.length === 0) return [];
  const { turnsById, vocabsById, allEntries } = collectSources(datasets);

  return dueItems.map((item) => {
    const itemId = String(item?.itemId || 'fallback_item');
    const targetKey = String(item?.targetKey || '2->1');
    let source = null;
    let matchedSyllable = null;

    // 1. Direct vocab or turn ID match
    if (vocabsById.has(itemId)) {
      source = vocabsById.get(itemId);
    } else if (turnsById.has(itemId)) {
      source = turnsById.get(itemId);
    } else {
      // 2. Prefix match for `${turnId}_${syllableText}` format
      for (const [turnId, turn] of turnsById.entries()) {
        if (itemId.startsWith(`${turnId}_`)) {
          source = turn;
          const suffix = itemId.slice(turnId.length + 1);
          matchedSyllable = (turn.syllables || []).find((s) => s.text === suffix) || null;
          break;
        }
      }
    }

    // 3. Fallback by targetKey across vocab/dialogue
    if (!source) {
      source = findSourceByTargetKey(allEntries, targetKey) || FALLBACK_CARD_SOURCE;
    }

    const targetSyllable =
      matchedSyllable ||
      pickTargetSyllable(source.syllables, targetKey) ||
      FALLBACK_CARD_SOURCE.syllables[0];

    return {
      itemId,
      targetKey,
      box: Number.isInteger(item?.box) ? item.box : 1,
      missCount: typeof item?.missCount === 'number' ? item.missCount : 0,
      mode: 'due',
      tailo: source.tailo,
      hanziRef: source.hanziRef || '',
      englishGloss: source.englishGloss || '',
      mandarinGloss: source.mandarinGloss || '',
      targetSyllable,
      syllables: source.syllables || [targetSyllable],
    };
  });
}

/**
 * Generate a short warm-up review deck prioritized by lowest EMA mastery when
 * no Leitner SRS items are currently due.
 *
 * @param {object | null} profile
 * @param {{ chapter1Data?: object, chapter2Data?: object }} datasets
 * @param {{ limit?: number }} [options]
 * @returns {Array<object>}
 */
export function buildWarmupCards(profile, datasets = {}, options = {}) {
  const limit =
    typeof options?.limit === 'number' && Number.isFinite(options.limit) && options.limit > 0
      ? Math.floor(options.limit)
      : 4;

  const ch1Vocabs = datasets?.chapter1Data?.vocab || datasets?.chapter1Data?.vocabulary || [];
  const ch2Vocabs = datasets?.chapter2Data?.vocab || datasets?.chapter2Data?.vocabulary || [];
  const ch3Vocabs = datasets?.chapter3Data?.vocab || datasets?.chapter3Data?.vocabulary || [];
  const vocabPool = [...ch1Vocabs];
  if (profile?.unlocks?.auntie?.unlocked && ch2Vocabs.length > 0) {
    vocabPool.push(...ch2Vocabs);
  }
  if (profile?.unlocks?.driver?.unlocked && ch3Vocabs.length > 0) {
    vocabPool.push(...ch3Vocabs);
  }
  if (vocabPool.length === 0) {
    vocabPool.push({ id: 'voc_holim', ...FALLBACK_CARD_SOURCE });
  }

  const scored = vocabPool.map((voc, idx) => {
    const targetSyllable = pickTargetSyllable(voc.syllables, null) || FALLBACK_CARD_SOURCE.syllables[0];
    const hasSandhi =
      targetSyllable.sandhiRule &&
      targetSyllable.sandhiRule !== 'final' &&
      targetSyllable.sandhiRule !== 'neutral';
    const targetKey = hasSandhi ? targetSyllable.sandhiRule : `T${targetSyllable.surfaceTone}`;
    const stat = targetKey.startsWith('T')
      ? profile?.toneStats?.[targetKey]
      : profile?.sandhiStats?.[targetKey];
    const emaAccuracy = typeof stat?.emaAccuracy === 'number' ? stat.emaAccuracy : 0.5;
    const attempts = typeof stat?.attempts === 'number' ? stat.attempts : 0;

    return {
      emaAccuracy,
      attempts,
      idx,
      card: {
        itemId: voc.id || `warmup_${idx}`,
        targetKey,
        box: 0,
        missCount: 0,
        mode: 'warmup',
        tailo: voc.tailo,
        hanziRef: voc.hanziRef || '',
        englishGloss: voc.englishGloss || '',
        mandarinGloss: voc.mandarinGloss || '',
        targetSyllable,
        syllables: voc.syllables || [targetSyllable],
      },
    };
  });

  scored.sort((a, b) => {
    if (a.emaAccuracy !== b.emaAccuracy) return a.emaAccuracy - b.emaAccuracy;
    if (a.attempts !== b.attempts) return a.attempts - b.attempts;
    return a.idx - b.idx;
  });

  return scored.slice(0, limit).map((s) => s.card);
}

/**
 * Copy shown BEFORE the learner answers a review card.
 * Must never name the answer (surface tone) or the sandhi rule (e.g. "2->1").
 */
export function getReviewPrompt(card) {
  const target = card.targetSyllable;
  const shifts = Boolean(target.sandhiRule && target.sandhiRule !== 'final');
  return {
    kicker: shifts ? 'Tone shift challenge' : 'Final-position tone',
    prompt: shifts
      ? `Alone it's Tone ${target.citationTone} \u2014 before the next word it shifts. Which pitch do you say?`
      : 'Say the last syllable at the end of the phrase. Which contour matches?',
  };
}
