/**
 * Tier 2 — Boundary, Corner, and Negative-Input E2E Tests
 *
 * Verifies exact mathematical thresholds, dialect/coda edge cases, invalid/empty
 * inputs, 3-tier honest asset statuses, and negative validator rejection in
 * isolated temporary directories (zero repo mutation).
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  CANONICAL_IDS,
  ALL_33_VOICE_AUDIO_IDS,
  TRACKABLE_TONE_KEYS,
  TRACKABLE_SANDHI_KEYS,
  repoPath,
  readJson,
  loadLearningBarrel,
  readJpegInfo,
  createMockAudioContextClass,
  loadSfxEngine,
  isCharacterUnlocked,
  getSkillMastery,
  getReviewItemKey,
  buildAttemptPayload,
  getAnnotatedSurfaceTone,
  getPlacementItems,
  buildPlacementResponse,
  configureProfileForUnlockBoundary,
  runPythonScript,
} from './_helpers.mjs';

/**
 * Helper to copy a minimal self-contained repo subset into a fresh os.tmpdir()
 * so negative validator tests never mutate the real workspace.
 */
function copyRepoSubsetToTemp() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bobamama-e2e-neg-'));
  const toCopy = [
    'scripts/validate-assets.py',
    'assets',
    'icons',
    'docs/assets',
    'index.html',
    'styles.css',
    'manifest.webmanifest',
    'DESIGN.md',
  ];
  for (const rel of toCopy) {
    const src = repoPath(rel);
    if (!fs.existsSync(src)) continue;
    const dst = path.join(tmpDir, rel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.cpSync(src, dst, { recursive: true });
  }
  return tmpDir;
}

describe('Tier 2 — Sandhi Dialect, Coda & Invalid-Input Boundaries (LD-03)', () => {
  it('Rejects invalid tone numbers (6, 9, -1, NaN) without treating Tone 6 as valid', async () => {
    const { getSurfaceTone, validateSurfaceTone } = await loadLearningBarrel();
    for (const badTone of [6, 9, -1, Number.NaN]) {
      assert.throws(
        () => getSurfaceTone(badTone, { position: 'non-final' }),
        `getSurfaceTone(${badTone}) must throw on invalid tone`
      );
      let threw = false;
      let res = null;
      try {
        res = validateSurfaceTone(badTone, 1, { position: 'non-final' });
      } catch {
        threw = true;
      }
      assert.ok(
        threw || res?.isValid === false,
        `validateSurfaceTone(${badTone}, 1) must throw or return isValid:false`
      );
    }
  });

  it('Enforces Tone 5 General (5→7) vs Northern (5→3) dialect variant flags, ruleKey & matchedRule', async () => {
    const { getSurfaceTone, validateSurfaceTone } = await loadLearningBarrel();

    // General accent: 7 is primary, 3 is dialect variant, 2 is invalid
    const genSurf = getSurfaceTone(5, { position: 'non-final', accent: 'general' });
    assert.equal(genSurf.primary, 7);
    assert.ok(typeof genSurf.ruleKey === 'string' && genSurf.ruleKey.length > 0, 'getSurfaceTone must return non-empty ruleKey');

    const genPrimary = validateSurfaceTone(5, 7, { position: 'non-final', accent: 'general' });
    assert.equal(genPrimary.isValid, true);
    assert.equal(genPrimary.isDialectVariant, false);
    assert.ok(typeof genPrimary.matchedRule === 'string' && genPrimary.matchedRule.length > 0, 'validateSurfaceTone must return matchedRule');

    const genNorthern = validateSurfaceTone(5, 3, { position: 'non-final', accent: 'general' });
    assert.equal(genNorthern.isValid, true);
    assert.equal(genNorthern.isDialectVariant, true);
    assert.ok(typeof genNorthern.matchedRule === 'string' && genNorthern.matchedRule.length > 0);

    const genWrong = validateSurfaceTone(5, 2, { position: 'non-final', accent: 'general' });
    assert.equal(genWrong.isValid, false);

    // Northern accent: 3 is primary, 7 is symmetric dialect variant
    const northSurf = getSurfaceTone(5, { position: 'non-final', accent: 'northern' });
    assert.equal(northSurf.primary, 3);
    assert.ok(northSurf.accepted.includes(3));
    assert.ok(typeof northSurf.ruleKey === 'string' && northSurf.ruleKey.length > 0);

    const northPrimary = validateSurfaceTone(5, 3, { position: 'non-final', accent: 'northern' });
    assert.equal(northPrimary.isValid, true);
    assert.equal(northPrimary.isDialectVariant, false);
    assert.ok(typeof northPrimary.matchedRule === 'string' && northPrimary.matchedRule.length > 0);

    const northGeneral = validateSurfaceTone(5, 7, { position: 'non-final', accent: 'northern' });
    assert.equal(northGeneral.isValid, true, 'Northern accent must accept General 5→7 as valid');
    assert.equal(northGeneral.isDialectVariant, true, 'General 5→7 under Northern accent must flag isDialectVariant=true');
    assert.ok(typeof northGeneral.matchedRule === 'string' && northGeneral.matchedRule.length > 0);
  });

  it('Enforces checked codas (-p/-t/-k vs -h) and rejects citation retention in non-final position', async () => {
    const { getSurfaceTone, validateSurfaceTone } = await loadLearningBarrel();

    for (const stopCoda of ['p', 't', 'k']) {
      assert.equal(getSurfaceTone(4, { coda: stopCoda, position: 'non-final' }).primary, 8);
      assert.equal(validateSurfaceTone(4, 8, { coda: stopCoda, position: 'non-final' }).isValid, true);
      assert.equal(validateSurfaceTone(4, 2, { coda: stopCoda, position: 'non-final' }).isValid, false);

      assert.equal(getSurfaceTone(8, { coda: stopCoda, position: 'non-final' }).primary, 4);
      assert.equal(validateSurfaceTone(8, 4, { coda: stopCoda, position: 'non-final' }).isValid, true);
      assert.equal(validateSurfaceTone(8, 3, { coda: stopCoda, position: 'non-final' }).isValid, false);
    }

    assert.equal(getSurfaceTone(4, { coda: 'h', position: 'non-final' }).primary, 2);
    assert.equal(validateSurfaceTone(4, 2, { coda: 'h', position: 'non-final' }).isValid, true);
    assert.equal(validateSurfaceTone(4, 8, { coda: 'h', position: 'non-final' }).isValid, false);

    assert.equal(getSurfaceTone(8, { coda: 'h', position: 'non-final' }).primary, 3);
    assert.equal(validateSurfaceTone(8, 3, { coda: 'h', position: 'non-final' }).isValid, true);
    assert.equal(validateSurfaceTone(8, 4, { coda: 'h', position: 'non-final' }).isValid, false);

    // Citation tone kept erroneously in non-final position
    assert.equal(validateSurfaceTone(2, 2, { position: 'non-final' }).isValid, false);
  });

  it('Enforces pre-neutral (--) boundary retention, empty phrase [], and single-syllable phrase', async () => {
    const { getSurfaceTone, analyzePhrase } = await loadLearningBarrel();

    const preNeutral = getSurfaceTone(2, { position: 'pre-neutral' });
    assert.equal(
      preNeutral.primary,
      2,
      'Pre-neutral syllable must retain citation Tone 2 (no 2→1 sandhi)'
    );
    assert.ok(typeof preNeutral.ruleKey === 'string' && preNeutral.ruleKey.length > 0);

    // Authentic Tone 8 -p syllable (tsa̍p 'ten', 8p→4) + pre-neutral Tone 2 + neutral (--)
    const analyzed = analyzePhrase([
      { text: 'tsa̍p', syllable: 'tsa̍p', citationTone: 8, coda: 'p' },
      { text: 'pá', syllable: 'pá', citationTone: 2 },
      { text: 'bē', syllable: 'bē', citationTone: 7, isNeutral: true },
    ]);
    assert.equal(analyzed.length, 3);
    assert.equal(getAnnotatedSurfaceTone(analyzed[0]), 4, 'First syllable tsa̍p (8p) must sandhi to 4');
    assert.equal(
      getAnnotatedSurfaceTone(analyzed[1]),
      2,
      'Pre-neutral syllable must retain citation Tone 2'
    );

    assert.deepEqual(analyzePhrase([]), []);
    const single = analyzePhrase([{ text: 'má', syllable: 'má', citationTone: 2 }]);
    assert.equal(single.length, 1);
    assert.equal(getAnnotatedSurfaceTone(single[0]), 2);
  });
});

describe('Tier 2 — Placement Thresholds, Skip Branching & Empty Inputs (LD-01, LD-02)', () => {
  it('Skips P-L4 when both P-L1 and P-L2 are missed, and includes P-L4 otherwise', async () => {
    const placementData = readJson('app/learning/data/placement-v1.json');
    const items = getPlacementItems(placementData);
    const { getNextPlacementItem } = await loadLearningBarrel();

    // Path A: miss both P-L1 and P-L2
    const answersSkip = [];
    const seenSkip = [];
    for (let step = 0; step < items.length + 2; step += 1) {
      const next = getNextPlacementItem(answersSkip, placementData);
      if (!next) break;
      const id = next.id ?? next.itemId;
      assert.equal(seenSkip.includes(id), false, `Duplicate placement item returned: ${id}`);
      seenSkip.push(id);
      const isL1orL2 = id === 'P-L1' || id === 'P-L2';
      answersSkip.push(buildPlacementResponse(next, { correct: !isL1orL2 }));
    }
    assert.equal(
      seenSkip.includes('P-L4'),
      false,
      'P-L4 must be skipped when both P-L1 and P-L2 are missed'
    );

    // Path B: answer P-L1 correctly
    const answersFull = [];
    const seenFull = [];
    for (let step = 0; step < items.length + 2; step += 1) {
      const next = getNextPlacementItem(answersFull, placementData);
      if (!next) break;
      const id = next.id ?? next.itemId;
      seenFull.push(id);
      answersFull.push(buildPlacementResponse(next, { correct: true }));
    }
    assert.equal(
      seenFull.includes('P-L4'),
      true,
      'P-L4 must be included when P-L1/P-L2 are not both missed'
    );
    assert.equal(
      getNextPlacementItem(answersFull, placementData),
      null,
      'getNextPlacementItem must return null once all items are answered'
    );

    // Path C: single-missed (P-L1 wrong, P-L2 right) -> P-L4 must STILL be included (AND, not OR)
    const answersSingleMiss = [];
    const seenSingleMiss = [];
    for (let step = 0; step < items.length + 2; step += 1) {
      const next = getNextPlacementItem(answersSingleMiss, placementData);
      if (!next) break;
      const id = next.id ?? next.itemId;
      seenSingleMiss.push(id);
      answersSingleMiss.push(buildPlacementResponse(next, { correct: id !== 'P-L1' }));
    }
    assert.equal(
      seenSingleMiss.includes('P-L4'),
      true,
      'P-L4 must still be included when only P-L1 is missed (P-L2 correct)'
    );
  });

  it('Maps exact listening score boundaries 0, 34, 35, 64, 65, 84, 85, 100 to T1–T4', async () => {
    const realData = readJson('app/learning/data/placement-v1.json');
    const { evaluatePlacement } = await loadLearningBarrel();

    // Empty responses -> T1 fresh_ear with score 0
    const emptyRes = evaluatePlacement([], realData);
    assert.equal(emptyRes.tier, 'T1');
    assert.equal(emptyRes.tierName, 'fresh_ear');
    assert.equal(emptyRes.listeningScore, 0);
    assert.equal(emptyRes.scaffolding.showHanziByDefault, false);

    // Synthetic 100-item listening fixture (1 point each) cloned from realData metadata
    // so exact integer boundaries 0, 34, 35, 64, 65, 84, 85, 100 are directly testable
    const syntheticItems = Array.from({ length: 100 }, (_, idx) => ({
      id: `SYN-L${idx + 1}`,
      type: 'listening',
      category: 'listening',
      section: 'listening',
      dimension: 'listening',
      weight: 1,
      points: 1,
      correctOptionId: 'a',
      options: [
        { id: 'a', label: 'A', isCorrect: true },
        { id: 'b', label: 'B', isCorrect: false },
      ],
    }));
    const syntheticData = {
      ...realData,
      items: syntheticItems,
    };

    const expectedBoundaries = [
      [0, 'T1', 'fresh_ear'],
      [34, 'T1', 'fresh_ear'],
      [35, 'T2', 'kitchen_ear'],
      [64, 'T2', 'kitchen_ear'],
      [65, 'T3', 'home_ear'],
      [84, 'T3', 'home_ear'],
      [85, 'T4', 'fluent_ear'],
      [100, 'T4', 'fluent_ear'],
    ];

    const speedsByTier = {};
    for (const [score, expectedTier, expectedName] of expectedBoundaries) {
      const responses = syntheticItems.map((item, idx) =>
        buildPlacementResponse(item, { correct: idx < score })
      );
      const result = evaluatePlacement(responses, syntheticData);
      assert.equal(result.listeningScore, score, `Expected listeningScore ${score}`);
      assert.equal(result.tier, expectedTier, `Score ${score} must map to ${expectedTier}`);
      assert.equal(result.tierName, expectedName, `Score ${score} must map to ${expectedName}`);
      speedsByTier[expectedTier] = result.scaffolding.audioSpeed;
    }

    assert.ok(
      speedsByTier.T1 <= speedsByTier.T2 &&
        speedsByTier.T2 <= speedsByTier.T3 &&
        speedsByTier.T3 <= speedsByTier.T4,
      `audioSpeed should be monotonically non-decreasing across T1..T4: ${JSON.stringify(speedsByTier)}`
    );
  });
});

describe('Tier 2 — Feedback Fallback & Progress/Unlock Exact Boundaries (LD-06, LD-08, LD-09, LD-10)', () => {
  it('resolveFeedback handles unmapped tone pairs and missing sandhiRule without throwing', async () => {
    const templatesData = readJson('app/learning/data/feedback-templates.json');
    const { resolveFeedback } = await loadLearningBarrel();

    const fb = resolveFeedback(
      { expectedTone: 8, actualTone: 7, isCorrect: false },
      templatesData
    );
    for (const key of ['key', 'title', 'body', 'cue', 'spriteId', 'sfxId']) {
      assert.ok(typeof fb[key] === 'string' && fb[key].length > 0, `Fallback missing "${key}"`);
    }
    assert.ok(CANONICAL_IDS.bobamamaSprites.includes(fb.spriteId));
    assert.ok(CANONICAL_IDS.sfx.includes(fb.sfxId));
  });

  it('Verifies exact EMA math (alpha=0.3, prior=0.5) across all 17 skill keys', async () => {
    const { createLearnerProfile, recordAttempt } = await loadLearningBarrel();
    let profile = createLearnerProfile('tier2-ema-exact');

    // Track all 7 tone keys + 10 sandhi keys
    for (const key of [...TRACKABLE_TONE_KEYS, ...TRACKABLE_SANDHI_KEYS]) {
      const r = recordAttempt(
        profile,
        buildAttemptPayload({ skillKey: key, isCorrect: true, itemId: `item_${key}` }),
        '2026-12-01T10:00:00.000Z'
      );
      profile = r.profile;
      const m = getSkillMastery(profile, key);
      assert.ok(m, `Skill key "${key}" must be tracked`);
      assert.ok(Math.abs(m.emaAccuracy - 0.65) < 1e-6, `${key} 1st correct expected 0.65, got ${m.emaAccuracy}`);
    }

    // Exact multi-step sequence on a fresh profile: miss -> miss -> hit
    let p2 = createLearnerProfile('tier2-ema-seq');
    p2 = recordAttempt(p2, buildAttemptPayload({ skillKey: 'T2', isCorrect: false, itemId: 'i1' }), '2026-12-01T10:00:00.000Z').profile;
    assert.ok(Math.abs(getSkillMastery(p2, 'T2').emaAccuracy - 0.35) < 1e-6);
    p2 = recordAttempt(p2, buildAttemptPayload({ skillKey: 'T2', isCorrect: false, itemId: 'i1' }), '2026-12-01T10:01:00.000Z').profile;
    assert.ok(Math.abs(getSkillMastery(p2, 'T2').emaAccuracy - 0.245) < 1e-6);
    p2 = recordAttempt(p2, buildAttemptPayload({ skillKey: 'T2', isCorrect: true, itemId: 'i1' }), '2026-12-01T10:02:00.000Z').profile;
    assert.ok(Math.abs(getSkillMastery(p2, 'T2').emaAccuracy - 0.4715) < 1e-6);
    assert.equal(getSkillMastery(p2, 'T2').attempts, 3);
  });

  it('Enforces intra-session backflow 2-turn cooldown & max 2 retries per session', async () => {
    const { createLearnerProfile, recordAttempt } = await loadLearningBarrel();
    let profile = createLearnerProfile('tier2-backflow');

    const matchesBackflow = (item) =>
      Boolean(item && (item.itemId === 'turn_1' || getReviewItemKey(item) === '2->1'));

    // Turn 1: miss item A -> schedules retry (not immediate)
    const r1 = recordAttempt(
      profile,
      buildAttemptPayload({ skillKey: '2->1', isCorrect: false, itemId: 'turn_1', sessionId: 's1', turnIndex: 1 }),
      '2026-12-01T10:00:00.000Z'
    );
    profile = r1.profile;
    assert.equal(Boolean(r1.backflowItem), false, 'Turn 1 miss must not surface backflow immediately (2-turn cooldown)');

    // Turn 2: filler turn (only 1 turn elapsed -> cooldown still active)
    const r2 = recordAttempt(
      profile,
      buildAttemptPayload({ skillKey: 'T1', isCorrect: true, itemId: 'turn_2', sessionId: 's1', turnIndex: 2 }),
      '2026-12-01T10:01:00.000Z'
    );
    profile = r2.profile;
    assert.equal(Boolean(r2.backflowItem), false, 'Turn 2 (1 turn after miss) must still respect 2-turn cooldown');

    // Turn 3: 2 turns elapsed -> backflow item surfaces
    const r3 = recordAttempt(
      profile,
      buildAttemptPayload({ skillKey: 'T3', isCorrect: true, itemId: 'turn_3', sessionId: 's1', turnIndex: 3 }),
      '2026-12-01T10:02:00.000Z'
    );
    profile = r3.profile;
    assert.ok(
      matchesBackflow(r3.backflowItem),
      `Turn 3 (2 turns after miss) must surface backflow item for 2->1/turn_1, got ${JSON.stringify(r3.backflowItem)}`
    );

    // Repeated misses on same item in same session must cap at max 2 retries
    let backflowCount = 1;
    for (let turn = 4; turn <= 12; turn += 1) {
      const isMiss = turn % 3 === 1;
      const res = recordAttempt(
        profile,
        buildAttemptPayload({
          skillKey: isMiss ? '2->1' : 'T1',
          isCorrect: !isMiss,
          itemId: isMiss ? 'turn_1' : `filler_${turn}`,
          sessionId: 's1',
          turnIndex: turn,
        }),
        `2026-12-01T10:${String(turn).padStart(2, '0')}:00.000Z`
      );
      profile = res.profile;
      if (matchesBackflow(res.backflowItem)) {
        backflowCount += 1;
      }
    }
    assert.ok(
      backflowCount >= 1 && backflowCount <= 2,
      `Expected 1..2 intra-session backflow retries for repeated misses, got ${backflowCount}`
    );
  });

  it('Enforces 5-box Leitner intervals (10m, 1d, 3d, 7d, 21d) & priority ordering', async () => {
    const { createLearnerProfile, recordAttempt, getDueReviews } = await loadLearningBarrel();
    const baseMs = Date.parse('2026-12-01T10:00:00.000Z');
    const isoAt = (offsetMs) => new Date(baseMs + offsetMs).toISOString();
    const MIN = 60 * 1000;
    const DAY = 24 * 60 * MIN;

    // Fresh profile has no due reviews
    let profile = createLearnerProfile('tier2-leitner');
    assert.deepEqual(getDueReviews(profile, { nowIso: isoAt(0) }), []);

    // Miss puts skill into Box 1 (10m)
    profile = recordAttempt(profile, buildAttemptPayload({ skillKey: 'T2', isCorrect: false, itemId: 'voc_1' }), isoAt(0)).profile;
    assert.equal(getDueReviews(profile, { nowIso: isoAt(9 * MIN) }).length, 0, 'Not due at +9m');
    assert.equal(getDueReviews(profile, { nowIso: isoAt(10 * MIN + 1000) }).length, 1, 'Due at +10m');

    // Correct review promotes Box 1 -> Box 2 (1d)
    const tBox2 = 11 * MIN;
    profile = recordAttempt(profile, buildAttemptPayload({ skillKey: 'T2', isCorrect: true, itemId: 'voc_1' }), isoAt(tBox2)).profile;
    assert.equal(getDueReviews(profile, { nowIso: isoAt(tBox2 + DAY - MIN) }).length, 0, 'Not due before 1d');
    assert.equal(getDueReviews(profile, { nowIso: isoAt(tBox2 + DAY + MIN) }).length, 1, 'Due after 1d');

    // Box 2 -> Box 3 (3d)
    const tBox3 = tBox2 + DAY + 2 * MIN;
    profile = recordAttempt(profile, buildAttemptPayload({ skillKey: 'T2', isCorrect: true, itemId: 'voc_1' }), isoAt(tBox3)).profile;
    assert.equal(getDueReviews(profile, { nowIso: isoAt(tBox3 + 3 * DAY - MIN) }).length, 0, 'Not due before 3d');
    assert.equal(getDueReviews(profile, { nowIso: isoAt(tBox3 + 3 * DAY + MIN) }).length, 1, 'Due after 3d');

    // Box 3 -> Box 4 (7d)
    const tBox4 = tBox3 + 3 * DAY + 2 * MIN;
    profile = recordAttempt(profile, buildAttemptPayload({ skillKey: 'T2', isCorrect: true, itemId: 'voc_1' }), isoAt(tBox4)).profile;
    assert.equal(getDueReviews(profile, { nowIso: isoAt(tBox4 + 7 * DAY - MIN) }).length, 0, 'Not due before 7d');
    assert.equal(getDueReviews(profile, { nowIso: isoAt(tBox4 + 7 * DAY + MIN) }).length, 1, 'Due after 7d');

    // Box 4 -> Box 5 (21d)
    const tBox5 = tBox4 + 7 * DAY + 2 * MIN;
    profile = recordAttempt(profile, buildAttemptPayload({ skillKey: 'T2', isCorrect: true, itemId: 'voc_1' }), isoAt(tBox5)).profile;
    assert.equal(getDueReviews(profile, { nowIso: isoAt(tBox5 + 21 * DAY - MIN) }).length, 0, 'Not due before 21d');
    assert.equal(getDueReviews(profile, { nowIso: isoAt(tBox5 + 21 * DAY + MIN) }).length, 1, 'Due after 21d');

    // Priority ordering: (1 - emaAccuracy) + 0.15 * min(missCount, 3)
    // All 3 skills enter the error-backflow queue via an initial miss.
    let pOrder = createLearnerProfile('tier2-priority');
    // Skill C (T1): 1 miss + 2 corrects (ema 0.6815, miss 1 -> lowest priority 0.4685)
    pOrder = recordAttempt(pOrder, buildAttemptPayload({ skillKey: 'T1', isCorrect: false, itemId: 'c' }), isoAt(0)).profile;
    pOrder = recordAttempt(pOrder, buildAttemptPayload({ skillKey: 'T1', isCorrect: true, itemId: 'c' }), isoAt(11 * MIN)).profile;
    pOrder = recordAttempt(pOrder, buildAttemptPayload({ skillKey: 'T1', isCorrect: true, itemId: 'c' }), isoAt(2 * DAY)).profile;
    // Skill B (T3): 1 miss (ema 0.35, miss 1 -> medium priority 0.80)
    pOrder = recordAttempt(pOrder, buildAttemptPayload({ skillKey: 'T3', isCorrect: false, itemId: 'b' }), isoAt(0)).profile;
    // Skill A (T2): 2 misses (ema 0.245, miss 2 -> highest priority 1.055)
    pOrder = recordAttempt(pOrder, buildAttemptPayload({ skillKey: 'T2', isCorrect: false, itemId: 'a' }), isoAt(0)).profile;
    pOrder = recordAttempt(pOrder, buildAttemptPayload({ skillKey: 'T2', isCorrect: false, itemId: 'a' }), isoAt(1000)).profile;

    const dueAll = getDueReviews(pOrder, { nowIso: isoAt(30 * DAY) });
    const keys = dueAll.map(getReviewItemKey);
    assert.ok(keys.includes('T2') && keys.includes('T3') && keys.includes('T1'), `Expected T2, T3, T1 in due reviews, got ${JSON.stringify(keys)}`);
    assert.ok(keys.indexOf('T2') < keys.indexOf('T3'), `Expected T2 before T3, got ${JSON.stringify(keys)}`);
    assert.ok(keys.indexOf('T3') < keys.indexOf('T1'), `Expected T3 before T1, got ${JSON.stringify(keys)}`);

    const limited = getDueReviews(pOrder, { limit: 2, nowIso: isoAt(30 * DAY) });
    assert.equal(limited.length, 2, 'limit: 2 must cap returned due reviews to 2');
    assert.equal(getDueReviews(pOrder, { limit: 0, nowIso: isoAt(30 * DAY) }).length, 0);
  });

  it('Enforces exact Auntie Lin (0.69 vs 0.70, 0.64 vs 0.65, attempts 1 vs 2) and Uncle Chen (4 vs 5 keys, 2 vs 3 sessions) unlock boundaries', async () => {
    const { createLearnerProfile, evaluateUnlocks } = await loadLearningBarrel();
    const base = createLearnerProfile('tier2-unlock-bounds');
    const now = '2026-12-05T10:00:00.000Z';

    const passSkills = {
      T2: { attempts: 2, emaAccuracy: 0.65 },
      '2->1': { attempts: 2, emaAccuracy: 0.65 },
      '1->7': { attempts: 2, emaAccuracy: 0.65 },
    };

    // Auntie Negative 1: accuracy 0.69
    const pAcc69 = configureProfileForUnlockBoundary(base, {
      chapter1Completed: true,
      bestRoleplayAccuracy: 0.69,
      skills: passSkills,
    });
    assert.equal(isCharacterUnlocked(evaluateUnlocks(pAcc69, now).unlocks, 'auntie'), false, '0.69 accuracy must keep auntie locked');

    // Auntie Negative 2: T2 EMA 0.64
    const pEma64 = configureProfileForUnlockBoundary(base, {
      chapter1Completed: true,
      bestRoleplayAccuracy: 0.70,
      skills: { ...passSkills, T2: { attempts: 2, emaAccuracy: 0.64 } },
    });
    assert.equal(isCharacterUnlocked(evaluateUnlocks(pEma64, now).unlocks, 'auntie'), false, '0.64 EMA must keep auntie locked');

    // Auntie Negative 3: 2->1 attempts 1
    const pAtt1 = configureProfileForUnlockBoundary(base, {
      chapter1Completed: true,
      bestRoleplayAccuracy: 0.70,
      skills: { ...passSkills, '2->1': { attempts: 1, emaAccuracy: 0.65 } },
    });
    assert.equal(isCharacterUnlocked(evaluateUnlocks(pAtt1, now).unlocks, 'auntie'), false, '1 attempt must keep auntie locked');

    // Auntie Positive: exact threshold
    const pAuntieOk = configureProfileForUnlockBoundary(base, {
      chapter1Completed: true,
      bestRoleplayAccuracy: 0.70,
      skills: passSkills,
    });
    const resAuntieOk = evaluateUnlocks(pAuntieOk, now);
    assert.equal(isCharacterUnlocked(resAuntieOk.unlocks, 'auntie'), true, 'Exact thresholds must unlock auntie');
    assert.ok(resAuntieOk.newlyUnlocked.includes('auntie'));

    // Uncle Chen (driver) skills
    const fiveMastered = {
      T1: { attempts: 3, emaAccuracy: 0.75 },
      T2: { attempts: 3, emaAccuracy: 0.75 },
      '2->1': { attempts: 3, emaAccuracy: 0.75 },
      '1->7': { attempts: 3, emaAccuracy: 0.75 },
      '7->3': { attempts: 3, emaAccuracy: 0.75 },
    };
    const fourMastered = {
      ...fiveMastered,
      '7->3': { attempts: 3, emaAccuracy: 0.74 },
    };

    // Driver Negative 1: Auntie still locked
    const pDrvNoAuntie = configureProfileForUnlockBoundary(base, {
      chapter1Completed: false,
      bestRoleplayAccuracy: 0.50,
      auntieUnlocked: false,
      skills: fiveMastered,
      reviewSessionsCompleted: 3,
    });
    assert.equal(isCharacterUnlocked(evaluateUnlocks(pDrvNoAuntie, now).unlocks, 'driver'), false, 'driver requires auntie unlocked first');

    // Driver Negative 2: only 4 keys >= 0.75
    const pDrv4Keys = configureProfileForUnlockBoundary(base, {
      chapter1Completed: true,
      bestRoleplayAccuracy: 0.80,
      auntieUnlocked: true,
      skills: fourMastered,
      reviewSessionsCompleted: 3,
    });
    assert.equal(isCharacterUnlocked(evaluateUnlocks(pDrv4Keys, now).unlocks, 'driver'), false, '4 mastered keys must keep driver locked');

    // Driver Negative 3: only 2 review sessions
    const pDrv2Sess = configureProfileForUnlockBoundary(base, {
      chapter1Completed: true,
      bestRoleplayAccuracy: 0.80,
      auntieUnlocked: true,
      skills: fiveMastered,
      reviewSessionsCompleted: 2,
    });
    assert.equal(isCharacterUnlocked(evaluateUnlocks(pDrv2Sess, now).unlocks, 'driver'), false, '2 review sessions must keep driver locked');

    // Driver Positive: Auntie unlocked + 5 keys >= 0.75 + 3 review sessions
    const pDrvOk = configureProfileForUnlockBoundary(base, {
      chapter1Completed: true,
      bestRoleplayAccuracy: 0.80,
      auntieUnlocked: true,
      skills: fiveMastered,
      reviewSessionsCompleted: 3,
    });
    const resDrvOk = evaluateUnlocks(pDrvOk, now);
    assert.equal(isCharacterUnlocked(resDrvOk.unlocks, 'driver'), true, 'Exact thresholds must unlock driver');
    assert.ok(resDrvOk.newlyUnlocked.includes('driver'));
  });
});

describe('Tier 2 — Asset Honesty, SFX Graceful Fallback & Negative Validator Boundaries (A-01..A-13)', () => {
  it('Enforces 3-tier honest statuses in asset-manifest.json (zero false production on Tier 2/3)', () => {
    const manifest = readJson('assets/asset-manifest.json');
    const byId = new Map(manifest.assets.map((a) => [a.id, a]));

    // 1x placeholders must remain genuine 1280×720 and NOT production
    for (const rel of ['assets/bobamama-shop-hero.jpg', 'assets/bobamama-characters.jpg']) {
      const info = readJpegInfo(repoPath(rel));
      assert.equal(info.width, 1280, `${rel} must remain genuine 1x (1280px), not upscaled`);
      assert.equal(info.height, 720, `${rel} must remain genuine 1x (720px), not upscaled`);
      const entry = manifest.assets.find((a) =>
        (a.files || []).some((f) => f.path === rel)
      );
      assert.ok(entry, `Manifest must contain entry for ${rel}`);
      assert.equal(entry.tier, 3, `${rel} must be Tier 3`);
      assert.equal(entry.status, 'placeholder_1x', `${rel} must have status placeholder_1x`);
    }

    // OG image must be Tier 2 interim_prototype (never production)
    const ogEntry = manifest.assets.find((a) =>
      (a.files || []).some((f) => f.path === 'assets/og-bobamama.jpg')
    );
    assert.ok(ogEntry, 'Manifest must contain entry for assets/og-bobamama.jpg');
    assert.equal(ogEntry.tier, 2, 'OG image must be Tier 2');
    assert.equal(ogEntry.status, 'interim_prototype', 'OG image must be interim_prototype');

    // All 33 native Hokkien voice audio entries must be Tier 3 external_required
    for (const voiceId of ALL_33_VOICE_AUDIO_IDS) {
      const entry = byId.get(voiceId);
      assert.ok(entry, `Manifest missing voice audio entry "${voiceId}"`);
      assert.equal(entry.tier, 3, `${voiceId} must be Tier 3`);
      assert.equal(entry.status, 'external_required', `${voiceId} must be external_required, never production`);
    }

    // All 9 raster portrait sprites must be Tier 3 external_required
    for (const sprId of [...CANONICAL_IDS.bobamamaSprites, ...CANONICAL_IDS.amingSprites]) {
      const entry = byId.get(sprId);
      assert.ok(entry, `Manifest missing sprite entry "${sprId}"`);
      assert.equal(entry.tier, 3, `${sprId} must be Tier 3`);
      assert.equal(entry.status, 'external_required', `${sprId} must be external_required`);
    }
  });

  it('SFX engine degrades gracefully without AudioContext and on unknown SFX IDs', async () => {
    // Headless (no AudioContext)
    const headless = await loadSfxEngine({ AudioContextClass: undefined });
    assert.doesNotThrow(() => headless.play('sfx_tap_wood'));

    // Unknown SFX ID with AudioContext present
    const { MockAudioContext } = createMockAudioContextClass();
    const withAudio = await loadSfxEngine({ AudioContextClass: MockAudioContext });
    assert.doesNotThrow(() => withAudio.play('sfx_nonexistent_id'));
  });

  it('validate-assets.py rejects off-palette SVG colors in an isolated temp copy', () => {
    const tmpDir = copyRepoSubsetToTemp();
    try {
      const targetSvg = path.join(tmpDir, 'assets', 'ui', 'icon-pearl.svg');
      assert.ok(fs.existsSync(targetSvg), 'Temp copy must include assets/ui/icon-pearl.svg');
      const original = fs.readFileSync(targetSvg, 'utf8');
      // Inject forbidden neon purple #FF00FF
      const mutated = original.replace('</svg>', '<circle cx="1" cy="1" r="1" fill="#FF00FF"/></svg>');
      fs.writeFileSync(targetSvg, mutated, 'utf8');

      const res = runPythonScript(path.join(tmpDir, 'scripts', 'validate-assets.py'), {
        cwd: tmpDir,
      });
      assert.notEqual(
        res.status,
        0,
        'validate-assets.py must exit non-zero when an SVG contains an off-palette color (#FF00FF)'
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('validate-assets.py rejects missing Tier 1 asset file and false production status in isolated temp copies', () => {
    // Case A: delete a Tier 1 UI SVG
    const tmpA = copyRepoSubsetToTemp();
    try {
      fs.rmSync(path.join(tmpA, 'assets', 'ui', 'icon-pearl.svg'));
      const resA = runPythonScript(path.join(tmpA, 'scripts', 'validate-assets.py'), {
        cwd: tmpA,
      });
      assert.notEqual(resA.status, 0, 'validate-assets.py must fail when a Tier 1 asset file is missing');
    } finally {
      fs.rmSync(tmpA, { recursive: true, force: true });
    }

    // Case B: falsely mark a Tier 3 voice audio entry as "production"
    const tmpB = copyRepoSubsetToTemp();
    try {
      const manifestPath = path.join(tmpB, 'assets', 'asset-manifest.json');
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      const target = manifest.assets.find((a) => a.id === 'aud_place_welcome');
      assert.ok(target, 'Manifest must contain aud_place_welcome');
      target.status = 'production';
      fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

      const resB = runPythonScript(path.join(tmpB, 'scripts', 'validate-assets.py'), {
        cwd: tmpB,
      });
      assert.notEqual(
        resB.status,
        0,
        'validate-assets.py must fail when a Tier 3 audio entry is falsely marked "production"'
      );
    } finally {
      fs.rmSync(tmpB, { recursive: true, force: true });
    }
  });
});
