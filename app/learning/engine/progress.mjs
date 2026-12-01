/**
 * Minimal Progress, Error-Backflow, Leitner SRS & Character Unlock Engine.
 * Pure, zero-dependency, JSON-serializable ESM.
 */

export const EMA_ALPHA = 0.3;
export const EMA_PRIOR = 0.5;
export const BACKFLOW_COOLDOWN_TURNS = 2;
export const BACKFLOW_MAX_RETRIES = 2;

// 5-box Leitner intervals: 10 min, 1 day, 3 days, 7 days, 21 days
export const LEITNER_INTERVALS_MS = [
  10 * 60 * 1000,
  1 * 24 * 60 * 60 * 1000,
  3 * 24 * 60 * 60 * 1000,
  7 * 24 * 60 * 60 * 1000,
  21 * 24 * 60 * 60 * 1000,
];

const DEFAULT_TONE_KEYS = ['T1', 'T2', 'T3', 'T4', 'T5', 'T7', 'T8'];
const DEFAULT_SANDHI_KEYS = [
  '1->7',
  '7->3',
  '3->2',
  '2->1',
  '5->7',
  '4p->8',
  '4h->2',
  '8p->4',
  '8h->3',
  'pre-neutral',
];

const AUNTIE_CORE_KEYS = ['T2', '2->1', '1->7'];

function round6(num) {
  return Math.round(num * 1e6) / 1e6;
}

function setOwnProperty(obj, key, value) {
  Object.defineProperty(obj, key, {
    value,
    writable: true,
    enumerable: true,
    configurable: true,
  });
}

function getOwnProperty(obj, key) {
  return obj && Object.hasOwn(obj, key) ? obj[key] : undefined;
}

function createEmptyStat() {
  return {
    attempts: 0,
    correct: 0,
    emaAccuracy: EMA_PRIOR,
    streak: 0,
    lastMissedAt: null,
  };
}

function isToneKey(key) {
  return typeof key === 'string' && /^T[1234578]$/.test(key);
}

function computePriority(emaAccuracy, missCount) {
  return round6((1 - emaAccuracy) + 0.15 * Math.min(missCount, 3));
}

function normalizeNowIso(nowIso) {
  if (typeof nowIso === 'string') {
    const parsed = Date.parse(nowIso);
    if (!Number.isNaN(parsed)) {
      return new Date(parsed).toISOString();
    }
  }
  return new Date().toISOString();
}

function addMsIso(nowIso, deltaMs) {
  const safeIso = normalizeNowIso(nowIso);
  return new Date(Date.parse(safeIso) + deltaMs).toISOString();
}

/**
 * Create a clean, JSON-serializable LearnerProfile initialized with starter unlocks
 * and default EMA priors across all 7 citation tones and 10 sandhi/boundary keys.
 *
 * @param {string} learnerId
 * @param {object | null} [placementResult]
 * @returns {object}
 */
export function createLearnerProfile(learnerId, placementResult = null) {
  if (typeof learnerId !== 'string' || learnerId.trim().length === 0) {
    throw new Error('createLearnerProfile requires a non-empty string learnerId.');
  }

  const toneStats = {};
  for (const key of DEFAULT_TONE_KEYS) {
    toneStats[key] = createEmptyStat();
  }

  const sandhiStats = {};
  for (const key of DEFAULT_SANDHI_KEYS) {
    sandhiStats[key] = createEmptyStat();
  }

  return {
    schemaVersion: '1.0.0',
    learnerId,
    placement: placementResult
      ? {
          tier: placementResult.tier,
          tierName: placementResult.tierName,
          listeningScore: placementResult.listeningScore,
          gapProfile: placementResult.gapProfile,
          accentPreference: placementResult.accentPreference || 'general',
          scaffolding: { ...placementResult.scaffolding },
        }
      : null,
    toneStats,
    sandhiStats,
    reviewQueue: [],
    sessionBackflow: {
      turnIndex: 0,
      queue: [],
      retryCounts: {},
    },
    reviewSessionsCompleted: 0,
    chapters: {
      ch1: {
        status: 'not_started',
        bestRoleplayAccuracy: 0,
        completedAt: null,
      },
      ch2: {
        status: 'not_started',
        bestRoleplayAccuracy: 0,
        completedAt: null,
      },
      ch3: {
        status: 'not_started',
        bestRoleplayAccuracy: 0,
        completedAt: null,
      },
    },
    unlocks: {
      grandma: { unlocked: true, reason: 'starter', unlockedAt: null },
      learner: { unlocked: true, reason: 'starter', unlockedAt: null },
      auntie: { unlocked: false, reason: 'locked', unlockedAt: null },
      driver: { unlocked: false, reason: 'locked', unlockedAt: null },
    },
  };
}

/**
 * Deterministically evaluate character unlock thresholds for a LearnerProfile.
 *
 * Rules:
 * - grandma & learner: always unlocked (starter).
 * - auntie: ch1 completed AND ch1.bestRoleplayAccuracy >= 0.70 AND
 *   T2, 2->1, 1->7 each have attempts >= 2 and emaAccuracy >= 0.65.
 * - driver: auntie unlocked AND (ch2 completed OR (>= 5 distinct tone/sandhi keys
 *   with attempts >= 1 and emaAccuracy >= 0.75 AND reviewSessionsCompleted >= 3)).
 *
 * @param {object} profile
 * @param {string} [nowIso]
 * @returns {{ unlocks: object, newlyUnlocked: string[] }}
 */
export function evaluateUnlocks(profile, nowIso) {
  if (!profile || typeof profile !== 'object') {
    throw new Error('evaluateUnlocks requires a valid LearnerProfile.');
  }
  const safeNowIso = normalizeNowIso(nowIso);

  const prevUnlocks = profile.unlocks && typeof profile.unlocks === 'object' ? profile.unlocks : {};
  const prevGrandma = getOwnProperty(prevUnlocks, 'grandma');
  const prevLearner = getOwnProperty(prevUnlocks, 'learner');
  const prevAuntie = getOwnProperty(prevUnlocks, 'auntie');
  const prevDriver = getOwnProperty(prevUnlocks, 'driver');

  const unlocks = {
    grandma: {
      unlocked: true,
      reason: 'starter',
      unlockedAt: prevGrandma?.unlockedAt ?? null,
    },
    learner: {
      unlocked: true,
      reason: 'starter',
      unlockedAt: prevLearner?.unlockedAt ?? null,
    },
    auntie: prevAuntie
      ? { ...prevAuntie }
      : { unlocked: false, reason: 'locked', unlockedAt: null },
    driver: prevDriver
      ? { ...prevDriver }
      : { unlocked: false, reason: 'locked', unlockedAt: null },
  };

  const newlyUnlocked = [];

  // Auntie Lin unlock check
  if (!unlocks.auntie.unlocked) {
    const ch1 = getOwnProperty(profile.chapters, 'ch1');
    const ch1Done = ch1?.status === 'completed' && (ch1?.bestRoleplayAccuracy ?? 0) >= 0.7;

    const coreReady = AUNTIE_CORE_KEYS.every((key) => {
      const stat = isToneKey(key)
        ? getOwnProperty(profile.toneStats, key)
        : getOwnProperty(profile.sandhiStats, key);
      return stat && stat.attempts >= 2 && stat.emaAccuracy >= 0.65;
    });

    if (ch1Done && coreReady) {
      unlocks.auntie = {
        unlocked: true,
        reason: 'ch1_mastery',
        unlockedAt: safeNowIso,
      };
      newlyUnlocked.push('auntie');
    }
  }

  // Uncle Chen (driver) unlock check
  if (!unlocks.driver.unlocked && unlocks.auntie.unlocked) {
    const ch2Done = getOwnProperty(profile.chapters, 'ch2')?.status === 'completed';

    const allStats = [
      ...Object.values(profile.toneStats || {}),
      ...Object.values(profile.sandhiStats || {}),
    ];
    const masteredKeyCount = allStats.filter(
      (s) => s && s.attempts >= 1 && s.emaAccuracy >= 0.75
    ).length;
    const reviewSessions = profile.reviewSessionsCompleted || 0;

    if (ch2Done || (masteredKeyCount >= 5 && reviewSessions >= 3)) {
      unlocks.driver = {
        unlocked: true,
        reason: ch2Done ? 'ch2_completed' : 'cumulative_mastery',
        unlockedAt: safeNowIso,
      };
      newlyUnlocked.push('driver');
    }
  }

  return { unlocks, newlyUnlocked };
}

/**
 * Record a learner attempt, update EMA mastery, update intra-session backflow and
 * inter-session Leitner SRS queue, update chapter/review progress, and evaluate unlocks.
 * Does NOT mutate the caller's profile object.
 *
 * @param {object} profile
 * @param {{
 *   itemId?: string,
 *   targetKey?: string,
 *   isCorrect?: boolean,
 *   chapterId?: string,
 *   stage?: string,
 *   chapterCompleted?: boolean,
 *   roleplayAccuracy?: number,
 *   reviewSessionCompleted?: boolean
 * }} attempt
 * @param {string} [nowIso]
 * @returns {{ profile: object, backflowItem: object | null, unlockedNow: string[] }}
 */
export function recordAttempt(profile, attempt, nowIso) {
  if (!profile || typeof profile !== 'object') {
    throw new Error('recordAttempt requires a valid LearnerProfile.');
  }
  if (!attempt || typeof attempt !== 'object') {
    throw new Error('recordAttempt requires an attempt object.');
  }

  const safeNowIso = normalizeNowIso(nowIso);
  const next = structuredClone(profile);

  if (!next.toneStats || typeof next.toneStats !== 'object' || Array.isArray(next.toneStats)) {
    next.toneStats = {};
  }
  if (!next.sandhiStats || typeof next.sandhiStats !== 'object' || Array.isArray(next.sandhiStats)) {
    next.sandhiStats = {};
  }
  if (!Array.isArray(next.reviewQueue)) {
    next.reviewQueue = [];
  }
  if (!next.chapters || typeof next.chapters !== 'object' || Array.isArray(next.chapters)) {
    next.chapters = {};
  }
  if (
    !next.sessionBackflow ||
    typeof next.sessionBackflow !== 'object' ||
    Array.isArray(next.sessionBackflow)
  ) {
    next.sessionBackflow = { turnIndex: 0, queue: [], retryCounts: {} };
  }
  if (
    typeof next.sessionBackflow.turnIndex !== 'number' ||
    !Number.isFinite(next.sessionBackflow.turnIndex)
  ) {
    next.sessionBackflow.turnIndex = 0;
  }
  if (!Array.isArray(next.sessionBackflow.queue)) {
    next.sessionBackflow.queue = [];
  }
  if (
    !next.sessionBackflow.retryCounts ||
    typeof next.sessionBackflow.retryCounts !== 'object' ||
    Array.isArray(next.sessionBackflow.retryCounts)
  ) {
    next.sessionBackflow.retryCounts = {};
  }

  next.sessionBackflow.turnIndex += 1;
  const currentTurn = next.sessionBackflow.turnIndex;

  const { itemId, targetKey, isCorrect } = attempt;
  const hasValidTargetKey = typeof targetKey === 'string' && targetKey.trim().length > 0;
  const hasValidItemId = typeof itemId === 'string' && itemId.trim().length > 0;
  let updatedEma = EMA_PRIOR;

  // 1. Update EMA mastery stat if targetKey & isCorrect are provided
  if (hasValidTargetKey && typeof isCorrect === 'boolean') {
    const bucket = isToneKey(targetKey) ? next.toneStats : next.sandhiStats;
    if (!Object.hasOwn(bucket, targetKey)) {
      setOwnProperty(bucket, targetKey, createEmptyStat());
    }
    const stat = bucket[targetKey];
    const outcome = isCorrect ? 1 : 0;
    stat.attempts += 1;
    if (isCorrect) {
      stat.correct += 1;
      stat.streak += 1;
    } else {
      stat.streak = 0;
      stat.lastMissedAt = safeNowIso;
    }
    stat.emaAccuracy = round6(EMA_ALPHA * outcome + (1 - EMA_ALPHA) * stat.emaAccuracy);
    updatedEma = stat.emaAccuracy;
  }

  // 2. Update intra-session error backflow (2-turn cooldown, max 2 retries/session, clears on 1 clean retry)
  if (hasValidItemId && hasValidTargetKey && typeof isCorrect === 'boolean') {
    const pairKey = `${itemId}::${targetKey}`;
    if (!isCorrect) {
      const retriesSoFar = Object.hasOwn(next.sessionBackflow.retryCounts, pairKey)
        ? next.sessionBackflow.retryCounts[pairKey]
        : 0;
      if (retriesSoFar < BACKFLOW_MAX_RETRIES) {
        setOwnProperty(next.sessionBackflow.retryCounts, pairKey, retriesSoFar + 1);
        const existingIdx = next.sessionBackflow.queue.findIndex(
          (q) => q && q.itemId === itemId && q.targetKey === targetKey
        );
        const entry = {
          itemId,
          targetKey,
          availableAtTurn: currentTurn + BACKFLOW_COOLDOWN_TURNS,
          retryNumber: retriesSoFar + 1,
        };
        if (existingIdx >= 0) {
          next.sessionBackflow.queue[existingIdx] = entry;
        } else {
          next.sessionBackflow.queue.push(entry);
        }
      } else {
        next.sessionBackflow.queue = next.sessionBackflow.queue.filter(
          (q) => q && !(q.itemId === itemId && q.targetKey === targetKey)
        );
      }
    } else {
      // Clear from intra-session backflow on 1 clean retry
      next.sessionBackflow.queue = next.sessionBackflow.queue.filter(
        (q) => q && !(q.itemId === itemId && q.targetKey === targetKey)
      );
    }
  }

  // Surface any intra-session backflow item whose cooldown has elapsed
  const dueBackflowIdx = next.sessionBackflow.queue.findIndex(
    (q) => q && q.availableAtTurn <= currentTurn
  );
  const backflowItem =
    dueBackflowIdx >= 0 ? { ...next.sessionBackflow.queue[dueBackflowIdx] } : null;

  // 3. Update inter-session 5-box Leitner SRS queue
  if (hasValidItemId && hasValidTargetKey && typeof isCorrect === 'boolean') {
    const existingIdx = next.reviewQueue.findIndex(
      (r) => r && r.itemId === itemId && r.targetKey === targetKey
    );

    if (!isCorrect) {
      if (existingIdx >= 0) {
        const entry = next.reviewQueue[existingIdx];
        const prevMiss =
          typeof entry.missCount === 'number' && Number.isFinite(entry.missCount) && entry.missCount >= 0
            ? entry.missCount
            : 0;
        entry.box = 1;
        entry.missCount = prevMiss + 1;
        entry.dueAt = addMsIso(safeNowIso, LEITNER_INTERVALS_MS[0]);
        entry.priority = computePriority(updatedEma, entry.missCount);
      } else {
        const missCount = 1;
        next.reviewQueue.push({
          itemId,
          targetKey,
          box: 1,
          dueAt: addMsIso(safeNowIso, LEITNER_INTERVALS_MS[0]),
          priority: computePriority(updatedEma, missCount),
          missCount,
        });
      }
    } else if (existingIdx >= 0) {
      const entry = next.reviewQueue[existingIdx];
      const currentBox =
        Number.isInteger(entry.box) && entry.box >= 1 && entry.box <= LEITNER_INTERVALS_MS.length
          ? entry.box
          : 1;
      const safeMiss =
        typeof entry.missCount === 'number' && Number.isFinite(entry.missCount) && entry.missCount >= 0
          ? entry.missCount
          : 0;
      entry.box = Math.min(currentBox + 1, LEITNER_INTERVALS_MS.length);
      entry.missCount = safeMiss;
      entry.dueAt = addMsIso(safeNowIso, LEITNER_INTERVALS_MS[entry.box - 1]);
      entry.priority = computePriority(updatedEma, safeMiss);
    }
  }

  // 4. Update chapter progress & review sessions
  if (typeof attempt.chapterId === 'string' && attempt.chapterId.trim().length > 0) {
    if (!Object.hasOwn(next.chapters, attempt.chapterId)) {
      setOwnProperty(next.chapters, attempt.chapterId, {
        status: 'not_started',
        bestRoleplayAccuracy: 0,
        completedAt: null,
      });
    }
    const ch = next.chapters[attempt.chapterId];
    if (typeof attempt.roleplayAccuracy === 'number' && Number.isFinite(attempt.roleplayAccuracy)) {
      const clampedAccuracy = Math.max(0, Math.min(1, attempt.roleplayAccuracy));
      const prevBest =
        typeof ch.bestRoleplayAccuracy === 'number' && Number.isFinite(ch.bestRoleplayAccuracy)
          ? ch.bestRoleplayAccuracy
          : 0;
      ch.bestRoleplayAccuracy = Math.max(prevBest, clampedAccuracy);
    }
    if (attempt.chapterCompleted) {
      ch.status = 'completed';
      if (!ch.completedAt) ch.completedAt = safeNowIso;
    } else if (ch.status === 'not_started') {
      ch.status = 'in_progress';
    }
  }

  if (attempt.reviewSessionCompleted) {
    next.reviewSessionsCompleted = (next.reviewSessionsCompleted || 0) + 1;
  }

  // 5. Evaluate deterministic character unlocks
  const { unlocks, newlyUnlocked } = evaluateUnlocks(next, safeNowIso);
  next.unlocks = unlocks;

  return {
    profile: next,
    backflowItem,
    unlockedNow: newlyUnlocked,
  };
}

/**
 * Retrieve due inter-session review items sorted by priority DESC (tie-break: dueAt ASC).
 *
 * @param {object} profile
 * @param {{ limit?: number, nowIso?: string }} [options]
 * @returns {Array<object>}
 */
export function getDueReviews(profile, options = {}) {
  if (!profile || !Array.isArray(profile.reviewQueue)) return [];
  const opts = options && typeof options === 'object' ? options : {};
  const rawLimit = opts.limit === undefined ? 5 : opts.limit;

  let safeLimit;
  if (rawLimit === Infinity) {
    safeLimit = Infinity;
  } else if (typeof rawLimit === 'number' && Number.isFinite(rawLimit)) {
    safeLimit = Math.floor(rawLimit);
  } else {
    safeLimit = 0;
  }
  if (safeLimit <= 0) return [];

  const nowMs = Date.parse(normalizeNowIso(opts.nowIso));

  const due = profile.reviewQueue
    .filter((item) => {
      if (!item || typeof item !== 'object') return false;
      const dueMs = Date.parse(item.dueAt);
      return !Number.isNaN(dueMs) && dueMs <= nowMs;
    })
    .sort((a, b) => {
      if (b.priority !== a.priority) return b.priority - a.priority;
      return Date.parse(a.dueAt) - Date.parse(b.dueAt);
    });

  const sliced = safeLimit === Infinity ? due : due.slice(0, safeLimit);
  return sliced.map((item) => ({ ...item }));
}
