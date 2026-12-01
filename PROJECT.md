> **Status (2026-12):** v0.3 art (hero, cast, Chapter 2 and 3 scenes) is in `assets/`. Chapters 1-3 and daily SRS review are merged, and CI runs unit tests and asset validation. `assets/asset-manifest.json` is the source of truth for each asset's tier; the sections below describe the original plan and may be older. `TEST_INFRA.md` and `TEST_READY.md` are mentioned below but are not in the repo. The waitlist is live: emails are stored in Cloudflare KV (binding `WAITLIST`) by `functions/api/waitlist.js`; see `README.md` for export and delete commands. See `AGENTS.md` for the current layout and commands.

# Project: Bobamama — All Assets (`[一]` & `[二]`) + App MVP Learning Design (`[三：A]`)

## Architecture
Bobamama (repo root, zero-build static HTML/CSS/JS, `DESIGN.md` "Grandma's Pearl Stall" visual system) expands across three cleanly separated module boundaries plus an independent opaque-box E2E Testing Track:

1. **Landing Page Production Assets & Integration (`M1`, `[一]`)**: Unifies the visual Art Bible (`docs/assets/ART-BIBLE.md`), defines 2x Hero/Shop Stage/Avatar production specs (`docs/assets/LANDING-ASSETS-SPEC.md`), produces Tier 1 vector locked silhouettes (`assets/avatars/*.svg`) and Tier 2 interim `1200×630` OG card (`assets/og-bobamama.jpg`), and wires drop-in HTML/CSS hooks (`index.html`, `styles.css`: OG/Twitter meta, manifest link, `<picture>` WebP/JPG readiness, `.cast-btn` avatar slots) while keeping temporary 1x JPEGs honestly tagged.
2. **App MVP Phase 1 Visual, PWA & Audio Assets + Master Manifest (`M2`, `[二]`)**: Defines Hub 5-layer specs, Bobamama (5 expressions) & A-Ming (4 expressions) portrait sprite specs, Chapter 1 scene brief, and Taiwanese Hokkien studio audio recording/mastering specs (`docs/assets/*.md`); builds production Tier 1 deliverables (`manifest.webmanifest`, complete PWA icons `192`/`512`/`maskable`, `assets/ui/*.svg` prop/tone icons, zero-dependency Web Audio cozy SFX engine `assets/audio/sfx-engine.js`, master `assets/asset-manifest.json` + schema, and `scripts/validate-assets.py`).
3. **App MVP Direction A: Learning Design (`M3`, `[三：A]`)**: Authors comprehensive Chinese design specifications (`docs/learning/01-heritage-placement.md`, `02-chapter1-learning-loop.md`, `03-progress-and-unlock-model.md`) paired with zero-dependency, machine-readable JSON curriculum data (`app/learning/data/*.json`) and pure ESM reference engines (`app/learning/engine/{sandhi,placement,feedback,progress}.mjs`) covering zero-Hanzi Heritage Speaker placement, verified Taiwanese Hokkien 7-tone + tone sandhi circle (`5→7` General + `5→3` Northern tolerance, checked `-p/-t/-k/-h`, neutral `--` boundary), Chapter 1 complete 9-turn boba-shop learning loop, 10 Bobamama persona feedback templates, and minimal EMA + Leitner error-backflow + deterministic character unlock model.
4. **E2E Testing Track (`E2E`) & Final Milestone (`M4`)**: Independent requirement-driven opaque-box test suite (`tests/e2e/`, `TEST_INFRA.md`, `TEST_READY.md`) testing all 24 Feature Inventory items across Tiers 1–4, followed by M4 (100% E2E pass + Tier 5 adversarial hardening).

**3-Tier Honest Production Rule (Zero Facade Risk)**:
- **Tier 1 (`production` / `vector_ready`)**: Authoritative Chinese specs, JSON schemas/manifests, PWA manifest & icons, hand-crafted SVG UI props/badges/locked silhouettes, Web Audio procedural SFX, HTML/CSS integration hooks, ESM learning engine, and automated validators.
- **Tier 2 (`interim_prototype`)**: Pillow-composited `1200×630` `assets/og-bobamama.jpg` explicitly tagged `interim_prototype` in `assets/asset-manifest.json`.
- **Tier 3 (`placeholder_1x` / `external_required`)**: Final 2560×1440 hand-drawn raster illustrations (Hero, Shop Stage), full-color character portraits/sprites, Hub raster layers, Chapter 1 illustration, and native Taiwanese Hokkien studio voice recordings. NEVER upscale 1x placeholders or fake native Hokkien speech as `production`.

**Language Policy**:
- All user-facing design documents (`docs/assets/*.md`, `docs/learning/*.md`) are written in **Chinese** (with Taiwanese Hokkien Tâi-lô/POJ & English technical terms where appropriate).
- v1 App UI copy and Bobamama learner-facing feedback strings remain **English-first** (matching `PRODUCT.md:15,38` for English-market heritage speakers) with Tâi-lô romanization and optional Hanzi reference.

## Feature Inventory
Every Survey feature assigned a milestone (24/24 assigned; 0 unassigned).

| # | ID | Feature | Description | Milestone | Source |
|---|----|---------|-------------|-----------|--------|
| 1 | `A-01` | Hero Shop Panorama (2x + Mobile Safe Zone) | 2560×1440 WebP+JPG spec, Universal Safe Focal Zone (`x: 34%–66%, y: 14%–52%`), no garbled text, `<picture>`/`image-set()` hook in `styles.css`/`index.html` | M1 | survey_1, survey_2 |
| 2 | `A-02` | Social Share OG Image & Meta Integration | `1200×630` interim Pillow composite (`assets/og-bobamama.jpg`, `interim_prototype`) + `og:image:width/height/alt` & `twitter:card` in `index.html` | M1 | survey_1, survey_2 |
| 3 | `A-03` | Shop Stage & Character Ensemble (2x) | 2560×1440 WebP+JPG spec for Bobamama, A-Ming, shop cat, counter atmosphere + `<picture>` hook in `index.html` | M1 | survey_1, survey_2 |
| 4 | `A-04` | 4 Character Avatars & Locked Silhouettes | Production SVGs (`auntie-lin-locked.svg`, `uncle-chen-locked.svg`, `avatar-frame.svg`), full-color specs for all 4 cast, `.cast-btn` avatar slots in `index.html`/`styles.css` | M1 | survey_1, survey_2 |
| 5 | `A-05` | Art Bible & Canonical Character Sheets | Chinese `docs/assets/ART-BIBLE.md` binding `DESIGN.md` 16 tokens, 3–4px bark ink, resolving Grandma glasses/apron & A-Ming outfit drift, illustrator briefs | M1 | survey_1, survey_2 |
| 6 | `A-06` | App Hub Layered Scene Spec | Chinese `docs/assets/HUB-LAYERS-SPEC.md`: 5-layer z-index (`1920×1080` / mobile `1080×1080` safe center) & clickable hotspots (`hub_counter`, `hub_menu_board`, `hub_boba_pot`, `hub_shop_cat`) | M2 | survey_2, survey_3 |
| 7 | `A-07` | Character Portrait Sprites & Expressions Spec | Chinese `docs/assets/CHARACTER-SPRITES-SPEC.md`: Bobamama (5 expressions) & A-Ming (4 expressions), `768×768` anchor coords `[0.5, 0.85]`, emotion-to-pedagogy map | M2 | survey_2, survey_3 |
| 8 | `A-08` | Chapter 1 Scene Illustration Brief | `1600×900` Chapter 1 opening scene framing & brief in `docs/assets/HUB-LAYERS-SPEC.md` (synced with Ch1 script) + manifest entry | M2 | survey_2, survey_3 |
| 9 | `A-09` | UI Prop & Tone Vector Icons | Production SVGs in `assets/ui/`: `icon-pearl`, `icon-boba-cup`, `icon-teacup`, `icon-lock`, `icon-unlocked`, `icon-audio`, `icon-mic`, `icon-tone-{1,2,3,4,5,7,8}.svg` | M2 | survey_2 |
| 10 | `A-10` | PWA App Icons & `manifest.webmanifest` | `manifest.webmanifest` + `icons/icon-192.png`, `icon-512.png`, `icon-maskable-192.png`, `icon-maskable-512.png`, `apple-touch-icon.png` | M2 | survey_1, survey_2 |
| 11 | `A-11` | Taiwanese Hokkien Native Audio Spec & Script | Chinese `docs/assets/AUDIO-PRODUCTION-SPEC.md`: 48kHz/24-bit/-16 LUFS mastering spec + complete script synced with `aud_place_*`, `aud_tone_*`, `aud_ch1_dlg_*`, `aud_ch1_voc_*` | M2 | survey_2, survey_3 |
| 12 | `A-12` | Light Interactive UI SFX Engine | Zero-dependency Web Audio API procedural SFX (`assets/audio/sfx-engine.js`): `sfx_tap_wood`, `sfx_pearl_pop`, `sfx_cup_clink`, `sfx_tone_correct`, `sfx_gentle_nudge`, `sfx_unlock_chime` | M2 | survey_2, survey_3 |
| 13 | `A-13` | Master Asset Manifest, Schema & Validator | `assets/asset-manifest.json`, `docs/assets/ASSET-MANIFEST-SCHEMA.json`, `scripts/validate-assets.py` checking existence, dimensions, SVG palette, manifest, HTML meta, honest statuses | M2 | survey_2 |
| 14 | `LD-01` | Heritage Speaker Onboarding Placement | Zero-Hanzi audio-first placement (6–8 adaptive items, Receptive Listening `L` + Passive-to-Active Gap `G`, low-score skip branching) in doc + `placement-v1.json` + `placement.mjs` | M3 | survey_3 |
| 15 | `LD-02` | Placement Tier → Chapter 1 Scaffolding Config | Deterministic `T1–T4` (`fresh_ear`, `kitchen_ear`, `home_ear`, `fluent_ear`) scaffolding output (`audioSpeed`, `showTailoByDefault`, `showSandhiArrows`, `showHanziByDefault`, `entryStage`) | M3 | survey_3 |
| 16 | `LD-03` | Taiwanese Hokkien 7-Tone & Sandhi Ruleset | Verified tone & sandhi circle (`1→7→3→2→1`, `5→7` General + `5→3` Northern tolerance, `4p/t/k→8`, `4h→2`, `8p/t/k→4`, `8h→3`, neutral `--` pre-boundary rule) in `sandhi-rules.json` + `sandhi.mjs` | M3 | survey_3 |
| 17 | `LD-04` | Chapter 1 Complete Scene Dialogue Script | 9-turn boba-shop dialogue ("First Cup at Bobamama's Stall") with Tâi-lô, citation→surface tone maps, Hanzi ref, Mandarin & English gloss, `audioId`, `spriteId` in `chapter1-boba-shop.json` | M3 | survey_3 |
| 18 | `LD-05` | Core Vocabulary & Tone Sandhi Breakdown | 8 core vocab/phrases (`voc_ama`..`voc_holim`) with syllable-level citation→surface tags, target skills, common heritage errors, regional variants | M3 | survey_3 |
| 19 | `LD-06` | Bobamama Persona Feedback Templates | 10 warm, non-shaming tone-error correction templates mapped by `(expectedTone, actualTone, sandhiContext)` + `spriteId` + `sfxId` in `feedback-templates.json` + `feedback.mjs` | M3 | survey_3 |
| 20 | `LD-07` | 5-Stage Interactive Learning Loop | Complete state-machine & stage config (`Listen → Notice → Shadow → Roleplay → Review`) in `02-chapter1-learning-loop.md` & `chapter1-boba-shop.json` | M3 | survey_3 |
| 21 | `LD-08` | Minimal Progress Model (EMA Mastery) | Per-tone (`T1,T2,T3,T4,T5,T7,T8`) & per-sandhi (`1->7`, `2->1`, `3->2`, `7->3`, `5->7`, `4p->8`, `4h->2`, `8p->4`, `8h->3`, `pre-neutral`) EMA mastery (`alpha=0.3`, prior `0.5`) in `progress.mjs` | M3 | survey_3 |
| 22 | `LD-09` | Error-Backflow & Leitner SRS Scheduler | Intra-session backflow (2-turn cooldown, max 2 retries/session) + inter-session 5-box Leitner SRS (`10m, 1d, 3d, 7d, 21d`) prioritized by `(1 - emaAccuracy) + 0.15 * min(missCount, 3)` | M3 | survey_3 |
| 23 | `LD-10` | Deterministic Character Unlock Evaluator | `grandma` & `learner` open by default; `auntie` unlocks on Ch1 complete + `bestRoleplayAccuracy >= 0.70` + `T2`/`2->1`/`1->7` each `attempts >= 2` & `emaAccuracy >= 0.65`; `driver` unlocks on Auntie + `>=5` keys `>=0.75` + `>=3` review sessions | M3 | survey_3 |
| 24 | `LD-11` | Learning Design Unit Verification Suite | Automated `node --test` suite in `tests/unit/learning.test.mjs` verifying linguistic invariants, placement profiles, feedback resolution, backflow/SRS, and unlock rules | M3 | survey_3 |

## Milestones
| # | Name | Scope | Dependencies | Status | Sub-orch Conv ID |
|---|------|-------|--------------|--------|------------------|
| M1 | Landing Assets & Art Bible (`[一]`) | `A-01`..`A-05`: Art Bible, Landing Asset Spec, `og-bobamama.jpg`, locked avatar SVGs, `index.html`/`styles.css` hooks | none | DONE (7/7 unit, Gate PASS) | `00787fc3538bdaf3e2dd472ec3997851` |
| M3 | Learning Design & Engine (`[三：A]`) | `LD-01`..`LD-11`: 3 Chinese learning design docs, 4 JSON datasets, 4 ESM engines + barrel, unit tests | none | DONE (21/21 unit, Gate PASS) | `e856d458ccf33c10f80659480f39c9df` |
| M2 | App MVP Assets, PWA, SFX & Manifest (`[二]`) | `A-06`..`A-13`: Hub/Sprite/Audio specs, `manifest.webmanifest`, PWA icons, `assets/ui/*.svg`, `sfx-engine.js`, `asset-manifest.json`, `validate-assets.py` | M1, M3 | DONE (6/6 unit, validate-assets 0, Gate PASS) | `14c2efc1998664445f1fbf06880306d9` |
| M4 | Final Milestone: E2E Pass & Tier 5 Hardening | Phase 1: pass 100% E2E Tiers 1–4; Phase 2: Tier 5 adversarial hardening | M1, M2, M3, `TEST_READY.md` | DONE (74/74 E2E, 34/34 unit, Auditor CLEAN, 0 gaps) | `90e6ed0f245c4d589c1cd8e1ca902fee` |
| E2E | E2E Testing Track (Parallel) | `TEST_INFRA.md`, `tests/e2e/` (Tiers 1–4 opaque-box tests for all 24 features), `TEST_READY.md` | none | DONE (52 tests, TEST_READY.md, Gate PASS) | `fae9804c91212210070915f8ad519b66` |

## Interface Contracts

### 1. Cross-Track Asset ID Contract (`M2` ↔ `M3`)
All IDs below are canonical and MUST match verbatim across `assets/asset-manifest.json`, `docs/assets/*.md`, `app/learning/data/*.json`, and `app/learning/engine/*.mjs`:

- **Bobamama Portrait Sprites (`5`)**: `spr_bobamama_warm`, `spr_bobamama_listen`, `spr_bobamama_encourage`, `spr_bobamama_proud`, `spr_bobamama_tease`
- **A-Ming Portrait Sprites (`4`)**: `spr_aming_cheerful`, `spr_aming_shy`, `spr_aming_curious`, `spr_aming_celebrate`
- **Cast Avatar / Lock States (`4`)**: `spr_auntie_locked`, `spr_auntie_open`, `spr_uncle_locked`, `spr_uncle_open`
- **Hub Clickable Layers (`4`)**: `hub_counter` (enter Ch1), `hub_menu_board` (vocab/tone review), `hub_boba_pot` (daily backflow drill), `hub_shop_cat` (ambient delight)
- **Placement Audio (`9`)**: `aud_place_welcome`, `aud_place_l1`, `aud_place_l2`, `aud_place_l3`, `aud_place_l4`, `aud_place_t1_a`, `aud_place_t1_b`, `aud_place_t2_a`, `aud_place_t2_b`
- **Chapter 1 Dialogue Audio (`9`)**: `aud_ch1_dlg_01` through `aud_ch1_dlg_09`
- **Citation Tone Audio (`7`)**: `aud_tone_1`, `aud_tone_2`, `aud_tone_3`, `aud_tone_4`, `aud_tone_5`, `aud_tone_7`, `aud_tone_8`
- **Chapter 1 Vocab Audio (`8` base items)**: `aud_ch1_voc_ama`, `aud_ch1_voc_tsiahpabe`, `aud_ch1_voc_behlim`, `aud_ch1_voc_tsitpue`, `aud_ch1_voc_lingte`, `aud_ch1_voc_maisiunntinn`, `aud_ch1_voc_tosia`, `aud_ch1_voc_holim`
- **UI SFX IDs (`6`)**: `sfx_tap_wood`, `sfx_pearl_pop`, `sfx_cup_clink`, `sfx_tone_correct`, `sfx_gentle_nudge`, `sfx_unlock_chime`

### 2. Learning Engine ESM API (`app/learning/index.mjs`)
Zero external dependencies; runs natively in Node 22 (`node --test`) and modern browsers:
- `sandhi.mjs`:
  - `getSurfaceTone(citationTone, { coda?, position?, accent? }) -> { primary, accepted[], ruleKey }`
  - `validateSurfaceTone(citationTone, detectedTone, { coda?, position?, accent? }) -> { isValid, matchedRule, isDialectVariant }`
  - `analyzePhrase(syllables[], options?) -> AnnotatedSyllable[]`
- `placement.mjs`:
  - `getNextPlacementItem(answersSoFar, placementData) -> PlacementItem | null` (implements low-score skip of `P-L4` when both `P-L1` and `P-L2` are missed)
  - `evaluatePlacement(responses, placementData) -> { tier: 'T1'|'T2'|'T3'|'T4', tierName, listeningScore, gapProfile, scaffolding }`
- `feedback.mjs`:
  - `resolveFeedback({ expectedTone, actualTone, sandhiRule?, isCorrect }, templatesData) -> { key, title, body, cue, spriteId, sfxId }`
- `progress.mjs`:
  - `createLearnerProfile(learnerId, placementResult?) -> LearnerProfile`
  - `recordAttempt(profile, attempt, nowIso?) -> { profile, backflowItem?, unlockedNow[] }`
  - `getDueReviews(profile, { limit?, nowIso? }) -> ReviewItem[]`
  - `evaluateUnlocks(profile, nowIso?) -> { unlocks, newlyUnlocked[] }`

### 3. Asset Manifest Schema (`assets/asset-manifest.json`)
- Top-level: `{ schemaVersion: "1.0.0", generatedAt, paletteTokens, assets: AssetEntry[] }`
- Each `AssetEntry`: `{ id, track: "landing"|"mvp", tier: 1|2|3, status: "production"|"vector_ready"|"interim_prototype"|"placeholder_1x"|"external_required", category, files: [{ path, format, width?, height? }], safeZone?, dependencies?, notes }`
- `scripts/validate-assets.py` exits `0` on full pass and non-zero with clear diagnostics on any failure.

### 4. Canonical Character Appearance (Resolving Concept Art Drift)
- **Bobamama (阿嬤)**: Silver-gray hair in a neat top bun, warm round thin-rimmed glasses, cream linen apron with subtle soft-leaf/boba-blossom embroidery over warm terracotta/bark blouse, wooden pearl ladle.
- **A-Ming**: Messy warm-brown hair, over-ear cream-and-leaf headphones around neck/ears, cozy cream zip jacket over soft sage tee, brown crossbody satchel.
- **Shop Cat**: Plump sleeping orange tabby curled on the right corner of the wooden counter.
- **Auntie Lin (林阿姨)** & **Uncle Chen (陈叔)**: Locked state uses `#EFE6DA` muted cream backing + `#7A5649` 55% silhouette + lock badge; future unlocked portraits defined in `ART-BIBLE.md`.

## Code Layout
Exclusive file ownership prevents concurrent write conflicts:

```text
bobamama-landing/
├── PROJECT.md                              # Project Orchestrator (shared)
├── TEST_INFRA.md                           # E2E Testing Track (shared)
├── TEST_READY.md                           # E2E Testing Track (shared)
├── index.html, styles.css                  # M1
├── manifest.webmanifest                    # M2
├── icons/
│   ├── apple-touch-icon.png                # Existing (verified by M2)
│   ├── icon-512.png                        # Existing (verified by M2)
│   ├── icon-192.png                        # M2
│   ├── icon-maskable-192.png               # M2
│   └── icon-maskable-512.png               # M2
├── assets/
│   ├── og-bobamama.jpg                     # M1 (Tier 2 interim_prototype)
│   ├── asset-manifest.json                 # M2
│   ├── avatars/                            # M1 (auntie-lin-locked.svg, uncle-chen-locked.svg, avatar-frame.svg)
│   ├── ui/                                 # M2 (14 production SVG prop/tone icons)
│   └── audio/
│       └── sfx-engine.js                   # M2 (Web Audio procedural SFX)
├── app/
│   └── learning/                           # M3
│       ├── index.mjs
│       ├── data/                           # sandhi-rules.json, placement-v1.json, chapter1-boba-shop.json, feedback-templates.json
│       └── engine/                         # sandhi.mjs, placement.mjs, feedback.mjs, progress.mjs
├── docs/
│   ├── assets/
│   │   ├── ART-BIBLE.md                    # M1
│   │   ├── LANDING-ASSETS-SPEC.md          # M1
│   │   ├── HUB-LAYERS-SPEC.md              # M2
│   │   ├── CHARACTER-SPRITES-SPEC.md       # M2
│   │   ├── AUDIO-PRODUCTION-SPEC.md        # M2
│   │   └── ASSET-MANIFEST-SCHEMA.json      # M2
│   └── learning/                           # M3
│       ├── 01-heritage-placement.md
│       ├── 02-chapter1-learning-loop.md
│       └── 03-progress-and-unlock-model.md
├── scripts/
│   ├── validate-assets.py                  # M2
│   └── run-e2e.mjs                         # E2E Testing Track
└── tests/
    ├── unit/                               # M1, M2, M3 (per-milestone unit tests)
    └── e2e/                                # E2E Testing Track (Tiers 1-4)
```
