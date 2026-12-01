/**
 * Tier 5 — Adversarial Security, Fuzzing, Boundary & Coverage Hardening Suite
 *
 * Covers every material gap identified in M4 Phase 2 (Challenger A & Challenger B)
 * plus high-value untested branches across:
 *   - Learning Engine (sandhi.mjs, placement.mjs, feedback.mjs, progress.mjs)
 *   - Asset Validator (scripts/validate-assets.py) in isolated os.tmpdir() sandboxes
 *   - Web Audio SFX Engine (assets/audio/sfx-engine.js)
 *   - E2E Runner CLI (scripts/run-e2e.mjs)
 *   - Landing Page Prototype JS & Drop-In Hooks (app.js, index.html, styles.css)
 *
 * Zero external npm dependencies; runs natively under Node 22 (`node --test`).
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  getSurfaceTone,
  validateSurfaceTone,
  analyzePhrase,
  getNextPlacementItem,
  evaluatePlacement,
  resolveFeedback,
  createLearnerProfile,
  recordAttempt,
  getDueReviews,
  evaluateUnlocks,
  LEITNER_INTERVALS_MS,
  placementData,
  feedbackTemplates,
} from '../../app/learning/index.mjs';

import { SfxEngine, createSfxEngine } from '../../assets/audio/sfx-engine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..');
const VALIDATOR_SCRIPT = path.join(REPO_ROOT, 'scripts', 'validate-assets.py');
const RUNNER_SCRIPT = path.join(REPO_ROOT, 'scripts', 'run-e2e.mjs');

const T0 = '2026-11-30T00:00:00.000Z';

function isValidIso(value) {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value)) && value.includes('T');
}

/**
 * Create an isolated temp copy of all repo files required by validate-assets.py,
 * invoke mutator(tmpRoot), run scripts/validate-assets.py --root tmpRoot, and
 * always clean up in finally.
 */
function runValidatorOnTempCopy(mutator) {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'bobamama-tier5-'));
  try {
    const itemsToCopy = [
      'assets',
      'icons',
      'docs/assets',
      'app/learning/data',
      'scripts/validate-assets.py',
      'manifest.webmanifest',
      'index.html',
      'favicon.svg',
      'styles.css',
    ];
    for (const rel of itemsToCopy) {
      const src = path.join(REPO_ROOT, rel);
      const dst = path.join(tmpRoot, rel);
      fs.mkdirSync(path.dirname(dst), { recursive: true });
      fs.cpSync(src, dst, { recursive: true });
    }

    if (typeof mutator === 'function') {
      mutator(tmpRoot);
    }

    const res = spawnSync('python3', [VALIDATOR_SCRIPT, '--root', tmpRoot], {
      cwd: REPO_ROOT,
      encoding: 'utf-8',
    });

    return {
      status: res.status,
      stdout: res.stdout || '',
      stderr: res.stderr || '',
      combined: `${res.stdout || ''}\n${res.stderr || ''}`,
    };
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
}

function makeMockAudioContext(overrides = {}) {
  const createdOscs = [];
  const ctx = {
    state: 'running',
    currentTime: 0,
    destination: { kind: 'destination' },
    resume: async () => {
      ctx.state = 'running';
    },
    createOscillator() {
      const osc = {
        type: 'sine',
        frequency: {
          value: 440,
          setValueAtTime() {},
          exponentialRampToValueAtTime() {},
          linearRampToValueAtTime() {},
        },
        startedAt: null,
        stoppedAt: null,
        connect() {},
        start(t) {
          this.startedAt = t;
        },
        stop(t) {
          this.stoppedAt = t;
        },
      };
      createdOscs.push(osc);
      return osc;
    },
    createGain() {
      return {
        gain: {
          value: 1,
          setValueAtTime() {},
          exponentialRampToValueAtTime() {},
          linearRampToValueAtTime() {},
        },
        connect() {},
      };
    },
    createBiquadFilter() {
      return {
        type: 'lowpass',
        frequency: { value: 400, setValueAtTime() {} },
        Q: { value: 1, setValueAtTime() {} },
        connect() {},
      };
    },
    ...overrides,
  };
  return { ctx, createdOscs };
}

// ===========================================================================
// 1. Learning Engine Adversarial Regressions (Challenger A)
// ===========================================================================

describe('Tier 5 — Learning Engine: progress.mjs hardening (H1, H2, H3, M1, M2, M3, L3)', () => {
  it('H1: ignores NaN/Infinity/-Infinity roleplayAccuracy and clamps out-of-range values to [0, 1]', () => {
    let p = createLearnerProfile('learner_h1');
    p = recordAttempt(p, { chapterId: 'ch1', chapterCompleted: true, roleplayAccuracy: 0.85 }, T0).profile;
    assert.equal(p.chapters.ch1.bestRoleplayAccuracy, 0.85);

    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      p = recordAttempt(p, { chapterId: 'ch1', roleplayAccuracy: bad }, T0).profile;
      assert.equal(p.chapters.ch1.bestRoleplayAccuracy, 0.85);
    }

    p = recordAttempt(p, { chapterId: 'ch1', roleplayAccuracy: -0.5 }, T0).profile;
    assert.equal(p.chapters.ch1.bestRoleplayAccuracy, 0.85);

    p = recordAttempt(p, { chapterId: 'ch1', roleplayAccuracy: 1.5 }, T0).profile;
    assert.equal(p.chapters.ch1.bestRoleplayAccuracy, 1);

    // Master core keys and verify Auntie Lin unlocks cleanly after NaN attempts
    for (const key of ['T2', '2->1', '1->7']) {
      p = recordAttempt(p, { itemId: `i_${key}`, targetKey: key, isCorrect: true }, T0).profile;
      p = recordAttempt(p, { itemId: `i_${key}`, targetKey: key, isCorrect: true }, T0).profile;
    }
    assert.equal(p.unlocks.auntie.unlocked, true);
    assert.doesNotThrow(() => JSON.parse(JSON.stringify(p)));
  });

  it('H2: getDueReviews handles negative/0/NaN/Infinity/float limits, null options, invalid nowIso, and malformed queue items', () => {
    let p = createLearnerProfile('learner_h2');
    const past = '2020-01-01T00:00:00.000Z';
    for (const key of ['T1', 'T2', 'T3']) {
      p = recordAttempt(p, { itemId: `v_${key}`, targetKey: key, isCorrect: false }, past).profile;
    }
    p.reviewQueue.push(null, { itemId: 'broken', dueAt: 'not-a-date', priority: 1 });

    const future = '2026-12-30T00:00:00.000Z';
    assert.deepEqual(getDueReviews(p, { limit: -1, nowIso: future }), []);
    assert.deepEqual(getDueReviews(p, { limit: -2, nowIso: future }), []);
    assert.deepEqual(getDueReviews(p, { limit: 0, nowIso: future }), []);
    assert.deepEqual(getDueReviews(p, { limit: Number.NaN, nowIso: future }), []);
    assert.deepEqual(getDueReviews(p, { limit: Number.NEGATIVE_INFINITY, nowIso: future }), []);

    assert.equal(getDueReviews(p, { limit: 2.9, nowIso: future }).length, 2);
    assert.equal(getDueReviews(p, { limit: Number.POSITIVE_INFINITY, nowIso: future }).length, 3);

    // Invalid/null nowIso falls back to Date.now() and surfaces past-due items
    assert.equal(getDueReviews(p, { nowIso: 'not-a-date' }).length, 3);
    assert.equal(getDueReviews(p, { nowIso: null }).length, 3);
    assert.equal(getDueReviews(p, null).length, 3);
  });

  it('H3: invalid/null/empty nowIso never persists corrupt timestamps in recordAttempt or evaluateUnlocks', () => {
    for (const badNow of ['not-a-date', '', null, undefined]) {
      let p = createLearnerProfile('learner_h3');
      p = recordAttempt(
        p,
        {
          itemId: 'voc_ama',
          targetKey: 'T2',
          isCorrect: false,
          chapterId: 'ch1',
          chapterCompleted: true,
          roleplayAccuracy: 0.9,
        },
        badNow
      ).profile;

      assert.equal(isValidIso(p.toneStats.T2.lastMissedAt), true);
      assert.equal(isValidIso(p.chapters.ch1.completedAt), true);
      assert.equal(isValidIso(p.reviewQueue[0].dueAt), true);

      // Unlock auntie with badNow
      for (const key of ['T2', '2->1', '1->7']) {
        p = recordAttempt(p, { itemId: `k_${key}`, targetKey: key, isCorrect: true }, badNow).profile;
        p = recordAttempt(p, { itemId: `k_${key}`, targetKey: key, isCorrect: true }, badNow).profile;
        p = recordAttempt(p, { itemId: `k_${key}`, targetKey: key, isCorrect: true }, badNow).profile;
      }
      assert.equal(p.unlocks.auntie.unlocked, true);
      assert.equal(isValidIso(p.unlocks.auntie.unlockedAt), true);
    }
  });

  it('M1 & L3: evaluateUnlocks(null) throws descriptive Error; createLearnerProfile rejects whitespace-only learnerId', () => {
    assert.throws(() => evaluateUnlocks(null), /LearnerProfile/);
    assert.throws(() => evaluateUnlocks(undefined), /LearnerProfile/);
    assert.throws(() => createLearnerProfile('   '), /non-empty/);
    assert.throws(() => createLearnerProfile('\t\n'), /non-empty/);
  });

  it('M2: clamps corrupt reviewQueue box values and recovers partial deserialized profiles without crashing', () => {
    const partial = { learnerId: 'partial_user' };
    const r1 = recordAttempt(partial, { itemId: 'voc_ama', targetKey: 'T2', isCorrect: false }, T0);
    assert.equal(r1.profile.toneStats.T2.attempts, 1);
    assert.equal(r1.profile.reviewQueue.length, 1);

    const corrupt = createLearnerProfile('corrupt_box');
    for (const badBox of [-1, 0, Number.NaN, 99, 'bad']) {
      corrupt.reviewQueue = [
        { itemId: 'voc_ama', targetKey: 'T2', box: badBox, dueAt: T0, priority: 0.8, missCount: 1 },
      ];
      const r2 = recordAttempt(corrupt, { itemId: 'voc_ama', targetKey: 'T2', isCorrect: true }, T0);
      assert.equal(r2.profile.reviewQueue[0].box, 2);
      assert.equal(isValidIso(r2.profile.reviewQueue[0].dueAt), true);
    }
  });

  it('M3: non-string or blank targetKey/itemId cannot pollute sandhiStats or falsely unlock Uncle Chen', () => {
    let p = createLearnerProfile('learner_m3');
    p = recordAttempt(p, { chapterId: 'ch1', chapterCompleted: true, roleplayAccuracy: 0.9 }, T0).profile;
    for (const key of ['T2', '2->1', '1->7']) {
      for (let i = 0; i < 4; i += 1) {
        p = recordAttempt(p, { itemId: `i_${key}`, targetKey: key, isCorrect: true }, T0).profile;
      }
    }
    assert.equal(p.unlocks.auntie.unlocked, true);

    for (const bogus of [123, { x: 1 }, ['T1'], '   ', '']) {
      p = recordAttempt(p, { itemId: 'i_bogus', targetKey: bogus, isCorrect: true }, T0).profile;
      p = recordAttempt(p, { itemId: 'i_bogus', targetKey: bogus, isCorrect: true }, T0).profile;
    }
    for (let i = 0; i < 3; i += 1) {
      p = recordAttempt(p, { reviewSessionCompleted: true }, T0).profile;
    }

    assert.equal(Object.hasOwn(p.sandhiStats, '123'), false);
    assert.equal(Object.hasOwn(p.sandhiStats, '[object Object]'), false);
    assert.equal(p.unlocks.driver.unlocked, false);
  });

  it('Untested branches: timezone offsets, epoch/far-future, Box 5 saturation, tie-breaking, immutability, and ch2_completed driver unlock', () => {
    let p = createLearnerProfile('learner_branches');

    // +08:00 timezone normalization
    p = recordAttempt(p, { itemId: 'v1', targetKey: 'T1', isCorrect: false }, '2026-11-30T08:00:00+08:00').profile;
    assert.equal(p.reviewQueue[0].dueAt, '2026-11-30T00:10:00.000Z');

    // Epoch and far-future timestamps
    const epochRes = recordAttempt(p, { itemId: 'v_ep', targetKey: 'T3', isCorrect: false }, '1970-01-01T00:00:00.000Z').profile;
    assert.equal(epochRes.reviewQueue.find((r) => r.itemId === 'v_ep').dueAt, '1970-01-01T00:10:00.000Z');
    const farRes = recordAttempt(p, { itemId: 'v_far', targetKey: 'T5', isCorrect: false }, '2099-12-31T23:55:00.000Z').profile;
    assert.equal(farRes.reviewQueue.find((r) => r.itemId === 'v_far').dueAt, '2100-01-01T00:05:00.000Z');

    // Box 5 saturation (21-day interval)
    let boxP = createLearnerProfile('box5');
    boxP = recordAttempt(boxP, { itemId: 'v_box', targetKey: 'T2', isCorrect: false }, T0).profile;
    for (let i = 0; i < 6; i += 1) {
      boxP = recordAttempt(boxP, { itemId: 'v_box', targetKey: 'T2', isCorrect: true }, T0).profile;
    }
    const item = boxP.reviewQueue[0];
    assert.equal(item.box, 5);
    assert.equal(
      Date.parse(item.dueAt) - Date.parse(T0),
      LEITNER_INTERVALS_MS[4]
    );

    // Tie-breaking by dueAt ASC when priority is equal + returned-item immutability
    const tieP = createLearnerProfile('tie');
    tieP.reviewQueue = [
      { itemId: 'later', targetKey: 'T1', box: 1, dueAt: '2026-01-02T00:00:00.000Z', priority: 0.7, missCount: 1 },
      { itemId: 'earlier', targetKey: 'T2', box: 1, dueAt: '2026-01-01T00:00:00.000Z', priority: 0.7, missCount: 1 },
    ];
    const due = getDueReviews(tieP, { nowIso: '2026-01-03T00:00:00.000Z' });
    assert.equal(due[0].itemId, 'earlier');
    assert.equal(due[1].itemId, 'later');
    due[0].itemId = 'mutated';
    assert.equal(tieP.reviewQueue[1].itemId, 'earlier');

    // Uncle Chen alternate unlock via ch2_completed
    let ch2P = createLearnerProfile('ch2_unlock');
    ch2P = recordAttempt(ch2P, { chapterId: 'ch1', chapterCompleted: true, roleplayAccuracy: 0.8 }, T0).profile;
    for (const key of ['T2', '2->1', '1->7']) {
      ch2P = recordAttempt(ch2P, { itemId: `i_${key}`, targetKey: key, isCorrect: true }, T0).profile;
      ch2P = recordAttempt(ch2P, { itemId: `i_${key}`, targetKey: key, isCorrect: true }, T0).profile;
    }
    assert.equal(ch2P.unlocks.auntie.unlocked, true);
    const ch2Done = recordAttempt(ch2P, { chapterId: 'ch2', chapterCompleted: true }, T0);
    assert.equal(ch2Done.profile.unlocks.driver.unlocked, true);
    assert.equal(ch2Done.profile.unlocks.driver.reason, 'ch2_completed');
    assert.deepEqual(ch2Done.unlockedNow, ['driver']);
  });
});

describe('Tier 5 — Learning Engine: sandhi.mjs, placement.mjs, feedback.mjs hardening', () => {
  it('sandhi.mjs (M1, L1 & untested branches): null options, accent normalization/validation, null syllables, multi-neutral, uppercase coda, prototype safety', () => {
    // M1: null options
    assert.equal(getSurfaceTone(1, null).primary, 7);
    assert.equal(validateSurfaceTone(1, 7, null).isValid, true);
    assert.equal(analyzePhrase([{ text: 'a', citationTone: 1 }], null)[0].expectedSurfaceTone, 1);

    // L1: accent normalization & validation
    assert.equal(getSurfaceTone(5, { accent: 'NORTHERN' }).primary, 3);
    assert.equal(getSurfaceTone(5, { accent: ' northern ' }).ruleKey, '5->3');
    assert.equal(getSurfaceTone(5, { accent: '  ' }).primary, 7);
    assert.throws(() => getSurfaceTone(5, { accent: 'southern' }), /Invalid accent/);
    assert.throws(() => getSurfaceTone(5, { accent: 42 }), /Invalid accent/);
    assert.throws(() => analyzePhrase([null]), /non-null object/);
    assert.throws(() => analyzePhrase(['bad']), /non-null object/);

    // Untested branches: uppercase/punctuated coda inference, empty-string final checked tone
    const upper = analyzePhrase([
      { text: 'TSIA̍H!', citationTone: 8 },
      { text: 'PÁ?', citationTone: 2 },
    ]);
    assert.equal(upper[0].coda, 'h');
    assert.equal(upper[0].expectedSurfaceTone, 3);
    assert.equal(upper[1].expectedSurfaceTone, 2);

    const emptyFinal = analyzePhrase([{ text: '', citationTone: 4 }]);
    assert.equal(emptyFinal[0].position, 'final');
    assert.equal(emptyFinal[0].expectedSurfaceTone, 4);

    // Multi-neutral, leading neutral, all-neutral
    const multiNeutral = analyzePhrase([
      { text: 'pá', citationTone: 2 },
      { text: '--bē', citationTone: 0 },
      { text: '--ah', citationTone: 0 },
    ]);
    assert.equal(multiNeutral[0].position, 'pre-neutral');
    assert.equal(multiNeutral[1].position, 'neutral');
    assert.equal(multiNeutral[2].position, 'neutral');

    const leadingNeutral = analyzePhrase([
      { text: '--ah', citationTone: 0 },
      { text: 'hó', citationTone: 2 },
      { text: 'lim', citationTone: 1 },
    ]);
    assert.equal(leadingNeutral[0].position, 'neutral');
    assert.equal(leadingNeutral[1].position, 'non-final');
    assert.equal(leadingNeutral[2].position, 'final');

    const allNeutral = analyzePhrase([
      { text: '--a', citationTone: 0 },
      { text: '--b', citationTone: 0 },
    ]);
    assert.deepEqual(allNeutral.map((s) => s.position), ['neutral', 'neutral']);

    // Invalid tone types & prototype keys
    for (const badTone of [Number.POSITIVE_INFINITY, 1.5, '1', null, undefined, '__proto__', 'constructor']) {
      assert.throws(() => getSurfaceTone(badTone), /Invalid Taiwanese Hokkien citationTone/);
    }

    // Input immutability
    const input = [{ text: 'a', citationTone: 1 }, { text: 'má', citationTone: 2 }];
    const snapshot = JSON.stringify(input);
    analyzePhrase(input);
    assert.equal(JSON.stringify(input), snapshot);
  });

  it('placement.mjs (M1, M5, M6, L4 & untested branches): null options, Map responses, empty tiers/allIncorrect, immutability, skipped P-L4 scoring, P-M1 & P-G1 fallback', () => {
    // M1 & M6: null options + immutability clone
    const first = getNextPlacementItem([], placementData, null);
    assert.ok(first);
    assert.notEqual(first, placementData.items[0]);
    first.points = 9999;
    assert.notEqual(placementData.items[0].points, 9999);

    // M5: empty tiers throws; empty allIncorrect does NOT skip; Map responses work
    assert.throws(() => evaluatePlacement({}, { items: [], tiers: [] }), /non-empty tiers/);
    const customData = {
      items: [{ id: 'X1', required: true, skipRuleId: 'r_empty' }],
      branchingRules: [{ id: 'r_empty', action: 'skip', condition: { allIncorrect: [] } }],
    };
    assert.equal(getNextPlacementItem({}, customData)?.id, 'X1');

    const mapResp = new Map([
      ['P-L1', 'a'],
      ['P-L2', 'b'],
      ['P-L3', 'c'],
      ['P-L4', 'b'],
      ['P-T1', 'a'],
      ['P-T2', 'b'],
    ]);
    const mapEval = evaluatePlacement(mapResp, placementData);
    assert.equal(mapEval.listeningScore > 0, true);

    // L4: tampered P-L4 response is NOT scored when both P-L1 and P-L2 are missed
    const tampered = evaluatePlacement(
      { 'P-L1': 'wrong', 'P-L2': 'wrong', 'P-L4': placementData.items.find((i) => i.id === 'P-L4').correctOptionId },
      placementData
    );
    assert.equal(tampered.listeningScore, 0);

    // Untested branches: includeOptional surfaces P-M1; duplicate array entries last-write-wins; P-G1 fallback; prototype keys
    const allRequiredAnswered = {};
    for (const item of placementData.items) {
      if (item.required !== false || item.skipRuleId) {
        allRequiredAnswered[item.id] = item.correctOptionId || 'a';
      }
    }
    const optItem = getNextPlacementItem(allRequiredAnswered, placementData, { includeOptional: true });
    assert.equal(optItem?.id, 'P-M1');

    const dupArr = evaluatePlacement(
      [
        { itemId: 'P-L1', optionId: 'wrong' },
        { itemId: 'P-L1', optionId: placementData.items.find((i) => i.id === 'P-L1').correctOptionId },
      ],
      placementData
    );
    assert.equal(dupArr.listeningScore, placementData.items.find((i) => i.id === 'P-L1').points);

    const gapFallback = evaluatePlacement({ 'P-G1': 'unrecognized_opt', toString: 'bad', constructor: 'bad' }, placementData);
    assert.equal(gapFallback.gapProfile, 'beginner_ear');
  });

  it('feedback.mjs (M1, M4, L2 & untested branches): null input, invalid inferred tones, missing fallback error, case/whitespace sandhiRule, aliases', () => {
    // M1: null input does not crash (falls back to TONE_GENERIC)
    const nullRes = resolveFeedback(null, feedbackTemplates);
    assert.equal(nullRes.key, 'TONE_GENERIC');

    // M4: invalid matching tones never return SUCCESS_CLEAN
    for (const bad of [Number.POSITIVE_INFINITY, 99, 'bad', Number.NaN, undefined]) {
      const fb = resolveFeedback({ expectedTone: bad, actualTone: bad }, feedbackTemplates);
      assert.notEqual(fb.key, 'SUCCESS_CLEAN');
    }

    // M4: isCorrect: false with missing fallback throws instead of returning SUCCESS_CLEAN
    assert.throws(
      () =>
        resolveFeedback(
          { expectedTone: 3, actualTone: 7, isCorrect: false },
          { templates: { SUCCESS_CLEAN: feedbackTemplates.templates.SUCCESS_CLEAN }, fallback: {} }
        ),
      /fallback/i
    );

    // L2: case-insensitive and whitespace-insensitive sandhiRule normalization
    assert.equal(
      resolveFeedback({ expectedTone: 3, actualTone: 7, sandhiRule: 'FINAL', isCorrect: false }, feedbackTemplates).key,
      'TONE_GENERIC'
    );
    assert.equal(
      resolveFeedback({ expectedTone: 2, actualTone: 1, sandhiRule: 'PRE-NEUTRAL', isCorrect: false }, feedbackTemplates).key,
      'PRE_NEUTRAL_shifted'
    );
    assert.equal(
      resolveFeedback({ expectedTone: 4, actualTone: 8, sandhiRule: '8P->4', isCorrect: false }, feedbackTemplates).key,
      'S_8to4_kept_8'
    );
    assert.equal(
      resolveFeedback({ expectedTone: 4, actualTone: 8, sandhiRule: '8T -> 4', isCorrect: false }, feedbackTemplates).key,
      'S_8to4_kept_8'
    );
    assert.equal(
      resolveFeedback({ expectedTone: 1, actualTone: 2, sandhiRule: '2 -> 1', isCorrect: false }, feedbackTemplates).key,
      'S_2to1_kept_2'
    );

    // Untested aliases & rule-only fallback when actualTone is unexpected third tone
    for (const alias of ['8->4', '8t->4', '8k->4']) {
      assert.equal(
        resolveFeedback({ expectedTone: 4, actualTone: 8, sandhiRule: alias, isCorrect: false }, feedbackTemplates).key,
        'S_8to4_kept_8'
      );
    }
    for (const alias of ['4->8', '4t->8', '4k->8']) {
      const fb = resolveFeedback({ expectedTone: 8, actualTone: 4, sandhiRule: alias, isCorrect: false }, feedbackTemplates);
      assert.notEqual(fb.key, 'SUCCESS_CLEAN');
    }
    const ruleOnly = resolveFeedback(
      { expectedTone: 1, actualTone: 5, sandhiRule: '2->1', isCorrect: false },
      feedbackTemplates
    );
    assert.equal(ruleOnly.key, 'S_2to1_kept_2');
  });
});

// ===========================================================================
// 2. Asset Validator Adversarial Regressions (Challenger B: H-01..H-04, M-01, M-02, L-02)
// ===========================================================================

describe('Tier 5 — scripts/validate-assets.py adversarial security & integrity probes', () => {
  it('G-01 baseline: unmutated isolated sandbox exits 0 with ASSET VALIDATION PASSED', () => {
    const res = runValidatorOnTempCopy();
    assert.equal(res.status, 0, `Expected unmutated sandbox to exit 0, got ${res.status}: ${res.combined}`);
    assert.match(res.stdout, /ASSET VALIDATION PASSED/);
    assert.doesNotMatch(res.combined, /Traceback \(most recent call last\):/);
  });

  it('H-01 & G-02: rejects absolute paths, parent traversal (..), backslashes, symlink escapes, NUL bytes, symlink loops, and absolute PWA icon paths', () => {
    const cases = [
      (root) => {
        const mPath = path.join(root, 'assets', 'asset-manifest.json');
        const m = JSON.parse(fs.readFileSync(mPath, 'utf-8'));
        m.assets[0].files[0].path = '/etc/hosts';
        fs.writeFileSync(mPath, JSON.stringify(m, null, 2));
      },
      (root) => {
        const mPath = path.join(root, 'assets', 'asset-manifest.json');
        const m = JSON.parse(fs.readFileSync(mPath, 'utf-8'));
        m.assets[0].files[0].path = '../outside.md';
        fs.writeFileSync(mPath, JSON.stringify(m, null, 2));
      },
      (root) => {
        const mPath = path.join(root, 'assets', 'asset-manifest.json');
        const m = JSON.parse(fs.readFileSync(mPath, 'utf-8'));
        m.assets[0].files[0].path = 'docs\\assets\\ART-BIBLE.md';
        fs.writeFileSync(mPath, JSON.stringify(m, null, 2));
      },
      (root) => {
        const linkPath = path.join(root, 'assets', 'escaped_link.md');
        fs.symlinkSync('/etc/hosts', linkPath);
        const mPath = path.join(root, 'assets', 'asset-manifest.json');
        const m = JSON.parse(fs.readFileSync(mPath, 'utf-8'));
        m.assets[0].files[0].path = 'assets/escaped_link.md';
        fs.writeFileSync(mPath, JSON.stringify(m, null, 2));
      },
      (root) => {
        const mPath = path.join(root, 'assets', 'asset-manifest.json');
        const m = JSON.parse(fs.readFileSync(mPath, 'utf-8'));
        m.assets[0].files[0].path = 'assets/foo\x00bar.md';
        fs.writeFileSync(mPath, JSON.stringify(m, null, 2));
      },
      (root) => {
        const loopA = path.join(root, 'assets', 'loop_a.md');
        const loopB = path.join(root, 'assets', 'loop_b.md');
        fs.symlinkSync(loopB, loopA);
        fs.symlinkSync(loopA, loopB);
        const mPath = path.join(root, 'assets', 'asset-manifest.json');
        const m = JSON.parse(fs.readFileSync(mPath, 'utf-8'));
        m.assets[0].files[0].path = 'assets/loop_a.md';
        fs.writeFileSync(mPath, JSON.stringify(m, null, 2));
      },
      (root) => {
        const pwaPath = path.join(root, 'manifest.webmanifest');
        const pwa = JSON.parse(fs.readFileSync(pwaPath, 'utf-8'));
        pwa.icons[0].src = '/etc/hosts';
        fs.writeFileSync(pwaPath, JSON.stringify(pwa, null, 2));
      },
    ];

    for (const mutate of cases) {
      const res = runValidatorOnTempCopy(mutate);
      assert.equal(res.status, 1, `Expected exit 1, got ${res.status}: ${res.combined}`);
      assert.match(res.stderr, /\[PATH\]/);
      assert.doesNotMatch(res.combined, /Traceback \(most recent call last\):/);
    }
  });

  it('H-02: rejects non-object JSON roots ([]) in manifest.webmanifest, asset-manifest.json, and schema', () => {
    for (const rel of [
      'manifest.webmanifest',
      'assets/asset-manifest.json',
      'docs/assets/ASSET-MANIFEST-SCHEMA.json',
    ]) {
      const res = runValidatorOnTempCopy((root) => {
        fs.writeFileSync(path.join(root, rel), '[]', 'utf-8');
      });
      assert.equal(res.status, 1, `Expected exit 1 for ${rel}`);
      assert.match(res.stderr, /must be a JSON object/i);
      assert.doesNotMatch(res.combined, /Traceback \(most recent call last\):/);
    }
  });

  it('H-03, G-03 & L-02: rejects SVG palette bypasses (<style>, CSS comments, rgb/hsl, named colors, 4/8-digit hex, legacy #D9B38C) and XSS/data:/XXE vectors', () => {
    const svgMutations = [
      (s) => s.replace('</svg>', '<style>circle{fill:#FF00FF}</style></svg>'),
      (s) => s.replace('</svg>', '<style>circle{/*c*/fill:red}</style></svg>'),
      (s) => s.replace('</svg>', '<circle cx="1" cy="1" r="1" style="/*c*/fill:magenta"/></svg>'),
      (s) => s.replace('</svg>', '<circle cx="1" cy="1" r="1" fill="rgb(255,0,255)"/></svg>'),
      (s) => s.replace('</svg>', '<circle cx="1" cy="1" r="1" style="fill:hsl(300,100%,50%)"/></svg>'),
      (s) => s.replace('</svg>', '<circle cx="1" cy="1" r="1" fill="black" stroke="magenta"/></svg>'),
      (s) => s.replace('</svg>', '<circle cx="1" cy="1" r="1" fill="#FF00FFFF"/></svg>'),
      (s) => s.replace('</svg>', '<circle cx="1" cy="1" r="1" fill="#F0FA"/></svg>'),
      (s) => s.replace('<svg ', '<svg onload="alert(1)" '),
      (s) => s.replace('</svg>', '<foreignObject width="10" height="10"></foreignObject></svg>'),
      (s) => s.replace('</svg>', '<a href="javascript:alert(1)"><circle cx="1" cy="1" r="1"/></a></svg>'),
      (s) => s.replace('</svg>', '<a href="data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg=="><circle cx="1" cy="1" r="1"/></a></svg>'),
      (s) => s.replace('</svg>', '<circle cx="1" cy="1" r="1" fill="#D9B38C"/></svg>'),
      () => '<!DOCTYPE svg [<!ENTITY xxe SYSTEM "file:///etc/passwd">]><svg viewBox="0 0 10 10"><title>&xxe;</title></svg>',
    ];

    for (const mutateSvg of svgMutations) {
      const res = runValidatorOnTempCopy((root) => {
        const p = path.join(root, 'assets', 'ui', 'icon-pearl.svg');
        const orig = fs.readFileSync(p, 'utf-8');
        fs.writeFileSync(p, mutateSvg(orig), 'utf-8');
      });
      assert.equal(res.status, 1, `Expected SVG bypass to fail: ${res.combined}`);
      assert.match(res.stderr, /\[SVG\]/);
      assert.doesNotMatch(res.combined, /Traceback \(most recent call last\):/);
    }
  });

  it('H-04: handles wrong JSON types and non-UTF-8 binary SVGs cleanly with specific error tags, exit 1, and zero Python tracebacks', () => {
    const mutations = [
      {
        tag: /\[SCHEMA\]/,
        mutate: (root) => {
          const p = path.join(root, 'assets', 'asset-manifest.json');
          const m = JSON.parse(fs.readFileSync(p, 'utf-8'));
          m.assets.push(123);
          fs.writeFileSync(p, JSON.stringify(m));
        },
      },
      {
        tag: /\[SCHEMA\]/,
        mutate: (root) => {
          const p = path.join(root, 'assets', 'asset-manifest.json');
          const m = JSON.parse(fs.readFileSync(p, 'utf-8'));
          m.assets[0].files = 123;
          fs.writeFileSync(p, JSON.stringify(m));
        },
      },
      {
        tag: /\[SCHEMA\]/,
        mutate: (root) => {
          const p = path.join(root, 'assets', 'asset-manifest.json');
          const m = JSON.parse(fs.readFileSync(p, 'utf-8'));
          m.assets[0].files = ['docs/assets/ART-BIBLE.md'];
          fs.writeFileSync(p, JSON.stringify(m));
        },
      },
      {
        tag: /\[SCHEMA\]/,
        mutate: (root) => {
          const p = path.join(root, 'assets', 'asset-manifest.json');
          const m = JSON.parse(fs.readFileSync(p, 'utf-8'));
          m.assets[0].files[0].path = 123;
          fs.writeFileSync(p, JSON.stringify(m));
        },
      },
      {
        tag: /\[PWA\]/,
        mutate: (root) => {
          const p = path.join(root, 'manifest.webmanifest');
          const pwa = JSON.parse(fs.readFileSync(p, 'utf-8'));
          pwa.icons.push(null);
          fs.writeFileSync(p, JSON.stringify(pwa));
        },
      },
      {
        tag: /\[PWA\]/,
        mutate: (root) => {
          const p = path.join(root, 'manifest.webmanifest');
          const pwa = JSON.parse(fs.readFileSync(p, 'utf-8'));
          pwa.icons[0].sizes = 192;
          fs.writeFileSync(p, JSON.stringify(pwa));
        },
      },
      {
        tag: /\[SVG\]/,
        mutate: (root) => {
          fs.writeFileSync(
            path.join(root, 'assets', 'ui', 'icon-pearl.svg'),
            Buffer.from([0xff, 0xfe, 0x00, 0x80, 0x3c, 0x73, 0x76, 0x67, 0x2f, 0x3e])
          );
        },
      },
    ];

    for (const { mutate, tag } of mutations) {
      const res = runValidatorOnTempCopy(mutate);
      assert.equal(res.status, 1, `Expected exit 1, got ${res.status}: ${res.combined}`);
      assert.match(res.stderr, tag, `Expected ${tag} in stderr, got: ${res.stderr}`);
      assert.doesNotMatch(res.combined, /Traceback \(most recent call last\):/);
    }
  });

  it('M-01 & M-02: rejects truncated PNGs, format-spoofed rasters, AssetFile extra keys, Tier 2 production, and invalid PWA sizes', () => {
    // Truncated PNG (first 60 bytes)
    const truncRes = runValidatorOnTempCopy((root) => {
      const p = path.join(root, 'icons', 'icon-192.png');
      const buf = fs.readFileSync(p);
      fs.writeFileSync(p, buf.subarray(0, 60));
    });
    assert.equal(truncRes.status, 1);
    assert.match(truncRes.stderr, /\[IMAGE\]/);
    assert.match(truncRes.stderr, /truncated/i);
    assert.doesNotMatch(truncRes.combined, /Traceback \(most recent call last\):/);

    // Format spoofing: PNG bytes saved as .jpg
    const spoofRes = runValidatorOnTempCopy((root) => {
      const pngBytes = fs.readFileSync(path.join(root, 'icons', 'icon-512.png'));
      fs.writeFileSync(path.join(root, 'assets', 'og-bobamama.jpg'), pngBytes);
    });
    assert.equal(spoofRes.status, 1);
    assert.match(spoofRes.stderr, /format mismatch/i);

    // AssetFile additionalProperties: false
    const extraKeyRes = runValidatorOnTempCopy((root) => {
      const p = path.join(root, 'assets', 'asset-manifest.json');
      const m = JSON.parse(fs.readFileSync(p, 'utf-8'));
      m.assets[0].files[0].unexpectedKey = 'oops';
      fs.writeFileSync(p, JSON.stringify(m));
    });
    assert.equal(extraKeyRes.status, 1);
    assert.match(extraKeyRes.stderr, /unexpected fields/i);

    // Tier 2 claiming production
    const tier2Res = runValidatorOnTempCopy((root) => {
      const p = path.join(root, 'assets', 'asset-manifest.json');
      const m = JSON.parse(fs.readFileSync(p, 'utf-8'));
      const og = m.assets.find((a) => a.tier === 2);
      assert.ok(og);
      og.status = 'production';
      fs.writeFileSync(p, JSON.stringify(m));
    });
    assert.equal(tier2Res.status, 1);
    assert.match(tier2Res.stderr, /\[HONESTY\]/);

    // Invalid PWA icon sizes
    const pwaSizeRes = runValidatorOnTempCopy((root) => {
      const p = path.join(root, 'manifest.webmanifest');
      const pwa = JSON.parse(fs.readFileSync(p, 'utf-8'));
      pwa.icons[0].sizes = 'invalid';
      fs.writeFileSync(p, JSON.stringify(pwa));
    });
    assert.equal(pwaSizeRes.status, 1);
    assert.match(pwaSizeRes.stderr, /\[PWA\]/);
  });
});

// ===========================================================================
// 3. SFX Engine Adversarial Regressions (Challenger B: H-05, M-03 & untested branches)
// ===========================================================================

describe('Tier 5 — assets/audio/sfx-engine.js adversarial & graceful-degradation tests', () => {
  it('H-05: handles null options, throwing AudioContext constructor, and throwing AudioContext nodes gracefully', async () => {
    const e1 = createSfxEngine(null);
    assert.equal(e1.isMuted(), false);
    const e2 = new SfxEngine(null);
    assert.equal(e2.isMuted(), false);

    class ThrowingAudioContext {
      constructor() {
        throw new Error('NotAllowedError');
      }
    }
    const e3 = createSfxEngine({ AudioContextCtor: ThrowingAudioContext });
    assert.equal(e3.play('sfx_tap_wood'), false);
    assert.equal(await e3.unlock(), false);

    const { ctx } = makeMockAudioContext({
      createOscillator() {
        throw new Error('InvalidStateError');
      },
    });
    const e4 = createSfxEngine({ audioContext: ctx });
    assert.equal(e4.play('sfx_tap_wood'), false);

    const throwingStateCtx = {
      get state() {
        throw new Error('StateGetterFailed');
      },
    };
    const e5 = createSfxEngine({ audioContext: throwingStateCtx });
    assert.equal(e5.play('sfx_tap_wood'), false);
  });

  it('M-03: sanitizes NaN, Infinity, -Infinity, and negative ctx.currentTime to 0', () => {
    for (const badTime of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, -5]) {
      const { ctx, createdOscs } = makeMockAudioContext({ currentTime: badTime });
      const engine = createSfxEngine({ audioContext: ctx });
      assert.equal(engine.play('sfx_pearl_pop'), true);
      assert.equal(createdOscs.length, 1);
      assert.equal(Number.isFinite(createdOscs[0].startedAt), true);
      assert.equal(createdOscs[0].startedAt >= 0, true);
      assert.equal(createdOscs[0].stoppedAt > createdOscs[0].startedAt, true);
    }
  });

  it('Untested branches: prototype/non-string IDs, 100x rapid unlock_chime, and unlock() failure/still-suspended states', async () => {
    const { ctx, createdOscs } = makeMockAudioContext();
    const engine = createSfxEngine({ audioContext: ctx });

    for (const badId of ['toString', 'constructor', '__proto__', null, undefined, 123, {}, Symbol('x')]) {
      assert.equal(engine.play(badId), false);
    }

    for (let i = 0; i < 100; i += 1) {
      assert.equal(engine.play('sfx_unlock_chime'), true);
    }
    assert.equal(createdOscs.length, 400);

    // unlock() when resume() throws synchronously
    const throwingResumeCtx = makeMockAudioContext({
      state: 'suspended',
      resume() {
        throw new Error('blocked');
      },
    }).ctx;
    assert.equal(await createSfxEngine({ audioContext: throwingResumeCtx }).unlock(), false);

    // unlock() when resume() resolves but state stays suspended
    const stuckSuspendedCtx = makeMockAudioContext({
      state: 'suspended',
      async resume() {},
    }).ctx;
    assert.equal(await createSfxEngine({ audioContext: stuckSuspendedCtx }).unlock(), false);
  });
});

// ===========================================================================
// 4. E2E Runner CLI, Landing Page app.js & Drop-In Alignment (M-04, M-05, L-01)
// ===========================================================================

describe('Tier 5 — scripts/run-e2e.mjs CLI argument matrix (M-04)', () => {
  it('supports --help/-h and rejects invalid/missing/duplicate/unknown arguments cleanly', () => {
    for (const flag of ['--help', '-h']) {
      const res = spawnSync(process.execPath, [RUNNER_SCRIPT, flag], {
        cwd: REPO_ROOT,
        encoding: 'utf-8',
      });
      assert.equal(res.status, 0);
      assert.match(res.stdout, /1\|2\|3\|4\|5\|all/);
    }

    const invalidArgSets = [
      ['--tier='],
      ['--tier'],
      ['--tier', ''],
      ['--tier=0'],
      ['--tier=6'],
      ['--tier=1', '--tier=2'],
      ['--tier', '1', '--tier', '2'],
      ['--unknown-flag'],
    ];

    for (const args of invalidArgSets) {
      const res = spawnSync(process.execPath, [RUNNER_SCRIPT, ...args], {
        cwd: REPO_ROOT,
        encoding: 'utf-8',
      });
      assert.equal(res.status, 2, `Expected exit 2 for ${args.join(' ')}, got ${res.status}`);
    }
  });
});

describe('Tier 5 — Landing page app.js DOM edge cases & L-01 drop-in alignment (M-05, L-01)', () => {
  function runAppInMockDom(elementsById, selectors = {}, extra = {}) {
    const code = fs.readFileSync(path.join(REPO_ROOT, 'app.js'), 'utf-8');
    const document = {
      getElementById: (id) => (Object.hasOwn(elementsById, id) ? elementsById[id] : null),
      querySelector: (sel) => (Object.hasOwn(selectors, sel) ? selectors[sel] : null),
      querySelectorAll: (sel) => (Object.hasOwn(selectors, sel) ? selectors[sel] : []),
    };
    const sandbox = {
      document,
      window: {
        matchMedia: () => ({ matches: true }),
        location: { search: '' },
      },
      ...extra,
    };
    vm.runInNewContext(code, sandbox, { filename: 'app.js' });
  }

  function makeMockEl(attrs = {}) {
    const listeners = {};
    return {
      textContent: '',
      hidden: false,
      value: '',
      style: {},
      offsetWidth: 0,
      classList: {
        add() {},
        remove() {},
      },
      getAttribute: (k) => (Object.hasOwn(attrs, k) ? attrs[k] : null),
      setAttribute: (k, v) => {
        attrs[k] = v;
      },
      getBoundingClientRect: () => ({}),
      addEventListener(type, fn) {
        listeners[type] = listeners[type] || [];
        listeners[type].push(fn);
      },
      dispatch(type, event = { preventDefault() {} }) {
        for (const fn of listeners[type] || []) fn(event);
      },
      checkValidity: () => true,
      focus() {},
      reportValidity() {},
    };
  }

  it('M-05: loads without crashing on partial DOM, blocks prototype lookup & unknown data-try, and posts the waitlist to a mocked /api/waitlist and awards pearls only once', async () => {
    // 1. Missing #signup & all optional elements
    assert.doesNotThrow(() => runAppInMockDom({}, {}));

    // 2. Prototype key data-who="toString", unknown data-try, and repeated waitlist submits
    const pearlEl = makeMockEl();
    const hud = makeMockEl();
    const who = makeMockEl();
    const say = makeMockEl();
    const bubble = makeMockEl();
    const tp = makeMockEl();
    const verdict = makeMockEl();
    const vTitle = makeMockEl();
    const vBody = makeMockEl();
    const form = makeMockEl();
    const thanks = makeMockEl();
    const thanksMsg = makeMockEl();
    const email = makeMockEl();
    email.value = 'test@example.com';

    const badCastBtn = makeMockEl({ 'data-who': 'toString', 'data-open': 'true' });
    const badChip = makeMockEl({ 'data-try': 'unknown_tone' });

    const calls = [];
    let nextReply = () => ({ ok: true, status: 201, json: async () => ({ status: 'joined' }) });
    const fakeFetch = (url, init) => {
      calls.push({ url, init });
      try {
        return Promise.resolve(nextReply());
      } catch (e) {
        return Promise.reject(e);
      }
    };
    const flush = () => new Promise((r) => setImmediate(r));

    runAppInMockDom(
      {
        pearls: pearlEl,
        who,
        say,
        bubble,
        'try-path': tp,
        verdict,
        'v-title': vTitle,
        'v-body': vBody,
        signup: form,
        thanks,
        'thanks-msg': thanksMsg,
        email,
      },
      {
        '.hud': hud,
        '.cast-btn': [badCastBtn],
        '.chip': [badChip],
      },
      { fetch: fakeFetch }
    );

    assert.doesNotThrow(() => badCastBtn.dispatch('click'));
    assert.equal(who.textContent, '');
    assert.equal(pearlEl.textContent, '');

    assert.doesNotThrow(() => badChip.dispatch('click'));
    assert.equal(vTitle.textContent, '');

    // Each submit posts JSON to /api/waitlist (mocked; no real KV involved).
    for (let n = 0; n < 3; n += 1) {
      form.dispatch('submit');
      await flush();
    }
    assert.equal(calls.length, 3);
    assert.equal(calls[0].url, '/api/waitlist');
    assert.equal(calls[0].init.method, 'POST');
    assert.deepEqual(JSON.parse(calls[0].init.body), { email: 'test@example.com', website: '' });
    assert.equal(pearlEl.textContent, '5', 'pearls are awarded once despite repeated joins');
    assert.equal(thanks.hidden, false);
    assert.equal(thanks.getAttribute('data-state'), 'ok');
    assert.match(thanksMsg.textContent, /on the list/);

    // Error paths show a bad state and award no more pearls.
    nextReply = () => ({ ok: false, status: 429, json: async () => ({}) });
    form.dispatch('submit');
    await flush();
    assert.equal(thanks.getAttribute('data-state'), 'bad');
    assert.match(thanksMsg.textContent, /Too many tries/);

    nextReply = () => {
      throw new Error('offline');
    };
    form.dispatch('submit');
    await flush();
    assert.match(thanksMsg.textContent, /Something went wrong/);
    assert.equal(pearlEl.textContent, '5');
  });

  it('L-01: index.html and styles.css commented Tier 3 drop-in hints use -2x matching asset-manifest.json', () => {
    const html = fs.readFileSync(path.join(REPO_ROOT, 'index.html'), 'utf-8');
    const css = fs.readFileSync(path.join(REPO_ROOT, 'styles.css'), 'utf-8');
    assert.match(html, /bobamama-characters-2x\.webp/);
    assert.match(html, /bobamama-characters-2x\.jpg/);
    assert.doesNotMatch(html, /bobamama-characters@2x/);
    assert.match(css, /bobamama-shop-hero-2x\.webp/);
    assert.match(css, /bobamama-shop-hero-2x\.jpg/);
    assert.doesNotMatch(css, /bobamama-shop-hero@2x/);
  });
});
