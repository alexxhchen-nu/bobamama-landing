/**
 * Tier 1 — Isolated Feature Happy-Path E2E Tests
 *
 * Covers ALL 24 Feature Inventory items (A-01..A-13, LD-01..LD-11) from PROJECT.md.
 * Uses dynamic imports inside test callbacks so every test registers and reports
 * cleanly even while M1–M3 milestones are in progress.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import {
  REPO_ROOT,
  DESIGN_PALETTE_TOKENS,
  CANONICAL_IDS,
  ALL_33_VOICE_AUDIO_IDS,
  REQUIRED_UI_ICON_FILES,
  REQUIRED_AVATAR_SVG_FILES,
  REQUIRED_PWA_ICONS,
  VALID_HOKKIEN_TONES,
  repoPath,
  fileExists,
  readText,
  readJson,
  countCjkChars,
  hasHanzi,
  loadLearningBarrel,
  readPngInfo,
  readJpegInfo,
  inspectRasterWithPillow,
  validateSvgFile,
  createMockAudioContextClass,
  loadSfxEngine,
  extractCanonicalIdsFromJson,
  isCharacterUnlocked,
  getSkillMastery,
  buildAttemptPayload,
  getPlacementItems,
  buildPlacementResponse,
  getChapter1Turns,
  getChapter1Vocab,
  getChapter1Stages,
  getFeedbackTemplatesList,
  hasMetaTag,
  hasLinkTag,
  runPythonScript,
} from './_helpers.mjs';

describe('Tier 1 — Assets & Landing Features (A-01..A-13)', () => {
  it('[A-01] Hero Shop Panorama spec (Chinese), 2x/safe-zone docs, and HTML/CSS hooks', () => {
    assert.ok(
      fileExists('docs/assets/LANDING-ASSETS-SPEC.md'),
      'docs/assets/LANDING-ASSETS-SPEC.md must exist'
    );
    const spec = readText('docs/assets/LANDING-ASSETS-SPEC.md');
    assert.ok(countCjkChars(spec) >= 150, 'LANDING-ASSETS-SPEC.md must contain substantial Chinese content');
    assert.match(spec, /2560\s*[×x]\s*1440/i, 'Spec must document 2560×1440 2x resolution');
    assert.match(spec, /webp/i, 'Spec must document WebP format');
    assert.match(spec, /34%.*66%|66%.*34%/s, 'Spec must document horizontal safe zone 34%–66%');
    assert.match(spec, /14%.*52%|52%.*14%/s, 'Spec must document vertical safe zone 14%–52%');

    assert.ok(fileExists('assets/bobamama-shop-hero.jpg'), 'assets/bobamama-shop-hero.jpg must exist');
    const css = readText('styles.css');
    const html = readText('index.html');
    const hasHeroCssImageSet = /\.hero(?:-bg)?[^{]*\{[^}]*image-set\s*\(/i.test(css);
    const hasHeroPicture =
      /<picture\b[^>]*>[\s\S]*?bobamama-shop-hero[\s\S]*?<\/picture>/i.test(html);
    assert.ok(
      hasHeroCssImageSet || hasHeroPicture,
      'styles.css (.hero-bg image-set()) or index.html (hero <picture> wrapping bobamama-shop-hero) must wire responsive WebP/JPG readiness for hero'
    );
    assert.match(
      css,
      /@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/i,
      'styles.css must preserve prefers-reduced-motion media query'
    );
  });

  it('[A-02] Social Share OG Image (1200×630 JPEG) and OG/Twitter meta tags in index.html', () => {
    assert.ok(fileExists('assets/og-bobamama.jpg'), 'assets/og-bobamama.jpg must exist');
    const jpgInfo = readJpegInfo(repoPath('assets/og-bobamama.jpg'));
    assert.equal(jpgInfo.format, 'JPEG');
    assert.equal(jpgInfo.width, 1200, 'OG image width must be 1200px');
    assert.equal(jpgInfo.height, 630, 'OG image height must be 630px');
    assert.ok(jpgInfo.bytes > 10_000, 'OG image must be non-trivial (>10 KB)');

    const pil = inspectRasterWithPillow(repoPath('assets/og-bobamama.jpg'));
    assert.equal(pil.format, 'JPEG');
    assert.ok(
      pil.uniqueColorsCapped > 8 && Math.max(...pil.channelSpans) > 20,
      'OG image must not be a flat blank rectangle'
    );

    const html = readText('index.html');
    assert.ok(
      hasMetaTag(html, 'property', 'og:image', /assets\/og-bobamama\.jpg$/i),
      'index.html must reference assets/og-bobamama.jpg in og:image'
    );
    assert.ok(
      hasMetaTag(html, 'property', 'og:image:width', '1200'),
      'index.html must declare og:image:width=1200'
    );
    assert.ok(
      hasMetaTag(html, 'property', 'og:image:height', '630'),
      'index.html must declare og:image:height=630'
    );
    assert.ok(
      hasMetaTag(html, 'property', 'og:image:alt', (v) => v.trim().length > 0),
      'index.html must declare non-empty og:image:alt'
    );
    assert.ok(
      hasMetaTag(html, 'name', 'twitter:card', /^summary_large_image$/i),
      'index.html must declare twitter:card=summary_large_image'
    );
  });

  it('[A-03] Shop Stage & Character Ensemble 2x spec and <picture> hook in index.html', () => {
    assert.ok(fileExists('assets/bobamama-characters.jpg'), 'assets/bobamama-characters.jpg must exist');
    const spec = readText('docs/assets/LANDING-ASSETS-SPEC.md');
    assert.match(spec, /bobamama-characters/i, 'LANDING-ASSETS-SPEC.md must cover bobamama-characters');
    assert.match(spec, /A-Ming/i, 'Spec must mention A-Ming in shop stage ensemble');

    const html = readText('index.html');
    assert.match(
      html,
      /<picture\b[^>]*>[\s\S]*?<img[^>]+class=["'][^"']*shop-art[^"']*["'][^>]*src=["']assets\/bobamama-characters\.jpg["'][^>]*>[\s\S]*?<\/picture>|<picture\b[^>]*>[\s\S]*?<img[^>]+src=["']assets\/bobamama-characters\.jpg["'][^>]*class=["'][^"']*shop-art[^"']*["'][^>]*>[\s\S]*?<\/picture>/i,
      'index.html must wrap .shop-art inside <picture> with assets/bobamama-characters.jpg fallback'
    );
  });

  it('[A-04] 4 Character Avatars, locked SVG silhouettes, and .cast-btn avatar slots', () => {
    for (const file of REQUIRED_AVATAR_SVG_FILES) {
      const rel = `assets/avatars/${file}`;
      assert.ok(fileExists(rel), `Missing required avatar SVG: ${rel}`);
      const check = validateSvgFile(repoPath(rel));
      assert.ok(check.ok, `${rel} failed SVG validation: ${check.errors.join('; ')}`);
    }

    const html = readText('index.html');
    for (const who of ['grandma', 'learner', 'auntie', 'driver']) {
      assert.match(
        html,
        new RegExp(`data-who=["']${who}["']`),
        `index.html must preserve .cast-btn for data-who="${who}"`
      );
    }
    assert.match(
      html,
      /assets\/avatars\/auntie-lin-locked\.svg/,
      'index.html must wire assets/avatars/auntie-lin-locked.svg into Auntie Lin .cast-btn'
    );
    assert.match(
      html,
      /assets\/avatars\/uncle-chen-locked\.svg/,
      'index.html must wire assets/avatars/uncle-chen-locked.svg into Uncle Chen .cast-btn'
    );

    const css = readText('styles.css');
    assert.match(
      css,
      /\.cast-avatar|\.cast-btn\s+img|\.cast-thumb/i,
      'styles.css must define avatar slot styling for .cast-btn'
    );
  });

  it('[A-05] Art Bible (Chinese) binds all 16 DESIGN.md hex tokens and 5 canonical cast sheets', () => {
    assert.ok(fileExists('docs/assets/ART-BIBLE.md'), 'docs/assets/ART-BIBLE.md must exist');
    const bible = readText('docs/assets/ART-BIBLE.md');
    assert.ok(countCjkChars(bible) >= 200, 'ART-BIBLE.md must be written in Chinese (>=200 CJK chars)');

    const upper = bible.toUpperCase();
    for (const [token, hex] of Object.entries(DESIGN_PALETTE_TOKENS)) {
      assert.ok(
        upper.includes(hex.toUpperCase()),
        `ART-BIBLE.md must document DESIGN.md token "${token}" (${hex})`
      );
    }
    assert.match(bible, /3\s*[–—\-~]\s*4\s*px|3px.*4px/i, 'ART-BIBLE.md must document 3–4px bark ink weight');
    assert.match(bible, /阿嬤|Bobamama/i, 'ART-BIBLE.md must document Bobamama');
    assert.match(bible, /A-Ming/i, 'ART-BIBLE.md must document A-Ming');
    assert.match(bible, /猫|貓|Cat/i, 'ART-BIBLE.md must document Shop Cat');
    assert.match(bible, /林阿姨|Auntie\s+Lin/i, 'ART-BIBLE.md must document Auntie Lin');
    assert.match(bible, /陈叔|陳叔|Uncle\s+Chen/i, 'ART-BIBLE.md must document Uncle Chen');
  });

  it('[A-06] App Hub Layered Scene Spec (Chinese) documents 5 layers, dimensions, and 4 hotspots', () => {
    assert.ok(fileExists('docs/assets/HUB-LAYERS-SPEC.md'), 'docs/assets/HUB-LAYERS-SPEC.md must exist');
    const spec = readText('docs/assets/HUB-LAYERS-SPEC.md');
    assert.ok(countCjkChars(spec) >= 200, 'HUB-LAYERS-SPEC.md must be written in Chinese');
    assert.match(spec, /1920\s*[×x]\s*1080/i, 'HUB-LAYERS-SPEC.md must specify 1920×1080 desktop size');
    assert.match(spec, /1080\s*[×x]\s*1080/i, 'HUB-LAYERS-SPEC.md must specify 1080×1080 mobile safe center');
    for (const hotspotId of CANONICAL_IDS.hubLayers) {
      assert.ok(
        spec.includes(hotspotId),
        `HUB-LAYERS-SPEC.md must include canonical hotspot ID "${hotspotId}"`
      );
    }
  });

  it('[A-07] Character Portrait Sprites Spec (Chinese) documents 768×768, anchor [0.5, 0.85], and 9 sprites', () => {
    assert.ok(
      fileExists('docs/assets/CHARACTER-SPRITES-SPEC.md'),
      'docs/assets/CHARACTER-SPRITES-SPEC.md must exist'
    );
    const spec = readText('docs/assets/CHARACTER-SPRITES-SPEC.md');
    assert.ok(countCjkChars(spec) >= 200, 'CHARACTER-SPRITES-SPEC.md must be written in Chinese');
    assert.match(spec, /768\s*[×x]\s*768/i, 'CHARACTER-SPRITES-SPEC.md must specify 768×768 canvas');
    assert.match(spec, /0\.5\s*,\s*0\.85/, 'CHARACTER-SPRITES-SPEC.md must specify [0.5, 0.85] anchor');
    for (const id of [...CANONICAL_IDS.bobamamaSprites, ...CANONICAL_IDS.amingSprites]) {
      assert.ok(
        spec.includes(id),
        `CHARACTER-SPRITES-SPEC.md must include canonical sprite ID "${id}"`
      );
    }
  });

  it('[A-08] Chapter 1 Scene Illustration Brief specifies 1600×900 framing in HUB-LAYERS-SPEC.md', () => {
    const spec = readText('docs/assets/HUB-LAYERS-SPEC.md');
    assert.match(spec, /1600\s*[×x]\s*900/i, 'HUB-LAYERS-SPEC.md must specify 1600×900 Chapter 1 scene framing');
    assert.match(spec, /第\s*1\s*章|Chapter\s*1/i, 'HUB-LAYERS-SPEC.md must include Chapter 1 scene brief');
  });

  it('[A-09] All 14 UI Prop & Tone SVGs exist, pass XML/viewBox/palette validation, and exclude Tone 6', () => {
    for (const filename of REQUIRED_UI_ICON_FILES) {
      const rel = `assets/ui/${filename}`;
      assert.ok(fileExists(rel), `Missing required UI SVG icon: ${rel}`);
      const check = validateSvgFile(repoPath(rel));
      assert.ok(check.ok, `${rel} failed SVG validation: ${check.errors.join('; ')}`);
    }
    assert.equal(
      fileExists('assets/ui/icon-tone-6.svg'),
      false,
      'Taiwanese Hokkien has no Tone 6 — assets/ui/icon-tone-6.svg must NOT exist'
    );
  });

  it('[A-10] PWA manifest.webmanifest and all 5 PNG icons have exact verified dimensions', () => {
    assert.ok(fileExists('manifest.webmanifest'), 'manifest.webmanifest must exist at repo root');
    const manifest = readJson('manifest.webmanifest');
    assert.match(String(manifest.name || ''), /Bobamama/i, 'manifest.name must contain Bobamama');
    assert.equal(manifest.short_name, 'Bobamama', 'manifest.short_name must be "Bobamama"');
    assert.ok(typeof manifest.start_url === 'string' && manifest.start_url.length > 0);
    assert.ok(['standalone', 'minimal-ui'].includes(manifest.display), 'manifest.display must be standalone or minimal-ui');
    assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 4, 'manifest.icons must list >=4 icon entries');

    for (const icon of REQUIRED_PWA_ICONS) {
      assert.ok(fileExists(icon.path), `Missing PWA icon: ${icon.path}`);
      const info = readPngInfo(repoPath(icon.path));
      assert.equal(info.width, icon.width, `${icon.path} width must be ${icon.width}`);
      assert.equal(info.height, icon.height, `${icon.path} height must be ${icon.height}`);
    }

    const html = readText('index.html');
    assert.ok(
      hasLinkTag(html, 'manifest', /^\/?manifest\.webmanifest$/i),
      'index.html must link manifest.webmanifest'
    );
  });

  it('[A-11] Taiwanese Hokkien Native Audio Spec (Chinese) defines 48kHz/24-bit/-16 LUFS and all 33 voice IDs', () => {
    assert.ok(
      fileExists('docs/assets/AUDIO-PRODUCTION-SPEC.md'),
      'docs/assets/AUDIO-PRODUCTION-SPEC.md must exist'
    );
    const spec = readText('docs/assets/AUDIO-PRODUCTION-SPEC.md');
    assert.ok(countCjkChars(spec) >= 200, 'AUDIO-PRODUCTION-SPEC.md must be written in Chinese');
    assert.match(spec, /48\s*kHz/i, 'Audio spec must specify 48kHz sample rate');
    assert.match(spec, /24[\s-]*bit/i, 'Audio spec must specify 24-bit depth');
    assert.match(spec, /-16\s*LUFS/i, 'Audio spec must specify -16 LUFS loudness target');

    for (const audioId of ALL_33_VOICE_AUDIO_IDS) {
      assert.ok(
        spec.includes(audioId),
        `AUDIO-PRODUCTION-SPEC.md must include canonical voice audio ID "${audioId}"`
      );
    }
  });

  it('[A-12] Web Audio procedural SFX engine plays all 6 canonical sfx_* IDs via mocked AudioContext', async () => {
    assert.ok(fileExists('assets/audio/sfx-engine.js'), 'assets/audio/sfx-engine.js must exist');
    const { MockAudioContext, calls } = createMockAudioContextClass();
    const { play, source } = await loadSfxEngine({ AudioContextClass: MockAudioContext });

    assert.doesNotMatch(
      source,
      /require\s*\(\s*['"][^./]/,
      'sfx-engine.js must have zero third-party CommonJS dependencies'
    );

    for (const sfxId of CANONICAL_IDS.sfx) {
      const beforeStarts = calls.starts;
      play(sfxId);
      assert.ok(
        calls.starts > beforeStarts,
        `Playing "${sfxId}" must schedule at least one Web Audio source start()`
      );
    }
    assert.ok(calls.contextsCreated >= 1, 'SFX engine must instantiate AudioContext');
  });

  it('[A-13] Master asset-manifest.json, JSON Schema, and validate-assets.py pass exit 0', () => {
    assert.ok(fileExists('docs/assets/ASSET-MANIFEST-SCHEMA.json'), 'ASSET-MANIFEST-SCHEMA.json must exist');
    assert.ok(fileExists('assets/asset-manifest.json'), 'assets/asset-manifest.json must exist');
    assert.ok(fileExists('scripts/validate-assets.py'), 'scripts/validate-assets.py must exist');

    const schema = readJson('docs/assets/ASSET-MANIFEST-SCHEMA.json');
    assert.equal(schema.type, 'object');
    assert.ok(Array.isArray(schema.required), 'Schema must declare required top-level fields');
    for (const reqField of ['schemaVersion', 'generatedAt', 'paletteTokens', 'assets']) {
      assert.ok(schema.required.includes(reqField), `Schema required[] must include "${reqField}"`);
    }

    const manifest = readJson('assets/asset-manifest.json');
    assert.equal(manifest.schemaVersion, '1.0.0');
    assert.ok(typeof manifest.generatedAt === 'string' && !Number.isNaN(Date.parse(manifest.generatedAt)));
    assert.ok(Array.isArray(manifest.assets) && manifest.assets.length > 0);

    const run = runPythonScript(repoPath('scripts/validate-assets.py'));
    assert.equal(
      run.status,
      0,
      `scripts/validate-assets.py must exit 0. stdout:\n${run.stdout}\nstderr:\n${run.stderr}`
    );
  });
});

describe('Tier 1 — Learning Design Features (LD-01..LD-11)', () => {
  it('[LD-01] Heritage placement doc (Chinese), zero-Hanzi placement-v1.json, and adaptive item engine', async () => {
    assert.ok(fileExists('docs/learning/01-heritage-placement.md'), '01-heritage-placement.md must exist');
    assert.ok(
      countCjkChars(readText('docs/learning/01-heritage-placement.md')) >= 200,
      '01-heritage-placement.md must be written in Chinese'
    );

    const placementData = readJson('app/learning/data/placement-v1.json');
    const items = getPlacementItems(placementData);
    assert.ok(items.length >= 6 && items.length <= 10, `Expected 6–10 placement items in pool, got ${items.length}`);

    // Zero-Hanzi invariant on learner-facing fields
    for (const item of items) {
      const learnerFields = [item.prompt, item.question, item.instruction, item.label, item.text];
      for (const field of learnerFields) {
        if (typeof field === 'string') {
          assert.equal(hasHanzi(field), false, `Zero-Hanzi violated in item ${item.id}: "${field}"`);
        }
      }
      for (const opt of item.options || item.choices || []) {
        const optText = typeof opt === 'string' ? opt : (opt.label ?? opt.text ?? '');
        assert.equal(hasHanzi(optText), false, `Zero-Hanzi violated in option of ${item.id}: "${optText}"`);
      }
    }

    const { getNextPlacementItem } = await loadLearningBarrel();
    const first = getNextPlacementItem([], placementData);
    assert.ok(first && (first.id || first.itemId), 'getNextPlacementItem([]) must return first item');
  });

  it('[LD-02] Placement tier evaluation outputs deterministic T1–T4 scaffolding config', async () => {
    const placementData = readJson('app/learning/data/placement-v1.json');
    const items = getPlacementItems(placementData);
    const { evaluatePlacement } = await loadLearningBarrel();

    const allCorrect = items.map((item) => buildPlacementResponse(item, { correct: true }));
    const res = evaluatePlacement(allCorrect, placementData);

    assert.ok(['T1', 'T2', 'T3', 'T4'].includes(res.tier), `Invalid tier: ${res.tier}`);
    assert.equal(res.tier, 'T4', 'All-correct placement responses should place in T4');
    assert.equal(res.tierName, 'fluent_ear');
    assert.equal(typeof res.listeningScore, 'number');
    assert.ok(res.gapProfile !== undefined && res.gapProfile !== null);
    assert.equal(typeof res.scaffolding.audioSpeed, 'number');
    assert.equal(typeof res.scaffolding.showTailoByDefault, 'boolean');
    assert.equal(typeof res.scaffolding.showSandhiArrows, 'boolean');
    assert.equal(typeof res.scaffolding.showHanziByDefault, 'boolean');
    assert.equal(typeof res.scaffolding.entryStage, 'string');
  });

  it('[LD-03] Taiwanese Hokkien 7-tone & sandhi circle (1→7→3→2→1, 5→7/3, checked 4/8)', async () => {
    const rules = readJson('app/learning/data/sandhi-rules.json');
    assert.ok(rules && typeof rules === 'object', 'sandhi-rules.json must parse as JSON object');

    const { getSurfaceTone, validateSurfaceTone, analyzePhrase } = await loadLearningBarrel();

    // Unchecked circle
    assert.equal(getSurfaceTone(1, { position: 'non-final' }).primary, 7);
    assert.equal(getSurfaceTone(7, { position: 'non-final' }).primary, 3);
    assert.equal(getSurfaceTone(3, { position: 'non-final' }).primary, 2);
    assert.equal(getSurfaceTone(2, { position: 'non-final' }).primary, 1);

    // Tone 5 general + northern tolerance
    const t5 = getSurfaceTone(5, { position: 'non-final', accent: 'general' });
    assert.equal(t5.primary, 7);
    assert.ok(t5.accepted.includes(7) && t5.accepted.includes(3), 'Tone 5 accepted[] must include 7 and 3');

    // Checked tones
    assert.equal(getSurfaceTone(4, { coda: 'p', position: 'non-final' }).primary, 8);
    assert.equal(getSurfaceTone(4, { coda: 'h', position: 'non-final' }).primary, 2);
    assert.equal(getSurfaceTone(8, { coda: 't', position: 'non-final' }).primary, 4);
    assert.equal(getSurfaceTone(8, { coda: 'h', position: 'non-final' }).primary, 3);

    // Final citation retention
    for (const tone of VALID_HOKKIEN_TONES) {
      assert.equal(getSurfaceTone(tone, { position: 'final' }).primary, tone);
      assert.equal(validateSurfaceTone(tone, tone, { position: 'final' }).isValid, true);
    }

    const analyzed = analyzePhrase([
      { text: 'tsit', syllable: 'tsit', citationTone: 8, coda: 't' },
      { text: 'pue', syllable: 'pue', citationTone: 1 },
    ]);
    assert.equal(analyzed.length, 2);
  });

  it('[LD-04] Chapter 1 complete 9-turn boba-shop dialogue script with canonical audio & sprite IDs', () => {
    assert.ok(fileExists('docs/learning/02-chapter1-learning-loop.md'), '02-chapter1-learning-loop.md must exist');
    assert.ok(
      countCjkChars(readText('docs/learning/02-chapter1-learning-loop.md')) >= 200,
      '02-chapter1-learning-loop.md must be written in Chinese'
    );

    const ch1 = readJson('app/learning/data/chapter1-boba-shop.json');
    const turns = getChapter1Turns(ch1);
    assert.equal(turns.length, 9, `Chapter 1 must have exactly 9 dialogue turns, got ${turns.length}`);

    const idsInCh1 = extractCanonicalIdsFromJson(turns);
    for (const dlgAudioId of CANONICAL_IDS.chapter1DialogueAudio) {
      assert.ok(idsInCh1.has(dlgAudioId), `Chapter 1 turns must reference canonical audio ID "${dlgAudioId}"`);
    }

    const validSprites = new Set([...CANONICAL_IDS.bobamamaSprites, ...CANONICAL_IDS.amingSprites]);
    for (const [idx, turn] of turns.entries()) {
      const speaker = String(turn.speaker ?? '').toLowerCase();
      const isLearnerTurn = speaker === 'learner' || speaker === 'you';
      const turnSprites = [...extractCanonicalIdsFromJson(turn)].filter((id) => id.startsWith('spr_'));
      if (turn.spriteId !== null && turn.spriteId !== undefined) {
        assert.ok(
          validSprites.has(turn.spriteId),
          `Turn ${idx + 1} has non-canonical spriteId: ${JSON.stringify(turn.spriteId)}`
        );
      }
      assert.ok(
        turnSprites.every((s) => validSprites.has(s)),
        `Turn ${idx + 1} references non-canonical spriteId(s): ${JSON.stringify(turnSprites)}`
      );
      if (!isLearnerTurn) {
        assert.ok(
          turnSprites.length >= 1,
          `Non-learner Turn ${idx + 1} (speaker="${turn.speaker}") must reference canonical Bobamama/A-Ming spriteId, got: ${JSON.stringify(turnSprites)}`
        );
      }
    }
  });

  it('[LD-05] Chapter 1 8 core vocabulary items with canonical vocab audio IDs', () => {
    const ch1 = readJson('app/learning/data/chapter1-boba-shop.json');
    const vocab = getChapter1Vocab(ch1);
    assert.equal(vocab.length, 8, `Chapter 1 must define 8 core vocab items, got ${vocab.length}`);

    const idsInVocab = extractCanonicalIdsFromJson(vocab);
    for (const vocAudioId of CANONICAL_IDS.chapter1VocabAudio) {
      assert.ok(idsInVocab.has(vocAudioId), `Chapter 1 vocab must reference canonical audio ID "${vocAudioId}"`);
    }
  });

  it('[LD-06] 10 Bobamama persona feedback templates and resolveFeedback() contract', async () => {
    const templatesData = readJson('app/learning/data/feedback-templates.json');
    const list = getFeedbackTemplatesList(templatesData);
    assert.ok(list.length >= 10, `feedback-templates.json must have >=10 templates, got ${list.length}`);

    const { resolveFeedback } = await loadLearningBarrel();
    const okFb = resolveFeedback(
      { expectedTone: 2, actualTone: 2, isCorrect: true },
      templatesData
    );
    const errFb = resolveFeedback(
      { expectedTone: 1, actualTone: 2, sandhiRule: '2->1', isCorrect: false },
      templatesData
    );

    const validSprites = new Set(CANONICAL_IDS.bobamamaSprites);
    const validSfx = new Set(CANONICAL_IDS.sfx);
    for (const fb of [okFb, errFb]) {
      for (const field of ['key', 'title', 'body', 'cue', 'spriteId', 'sfxId']) {
        assert.ok(
          typeof fb[field] === 'string' && fb[field].trim().length > 0,
          `resolveFeedback() must return non-empty string for "${field}"`
        );
      }
      assert.ok(validSprites.has(fb.spriteId), `Invalid Bobamama spriteId: ${fb.spriteId}`);
      assert.ok(validSfx.has(fb.sfxId), `Invalid SFX ID: ${fb.sfxId}`);
    }
  });

  it('[LD-07] 5-stage interactive learning loop (Listen → Notice → Shadow → Roleplay → Review)', () => {
    const doc = readText('docs/learning/02-chapter1-learning-loop.md');
    for (const stage of ['Listen', 'Notice', 'Shadow', 'Roleplay', 'Review']) {
      assert.match(doc, new RegExp(stage, 'i'), `02-chapter1-learning-loop.md must document stage "${stage}"`);
    }

    const ch1 = readJson('app/learning/data/chapter1-boba-shop.json');
    const stages = getChapter1Stages(ch1);
    assert.equal(stages.length, 5, `Chapter 1 must define 5 stages, got ${stages.length}`);
    const stageNames = stages.map((s) =>
      String(typeof s === 'string' ? s : (s.id ?? s.name ?? s.stage ?? '')).toLowerCase()
    );
    assert.deepEqual(stageNames, ['listen', 'notice', 'shadow', 'roleplay', 'review']);
  });

  it('[LD-08] Minimal Progress Model EMA mastery (alpha=0.3, prior=0.5)', async () => {
    assert.ok(
      fileExists('docs/learning/03-progress-and-unlock-model.md'),
      '03-progress-and-unlock-model.md must exist'
    );
    assert.ok(
      countCjkChars(readText('docs/learning/03-progress-and-unlock-model.md')) >= 200,
      '03-progress-and-unlock-model.md must be written in Chinese'
    );

    const { createLearnerProfile, recordAttempt } = await loadLearningBarrel();
    let profile = createLearnerProfile('tier1-ema-learner');
    const r1 = recordAttempt(
      profile,
      buildAttemptPayload({ skillKey: 'T2', isCorrect: true, itemId: 'aud_ch1_dlg_01' }),
      '2026-12-01T10:00:00.000Z'
    );
    profile = r1.profile;
    const m1 = getSkillMastery(profile, 'T2');
    assert.ok(m1, 'Recording T2 attempt must update T2 mastery');
    assert.equal(m1.attempts, 1);
    assert.ok(Math.abs(m1.emaAccuracy - 0.65) < 1e-6, `Expected EMA 0.65 after 1st correct, got ${m1.emaAccuracy}`);
  });

  it('[LD-09] Error-backflow & Leitner SRS scheduler returns due reviews after interval elapses', async () => {
    const { createLearnerProfile, recordAttempt, getDueReviews } = await loadLearningBarrel();
    const t0 = '2026-12-01T10:00:00.000Z';
    const t11m = '2026-12-01T10:11:00.000Z';

    let profile = createLearnerProfile('tier1-srs-learner');
    const r1 = recordAttempt(
      profile,
      buildAttemptPayload({ skillKey: '2->1', isCorrect: false, itemId: 'aud_ch1_voc_ama' }),
      t0
    );
    profile = r1.profile;

    const dueLater = getDueReviews(profile, { nowIso: t11m });
    assert.ok(Array.isArray(dueLater) && dueLater.length >= 1, 'Missed item should be due after 10m Box 1 interval');
  });

  it('[LD-10] Deterministic Character Unlock Evaluator defaults grandma & learner open, auntie & driver locked', async () => {
    const { createLearnerProfile, evaluateUnlocks } = await loadLearningBarrel();
    const profile = createLearnerProfile('tier1-unlock-learner');
    const { unlocks, newlyUnlocked } = evaluateUnlocks(profile, '2026-12-01T10:00:00.000Z');

    assert.equal(isCharacterUnlocked(unlocks, 'grandma'), true, 'grandma must be unlocked by default');
    assert.equal(isCharacterUnlocked(unlocks, 'learner'), true, 'learner (A-Ming) must be unlocked by default');
    assert.equal(isCharacterUnlocked(unlocks, 'auntie'), false, 'auntie must be locked by default');
    assert.equal(isCharacterUnlocked(unlocks, 'driver'), false, 'driver must be locked by default');
    assert.ok(Array.isArray(newlyUnlocked), 'newlyUnlocked must be an array');
  });

  it('[LD-11] Learning Design Unit Verification Suite (tests/unit/learning.test.mjs) exists and passes', () => {
    assert.ok(fileExists('tests/unit/learning.test.mjs'), 'tests/unit/learning.test.mjs must exist');
    const res = spawnSync(process.execPath, ['--test', repoPath('tests/unit/learning.test.mjs')], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
    });
    assert.equal(
      res.status,
      0,
      `tests/unit/learning.test.mjs must pass with exit 0. stdout:\n${res.stdout}\nstderr:\n${res.stderr}`
    );
  });
});
