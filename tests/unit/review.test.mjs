import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  loadLearningData,
  createLearnerProfile,
  recordAttempt,
  getDueReviews,
  buildReviewCards,
  buildWarmupCards,
} from '../../app/learning/index.mjs';

describe('Daily SRS Review Mapper & Warm-up Generator', () => {
  const datasets = loadLearningData();

  it('maps known Chapter 1/2 turn items and safely falls back on unknown itemIds', () => {
    const cards = buildReviewCards(
      [
        { itemId: 'ch1_dlg_05_Guá', targetKey: '2->1', box: 1, missCount: 2 },
        { itemId: 'unknown_legacy_item', targetKey: '7->3', box: 2, missCount: 1 },
        { itemId: 'totally_weird', targetKey: 'nonexistent', box: 1, missCount: 0 },
      ],
      datasets
    );

    assert.equal(cards.length, 3);
    assert.equal(cards[0].targetSyllable.text, 'Guá');
    assert.equal(cards[0].targetSyllable.surfaceTone, 1);
    assert.equal(cards[0].box, 1);
    assert.equal(cards[0].mode, 'due');

    assert.equal(cards[1].targetSyllable.sandhiRule, '7->3');
    assert.ok(cards[1].tailo.length > 0);

    assert.ok(cards[2].targetSyllable && typeof cards[2].targetSyllable.surfaceTone === 'number');
  });

  it('builds 4-item warm-up deck prioritized by lowest EMA accuracy and includes Ch2 when unlocked', () => {
    let profile = createLearnerProfile('learner-warmup');
    // Lower EMA on 3->2 so mài siunn tinn rises to top
    profile = recordAttempt(
      profile,
      { itemId: 'ch1_dlg_07_mài', targetKey: '3->2', isCorrect: false },
      '2026-11-30T10:00:00.000Z'
    ).profile;

    const deckLocked = buildWarmupCards(profile, datasets, { limit: 4 });
    assert.equal(deckLocked.length, 4);
    assert.equal(deckLocked[0].targetKey, '3->2');
    assert.equal(deckLocked[0].mode, 'warmup');

    // Unlock Auntie Lin and verify Ch2 vocab can enter pool when its skill is weakest
    profile.unlocks.auntie = { unlocked: true, reason: 'ch1_mastery', unlockedAt: '2026-11-30T10:05:00.000Z' };
    profile = recordAttempt(
      profile,
      { itemId: 'ch2_dlg_09_Tsiok', targetKey: '4p->8', isCorrect: false },
      '2026-11-30T10:06:00.000Z'
    ).profile;
    profile = recordAttempt(
      profile,
      { itemId: 'ch2_dlg_09_Tsiok', targetKey: '4p->8', isCorrect: false },
      '2026-11-30T10:07:00.000Z'
    ).profile;

    const deckUnlocked = buildWarmupCards(profile, datasets, { limit: 4 });
    assert.equal(deckUnlocked[0].targetKey, '4p->8');
    assert.equal(deckUnlocked[0].itemId, 'voc_tsiokhotsiah');
  });

  it('promotes Leitner box and increments reviewSessionsCompleted across due review flow', () => {
    let profile = createLearnerProfile('learner-srs-flow');
    const t0 = '2026-11-30T10:00:00.000Z';
    profile = recordAttempt(
      profile,
      { itemId: 'ch1_dlg_05_Guá', targetKey: '2->1', isCorrect: false },
      t0
    ).profile;

    // 15 minutes later -> due!
    const t1 = '2026-11-30T10:15:00.000Z';
    const due = getDueReviews(profile, { limit: 5, nowIso: t1 });
    assert.equal(due.length, 1);
    const cards = buildReviewCards(due, datasets);
    assert.equal(cards[0].box, 1);

    const after = recordAttempt(
      profile,
      {
        itemId: cards[0].itemId,
        targetKey: cards[0].targetKey,
        isCorrect: true,
        reviewSessionCompleted: true,
      },
      t1
    ).profile;
    assert.equal(after.reviewQueue[0].box, 2);
    assert.equal(after.reviewSessionsCompleted, 1);
  });
});
