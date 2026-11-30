/**
 * Zero-Hanzi Heritage Speaker Placement Engine.
 * Pure, zero-dependency ESM — runs identically in Node 22+ and modern browsers.
 */

/**
 * Normalize responses (array or plain object map) into a Map<itemId, responseRecord>.
 * @param {Record<string, any> | Array<object>} responses
 * @returns {Map<string, any>}
 */
function normalizeResponses(responses) {
  const map = new Map();
  if (!responses) return map;

  if (responses instanceof Map) {
    for (const [itemId, value] of responses.entries()) {
      if (typeof itemId === 'string' && itemId.length > 0) {
        map.set(itemId, value);
      }
    }
    return map;
  }

  if (Array.isArray(responses)) {
    for (const entry of responses) {
      if (entry && entry.itemId) {
        map.set(entry.itemId, entry);
      }
    }
    return map;
  }

  if (typeof responses === 'object') {
    for (const [itemId, value] of Object.entries(responses)) {
      map.set(itemId, value);
    }
  }
  return map;
}

/**
 * Determine whether a given item response is correct.
 * @param {object} item
 * @param {any} rawResponse
 * @returns {boolean}
 */
function isResponseCorrect(item, rawResponse) {
  if (rawResponse === undefined || rawResponse === null) return false;
  if (typeof rawResponse === 'boolean') return rawResponse;
  if (typeof rawResponse === 'string') {
    return item.correctOptionId != null && rawResponse === item.correctOptionId;
  }
  if (typeof rawResponse === 'object') {
    if (typeof rawResponse.isCorrect === 'boolean') return rawResponse.isCorrect;
    if (rawResponse.optionId != null && item.correctOptionId != null) {
      return rawResponse.optionId === item.correctOptionId;
    }
    if (rawResponse.answer != null && item.correctOptionId != null) {
      return rawResponse.answer === item.correctOptionId;
    }
  }
  return false;
}

/**
 * Evaluate whether an item should be skipped based on placementData.branchingRules.
 * @param {object} item
 * @param {Map<string, any>} responseMap
 * @param {object} placementData
 * @returns {boolean}
 */
function shouldSkipItem(item, responseMap, placementData) {
  if (!item.skipRuleId || !Array.isArray(placementData.branchingRules)) {
    return false;
  }
  const rule = placementData.branchingRules.find((r) => r.id === item.skipRuleId);
  if (!rule || rule.action !== 'skip') return false;

  const itemById = new Map(placementData.items.map((it) => [it.id, it]));
  if (
    rule.condition &&
    Array.isArray(rule.condition.allIncorrect) &&
    rule.condition.allIncorrect.length > 0
  ) {
    return rule.condition.allIncorrect.every((depId) => {
      if (!responseMap.has(depId)) return false;
      const depItem = itemById.get(depId);
      if (!depItem) return false;
      return !isResponseCorrect(depItem, responseMap.get(depId));
    });
  }

  return false;
}

/**
 * Return the next placement item to present, or null when placement is complete.
 * Implements the low-score skip of P-L4 when both P-L1 and P-L2 are missed.
 *
 * @param {Record<string, any> | Array<object> | Map<string, any>} answersSoFar
 * @param {object} placementData
 * @param {object} [options]
 * @param {boolean} [options.includeOptional=false] - Include optional skippable warm-up items like P-M1
 * @returns {object | null}
 */
export function getNextPlacementItem(answersSoFar, placementData, options = {}) {
  if (!placementData || !Array.isArray(placementData.items)) {
    throw new Error('getNextPlacementItem requires valid placementData with an items array.');
  }

  const responseMap = normalizeResponses(answersSoFar);
  const opts = options && typeof options === 'object' ? options : {};
  const includeOptional = opts.includeOptional === true;

  for (const item of placementData.items) {
    if (responseMap.has(item.id)) continue;
    if (shouldSkipItem(item, responseMap, placementData)) continue;

    // Include required items and conditionally-branched items (like P-L4);
    // only include purely optional skippable items (like P-M1) when requested.
    if (item.required === false && !item.skipRuleId && !includeOptional) {
      continue;
    }

    return structuredClone(item);
  }

  return null;
}

/**
 * Score completed placement responses and generate deterministic T1-T4 Chapter 1 scaffolding.
 *
 * @param {Record<string, any> | Array<object> | Map<string, any>} responses
 * @param {object} placementData
 * @returns {{
 *   tier: 'T1'|'T2'|'T3'|'T4',
 *   tierName: string,
 *   listeningScore: number,
 *   gapProfile: 'high_gap'|'mid_gap'|'beginner_ear',
 *   scaffolding: {
 *     audioSpeed: number,
 *     showTailoByDefault: boolean,
 *     showSandhiArrows: boolean,
 *     showHanziByDefault: boolean,
 *     showToneContours: boolean,
 *     entryStage: string
 *   }
 * }}
 */
export function evaluatePlacement(responses, placementData) {
  if (
    !placementData ||
    !Array.isArray(placementData.items) ||
    !Array.isArray(placementData.tiers) ||
    placementData.tiers.length === 0
  ) {
    throw new Error('evaluatePlacement requires valid placementData with items and non-empty tiers.');
  }

  const responseMap = normalizeResponses(responses);
  let listeningScore = 0;

  for (const item of placementData.items) {
    if (!item.points || item.points <= 0) continue;
    if (shouldSkipItem(item, responseMap, placementData)) continue;
    if (!responseMap.has(item.id)) continue;
    if (isResponseCorrect(item, responseMap.get(item.id))) {
      listeningScore += item.points;
    }
  }

  listeningScore = Math.max(0, Math.min(100, listeningScore));

  const matchedTier =
    placementData.tiers.find(
      (t) => listeningScore >= t.minScore && listeningScore <= t.maxScore
    ) || placementData.tiers[0];

  // Extract gapProfile from P-G1 self-report item if answered
  const gapItem = placementData.items.find((it) => it.type === 'self_report_gap');
  let gapProfile = null;
  if (gapItem && responseMap.has(gapItem.id)) {
    const raw = responseMap.get(gapItem.id);
    const chosenId =
      typeof raw === 'string'
        ? raw
        : raw?.gapProfile || raw?.optionId || raw?.answer || null;
    const validProfiles = new Set(['high_gap', 'mid_gap', 'beginner_ear']);
    if (validProfiles.has(chosenId)) {
      gapProfile = chosenId;
    } else if (Array.isArray(gapItem.options)) {
      const opt = gapItem.options.find((o) => o.id === chosenId);
      if (opt && validProfiles.has(opt.gapProfile)) {
        gapProfile = opt.gapProfile;
      }
    }
  }

  if (!gapProfile) {
    if (listeningScore >= 65) gapProfile = 'high_gap';
    else if (listeningScore >= 35) gapProfile = 'mid_gap';
    else gapProfile = 'beginner_ear';
  }

  return {
    tier: matchedTier.tier,
    tierName: matchedTier.tierName,
    listeningScore,
    gapProfile,
    scaffolding: { ...matchedTier.scaffolding },
  };
}
