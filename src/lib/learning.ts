// Direct reuse of Bobamama's verified pure-ESM Taiwanese Hokkien learning engines and datasets.
import sandhiRules from '../../app/learning/data/sandhi-rules.json';
import placementData from '../../app/learning/data/placement-v1.json';
import chapter1Data from '../../app/learning/data/chapter1-boba-shop.json';
import chapter2Data from '../../app/learning/data/chapter2-snack-lane.json';
import chapter3Data from '../../app/learning/data/chapter3-scooter-run.json';
import feedbackTemplates from '../../app/learning/data/feedback-templates.json';

import { getSurfaceTone, analyzePhrase } from '../../app/learning/engine/sandhi.mjs';
import { getNextPlacementItem, evaluatePlacement } from '../../app/learning/engine/placement.mjs';
import { resolveFeedback } from '../../app/learning/engine/feedback.mjs';
import {
  createLearnerProfile,
  recordAttempt,
  getDueReviews,
  evaluateUnlocks,
} from '../../app/learning/engine/progress.mjs';
import {
  buildReviewCards,
  buildWarmupCards,
  getReviewPrompt,
} from '../../app/learning/engine/review-mapper.mjs';
import { createSfxEngine } from '../../assets/audio/sfx-engine.js';

export const datasets = {
  sandhiRules,
  placementData,
  chapter1Data,
  chapter2Data,
  chapter3Data,
  feedbackTemplates,
};

export {
  getSurfaceTone,
  analyzePhrase,
  getNextPlacementItem,
  evaluatePlacement,
  resolveFeedback,
  createLearnerProfile,
  recordAttempt,
  getDueReviews,
  evaluateUnlocks,
  buildReviewCards,
  buildWarmupCards,
  getReviewPrompt,
  createSfxEngine,
};

export type ChapterId = 'ch1' | 'ch2' | 'ch3';

export const CHAPTER_META: Record<
  ChapterId,
  {
    id: ChapterId;
    shortLabel: string;
    subtitle: string;
    checklistTitle: string;
    finishLabel: string;
    recapTitle: string;
    sceneAssetId: 'bobamama-shop-hero' | 'ch2-snack-lane' | 'ch3-scooter-run';
    sceneArt: string;
    sceneAlt: string;
    unlockKey?: 'auntie' | 'driver';
    lockedTitle?: string;
    lockedCopy?: string;
  }
> = {
  ch1: {
    id: 'ch1',
    shortLabel: 'Ch 1: Bobamama',
    subtitle:
      'Sit at the counter, tap any syllable to see how its tone shifts in real speech, and answer grandma on your turn.',
    checklistTitle: 'Chapter 1 Checklist',
    finishLabel: 'Finish Chapter 1',
    recapTitle: 'First Cup Served!',
    sceneAssetId: 'bobamama-shop-hero' as const,
    sceneArt: '/assets/scenes/ch1-boba-shop-opening-16x9.webp',
    sceneAlt:
      "Grandma Bobamama's sunlit Taipei pearl milk tea counter with celadon tiles, tea barrel, and morning leaf shadows",
  },
  ch2: {
    id: 'ch2',
    shortLabel: 'Ch 2: Auntie Lin',
    subtitle:
      "Pull up a stool at Auntie Lin's snack lane, listen for 7→3, 5→7, and crisp checked-tone shifts, and order like a local.",
    checklistTitle: 'Chapter 2 Checklist',
    finishLabel: 'Finish Chapter 2',
    recapTitle: 'Snack Lane Regular!',
    sceneAssetId: 'ch2-snack-lane' as const,
    sceneArt: '/assets/scenes/ch2-snack-lane-16x9.webp',
    sceneAlt:
      "Auntie Lin's sunlit Taipei morning snack lane with striped awning, wooden douhua barrel cart, and red folding tables",
    unlockKey: 'auntie',
    lockedTitle: "Auntie Lin's Snack Lane is still setting up",
    lockedCopy:
      'Finish Chapter 1 at Bobamama’s stall (or reach 75% accuracy on your turns) to unlock Auntie Lin next door.',
  },
  ch3: {
    id: 'ch3',
    shortLabel: 'Ch 3: Uncle Chen',
    subtitle:
      "Ride along with Uncle Chen's morning scooter run — combine all 7 tones, checked-tone sandhi, and neutral-tone endings in natural alley banter.",
    checklistTitle: 'Chapter 3 Checklist',
    finishLabel: 'Finish Chapter 3',
    recapTitle: 'Alley Regular!',
    sceneAssetId: 'ch3-scooter-run' as const,
    sceneArt: '/assets/scenes/ch3-scooter-run-16x9.webp',
    sceneAlt:
      'Sunlit Taipei morning residential alley and celadon-tiled arcade corner with a parked vintage mint-grey scooter',
    unlockKey: 'driver',
    lockedTitle: "Uncle Chen's Scooter Run is parked for now",
    lockedCopy:
      'Complete Chapter 2 at Auntie Lin’s snack lane (or finish 3 daily SRS review sessions) to unlock Uncle Chen.',
  },
};

export const TONE_PITCH_PATHS: Record<number, { d: string; label: string; desc: string }> = {
  1: { d: 'M 24 22 L 216 22', label: 'Tone 1: High level (55)', desc: 'High & steady — like a calm hum' },
  2: { d: 'M 24 20 Q 120 34 216 74', label: 'Tone 2: High falling (51)', desc: 'Starts high, drops decisively' },
  3: { d: 'M 24 68 L 216 76', label: 'Tone 3: Low falling (21)', desc: 'Low & relaxed, settles down' },
  4: { d: 'M 24 54 L 144 54', label: 'Tone 4: Mid checked (32)', desc: 'Short, crisp mid stop (-p/-t/-k/-h)' },
  5: { d: 'M 24 66 Q 120 56 216 20', label: 'Tone 5: Rising (24)', desc: 'Rises warmly like a question' },
  7: { d: 'M 24 46 L 216 46', label: 'Tone 7: Mid level (33)', desc: 'Comfortable middle level' },
  8: { d: 'M 24 26 L 144 26', label: 'Tone 8: High checked (54)', desc: 'Short, crisp high stop (-p/-t/-k/-h)' },
};

export function getChapterDataset(id: ChapterId) {
  if (id === 'ch2') return chapter2Data;
  if (id === 'ch3') return chapter3Data;
  return chapter1Data;
}
