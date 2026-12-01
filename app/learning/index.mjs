/**
 * Bobamama Learning Engine — Zero-Dependency Pure ESM Barrel.
 * Works natively in Node 22+ and modern browsers via ES2025 JSON module imports.
 */

import sandhiRules from './data/sandhi-rules.json' with { type: 'json' };
import placementData from './data/placement-v1.json' with { type: 'json' };
import chapter1Data from './data/chapter1-boba-shop.json' with { type: 'json' };
import chapter2Data from './data/chapter2-snack-lane.json' with { type: 'json' };
import chapter3Data from './data/chapter3-scooter-run.json' with { type: 'json' };
import feedbackTemplates from './data/feedback-templates.json' with { type: 'json' };

export { getSurfaceTone, validateSurfaceTone, analyzePhrase } from './engine/sandhi.mjs';
export { getNextPlacementItem, evaluatePlacement } from './engine/placement.mjs';
export { resolveFeedback } from './engine/feedback.mjs';
export {
  EMA_ALPHA,
  EMA_PRIOR,
  BACKFLOW_COOLDOWN_TURNS,
  BACKFLOW_MAX_RETRIES,
  LEITNER_INTERVALS_MS,
  createLearnerProfile,
  recordAttempt,
  getDueReviews,
  evaluateUnlocks,
} from './engine/progress.mjs';
export { buildReviewCards, buildWarmupCards } from './engine/review-mapper.mjs';

export { sandhiRules, placementData, chapter1Data, chapter2Data, chapter3Data, feedbackTemplates };

/**
 * Return all canonical learning datasets as a single bundle.
 */
export function loadLearningData() {
  return {
    sandhiRules,
    placementData,
    chapter1Data,
    chapter2Data,
    chapter3Data,
    feedbackTemplates,
  };
}
