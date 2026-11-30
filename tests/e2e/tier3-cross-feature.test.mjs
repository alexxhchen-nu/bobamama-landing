/**
 * Tier 3 — Cross-Feature Pairwise Integration & Referential Integrity Tests
 *
 * Verifies:
 * 1. All 56 canonical IDs across M2 (asset-manifest.json, docs/assets/*.md, sfx-engine.js)
 *    and M3 (app/learning/data/*.json, app/learning/index.mjs).
 * 2. Landing page referential chain: index.html <-> manifest.webmanifest <-> icons/*.png
 *    <-> assets/og-bobamama.jpg <-> assets/avatars/*.svg <-> styles.css.
 * 3. Learning pipeline integration: Placement -> Scaffolding -> Sandhi -> Feedback -> Progress -> Unlocks.
 * 4. Language policy cross-check: Chinese design docs vs English-first non-shaming learner copy.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DESIGN_PALETTE_TOKENS,
  CANONICAL_IDS,
  ALL_56_CANONICAL_IDS,
  ALL_33_VOICE_AUDIO_IDS,
  REQUIRED_UI_ICON_FILES,
  repoPath,
  fileExists,
  readText,
  readJson,
  countCjkChars,
  hasHanzi,
  loadLearningBarrel,
  readPngInfo,
  createMockAudioContextClass,
  loadSfxEngine,
  extractCanonicalIdsFromJson,
  getManifestEntryMap,
  getPlacementItems,
  buildPlacementResponse,
  getChapter1Turns,
  getFeedbackTemplatesList,
  isCharacterUnlocked,
  buildAttemptPayload,
  hasMetaTag,
  hasLinkTag,
} from './_helpers.mjs';

describe('Tier 3 — Cross-Track 56 Canonical ID Referential Integrity (M2 ↔ M3)', () => {
  it('All 56 canonical IDs are registered in assets/asset-manifest.json with valid schema & palette tokens', () => {
    const manifest = readJson('assets/asset-manifest.json');
    assert.equal(manifest.schemaVersion, '1.0.0');
    assert.ok(manifest.paletteTokens && typeof manifest.paletteTokens === 'object');

    const manifestPaletteHexes = new Set(
      Object.values(manifest.paletteTokens).map((v) => String(v).toUpperCase())
    );
    for (const [token, hex] of Object.entries(DESIGN_PALETTE_TOKENS)) {
      assert.ok(
        manifestPaletteHexes.has(hex.toUpperCase()),
        `asset-manifest.json paletteTokens missing DESIGN.md token "${token}" (${hex})`
      );
    }

    const byId = getManifestEntryMap(manifest);
    assert.equal(
      byId.size,
      manifest.assets.length,
      'Every asset entry in asset-manifest.json must have a unique id'
    );

    for (const canonicalId of ALL_56_CANONICAL_IDS) {
      assert.ok(
        byId.has(canonicalId),
        `assets/asset-manifest.json is missing canonical ID "${canonicalId}"`
      );
    }

    // All 14 UI icons registered as Tier 1 production/vector_ready
    for (const iconFile of REQUIRED_UI_ICON_FILES) {
      const rel = `assets/ui/${iconFile}`;
      const entry = manifest.assets.find((a) =>
        (a.files || []).some((f) => f.path === rel)
      );
      assert.ok(entry, `asset-manifest.json must register UI icon "${rel}"`);
      assert.equal(entry.tier, 1, `${rel} must be Tier 1`);
      assert.ok(
        ['production', 'vector_ready'].includes(entry.status),
        `${rel} must have status production or vector_ready, got ${entry.status}`
      );
    }

    // Chapter 1 scene illustration entry (1600×900, Tier 3 external_required)
    const ch1Scene = manifest.assets.find(
      (a) =>
        (a.files || []).some((f) => f.width === 1600 && f.height === 900) ||
        /ch1.*scene|scene.*ch1|chapter1/i.test(String(a.id || ''))
    );
    assert.ok(ch1Scene, 'asset-manifest.json must include a Chapter 1 scene illustration entry');
    assert.equal(ch1Scene.tier, 3);
    assert.equal(ch1Scene.status, 'external_required');
  });

  it('Zero orphan canonical IDs: every spr_*/hub_*/aud_*/sfx_* in app/learning/data/*.json exists in asset-manifest.json', () => {
    const manifest = readJson('assets/asset-manifest.json');
    const byId = getManifestEntryMap(manifest);

    const dataFiles = [
      'app/learning/data/sandhi-rules.json',
      'app/learning/data/placement-v1.json',
      'app/learning/data/chapter1-boba-shop.json',
      'app/learning/data/feedback-templates.json',
    ];

    const referencedIds = new Set();
    for (const rel of dataFiles) {
      const json = readJson(rel);
      for (const id of extractCanonicalIdsFromJson(json)) {
        referencedIds.add(id);
      }
    }

    assert.ok(referencedIds.size >= 25, `Expected >=25 canonical IDs across learning JSONs, found ${referencedIds.size}`);
    for (const id of referencedIds) {
      assert.ok(
        byId.has(id),
        `Orphan canonical ID "${id}" in app/learning/data/*.json is missing from assets/asset-manifest.json`
      );
    }
  });

  it('Cross-checks canonical IDs across docs/assets/*.md and assets/audio/sfx-engine.js', async () => {
    const hubSpec = readText('docs/assets/HUB-LAYERS-SPEC.md');
    const spriteSpec = readText('docs/assets/CHARACTER-SPRITES-SPEC.md');
    const landingSpec = readText('docs/assets/LANDING-ASSETS-SPEC.md');
    const audioSpec = readText('docs/assets/AUDIO-PRODUCTION-SPEC.md');

    for (const id of CANONICAL_IDS.hubLayers) {
      assert.ok(hubSpec.includes(id), `HUB-LAYERS-SPEC.md missing "${id}"`);
    }
    for (const id of [...CANONICAL_IDS.bobamamaSprites, ...CANONICAL_IDS.amingSprites]) {
      assert.ok(spriteSpec.includes(id), `CHARACTER-SPRITES-SPEC.md missing "${id}"`);
    }
    for (const id of CANONICAL_IDS.castAvatars) {
      assert.ok(
        spriteSpec.includes(id) || landingSpec.includes(id),
        `Cast avatar ID "${id}" must appear in CHARACTER-SPRITES-SPEC.md or LANDING-ASSETS-SPEC.md`
      );
    }
    for (const id of [...ALL_33_VOICE_AUDIO_IDS, ...CANONICAL_IDS.sfx]) {
      assert.ok(audioSpec.includes(id), `AUDIO-PRODUCTION-SPEC.md missing "${id}"`);
    }

    // Every sfx_* used in feedback-templates.json must be playable by sfx-engine.js
    const templatesData = readJson('app/learning/data/feedback-templates.json');
    const sfxRefs = [...extractCanonicalIdsFromJson(templatesData)].filter((id) =>
      id.startsWith('sfx_')
    );
    assert.ok(sfxRefs.length >= 2, 'feedback-templates.json must reference at least 2 canonical sfx_* IDs');

    const { MockAudioContext, calls } = createMockAudioContextClass();
    const { play } = await loadSfxEngine({ AudioContextClass: MockAudioContext });
    for (const sfxId of sfxRefs) {
      const before = calls.starts;
      play(sfxId);
      assert.ok(calls.starts > before, `sfx-engine.js must play "${sfxId}" referenced by feedback-templates.json`);
    }
  });
});

describe('Tier 3 — Landing Page Referential Chain (M1 ↔ M2)', () => {
  it('index.html <-> manifest.webmanifest <-> icons/*.png <-> assets/og-bobamama.jpg <-> assets/avatars/*.svg <-> styles.css', () => {
    const html = readText('index.html');
    const css = readText('styles.css');
    const pwa = readJson('manifest.webmanifest');

    // 1. index.html links manifest.webmanifest and theme-color (attribute-order-independent)
    assert.ok(
      hasLinkTag(html, 'manifest', /^\/?manifest\.webmanifest$/i),
      'index.html must link manifest.webmanifest'
    );
    assert.ok(
      hasMetaTag(html, 'name', 'theme-color', /^#[0-9a-f]{3,6}$/i),
      'index.html must declare theme-color meta tag'
    );

    // 2. Every icon in manifest.webmanifest exists on disk and matches its declared sizes
    const declaredPurposes = new Set();
    for (const icon of pwa.icons) {
      const rel = String(icon.src || '').replace(/^\//, '');
      assert.ok(fileExists(rel), `manifest.webmanifest icon missing on disk: ${rel}`);
      const info = readPngInfo(repoPath(rel));
      const [wStr, hStr] = String(icon.sizes || '').split('x');
      assert.equal(info.width, Number(wStr), `${rel} width mismatch vs manifest sizes "${icon.sizes}"`);
      assert.equal(info.height, Number(hStr), `${rel} height mismatch vs manifest sizes "${icon.sizes}"`);
      declaredPurposes.add(`${icon.sizes}:${icon.purpose || 'any'}`);
    }
    assert.ok(
      pwa.icons.some((i) => i.sizes === '192x192' && String(i.purpose || '').includes('maskable')),
      'manifest.webmanifest must include a 192x192 maskable icon'
    );
    assert.ok(
      pwa.icons.some((i) => i.sizes === '512x512' && String(i.purpose || '').includes('maskable')),
      'manifest.webmanifest must include a 512x512 maskable icon'
    );

    // 3. index.html preserves interactive hooks expected by app.js & styles.css
    assert.match(html, /data-who=["']auntie["'][^>]*aria-disabled=["']true["']|aria-disabled=["']true["'][^>]*data-who=["']auntie["']/i);
    assert.match(html, /data-who=["']driver["'][^>]*aria-disabled=["']true["']|aria-disabled=["']true["'][^>]*data-who=["']driver["']/i);
    assert.match(html, /id=["']drill["']/i, 'index.html must preserve #drill tone drill hook');
    assert.match(html, /id=["']signup["']/i, 'index.html must preserve #signup waitlist form hook');
    assert.match(css, /\.cast-btn\.locked/i, 'styles.css must preserve .cast-btn.locked styles');
  });
});

describe('Tier 3 — Learning Engine Barrel & End-to-End Pipeline Integration (M3)', () => {
  it('app/learning/index.mjs exports all 10 documented API functions', async () => {
    const barrel = await loadLearningBarrel();
    const expectedExports = [
      'getSurfaceTone',
      'validateSurfaceTone',
      'analyzePhrase',
      'getNextPlacementItem',
      'evaluatePlacement',
      'resolveFeedback',
      'createLearnerProfile',
      'recordAttempt',
      'getDueReviews',
      'evaluateUnlocks',
    ];
    for (const fnName of expectedExports) {
      assert.equal(
        typeof barrel[fnName],
        'function',
        `app/learning/index.mjs must export function "${fnName}"`
      );
    }
  });

  it('Chains Placement -> Scaffolding -> Sandhi -> Feedback -> Progress -> Unlocks cleanly', async () => {
    const placementData = readJson('app/learning/data/placement-v1.json');
    const ch1Data = readJson('app/learning/data/chapter1-boba-shop.json');
    const templatesData = readJson('app/learning/data/feedback-templates.json');
    const manifest = readJson('assets/asset-manifest.json');
    const byId = getManifestEntryMap(manifest);

    const {
      evaluatePlacement,
      validateSurfaceTone,
      resolveFeedback,
      createLearnerProfile,
      recordAttempt,
      evaluateUnlocks,
    } = await loadLearningBarrel();

    // 1. Placement
    const items = getPlacementItems(placementData);
    const placementRes = evaluatePlacement(
      items.map((item, idx) => buildPlacementResponse(item, { correct: idx % 2 === 0 })),
      placementData
    );
    assert.ok(['T1', 'T2', 'T3', 'T4'].includes(placementRes.tier));

    // 2. Create learner profile with placement result
    let profile = createLearnerProfile('tier3-pipeline-learner', placementRes);
    const turns = getChapter1Turns(ch1Data);
    assert.equal(turns.length, 9);

    // 3. Validate a sandhi attempt (2->1 non-final) where learner forgets sandhi (produces 2)
    const check = validateSurfaceTone(2, 2, { position: 'non-final' });
    assert.equal(check.isValid, false);

    // 4. Resolve Bobamama feedback and verify both spriteId and sfxId exist in manifest
    const fb = resolveFeedback(
      { expectedTone: 1, actualTone: 2, sandhiRule: '2->1', isCorrect: check.isValid },
      templatesData
    );
    assert.ok(byId.has(fb.spriteId), `Feedback spriteId "${fb.spriteId}" missing from asset-manifest.json`);
    assert.ok(byId.has(fb.sfxId), `Feedback sfxId "${fb.sfxId}" missing from asset-manifest.json`);

    // 5. Record attempt & evaluate unlocks
    const rec = recordAttempt(
      profile,
      buildAttemptPayload({ skillKey: '2->1', isCorrect: check.isValid, itemId: turns[0].audioId || 'aud_ch1_dlg_01' }),
      '2026-12-01T12:00:00.000Z'
    );
    profile = rec.profile;
    const { unlocks } = evaluateUnlocks(profile, '2026-12-01T12:00:00.000Z');
    assert.equal(isCharacterUnlocked(unlocks, 'grandma'), true);
    assert.equal(isCharacterUnlocked(unlocks, 'auntie'), false);
  });
});

describe('Tier 3 — Language Policy & Non-Shaming Persona Cross-Check', () => {
  it('All 8 Chinese design docs are written in Chinese while learner-facing feedback is English-first & non-shaming', () => {
    const chineseDocs = [
      'docs/assets/ART-BIBLE.md',
      'docs/assets/LANDING-ASSETS-SPEC.md',
      'docs/assets/HUB-LAYERS-SPEC.md',
      'docs/assets/CHARACTER-SPRITES-SPEC.md',
      'docs/assets/AUDIO-PRODUCTION-SPEC.md',
      'docs/learning/01-heritage-placement.md',
      'docs/learning/02-chapter1-learning-loop.md',
      'docs/learning/03-progress-and-unlock-model.md',
    ];
    for (const rel of chineseDocs) {
      assert.ok(fileExists(rel), `Required Chinese design doc missing: ${rel}`);
      const cjk = countCjkChars(readText(rel));
      assert.ok(cjk >= 150, `${rel} must be authored in Chinese (found only ${cjk} CJK chars)`);
    }

    const templatesData = readJson('app/learning/data/feedback-templates.json');
    const templates = getFeedbackTemplatesList(templatesData);
    const shamingRegex = /\b(wrong!|failed|failure|terrible|stupid|awful|bad job)\b/i;

    for (const tpl of templates) {
      const combined = `${tpl.title || ''} ${tpl.body || ''} ${tpl.cue || ''}`;
      const latinCount = (combined.match(/[A-Za-z]/g) || []).length;
      assert.ok(
        latinCount >= 15,
        `Feedback template "${tpl.key || tpl.id}" must be English-first (found ${latinCount} Latin chars)`
      );
      assert.doesNotMatch(
        combined,
        shamingRegex,
        `Feedback template "${tpl.key || tpl.id}" must use warm non-shaming Bobamama voice`
      );
    }

    // Placement onboarding prompts remain zero-Hanzi
    const placementData = readJson('app/learning/data/placement-v1.json');
    for (const item of getPlacementItems(placementData)) {
      const text = `${item.prompt || ''} ${item.question || ''} ${item.instruction || ''}`;
      assert.equal(hasHanzi(text), false, `Placement item ${item.id} must not contain Hanzi in learner prompt`);
    }
  });
});
