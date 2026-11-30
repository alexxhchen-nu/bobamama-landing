/**
 * Tier 4 — Real-World End-to-End Application Scenarios (>=6 Full Workflows)
 *
 * Scenarios:
 * 1. True Beginner (T1 fresh_ear) Journey: skip branching, heavy scaffolding, slip, warm feedback, backflow & recovery.
 * 2. Classic Heritage Speaker (T3 home_ear) Northern Accent Journey: 5->3 dialect tolerance & unlocking Auntie Lin.
 * 3. High-Proficiency (T4 fluent_ear) Fast-Track to Uncle Chen: Ch1 -> Auntie -> 3 Leitner review sessions -> driver unlock.
 * 4. Live Landing Page HTTP Serving & Zero-404 Asset Verification on ephemeral 127.0.0.1:0 server.
 * 5. Asset Production Pipeline Validator Workflow: positive repo pass + isolated temp-dir regression detection.
 * 6. Full Chapter 1 Linguistic & Sandhi Audit across all 9 dialogue turns and 8 core vocabulary items.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  CANONICAL_IDS,
  REQUIRED_AVATAR_SVG_FILES,
  REQUIRED_UI_ICON_FILES,
  REQUIRED_PWA_ICONS,
  repoPath,
  readJson,
  loadLearningBarrel,
  extractCanonicalIdsFromJson,
  getManifestEntryMap,
  isCharacterUnlocked,
  getSkillMastery,
  getReviewItemKey,
  buildAttemptPayload,
  getAnnotatedSurfaceTone,
  getPlacementItems,
  buildPlacementResponse,
  getChapter1Turns,
  getChapter1Vocab,
  configureProfileForUnlockBoundary,
  stripHtmlComments,
  startStaticRepoServer,
  runPythonScript,
} from './_helpers.mjs';

describe('Tier 4 — Real-World End-to-End Application Scenarios', () => {
  it('Scenario 1 — True Beginner (T1 fresh_ear): skip P-L4, heavy scaffolding, tone slip, Bobamama feedback & backflow recovery', async () => {
    const placementData = readJson('app/learning/data/placement-v1.json');
    const templatesData = readJson('app/learning/data/feedback-templates.json');
    const items = getPlacementItems(placementData);

    const {
      getNextPlacementItem,
      evaluatePlacement,
      validateSurfaceTone,
      resolveFeedback,
      createLearnerProfile,
      recordAttempt,
      evaluateUnlocks,
    } = await loadLearningBarrel();

    // 1. Adaptive placement: learner misses all items (including P-L1 & P-L2) -> P-L4 skipped
    const answers = [];
    const askedIds = [];
    for (let step = 0; step < items.length + 2; step += 1) {
      const next = getNextPlacementItem(answers, placementData);
      if (!next) break;
      const id = next.id ?? next.itemId;
      askedIds.push(id);
      answers.push(buildPlacementResponse(next, { correct: false }));
    }
    assert.equal(askedIds.includes('P-L4'), false, 'T1 beginner must skip P-L4 after missing P-L1 and P-L2');

    const placement = evaluatePlacement(answers, placementData);
    assert.equal(placement.tier, 'T1');
    assert.equal(placement.tierName, 'fresh_ear');
    assert.ok(placement.scaffolding.audioSpeed <= 0.85, `Expected T1 audioSpeed <= 0.85, got ${placement.scaffolding.audioSpeed}`);
    assert.equal(placement.scaffolding.showTailoByDefault, true);
    assert.equal(placement.scaffolding.showSandhiArrows, true);
    assert.equal(placement.scaffolding.showHanziByDefault, false);

    // 2. Initialize learner profile and attempt Ch1 Turn 1 with a Tone 2 slip
    let profile = createLearnerProfile('scenario1-beginner', placement);
    const slipCheck = validateSurfaceTone(2, 5, { position: 'final' });
    assert.equal(slipCheck.isValid, false);

    const fb = resolveFeedback(
      { expectedTone: 2, actualTone: 5, isCorrect: false },
      templatesData
    );
    assert.ok(CANONICAL_IDS.bobamamaSprites.includes(fb.spriteId));
    assert.equal(fb.sfxId, 'sfx_gentle_nudge');

    // 3. Record miss -> 2-turn cooldown -> backflow -> recovery on retry
    const t1 = recordAttempt(
      profile,
      buildAttemptPayload({ skillKey: 'T2', isCorrect: false, itemId: 'aud_ch1_dlg_01', sessionId: 's1', turnIndex: 1 }),
      '2026-12-01T10:00:00.000Z'
    );
    profile = t1.profile;
    assert.ok(Math.abs(getSkillMastery(profile, 'T2').emaAccuracy - 0.35) < 1e-6);

    const t2 = recordAttempt(
      profile,
      buildAttemptPayload({ skillKey: 'T1', isCorrect: true, itemId: 'aud_ch1_dlg_02', sessionId: 's1', turnIndex: 2 }),
      '2026-12-01T10:01:00.000Z'
    );
    profile = t2.profile;

    const t3 = recordAttempt(
      profile,
      buildAttemptPayload({ skillKey: 'T3', isCorrect: true, itemId: 'aud_ch1_dlg_03', sessionId: 's1', turnIndex: 3 }),
      '2026-12-01T10:02:00.000Z'
    );
    profile = t3.profile;
    assert.ok(
      t3.backflowItem && (t3.backflowItem.itemId === 'aud_ch1_dlg_01' || getReviewItemKey(t3.backflowItem) === 'T2'),
      `Turn 3 should surface backflow retry for T2, got ${JSON.stringify(t3.backflowItem)}`
    );

    // Recovery retry on T2
    const retry = recordAttempt(
      profile,
      buildAttemptPayload({ skillKey: 'T2', isCorrect: true, itemId: 'aud_ch1_dlg_01', sessionId: 's1', turnIndex: 4 }),
      '2026-12-01T10:03:00.000Z'
    );
    profile = retry.profile;
    assert.ok(getSkillMastery(profile, 'T2').emaAccuracy > 0.35, 'Recovery retry must raise T2 EMA above 0.35');

    const { unlocks } = evaluateUnlocks(profile, '2026-12-01T10:03:00.000Z');
    assert.equal(isCharacterUnlocked(unlocks, 'auntie'), false);
    assert.equal(isCharacterUnlocked(unlocks, 'driver'), false);
  });

  it('Scenario 2 — Classic Heritage Speaker (T3 home_ear) Northern Accent: 5→3 dialect variant & unlocking Auntie Lin', async () => {
    const placementData = readJson('app/learning/data/placement-v1.json');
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

    // 1. Place in T3 (~75 listening score using synthetic 100-pt fixture inheriting placementData)
    const synItems = Array.from({ length: 100 }, (_, i) => ({
      id: `S2-L${i + 1}`,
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
    const placement = evaluatePlacement(
      synItems.map((item, idx) => buildPlacementResponse(item, { correct: idx < 75 })),
      { ...placementData, items: synItems }
    );
    assert.equal(placement.tier, 'T3');
    assert.equal(placement.tierName, 'home_ear');

    // 2. Northern 5->3 sandhi in general context accepted as valid dialect variant
    const northernCheck = validateSurfaceTone(5, 3, { position: 'non-final', accent: 'general' });
    assert.equal(northernCheck.isValid, true);
    assert.equal(northernCheck.isDialectVariant, true);

    const fb = resolveFeedback(
      { expectedTone: 7, actualTone: 3, sandhiRule: '5->7', isCorrect: true },
      templatesData
    );
    assert.ok(byId.has(fb.spriteId), `Sprite "${fb.spriteId}" must exist in asset-manifest.json`);
    assert.ok(byId.has(fb.sfxId), `SFX "${fb.sfxId}" must exist in asset-manifest.json`);

    // 3. Practice T2, 2->1, 1->7 to >=2 attempts and >=0.65 EMA, complete Ch1 roleplay >= 0.70
    let profile = createLearnerProfile('scenario2-heritage-north', placement);
    for (const [idx, skillKey] of ['5->7', 'T2', 'T2', '2->1', '2->1', '1->7', '1->7'].entries()) {
      const rec = recordAttempt(
        profile,
        buildAttemptPayload({ skillKey, isCorrect: true, itemId: `aud_ch1_dlg_0${idx + 1}` }),
        `2026-12-01T11:0${idx}:00.000Z`
      );
      profile = rec.profile;
    }

    // Complete Ch1 with 0.74 roleplay accuracy -> unlocks Auntie Lin
    const readyProfile = configureProfileForUnlockBoundary(profile, {
      chapter1Completed: true,
      bestRoleplayAccuracy: 0.74,
      skills: {
        T2: getSkillMastery(profile, 'T2'),
        '2->1': getSkillMastery(profile, '2->1'),
        '1->7': getSkillMastery(profile, '1->7'),
      },
    });
    const res = evaluateUnlocks(readyProfile, '2026-12-01T11:10:00.000Z');
    assert.equal(isCharacterUnlocked(res.unlocks, 'auntie'), true, 'Heritage speaker should unlock Auntie Lin');
    assert.ok(res.newlyUnlocked.includes('auntie'));
    assert.equal(isCharacterUnlocked(res.unlocks, 'driver'), false);
  });

  it('Scenario 3 — High-Proficiency (T4 fluent_ear) Fast-Track through 3 Leitner Review Sessions to Uncle Chen', async () => {
    const placementData = readJson('app/learning/data/placement-v1.json');
    const items = getPlacementItems(placementData);

    const {
      evaluatePlacement,
      createLearnerProfile,
      recordAttempt,
      getDueReviews,
      evaluateUnlocks,
    } = await loadLearningBarrel();

    // 1. Score 100% -> T4 fluent_ear
    const placement = evaluatePlacement(
      items.map((item) => buildPlacementResponse(item, { correct: true })),
      placementData
    );
    assert.equal(placement.tier, 'T4');
    assert.equal(placement.tierName, 'fluent_ear');

    let profile = createLearnerProfile('scenario3-fluent', placement);

    // 2. Build 5 skill keys to >= 0.75 EMA, including an initial error-backflow slip on '7->3'
    //    that promotes through Leitner SRS across multi-day spaced reviews.
    const baseMs = Date.parse('2026-12-01T09:00:00.000Z');
    const MIN = 60 * 1000;
    const DAY = 24 * 60 * MIN;
    const targetKeys = ['T1', 'T2', '2->1', '1->7', '7->3'];

    for (const key of ['T1', 'T2', '2->1', '1->7']) {
      profile = recordAttempt(profile, buildAttemptPayload({ skillKey: key, isCorrect: true, itemId: `i_${key}` }), new Date(baseMs).toISOString()).profile;
      profile = recordAttempt(profile, buildAttemptPayload({ skillKey: key, isCorrect: true, itemId: `i_${key}` }), new Date(baseMs + 2 * DAY).toISOString()).profile;
      assert.ok(
        getSkillMastery(profile, key).emaAccuracy >= 0.75,
        `Expected ${key} EMA >= 0.75 after 2 corrects, got ${getSkillMastery(profile, key).emaAccuracy}`
      );
    }

    // Seed '7->3' into error-backflow Leitner SRS (miss -> Box 1, then 3 spaced recovery corrects -> Box 4, EMA 0.777 >= 0.75)
    profile = recordAttempt(profile, buildAttemptPayload({ skillKey: '7->3', isCorrect: false, itemId: 'i_7->3' }), new Date(baseMs).toISOString()).profile;
    profile = recordAttempt(profile, buildAttemptPayload({ skillKey: '7->3', isCorrect: true, itemId: 'i_7->3' }), new Date(baseMs + 11 * MIN).toISOString()).profile;
    profile = recordAttempt(profile, buildAttemptPayload({ skillKey: '7->3', isCorrect: true, itemId: 'i_7->3' }), new Date(baseMs + 2 * DAY).toISOString()).profile;
    profile = recordAttempt(profile, buildAttemptPayload({ skillKey: '7->3', isCorrect: true, itemId: 'i_7->3' }), new Date(baseMs + 6 * DAY).toISOString()).profile;
    assert.ok(
      getSkillMastery(profile, '7->3').emaAccuracy >= 0.75,
      `Expected 7->3 EMA >= 0.75 after recovery, got ${getSkillMastery(profile, '7->3').emaAccuracy}`
    );

    // Verify Leitner review comes due after Box 4 (7d) spacing from day 6 -> day 14
    const dueAfterSpacing = getDueReviews(profile, { nowIso: new Date(baseMs + 14 * DAY).toISOString() });
    assert.ok(dueAfterSpacing.length >= 1, 'Expected due Leitner review for 7->3 after Box 4 spacing');
    assert.ok(
      dueAfterSpacing.map(getReviewItemKey).includes('7->3'),
      `Expected 7->3 in due reviews, got ${JSON.stringify(dueAfterSpacing.map(getReviewItemKey))}`
    );

    // 3. Configure Auntie unlocked + 3 completed review sessions -> unlocks Uncle Chen (driver)
    const masteredSkills = Object.fromEntries(
      targetKeys.map((k) => [k, getSkillMastery(profile, k)])
    );
    const driverReady = configureProfileForUnlockBoundary(profile, {
      chapter1Completed: true,
      bestRoleplayAccuracy: 0.92,
      auntieUnlocked: true,
      reviewSessionsCompleted: 3,
      skills: masteredSkills,
    });
    const unlockRes = evaluateUnlocks(driverReady, new Date(baseMs + 14 * DAY).toISOString());
    assert.equal(isCharacterUnlocked(unlockRes.unlocks, 'driver'), true, 'T4 learner should unlock Uncle Chen (driver)');
    assert.ok(unlockRes.newlyUnlocked.includes('driver'));
  });

  it('Scenario 4 — Live Landing Page HTTP Serving & Zero-404 Asset Verification', async () => {
    const srv = await startStaticRepoServer();
    try {
      // 1. Fetch landing page
      const rootRes = await fetch(`${srv.baseUrl}/`);
      assert.equal(rootRes.status, 200);
      assert.match(rootRes.headers.get('content-type') || '', /text\/html/i);
      const html = await rootRes.text();

      // 2. Collect all local asset references from index.html + manifest.webmanifest + required deliverables
      const pathsToVerify = new Set([
        '/index.html',
        '/styles.css',
        '/app.js',
        '/manifest.webmanifest',
        '/favicon.svg',
        '/assets/og-bobamama.jpg',
        '/assets/bobamama-shop-hero.jpg',
        '/assets/bobamama-characters.jpg',
        '/assets/asset-manifest.json',
        '/assets/audio/sfx-engine.js',
        ...REQUIRED_AVATAR_SVG_FILES.map((f) => `/assets/avatars/${f}`),
        ...REQUIRED_UI_ICON_FILES.map((f) => `/assets/ui/${f}`),
        ...REQUIRED_PWA_ICONS.map((i) => `/${i.path}`),
      ]);

      // Strip HTML comments before parsing src/href/srcset/content local paths
      const activeHtml = stripHtmlComments(html);
      const addIfLocalAsset = (rawRef) => {
        const ref = String(rawRef || '').trim().split(/[?#]/)[0];
        if (
          !ref ||
          /^https?:\/\//i.test(ref) ||
          /^mailto:/i.test(ref) ||
          /^data:/i.test(ref)
        ) {
          return;
        }
        if (/\.(?:css|js|mjs|svg|png|jpg|jpeg|webp|webmanifest|json)$/i.test(ref)) {
          pathsToVerify.add(ref.startsWith('/') ? ref : `/${ref}`);
        }
      };

      const attrRegex = /\b(?:src|href|content)=["']([^"']+)["']/gi;
      let m;
      while ((m = attrRegex.exec(activeHtml)) !== null) {
        addIfLocalAsset(m[1]);
      }

      const srcsetRegex = /\bsrcset=["']([^"']+)["']/gi;
      let sm;
      while ((sm = srcsetRegex.exec(activeHtml)) !== null) {
        for (const candidate of sm[1].split(',')) {
          const urlToken = candidate.trim().split(/\s+/)[0];
          addIfLocalAsset(urlToken);
        }
      }

      // Parse manifest.webmanifest icon paths
      const pwaRes = await fetch(`${srv.baseUrl}/manifest.webmanifest`);
      assert.equal(pwaRes.status, 200);
      const pwaJson = await pwaRes.json();
      for (const icon of pwaJson.icons || []) {
        const p = String(icon.src || '').startsWith('/') ? icon.src : `/${icon.src}`;
        pathsToVerify.add(p);
      }

      // 3. Verify every referenced asset returns HTTP 200 + valid Content-Type + valid binary/text signature
      for (const relUrl of pathsToVerify) {
        const res = await fetch(`${srv.baseUrl}${relUrl}`);
        assert.equal(res.status, 200, `Expected HTTP 200 for ${relUrl}, got ${res.status}`);
        const buf = Buffer.from(await res.arrayBuffer());
        assert.ok(buf.length > 0, `Empty response body for ${relUrl}`);
        const ct = res.headers.get('content-type') || '';

        if (relUrl.endsWith('.png')) {
          assert.match(ct, /image\/png/i);
          assert.deepEqual(buf.subarray(0, 4), Buffer.from([0x89, 0x50, 0x4e, 0x47]), `Invalid PNG header for ${relUrl}`);
        } else if (relUrl.endsWith('.jpg') || relUrl.endsWith('.jpeg')) {
          assert.match(ct, /image\/jpeg/i);
          assert.deepEqual(buf.subarray(0, 2), Buffer.from([0xff, 0xd8]), `Invalid JPEG header for ${relUrl}`);
        } else if (relUrl.endsWith('.svg')) {
          assert.match(ct, /image\/svg\+xml/i);
          assert.match(buf.toString('utf8'), /<svg\b/i, `Invalid SVG body for ${relUrl}`);
        }
      }

      // 4. Sanity check: nonexistent path returns 404
      const probe404 = await fetch(`${srv.baseUrl}/__nonexistent_404_probe__`);
      assert.equal(probe404.status, 404, 'Static server must return 404 for nonexistent paths');
    } finally {
      await srv.close();
    }
  });

  it('Scenario 5 — Asset Production Pipeline Validator Workflow (Positive + Isolated Regression Detection)', () => {
    // 1. Positive end-to-end execution on real repo
    const pos = runPythonScript(repoPath('scripts/validate-assets.py'));
    assert.equal(
      pos.status,
      0,
      `scripts/validate-assets.py must pass on repo. stdout:\n${pos.stdout}\nstderr:\n${pos.stderr}`
    );
    assert.ok(
      (pos.stdout + pos.stderr).trim().length > 0,
      'validate-assets.py must emit a structured summary on stdout/stderr'
    );

    // 2. Isolated regression test in os.tmpdir() — break OG image dimensions by replacing with 180×180 PNG
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bobamama-e2e-s5-'));
    try {
      for (const rel of [
        'scripts/validate-assets.py',
        'assets',
        'icons',
        'docs/assets',
        'index.html',
        'styles.css',
        'manifest.webmanifest',
        'DESIGN.md',
      ]) {
        const src = repoPath(rel);
        if (!fs.existsSync(src)) continue;
        const dst = path.join(tmpDir, rel);
        fs.mkdirSync(path.dirname(dst), { recursive: true });
        fs.cpSync(src, dst, { recursive: true });
      }

      // Corrupt assets/og-bobamama.jpg by replacing it with a tiny file
      fs.writeFileSync(path.join(tmpDir, 'assets', 'og-bobamama.jpg'), Buffer.from('not-a-jpeg'));
      const neg = runPythonScript(path.join(tmpDir, 'scripts', 'validate-assets.py'), {
        cwd: tmpDir,
      });
      assert.notEqual(
        neg.status,
        0,
        'validate-assets.py must catch corrupted assets/og-bobamama.jpg regression with non-zero exit'
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('Scenario 6 — Full Chapter 1 Linguistic & Sandhi Audit (all 9 turns & 8 vocab items)', async () => {
    const ch1 = readJson('app/learning/data/chapter1-boba-shop.json');
    const sandhiRules = readJson('app/learning/data/sandhi-rules.json');
    const manifest = readJson('assets/asset-manifest.json');
    const byId = getManifestEntryMap(manifest);

    assert.ok(sandhiRules && typeof sandhiRules === 'object');
    const { validateSurfaceTone, analyzePhrase } = await loadLearningBarrel();

    const turns = getChapter1Turns(ch1);
    const vocab = getChapter1Vocab(ch1);
    assert.equal(turns.length, 9);
    assert.equal(vocab.length, 8);

    // Audit every canonical audio/sprite ID referenced in Ch1
    for (const id of extractCanonicalIdsFromJson(ch1)) {
      assert.ok(byId.has(id), `Chapter 1 references unknown canonical ID "${id}"`);
    }

    // Audit syllable-level citation->surface mappings across all turns and vocab
    let auditedSyllables = 0;
    const auditSyllableList = (syllables, contextLabel) => {
      if (!Array.isArray(syllables) || syllables.length === 0) return;

      // Cross-check each syllable that declares both citationTone and surfaceTone
      for (let i = 0; i < syllables.length; i += 1) {
        const s = syllables[i];
        if (!s || typeof s !== 'object') continue;
        if (s.isNeutral || s.neutral || s.position === 'neutral') continue;

        const citation = Number(s.citationTone ?? s.citation);
        const surface = Number(s.surfaceTone ?? s.surface);
        if (!Number.isFinite(citation) || !Number.isFinite(surface)) continue;

        const nextSyl = syllables[i + 1];
        const nextIsNeutral = Boolean(nextSyl && (nextSyl.isNeutral || nextSyl.neutral || nextSyl.position === 'neutral'));
        const position =
          s.position ||
          (i === syllables.length - 1
            ? 'final'
            : nextIsNeutral
              ? 'pre-neutral'
              : 'non-final');
        const coda = s.coda ?? (typeof s.text === 'string' && /[ptkh]$/i.test(s.text) ? s.text.slice(-1).toLowerCase() : undefined);

        const check = validateSurfaceTone(citation, surface, {
          coda,
          position,
          accent: 'general',
        });
        assert.equal(
          check.isValid,
          true,
          `Sandhi mismatch in ${contextLabel} syllable "${s.text || s.syllable || i}" (citation=${citation}, surface=${surface}, pos=${position}, coda=${coda})`
        );
        auditedSyllables += 1;
      }

      // Also verify analyzePhrase runs cleanly on the syllable array
      const normalizedInput = syllables
        .filter((s) => s && typeof s === 'object' && Number.isFinite(Number(s.citationTone ?? s.citation)))
        .map((s) => ({
          text: s.text ?? s.syllable ?? '',
          syllable: s.syllable ?? s.text ?? '',
          citationTone: Number(s.citationTone ?? s.citation),
          coda: s.coda,
          isNeutral: Boolean(s.isNeutral || s.neutral),
        }));
      if (normalizedInput.length > 0) {
        const analyzed = analyzePhrase(normalizedInput);
        assert.equal(analyzed.length, normalizedInput.length);
        for (const a of analyzed) {
          assert.ok(
            getAnnotatedSurfaceTone(a) !== undefined || a.isNeutral,
            `analyzePhrase returned syllable without surface tone in ${contextLabel}`
          );
        }
      }
    };

    for (const [i, turn] of turns.entries()) {
      auditSyllableList(turn.syllables || turn.toneMap || turn.sandhiMap, `turn ${i + 1}`);
    }
    for (const [i, item] of vocab.entries()) {
      auditSyllableList(item.syllables || item.toneMap || item.sandhiMap, `vocab ${i + 1}`);
    }

    assert.ok(
      auditedSyllables >= 16,
      `Expected to audit >=16 syllable-level citation->surface entries in Chapter 1, audited ${auditedSyllables}`
    );
  });
});
