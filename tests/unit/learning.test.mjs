import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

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
  loadLearningData,
  sandhiRules,
  placementData,
  chapter1Data,
  feedbackTemplates,
  EMA_ALPHA,
  EMA_PRIOR,
  LEITNER_INTERVALS_MS,
} from '../../app/learning/index.mjs';

// Canonical Cross-Track Asset ID Contract from PROJECT.md § Interface Contracts #1
const CANONICAL_SPRITES = new Set([
  'spr_bobamama_warm',
  'spr_bobamama_listen',
  'spr_bobamama_encourage',
  'spr_bobamama_proud',
  'spr_bobamama_tease',
  'spr_aming_cheerful',
  'spr_aming_shy',
  'spr_aming_curious',
  'spr_aming_celebrate',
  'spr_auntie_locked',
  'spr_auntie_open',
  'spr_uncle_locked',
  'spr_uncle_open',
]);

const CANONICAL_SFX = new Set([
  'sfx_tap_wood',
  'sfx_pearl_pop',
  'sfx_cup_clink',
  'sfx_tone_correct',
  'sfx_gentle_nudge',
  'sfx_unlock_chime',
]);

const CANONICAL_HUB_LAYERS = new Set([
  'hub_counter',
  'hub_menu_board',
  'hub_boba_pot',
  'hub_shop_cat',
]);

describe('LD-03: Taiwanese Hokkien Tone Sandhi Engine', () => {
  it('computes the full non-checked sandhi circle (1->7->3->2->1)', () => {
    assert.deepEqual(getSurfaceTone(1), { primary: 7, accepted: [7], ruleKey: '1->7' });
    assert.deepEqual(getSurfaceTone(7), { primary: 3, accepted: [3], ruleKey: '7->3' });
    assert.deepEqual(getSurfaceTone(3), { primary: 2, accepted: [2], ruleKey: '3->2' });
    assert.deepEqual(getSurfaceTone(2), { primary: 1, accepted: [1], ruleKey: '2->1' });
  });

  it('handles Tone 5 General (5->7) with Northern (5->3) dialect tolerance', () => {
    const general = getSurfaceTone(5, { accent: 'general' });
    assert.deepEqual(general, { primary: 7, accepted: [7, 3], ruleKey: '5->7' });

    const northern = getSurfaceTone(5, { accent: 'northern' });
    assert.deepEqual(northern, { primary: 3, accepted: [3, 7], ruleKey: '5->3' });

    // Validate General primary
    assert.deepEqual(validateSurfaceTone(5, 7, { accent: 'general' }), {
      isValid: true,
      matchedRule: '5->7',
      isDialectVariant: false,
    });
    // Validate Northern variant accepted under General mode
    assert.deepEqual(validateSurfaceTone(5, 3, { accent: 'general' }), {
      isValid: true,
      matchedRule: '5->3',
      isDialectVariant: true,
    });
    // Validate General variant accepted under Northern mode
    assert.deepEqual(validateSurfaceTone(5, 7, { accent: 'northern' }), {
      isValid: true,
      matchedRule: '5->7',
      isDialectVariant: true,
    });
    // Invalid surface tone for Tone 5
    assert.deepEqual(validateSurfaceTone(5, 1, { accent: 'general' }), {
      isValid: false,
      matchedRule: null,
      isDialectVariant: false,
    });
  });

  it('handles checked tones 4 and 8 (-p/-t/-k vs -h)', () => {
    for (const coda of ['p', 't', 'k']) {
      assert.deepEqual(getSurfaceTone(4, { coda }), {
        primary: 8,
        accepted: [8],
        ruleKey: '4p->8',
      });
      assert.deepEqual(getSurfaceTone(8, { coda }), {
        primary: 4,
        accepted: [4],
        ruleKey: '8p->4',
      });
    }
    assert.deepEqual(getSurfaceTone(4, { coda: 'h' }), {
      primary: 2,
      accepted: [2],
      ruleKey: '4h->2',
    });
    assert.deepEqual(getSurfaceTone(8, { coda: 'h' }), {
      primary: 3,
      accepted: [3],
      ruleKey: '8h->3',
    });
  });

  it('preserves citation tone on final and pre-neutral (--) boundaries', () => {
    assert.deepEqual(getSurfaceTone(2, { position: 'final' }), {
      primary: 2,
      accepted: [2],
      ruleKey: 'final',
    });
    assert.deepEqual(getSurfaceTone(2, { position: 'pre-neutral' }), {
      primary: 2,
      accepted: [2],
      ruleKey: 'pre-neutral',
    });
    assert.deepEqual(getSurfaceTone(0), {
      primary: 0,
      accepted: [0],
      ruleKey: 'neutral',
    });
  });

  it('throws descriptive errors on invalid tones or missing checked codas', () => {
    assert.throws(() => getSurfaceTone(6), /Invalid Taiwanese Hokkien citationTone/);
    assert.throws(() => getSurfaceTone(9), /Invalid Taiwanese Hokkien citationTone/);
    assert.throws(() => getSurfaceTone(4, { position: 'non-final' }), /requires a valid coda/);
    assert.throws(() => getSurfaceTone(8, { position: 'non-final' }), /requires a valid coda/);
  });

  it('analyzes real Chapter 1 phrases automatically (tsia̍h-pá--bē & tsin-tsu ling-tê)', () => {
    const tsiahPaBe = analyzePhrase([
      { text: 'tsia̍h', citationTone: 8 },
      { text: 'pá', citationTone: 2 },
      { text: '--bē', citationTone: 0 },
    ]);
    assert.equal(tsiahPaBe[0].position, 'non-final');
    assert.equal(tsiahPaBe[0].expectedSurfaceTone, 3);
    assert.equal(tsiahPaBe[0].ruleKey, '8h->3');
    assert.equal(tsiahPaBe[1].position, 'pre-neutral');
    assert.equal(tsiahPaBe[1].expectedSurfaceTone, 2);
    assert.equal(tsiahPaBe[1].ruleKey, 'pre-neutral');
    assert.equal(tsiahPaBe[2].position, 'neutral');
    assert.equal(tsiahPaBe[2].expectedSurfaceTone, 0);

    const bobaTea = analyzePhrase([
      { text: 'tsin', citationTone: 1 },
      { text: 'tsu', citationTone: 1 },
      { text: 'ling', citationTone: 1 },
      { text: 'tê', citationTone: 5 },
    ]);
    assert.deepEqual(
      bobaTea.map((s) => s.expectedSurfaceTone),
      [7, 7, 7, 5]
    );
    assert.deepEqual(
      bobaTea.map((s) => s.ruleKey),
      ['1->7', '1->7', '1->7', 'final']
    );
  });
});

describe('Schema & Cross-Track Asset ID Integrity across all 4 JSON datasets', () => {
  it('loads all 4 datasets via loadLearningData()', () => {
    const bundle = loadLearningData();
    assert.equal(bundle.sandhiRules, sandhiRules);
    assert.equal(bundle.placementData, placementData);
    assert.equal(bundle.chapter1Data, chapter1Data);
    assert.equal(bundle.feedbackTemplates, feedbackTemplates);
  });

  it('verifies sandhi-rules.json citation tone audio IDs', () => {
    const expectedTones = [1, 2, 3, 4, 5, 7, 8];
    for (const t of expectedTones) {
      assert.equal(sandhiRules.citationTones[String(t)].audioId, `aud_tone_${t}`);
    }
    assert.equal(sandhiRules.citationTones['0'].tone, 0);
  });

  it('verifies placement-v1.json audio IDs, zero-Hanzi rule, and sprite IDs', () => {
    assert.equal(placementData.zeroHanzi, true);
    const seenAudio = new Set();
    for (const item of placementData.items) {
      assert.equal(item.showHanzi, false, `Placement item ${item.id} must not show Hanzi`);
      if (item.spriteId) {
        assert.ok(CANONICAL_SPRITES.has(item.spriteId), `Unknown spriteId: ${item.spriteId}`);
      }
      if (item.audioId) seenAudio.add(item.audioId);
      if (Array.isArray(item.audioIds)) {
        item.audioIds.forEach((id) => seenAudio.add(id));
      }
    }
    const requiredPlacementAudios = [
      'aud_place_welcome',
      'aud_place_l1',
      'aud_place_l2',
      'aud_place_l3',
      'aud_place_l4',
      'aud_place_t1_a',
      'aud_place_t1_b',
      'aud_place_t2_a',
      'aud_place_t2_b',
    ];
    for (const id of requiredPlacementAudios) {
      assert.ok(seenAudio.has(id), `Missing canonical placement audioId: ${id}`);
    }
  });

  it('verifies chapter1-boba-shop.json dialogue turns, vocab, stages, asset IDs, and sandhi math', () => {
    assert.equal(chapter1Data.dialogue.length, 9);
    assert.equal(chapter1Data.vocab.length, 8);
    assert.equal(chapter1Data.stages.length, 5);
    assert.ok(CANONICAL_HUB_LAYERS.has(chapter1Data.hubEntryLayer));

    // Verify all 9 dialogue turns & syllable sandhi consistency against sandhi.mjs
    chapter1Data.dialogue.forEach((turn, idx) => {
      const expectedAudio = `aud_ch1_dlg_0${idx + 1}`;
      assert.equal(turn.audioId, expectedAudio);
      if (turn.spriteId !== null) {
        assert.ok(CANONICAL_SPRITES.has(turn.spriteId), `Invalid spriteId: ${turn.spriteId}`);
      }
      assert.ok(turn.syllables.length > 0);
      for (const syl of turn.syllables) {
        const computed = getSurfaceTone(syl.citationTone, {
          coda: syl.coda,
          position: syl.position,
        });
        assert.equal(
          syl.surfaceTone,
          computed.primary,
          `Dialogue turn ${turn.turn} syllable '${syl.text}' surfaceTone mismatch`
        );
        assert.equal(
          syl.sandhiRule,
          computed.ruleKey,
          `Dialogue turn ${turn.turn} syllable '${syl.text}' sandhiRule mismatch`
        );
      }
    });

    // Verify all 8 vocab items, canonical audio IDs, variants, and sandhi math
    const expectedVocabAudios = [
      'aud_ch1_voc_ama',
      'aud_ch1_voc_tsiahpabe',
      'aud_ch1_voc_behlim',
      'aud_ch1_voc_tsitpue',
      'aud_ch1_voc_lingte',
      'aud_ch1_voc_maisiunntinn',
      'aud_ch1_voc_tosia',
      'aud_ch1_voc_holim',
    ];
    assert.deepEqual(
      chapter1Data.vocab.map((v) => v.audioId),
      expectedVocabAudios
    );

    const lingte = chapter1Data.vocab.find((v) => v.id === 'voc_lingte');
    assert.ok(Array.isArray(lingte.variants) && lingte.variants.length >= 2);
    assert.ok(lingte.variants.some((v) => v.tailo.includes('gû-ling-tê')));
    assert.ok(lingte.variants.some((v) => v.tailo.includes('ni-tê')));

    for (const voc of chapter1Data.vocab) {
      for (const syl of voc.syllables) {
        const computed = getSurfaceTone(syl.citationTone, {
          coda: syl.coda,
          position: syl.position,
        });
        assert.equal(
          syl.surfaceTone,
          computed.primary,
          `Vocab ${voc.id} syllable '${syl.text}' surfaceTone mismatch`
        );
        assert.equal(
          syl.sandhiRule,
          computed.ruleKey,
          `Vocab ${voc.id} syllable '${syl.text}' sandhiRule mismatch`
        );
      }
    }
  });

  it('verifies feedback-templates.json has all 10 templates with canonical sprites & SFX', () => {
    const keys = Object.keys(feedbackTemplates.templates);
    assert.equal(keys.length, 10);
    for (const tpl of [
      ...Object.values(feedbackTemplates.templates),
      ...Object.values(feedbackTemplates.fallback),
    ]) {
      assert.ok(CANONICAL_SPRITES.has(tpl.spriteId), `Invalid spriteId: ${tpl.spriteId}`);
      assert.ok(CANONICAL_SFX.has(tpl.sfxId), `Invalid sfxId: ${tpl.sfxId}`);
    }
  });
});

describe('LD-01 & LD-02: Heritage Speaker Placement Engine', () => {
  it('skips P-L4 when both P-L1 and P-L2 are missed (low-score branching)', () => {
    const answers = {};
    const visited = [];
    while (true) {
      const next = getNextPlacementItem(answers, placementData);
      if (!next) break;
      visited.push(next.id);
      if (next.id === 'P-G1') {
        answers[next.id] = 'beginner_ear';
      } else {
        answers[next.id] = 'wrong_choice';
      }
    }
    assert.ok(!visited.includes('P-L4'), 'P-L4 must be skipped when P-L1 and P-L2 are both missed');
    assert.deepEqual(visited, ['P-W1', 'P-L1', 'P-L2', 'P-L3', 'P-T1', 'P-T2', 'P-G1']);
  });

  it('includes P-L4 on the normal path when P-L1 or P-L2 is answered correctly', () => {
    const answers = {};
    const visited = [];
    while (true) {
      const next = getNextPlacementItem(answers, placementData);
      if (!next) break;
      visited.push(next.id);
      if (next.id === 'P-G1') {
        answers[next.id] = 'high_gap';
      } else {
        answers[next.id] = next.correctOptionId;
      }
    }
    assert.ok(visited.includes('P-L4'), 'P-L4 must be included on the normal path');
    assert.deepEqual(visited, ['P-W1', 'P-L1', 'P-L2', 'P-L3', 'P-L4', 'P-T1', 'P-T2', 'P-G1']);
  });

  it('maps scores accurately to all 4 tiers (T1-T4) and Chapter 1 scaffolding configs', () => {
    // T1: 0-34 (15 pts)
    const t1 = evaluatePlacement(
      { 'P-L1': 'a', 'P-L2': 'wrong', 'P-G1': 'beginner_ear' },
      placementData
    );
    assert.equal(t1.tier, 'T1');
    assert.equal(t1.tierName, 'fresh_ear');
    assert.equal(t1.listeningScore, 15);
    assert.equal(t1.gapProfile, 'beginner_ear');
    assert.equal(t1.scaffolding.audioSpeed, 0.85);
    assert.equal(t1.scaffolding.showTailoByDefault, true);
    assert.equal(t1.scaffolding.showHanziByDefault, false);

    // T2: 35-64 (50 pts: L1=15 + L2=15 + T1=20)
    const t2 = evaluatePlacement(
      { 'P-L1': 'a', 'P-L2': 'b', 'P-T1': 'fall', 'P-G1': 'mid_gap' },
      placementData
    );
    assert.equal(t2.tier, 'T2');
    assert.equal(t2.tierName, 'kitchen_ear');
    assert.equal(t2.listeningScore, 50);
    assert.equal(t2.gapProfile, 'mid_gap');
    assert.equal(t2.scaffolding.audioSpeed, 0.95);

    // T3: 65-84 (80 pts: L1+L2+L3+L4=60 + T1=20)
    const t3 = evaluatePlacement(
      {
        'P-L1': 'a',
        'P-L2': 'b',
        'P-L3': 'a',
        'P-L4': 'a',
        'P-T1': 'fall',
        'P-G1': 'high_gap',
      },
      placementData
    );
    assert.equal(t3.tier, 'T3');
    assert.equal(t3.tierName, 'home_ear');
    assert.equal(t3.listeningScore, 80);
    assert.equal(t3.gapProfile, 'high_gap');
    assert.equal(t3.scaffolding.audioSpeed, 1.0);
    assert.equal(t3.scaffolding.showTailoByDefault, false);
    assert.equal(t3.scaffolding.showSandhiArrows, true);

    // T4: 85-100 (100 pts: all correct)
    const t4 = evaluatePlacement(
      {
        'P-L1': 'a',
        'P-L2': 'b',
        'P-L3': 'a',
        'P-L4': 'a',
        'P-T1': 'fall',
        'P-T2': 'changed_high_flat',
        'P-G1': 'high_gap',
      },
      placementData
    );
    assert.equal(t4.tier, 'T4');
    assert.equal(t4.tierName, 'fluent_ear');
    assert.equal(t4.listeningScore, 100);
    assert.equal(t4.scaffolding.showTailoByDefault, false);
    assert.equal(t4.scaffolding.showHanziByDefault, false);
  });
});

describe('LD-06: Bobamama Feedback Resolver', () => {
  it('resolves all 10 canonical templates accurately', () => {
    const cases = [
      [{ expectedTone: 2, actualTone: 1, isCorrect: false }, 'T2_to_T1'],
      [{ expectedTone: 2, actualTone: 5, isCorrect: false }, 'T2_to_T5'],
      [{ expectedTone: 5, actualTone: 1, isCorrect: false }, 'T5_to_flat'],
      [{ expectedTone: 5, actualTone: 7, isCorrect: false }, 'T5_to_flat'],
      [{ expectedTone: 1, actualTone: 2, sandhiRule: '2->1', isCorrect: false }, 'S_2to1_kept_2'],
      [{ expectedTone: 2, actualTone: 3, sandhiRule: '3->2', isCorrect: false }, 'S_3to2_kept_3'],
      [{ expectedTone: 7, actualTone: 1, sandhiRule: '1->7', isCorrect: false }, 'S_1to7_kept_1'],
      [{ expectedTone: 2, actualTone: 4, sandhiRule: '4h->2', isCorrect: false }, 'S_4h_to_2_kept_4h'],
      [{ expectedTone: 4, actualTone: 8, sandhiRule: '8p->4', isCorrect: false }, 'S_8to4_kept_8'],
      [{ expectedTone: 2, actualTone: 1, sandhiRule: 'pre-neutral', isCorrect: false }, 'PRE_NEUTRAL_shifted'],
      [{ expectedTone: 2, actualTone: 2, isCorrect: true }, 'SUCCESS_CLEAN'],
    ];

    for (const [input, expectedKey] of cases) {
      const fb = resolveFeedback(input, feedbackTemplates);
      assert.equal(fb.key, expectedKey);
      assert.ok(fb.title && fb.body && fb.cue && fb.spriteId && fb.sfxId);
    }
  });

  it('returns warm non-shaming fallback templates for unmapped errors', () => {
    const sandhiFallback = resolveFeedback(
      { expectedTone: 8, actualTone: 4, sandhiRule: '4p->8', isCorrect: false },
      feedbackTemplates
    );
    assert.equal(sandhiFallback.key, 'SANDHI_GENERIC');
    assert.equal(sandhiFallback.sfxId, 'sfx_gentle_nudge');

    const toneFallback = resolveFeedback(
      { expectedTone: 3, actualTone: 7, isCorrect: false },
      feedbackTemplates
    );
    assert.equal(toneFallback.key, 'TONE_GENERIC');
    assert.equal(toneFallback.sfxId, 'sfx_gentle_nudge');

    // Cross-module contract: sandhi.mjs ruleKey 'final' / 'neutral' routes to TONE_GENERIC
    const finalFallback = resolveFeedback(
      { expectedTone: 3, actualTone: 7, sandhiRule: 'final', isCorrect: false },
      feedbackTemplates
    );
    assert.equal(finalFallback.key, 'TONE_GENERIC');
    assert.equal(finalFallback.sfxId, 'sfx_gentle_nudge');

    const neutralFallback = resolveFeedback(
      { expectedTone: 0, actualTone: 7, sandhiRule: 'neutral', isCorrect: false },
      feedbackTemplates
    );
    assert.equal(neutralFallback.key, 'TONE_GENERIC');
  });
});

describe('LD-08, LD-09, LD-10: Progress, Backflow, Leitner SRS & Unlocks', () => {
  const T0 = '2026-11-30T03:00:00.000Z';

  it('computes EMA mastery (alpha=0.3, prior=0.5) without mutating caller profile', () => {
    const initial = createLearnerProfile('learner_1');
    assert.equal(initial.toneStats.T2.emaAccuracy, EMA_PRIOR);

    const res1 = recordAttempt(
      initial,
      { itemId: 'voc_ama', targetKey: 'T2', isCorrect: true },
      T0
    );
    // Original profile untouched
    assert.equal(initial.toneStats.T2.attempts, 0);
    // Updated EMA: 0.3 * 1 + 0.7 * 0.5 = 0.65
    assert.equal(res1.profile.toneStats.T2.attempts, 1);
    assert.equal(res1.profile.toneStats.T2.emaAccuracy, Number((EMA_ALPHA * 1 + (1 - EMA_ALPHA) * EMA_PRIOR).toFixed(6)));

    const res2 = recordAttempt(
      res1.profile,
      { itemId: 'voc_ama', targetKey: 'T2', isCorrect: false },
      T0
    );
    // 0.3 * 0 + 0.7 * 0.65 = 0.455
    assert.equal(res2.profile.toneStats.T2.emaAccuracy, 0.455);
    assert.equal(res2.profile.toneStats.T2.streak, 0);
  });

  it('enforces intra-session backflow 2-turn cooldown, clear-on-hit, and max-2-retries cap', () => {
    let profile = createLearnerProfile('learner_bf');

    // Turn 1: Miss voc_holim (2->1) -> available at turn 3
    let r = recordAttempt(profile, { itemId: 'voc_holim', targetKey: '2->1', isCorrect: false }, T0);
    profile = r.profile;
    assert.equal(r.backflowItem, null);

    // Turn 2: Other item -> still in cooldown
    r = recordAttempt(profile, { itemId: 'voc_ama', targetKey: 'T2', isCorrect: true }, T0);
    profile = r.profile;
    assert.equal(r.backflowItem, null);

    // Turn 3: Cooldown elapsed -> surfaces voc_holim backflow item
    r = recordAttempt(profile, { itemId: 'voc_tosia', targetKey: '1->7', isCorrect: true }, T0);
    profile = r.profile;
    assert.ok(r.backflowItem);
    assert.equal(r.backflowItem.itemId, 'voc_holim');
    assert.equal(r.backflowItem.targetKey, '2->1');

    // Turn 4: Retry succeeds -> clears from backflow queue
    r = recordAttempt(profile, { itemId: 'voc_holim', targetKey: '2->1', isCorrect: true }, T0);
    profile = r.profile;
    assert.equal(r.backflowItem, null);
    assert.equal(profile.sessionBackflow.queue.length, 0);

    // Verify max-2-retries cap per session and eviction on 3rd miss
    let capProfile = createLearnerProfile('learner_cap');
    capProfile = recordAttempt(capProfile, { itemId: 'voc_maisiunntinn', targetKey: '3->2', isCorrect: false }, T0).profile;
    capProfile = recordAttempt(capProfile, { itemId: 'voc_maisiunntinn', targetKey: '3->2', isCorrect: false }, T0).profile;
    assert.equal(capProfile.sessionBackflow.retryCounts['voc_maisiunntinn::3->2'], 2);
    assert.equal(capProfile.sessionBackflow.queue.length, 1);

    // 3rd miss should NOT increment retryCounts beyond 2 AND must evict the exhausted item from sessionBackflow.queue
    const thirdMiss = recordAttempt(capProfile, { itemId: 'voc_maisiunntinn', targetKey: '3->2', isCorrect: false }, T0);
    capProfile = thirdMiss.profile;
    assert.equal(capProfile.sessionBackflow.retryCounts['voc_maisiunntinn::3->2'], 2);
    assert.equal(capProfile.sessionBackflow.queue.length, 0);
    assert.equal(thirdMiss.backflowItem, null);

    // Subsequent turns after cooldown must also not resurface the exhausted item
    const nextTurn1 = recordAttempt(capProfile, { itemId: 'voc_ama', targetKey: 'T2', isCorrect: true }, T0);
    assert.equal(nextTurn1.backflowItem, null);
    assert.equal(nextTurn1.profile.sessionBackflow.queue.length, 0);

    const nextTurn2 = recordAttempt(nextTurn1.profile, { itemId: 'voc_tosia', targetKey: '1->7', isCorrect: true }, T0);
    assert.equal(nextTurn2.backflowItem, null);
    assert.equal(nextTurn2.profile.sessionBackflow.queue.length, 0);
  });

  it('handles prototype property names safely without corrupting stats, chapters, or prototypes', () => {
    const initial = createLearnerProfile('learner_proto');
    const res1 = recordAttempt(
      initial,
      {
        itemId: 'voc_proto',
        targetKey: 'toString',
        isCorrect: false,
        chapterId: 'toString',
        chapterCompleted: true,
        roleplayAccuracy: 0.9,
      },
      T0
    );
    assert.equal(Object.hasOwn(res1.profile.sandhiStats, 'toString'), true);
    assert.equal(res1.profile.sandhiStats.toString.attempts, 1);
    assert.equal(res1.profile.sandhiStats.toString.correct, 0);
    assert.equal(res1.profile.sandhiStats.toString.emaAccuracy, 0.35);
    assert.equal(res1.profile.sessionBackflow.retryCounts['voc_proto::toString'], 1);

    // chapterId: 'toString' must create an own property and must NOT mutate Object.prototype.toString
    assert.equal(Object.hasOwn(res1.profile.chapters, 'toString'), true);
    assert.equal(res1.profile.chapters.toString.status, 'completed');
    assert.equal(res1.profile.chapters.toString.bestRoleplayAccuracy, 0.9);
    assert.equal(Object.hasOwn(Object.prototype.toString, 'status'), false);
    assert.equal(Object.prototype.toString.status, undefined);

    const res2 = recordAttempt(
      res1.profile,
      { itemId: 'voc_proto', targetKey: 'toString', isCorrect: true },
      T0
    );
    assert.equal(res2.profile.sandhiStats.toString.attempts, 2);
    assert.equal(res2.profile.sandhiStats.toString.correct, 1);
    assert.equal(res2.profile.sandhiStats.toString.streak, 1);

    // targetKey: '__proto__' and chapterId: '__proto__' must create own data properties
    // without modifying the prototype chain of sandhiStats or chapters
    const resProto1 = recordAttempt(
      res2.profile,
      {
        itemId: 'voc_dunder',
        targetKey: '__proto__',
        isCorrect: false,
        chapterId: '__proto__',
        roleplayAccuracy: 0.75,
      },
      T0
    );
    assert.equal(Object.getPrototypeOf(resProto1.profile.sandhiStats), Object.prototype);
    assert.equal(Object.hasOwn(resProto1.profile.sandhiStats, '__proto__'), true);
    assert.equal(resProto1.profile.sandhiStats['__proto__'].attempts, 1);
    assert.equal(resProto1.profile.sandhiStats['__proto__'].correct, 0);
    assert.equal(resProto1.profile.sandhiStats['__proto__'].emaAccuracy, 0.35);

    assert.equal(Object.getPrototypeOf(resProto1.profile.chapters), Object.prototype);
    assert.equal(Object.hasOwn(resProto1.profile.chapters, '__proto__'), true);
    assert.equal(resProto1.profile.chapters['__proto__'].status, 'in_progress');
    assert.equal(resProto1.profile.chapters['__proto__'].bestRoleplayAccuracy, 0.75);

    // Follow-up attempt after structuredClone preserves own '__proto__' properties and prototype chain
    const resProto2 = recordAttempt(
      resProto1.profile,
      {
        itemId: 'voc_dunder',
        targetKey: '__proto__',
        isCorrect: true,
        chapterId: '__proto__',
        chapterCompleted: true,
        roleplayAccuracy: 0.85,
      },
      T0
    );
    assert.equal(Object.getPrototypeOf(resProto2.profile.sandhiStats), Object.prototype);
    assert.equal(Object.hasOwn(resProto2.profile.sandhiStats, '__proto__'), true);
    assert.equal(resProto2.profile.sandhiStats['__proto__'].attempts, 2);
    assert.equal(resProto2.profile.sandhiStats['__proto__'].correct, 1);
    assert.equal(resProto2.profile.sandhiStats['__proto__'].streak, 1);

    assert.equal(Object.getPrototypeOf(resProto2.profile.chapters), Object.prototype);
    assert.equal(Object.hasOwn(resProto2.profile.chapters, '__proto__'), true);
    assert.equal(resProto2.profile.chapters['__proto__'].status, 'completed');
    assert.equal(resProto2.profile.chapters['__proto__'].bestRoleplayAccuracy, 0.85);
  });

  it('schedules 5-box Leitner SRS demotion, promotion, and priority ordering', () => {
    let profile = createLearnerProfile('learner_srs');

    // Miss 3->2 twice (higher missCount & lower EMA -> higher priority)
    profile = recordAttempt(profile, { itemId: 'voc_maisiunntinn', targetKey: '3->2', isCorrect: false }, T0).profile;
    profile = recordAttempt(profile, { itemId: 'voc_maisiunntinn', targetKey: '3->2', isCorrect: false }, T0).profile;

    // Miss 2->1 once (lower priority)
    profile = recordAttempt(profile, { itemId: 'voc_holim', targetKey: '2->1', isCorrect: false }, T0).profile;

    // Immediately at T0: nothing due yet (Box 1 = 10 min)
    assert.equal(getDueReviews(profile, { nowIso: T0 }).length, 0);

    // 11 minutes later: both due, ordered by priority DESC
    const tPlus11m = new Date(Date.parse(T0) + 11 * 60 * 1000).toISOString();
    const due = getDueReviews(profile, { nowIso: tPlus11m });
    assert.equal(due.length, 2);
    assert.equal(due[0].itemId, 'voc_maisiunntinn');
    assert.equal(due[0].box, 1);
    assert.ok(due[0].priority > due[1].priority);

    // Hit on voc_maisiunntinn promotes Box 1 -> Box 2 (1 day interval)
    profile = recordAttempt(
      profile,
      { itemId: 'voc_maisiunntinn', targetKey: '3->2', isCorrect: true },
      tPlus11m
    ).profile;
    const promoted = profile.reviewQueue.find((q) => q.itemId === 'voc_maisiunntinn');
    assert.equal(promoted.box, 2);
    assert.equal(
      Date.parse(promoted.dueAt) - Date.parse(tPlus11m),
      LEITNER_INTERVALS_MS[1]
    );
  });

  it('deterministically gates Auntie Lin and Uncle Chen unlocks', () => {
    let profile = createLearnerProfile('learner_unlock');
    assert.equal(profile.unlocks.grandma.unlocked, true);
    assert.equal(profile.unlocks.learner.unlocked, true);
    assert.equal(profile.unlocks.auntie.unlocked, false);
    assert.equal(profile.unlocks.driver.unlocked, false);

    // Negative case 1: Ch1 completed with low roleplay accuracy (< 0.70)
    profile = recordAttempt(
      profile,
      { chapterId: 'ch1', chapterCompleted: true, roleplayAccuracy: 0.6 },
      T0
    ).profile;
    assert.equal(profile.unlocks.auntie.unlocked, false);

    // Negative case 2: Roleplay >= 0.70, but core keys (T2, 2->1, 1->7) not yet mastered
    profile = recordAttempt(
      profile,
      { chapterId: 'ch1', chapterCompleted: true, roleplayAccuracy: 0.8 },
      T0
    ).profile;
    assert.equal(profile.unlocks.auntie.unlocked, false);

    // Positive case: Build 2+ clean attempts (EMA >= 0.65: 2 hits -> 0.755) on T2, 2->1, 1->7
    for (const key of ['T2', '2->1', '1->7']) {
      profile = recordAttempt(profile, { itemId: 'voc_ama', targetKey: key, isCorrect: true }, T0).profile;
      const res = recordAttempt(profile, { itemId: 'voc_ama', targetKey: key, isCorrect: true }, T0);
      profile = res.profile;
      if (key === '1->7') {
        assert.deepEqual(res.unlockedNow, ['auntie']);
      }
    }
    assert.equal(profile.unlocks.auntie.unlocked, true);
    assert.equal(profile.unlocks.auntie.reason, 'ch1_mastery');
    assert.equal(profile.unlocks.driver.unlocked, false);

    // Unlock Uncle Chen (driver): >= 5 distinct keys at EMA >= 0.75 + >= 3 review sessions
    // Already have 3 keys (T2, 2->1, 1->7) at 0.755; add 2 more (3->2, 4h->2)
    for (const key of ['3->2', '4h->2']) {
      profile = recordAttempt(profile, { itemId: 'voc_behlim', targetKey: key, isCorrect: true }, T0).profile;
      profile = recordAttempt(profile, { itemId: 'voc_behlim', targetKey: key, isCorrect: true }, T0).profile;
    }
    // Still locked before 3 review sessions
    assert.equal(evaluateUnlocks(profile, T0).unlocks.driver.unlocked, false);

    profile = recordAttempt(profile, { reviewSessionCompleted: true }, T0).profile;
    profile = recordAttempt(profile, { reviewSessionCompleted: true }, T0).profile;
    const finalRes = recordAttempt(profile, { reviewSessionCompleted: true }, T0);
    assert.deepEqual(finalRes.unlockedNow, ['driver']);
    assert.equal(finalRes.profile.unlocks.driver.unlocked, true);
    assert.equal(finalRes.profile.unlocks.driver.reason, 'cumulative_mastery');
  });
});
