import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { getReviewPrompt } from '../../app/learning/engine/review-mapper.mjs';

const card = (citationTone, surfaceTone, sandhiRule) => ({
  targetSyllable: { citationTone, surfaceTone, sandhiRule },
});

describe('getReviewPrompt (pre-answer copy)', () => {
  it('does not reveal the sandhi rule or the surface tone on a shift card', () => {
    const { kicker, prompt } = getReviewPrompt(card(2, 1, '2->1'));
    const text = `${kicker} ${prompt}`;
    assert.ok(!text.includes('2->1') && !text.includes('2→1'));
    assert.ok(!/Tone 1\b|T1\b/.test(text));
    assert.match(prompt, /Tone 2/);
  });

  it('does not name any tone on a final-position card (surface === citation)', () => {
    const { kicker, prompt } = getReviewPrompt(card(3, 3, 'final'));
    assert.ok(!/\b(Tone|T)\s?\d/.test(`${kicker} ${prompt}`));
  });
});
