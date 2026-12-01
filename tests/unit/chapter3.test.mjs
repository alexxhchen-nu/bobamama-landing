import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  getSurfaceTone,
  createLearnerProfile,
  recordAttempt,
  buildReviewCards,
  buildWarmupCards,
  loadLearningData,
  chapter3Data,
} from '../../app/learning/index.mjs';

const VALID_TONES = new Set([0, 1, 2, 3, 4, 5, 7, 8]);
const ALL_TEN_RULES = ['1->7', '7->3', '3->2', '2->1', '5->7', '4p->8', '4h->2', '8p->4', '8h->3', 'pre-neutral'];

describe('Chapter 3: Uncle Chen Scooter Run Curriculum', () => {
  it('exports chapter3Data from barrel and loadLearningData()', () => {
    const bundle = loadLearningData();
    assert.equal(bundle.chapter3Data.chapterId, 'ch3');
    assert.equal(chapter3Data.chapterId, 'ch3');
    assert.equal(chapter3Data.schemaVersion, '1.0.0');
    assert.equal(chapter3Data.dialogue.length, 9);
    assert.equal(chapter3Data.vocabulary.length, 8);
    assert.equal(chapter3Data.stages.length, 5);
  });

  it('has 9 sequential dialogue turns with >=4 learner turns and unique IDs', () => {
    let learnerTurns = 0;
    const ids = new Set();
    const audioIds = new Set();

    chapter3Data.dialogue.forEach((turn, idx) => {
      assert.equal(turn.turn, idx + 1);
      assert.equal(turn.id, `ch3_dlg_0${idx + 1}`);
      assert.equal(turn.audioId, `aud_ch3_dlg_0${idx + 1}`);
      assert.ok(!ids.has(turn.id));
      assert.ok(!audioIds.has(turn.audioId));
      ids.add(turn.id);
      audioIds.add(turn.audioId);
      if (turn.speaker === 'learner') {
        learnerTurns += 1;
        assert.equal(turn.spriteId, null);
      } else {
        assert.ok(typeof turn.spriteId === 'string' && turn.spriteId.startsWith('spr_'));
      }
    });
    assert.ok(learnerTurns >= 4);
  });

  it('verifies 100% of syllables against getSurfaceTone() and covers all 10 core sandhi rules', () => {
    const observed = new Set();
    const check = (ownerId, syllables) => {
      for (const s of syllables) {
        assert.ok(VALID_TONES.has(s.citationTone), `${ownerId}:${s.text} invalid citationTone`);
        const computed = getSurfaceTone(s.citationTone, {
          coda: s.coda,
          position: s.position,
          accent: 'general',
        });
        assert.equal(s.surfaceTone, computed.primary, `${ownerId}:${s.text} surfaceTone mismatch`);
        assert.equal(s.sandhiRule, computed.ruleKey, `${ownerId}:${s.text} sandhiRule mismatch`);
        observed.add(s.sandhiRule);
      }
    };

    for (const t of chapter3Data.dialogue) check(t.id, t.syllables);
    for (const v of chapter3Data.vocabulary) {
      assert.ok(v.audioId.startsWith('aud_ch3_voc_'));
      check(v.id, v.syllables);
    }

    for (const rule of ALL_TEN_RULES) {
      assert.ok(observed.has(rule), `Chapter 3 must cover rule ${rule}`);
    }
  });

  it('resolves Chapter 3 review cards, warm-up pool, and ch3 completion state', () => {
    const datasets = loadLearningData();
    let profile = createLearnerProfile('learner-ch3');
    assert.deepEqual(profile.chapters.ch3, {
      status: 'not_started',
      bestRoleplayAccuracy: 0,
      completedAt: null,
    });

    const cards = buildReviewCards(
      [{ itemId: 'ch3_dlg_05_Tuì', targetKey: '3->2', box: 1, missCount: 1 }],
      datasets
    );
    assert.equal(cards[0].targetSyllable.text, 'Tuì');
    assert.equal(cards[0].targetSyllable.surfaceTone, 2);

    profile.unlocks.auntie.unlocked = true;
    profile.unlocks.driver.unlocked = true;
    profile = recordAttempt(
      profile,
      { itemId: 'ch3_dlg_09_Tân', targetKey: '8p->4', isCorrect: false, chapterId: 'ch3' },
      '2026-11-30T18:00:00.000Z'
    ).profile;
    profile = recordAttempt(
      profile,
      { itemId: 'ch3_dlg_09_Tân', targetKey: '8p->4', isCorrect: false, chapterId: 'ch3' },
      '2026-11-30T18:01:00.000Z'
    ).profile;

    const warmup = buildWarmupCards(profile, datasets, { limit: 6 });
    assert.ok(warmup.some((c) => c.itemId.startsWith('voc_tsap') || c.targetKey === '8p->4'));

    const done = recordAttempt(
      profile,
      { itemId: 'ch3_dlg_09_complete', targetKey: '4p->8', isCorrect: true, chapterId: 'ch3', chapterCompleted: true, roleplayAccuracy: 0.92 },
      '2026-11-30T18:05:00.000Z'
    ).profile;
    assert.equal(done.chapters.ch3.status, 'completed');
    assert.equal(done.chapters.ch3.bestRoleplayAccuracy, 0.92);
  });
});
