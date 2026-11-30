import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  getSurfaceTone,
  createLearnerProfile,
  recordAttempt,
  evaluateUnlocks,
  loadLearningData,
  chapter2Data,
} from '../../app/learning/index.mjs';

const VALID_TONES = new Set([0, 1, 2, 3, 4, 5, 7, 8]);
const REQUIRED_SANDHI_RULES = ['7->3', '3->2', '5->7', '4p->8', '8h->3', 'pre-neutral'];

describe('Chapter 2: Auntie Lin Snack Lane Curriculum', () => {
  it('exports chapter2Data from barrel and loadLearningData()', () => {
    const bundle = loadLearningData();
    assert.equal(bundle.chapter2Data.chapterId, 'ch2');
    assert.equal(chapter2Data.chapterId, 'ch2');
    assert.equal(chapter2Data.schemaVersion, '1.0.0');
    assert.ok(chapter2Data.titleEn && chapter2Data.titleZh);
    assert.ok(Array.isArray(chapter2Data.dialogue) && chapter2Data.dialogue.length === 9);
    assert.ok(Array.isArray(chapter2Data.vocabulary) && chapter2Data.vocabulary.length === 8);
    assert.ok(Array.isArray(chapter2Data.stages) && chapter2Data.stages.length === 5);
  });

  it('has 9 sequential dialogue turns with >=4 learner turns and unique IDs', () => {
    const ids = new Set();
    const audioIds = new Set();
    let learnerTurns = 0;

    chapter2Data.dialogue.forEach((turn, idx) => {
      assert.equal(turn.turn, idx + 1);
      assert.equal(turn.id, `ch2_dlg_0${idx + 1}`);
      assert.equal(turn.audioId, `aud_ch2_dlg_0${idx + 1}`);
      assert.ok(!ids.has(turn.id), `duplicate turn id ${turn.id}`);
      assert.ok(!audioIds.has(turn.audioId), `duplicate audioId ${turn.audioId}`);
      ids.add(turn.id);
      audioIds.add(turn.audioId);

      assert.ok(turn.tailo && turn.hanziRef && turn.mandarinGloss && turn.englishGloss);
      assert.ok(Array.isArray(turn.syllables) && turn.syllables.length > 0);

      if (turn.speaker === 'learner') {
        learnerTurns += 1;
        assert.equal(turn.spriteId, null);
      } else {
        assert.ok(typeof turn.spriteId === 'string' && turn.spriteId.startsWith('spr_'));
      }
    });

    assert.ok(learnerTurns >= 4, `expected >= 4 learner turns, got ${learnerTurns}`);
  });

  it('verifies 100% of dialogue and vocabulary syllables against getSurfaceTone()', () => {
    const observedRules = new Set();

    const checkSyllables = (ownerId, syllables) => {
      for (const s of syllables) {
        assert.ok(VALID_TONES.has(s.citationTone), `${ownerId}:${s.text} invalid citationTone ${s.citationTone}`);
        const computed = getSurfaceTone(s.citationTone, {
          coda: s.coda,
          position: s.position,
          accent: 'general',
        });
        assert.equal(
          s.surfaceTone,
          computed.primary,
          `${ownerId}:${s.text} surfaceTone mismatch: got ${s.surfaceTone}, expected ${computed.primary}`
        );
        assert.equal(
          s.sandhiRule,
          computed.ruleKey,
          `${ownerId}:${s.text} sandhiRule mismatch: got ${s.sandhiRule}, expected ${computed.ruleKey}`
        );
        observedRules.add(s.sandhiRule);
      }
    };

    for (const turn of chapter2Data.dialogue) {
      checkSyllables(turn.id, turn.syllables);
    }
    for (const voc of chapter2Data.vocabulary) {
      assert.ok(voc.audioId.startsWith('aud_ch2_voc_'), `invalid vocab audioId ${voc.audioId}`);
      checkSyllables(voc.id, voc.syllables);
    }

    for (const rule of REQUIRED_SANDHI_RULES) {
      assert.ok(observedRules.has(rule), `Chapter 2 must exercise sandhi rule ${rule}`);
    }
  });

  it('resolves all 5 stage cross-references cleanly', () => {
    const turnIds = new Set(chapter2Data.dialogue.map((t) => t.id));
    const vocabIds = new Set(chapter2Data.vocabulary.map((v) => v.id));

    const expectedOrder = ['listen', 'notice', 'shadow', 'roleplay', 'review'];
    chapter2Data.stages.forEach((stage, i) => {
      assert.equal(stage.id, expectedOrder[i]);
      assert.equal(stage.order, i + 1);
    });

    const listen = chapter2Data.stages[0];
    assert.equal(listen.dialogueTurnIds.length, 9);
    for (const id of listen.dialogueTurnIds) assert.ok(turnIds.has(id));

    const notice = chapter2Data.stages[1];
    assert.ok(notice.drills.length >= 4);
    for (const d of notice.drills) assert.ok(vocabIds.has(d.vocabId));

    const shadow = chapter2Data.stages[2];
    for (const vid of shadow.vocabIds) assert.ok(vocabIds.has(vid));

    const roleplay = chapter2Data.stages[3];
    assert.equal(roleplay.masteryThreshold, 0.7);
    for (const ex of roleplay.exchanges) {
      assert.ok(turnIds.has(ex.promptTurnId));
      assert.ok(turnIds.has(ex.learnerTurnId));
    }

    const review = chapter2Data.stages[4];
    assert.equal(review.unlockCheck, true);
  });
});

describe('Chapter 2 Progression: ch1 -> auntie -> ch2 -> driver', () => {
  it('initializes chapters.ch2 and unlocks Uncle Chen upon completing ch2 after Auntie Lin', () => {
    let profile = createLearnerProfile('learner-ch2-flow');
    assert.deepEqual(profile.chapters.ch2, {
      status: 'not_started',
      bestRoleplayAccuracy: 0,
      completedAt: null,
    });

    // Meet Auntie Lin unlock thresholds in ch1: T2, 2->1, 1->7 each >=2 attempts & >=0.65 EMA
    const ch1Keys = ['T2', 'T2', '2->1', '2->1', '1->7', '1->7'];
    for (let i = 0; i < ch1Keys.length; i += 1) {
      const isLast = i === ch1Keys.length - 1;
      const res = recordAttempt(
        profile,
        {
          itemId: `ch1_item_${i}`,
          targetKey: ch1Keys[i],
          isCorrect: true,
          chapterId: 'ch1',
          chapterCompleted: isLast,
          roleplayAccuracy: isLast ? 0.85 : undefined,
        },
        `2026-11-30T10:0${i}:00.000Z`
      );
      profile = res.profile;
    }

    assert.equal(profile.unlocks.auntie.unlocked, true);
    assert.equal(profile.unlocks.driver.unlocked, false);

    // Complete ch2
    const ch2Res = recordAttempt(
      profile,
      {
        itemId: 'ch2_dlg_09_Tsiok',
        targetKey: '4p->8',
        isCorrect: true,
        chapterId: 'ch2',
        chapterCompleted: true,
        roleplayAccuracy: 0.9,
      },
      '2026-11-30T10:20:00.000Z'
    );
    profile = ch2Res.profile;

    assert.equal(profile.chapters.ch2.status, 'completed');
    assert.equal(profile.chapters.ch2.bestRoleplayAccuracy, 0.9);
    assert.equal(profile.unlocks.driver.unlocked, true);
    assert.equal(profile.unlocks.driver.reason, 'ch2_completed');
    assert.ok(ch2Res.unlockedNow.includes('driver'));

    const recheck = evaluateUnlocks(profile, '2026-11-30T10:25:00.000Z');
    assert.equal(recheck.newlyUnlocked.length, 0);
  });
});
