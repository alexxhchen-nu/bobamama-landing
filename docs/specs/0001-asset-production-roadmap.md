# 0001. Asset production roadmap and scope alignment

**Date**: 2026-12-02
**Status**: Proposed

## Summary

This spec defines the exact list of visual and audio assets to create or replace for Bobamama, organized into three delivery waves. After migrating the app to the warm paper React interface, the old five layer parallax shop hub is no longer rendered by the UI. Deferring those seven unused parallax layers saves art budget and focuses immediate work on the landing page, vertical character companion cards, chapter banners, and native Taiwanese Hokkien speech recordings.

## Context

`assets/asset-manifest.json` currently tracks 137 entries across landing and learning app tracks. Of those, 38 entries are complete (specs, schema, validator, PWA icons, 14 UI icons, locked silhouettes, avatar frame, and procedural SFX). The remaining 97 net deliverables include 30 visual assets and 67 native Taiwanese Hokkien speech recordings.

However, the recent React + Tailwind + shadcn migration (`docs/specs/2026-12-02-react-tailwind-shadcn-migration.md`) and Focused Flow design (`docs/superpowers/specs/2026-12-02-app-focused-flow-design.md`) changed how the app displays characters and scenes. `ShopHubView.tsx` and `FocusedFlowChrome.tsx` now render flat chapter banners (`assets/bobamama-shop-hero.jpg`, `assets/ch2-snack-lane.jpg`, `assets/ch3-scooter-run.jpg`) and 480x720 vertical character cards (`assets/cards/card_*.webp`), rather than the legacy five layer parallax shop hub (`hub-l0..l4`, 7 files) or 768x768 dialogue sprites (`spr_*`, 11 files).

Without an explicit scope alignment spec, creators risk spending time drawing 7 parallax layers that the live app never mounts, while leaving high visibility landing heroes, A-Ming assets, and native speech audio unprioritized.

## Requirements

**User stories**:
- As the Bobamama creator, I want a single prioritized asset checklist split by release wave so that I produce the highest impact art and audio first without wasting effort on unused layers.
- As an engineer or CI pipeline, I want `assets/asset-manifest.json` to stay 100% valid against `docs/assets/ASSET-MANIFEST-SCHEMA.json` and `scripts/validate-assets.py` while honestly reflecting wave priority and deferred status.

**Acceptance criteria**:
- **AC-1**: All 97 remaining deliverables (30 visual, 67 speech audio) are accounted for with exact file paths, target dimensions, formats, and wave assignments (Wave 1, Wave 2, Wave 3, or Deferred).
- **AC-2**: The 7 legacy parallax hub layers (`hub_l0_sky_alley`, `hub_l1_shop_wall`, `hub_l4_ambient`, `hub_counter`, `hub_menu_board`, `hub_boba_pot`, `hub_shop_cat`) are marked deferred in manifest notes while preserving their IDs so `validate-assets.py` cross-track checks remain green.
- **AC-3**: Every asset status in `assets/asset-manifest.json` honors the 3-Tier honesty invariant (no `placeholder_1x`, `interim_prototype`, or `external_required` asset is marked `production` before real files exist).
- **AC-4**: `python scripts/validate-assets.py` and `node --test tests/unit` pass with zero errors after updating the manifest.
- **AC-5**: Every new AI-generated or upscaled visual asset is recorded in `docs/assets/GENERATION-LOG.md` with exact model, resolution, aspect ratio, image count, content moderation toggle, official channel fallback toggle, reference image paths, verbatim prompt, and post-processing pipeline so any run is reproducible.

## Options considered

### Option 1: Produce all 97 manifest assets in flat order

Create every `external_required` and `interim_prototype` item in `assets/asset-manifest.json`, including all 7 five layer parallax hub assets and all 11 dialogue sprites.

**Pros**:
- Matches the original M2 art specs with zero scope changes.

**Cons**:
- Wastes illustration budget on 7 parallax layers that the current React `ShopHubView.tsx` does not render.
- Delays high impact landing page 2x hero art and native Hokkien speech audio.

### Option 2: Three wave roadmap with parallax layers deferred (Recommended)

Prioritize assets by live UI visibility: Wave 1 covers landing page 2x masters, OG card, avatars, and 4 vertical character cards; Wave 2 covers chapter banners and companion emotion expressions; Wave 3 covers all 67 native Taiwanese Hokkien speech recordings; legacy 7 parallax hub layers move to Deferred.

**Pros**:
- Eliminates 7 unused parallax illustrations immediately.
- Aligns asset creation directly with what the live React landing page and `/app` focused flow actually render.
- Preserves 100% CI and schema compatibility without deleting manifest IDs.

**Cons**:
- If a future milestone brings back an interactive 2.5D parallax shop hub, those 7 layers will need to be un-deferred and produced then.

## Decision

**Chosen option**: Option 2: Three wave roadmap with parallax layers deferred.

We adopt a three wave asset production roadmap and defer the 7 five layer parallax shop hub assets while keeping their manifest IDs registered for CI contract stability.

## Rationale

The live React app already ships a clean warm paper postcard flow (`ShopHubView.tsx`, `FocusedFlowChrome.tsx`) that renders vertical character cards and single frame chapter banners. Producing 7 stacked parallax layers before upgrading the 1x landing hero, completing A-Ming's missing card and avatar, and recording native Taiwanese Hokkien audio would misallocate limited creative time. Keeping the IDs in `assets/asset-manifest.json` with explicit wave tags in `notes` avoids breaking `scripts/validate-assets.py` invariant 8 (cross-track ID alignment) or requiring a schema version bump.

## Feature design

### Wave 1: Landing page and core cast cards (9 visual assets)

Highest user visibility on `/` and `/app` companion slots.

| Asset ID | Status | Target path(s) | Dimensions | Action |
|---|---|---|---|---|
| `landing_hero_2x_master` | `external_required` | `assets/bobamama-shop-hero-2x.webp`, `.jpg` | 2560x1440 | Create 2x master (replaces 1x placeholder) |
| `landing_shop_stage_2x_master` | `external_required` | `assets/bobamama-characters-2x.webp`, `.jpg` | 2560x1440 | Create 2x master (replaces 1x placeholder) |
| `landing_og_image` | `interim_prototype` | `assets/og-bobamama.jpg` | 1200x630 | Re-export from final 2x hero |
| `avatar_bobamama_2x` | `interim_prototype` | `assets/avatars/bobamama-2x.webp` | 512x512 | Replace crop with dedicated avatar render |
| `avatar_aming_2x` | `external_required` | `assets/avatars/aming-2x.webp` | 512x512 | Create missing A-Ming avatar |
| `card_bobamama` | `interim_prototype` | `assets/cards/card_bobamama.webp` | 480x720 | Polish final vertical postcard |
| `card_auntie` | `interim_prototype` | `assets/cards/card_auntie.webp` | 480x720 | Polish final vertical postcard |
| `card_uncle` | `interim_prototype` | `assets/cards/card_uncle.webp` | 480x720 | Polish final vertical postcard |
| `card_aming` | `external_required` | `assets/cards/card_aming.webp` | 480x720 | Create missing A-Ming vertical postcard |

### Wave 2: Chapter scenes and character emotion sprites (14 visual assets)

Used in `/app` chapter headers and interactive companion reactions.

| Group | Count | Asset IDs | Target path pattern | Dimensions |
|---|---|---|---|---|
| Chapter opening scenes | 3 | `scene_ch1_opening`, `ch2_scene`, `ch3_scene` | `assets/scenes/{ch1-boba-shop-opening,ch2_snack_lane,ch3_scooter_run}.{webp,jpg}` | 1600x900 |
| Bobamama emotion sprites | 5 | `spr_bobamama_{warm,listen,encourage,proud,tease}` | `assets/sprites/spr_bobamama_*.{webp,png}` | 768x768 |
| A-Ming emotion sprites | 4 | `spr_aming_{cheerful,shy,curious,celebrate}` | `assets/sprites/spr_aming_*.{webp,png}` | 768x768 |
| Unlocked neighbor sprites | 2 | `spr_auntie_open`, `spr_uncle_open` | `assets/sprites/spr_{auntie,uncle}_open.{webp,png}` | 768x768 |

### Wave 3: Native Taiwanese Hokkien speech audio (67 audio assets)

Recorded by a native Taiwanese Hokkien speaker at 48kHz / 24-bit / -16 LUFS, exported as `.ogg` and `.mp3` under `assets/audio/speech/` following `docs/assets/AUDIO-PRODUCTION-SPEC.md`.

| Group | Count | ID range |
|---|---|---|
| 7 Citation tones (Tone Stall and Sandhi Lab) | 7 | `aud_tone_1` .. `aud_tone_8` (no tone 6) |
| Heritage Ear Check placement test | 9 | `aud_place_welcome` .. `aud_place_t2_b` |
| Chapter 1: Boba Shop (Bobamama) | 17 | `aud_ch1_dlg_01..09` + 8 vocab clips |
| Chapter 2: Snack Lane (Auntie Lin) | 17 | `aud_ch2_dlg_01..09` + 8 vocab clips |
| Chapter 3: Scooter Run (Uncle Chen) | 17 | `aud_ch3_dlg_01..09` + 8 vocab clips |

### Deferred: Legacy 5-layer parallax shop hub (7 visual assets)

Not rendered by the current React `ShopHubView.tsx`. IDs remain in `assets/asset-manifest.json` with `[DEFERRED]` prefix in `notes` until a future interactive hub milestone revives them.

| Asset ID | Target path | Dimensions |
|---|---|---|
| `hub_l0_sky_alley` | `assets/hub/hub-l0-sky-alley.{webp,jpg}` | 1920x1080 |
| `hub_l1_shop_wall` | `assets/hub/hub-l1-shop-wall.{webp,png}` | 1920x1080 |
| `hub_counter` | `assets/hub/hub-l2-counter.{webp,png}` | 1920x1080 |
| `hub_l4_ambient` | `assets/hub/hub-l4-ambient.{webp,png}` | 1920x1080 |
| `hub_menu_board` | `assets/hub/hub-menu-board.{webp,png}` | 512x512 |
| `hub_boba_pot` | `assets/hub/hub-boba-pot.{webp,png}` | 512x512 |
| `hub_shop_cat` | `assets/hub/hub-shop-cat.{webp,png}` | 512x512 |

### Key invariants

- Never upscale 1x placeholders and label them as `production`.
- Never ship synthetic TTS as native Taiwanese Hokkien speech audio (`aud_*`).
- Every delivered file must match the exact path, format, and pixel dimensions declared in `assets/asset-manifest.json` before switching its status to `production`.
- Keep `src/lib/image-manifest.json` synced when 2x hero or chapter images are promoted to responsive `webp` and `avif` sets.
- Every visual generation run (whether selected or rejected during tuning) must append a provenance block in `docs/assets/GENERATION-LOG.md` recording `provider`, `model`, `resolution`, `aspectRatio`, `outputFormat`, `background`, `moderationLevel`, `imageCount`, `quality`, `planningStrength`, `referenceImages`, verbatim `prompt`, `postProcessing`, and `outputFiles`.

### Visual production SOP (5-step workflow with Fast Path)

1. **Optional reverse prompting (`nuyoah-image-reverse-prompt`) — SKIP when style is already locked**: Only run reverse prompting when introducing a brand-new visual style, unknown reference image, or uncalibrated scene. When using the already-locked Section 0 Nicker gouache style anchor and existing characters (`grandma`, `aming`, `auntie`, `driver`, `shop_cat`), skip Step 1 directly and start at Step 2.
2. **Modular 12-slot prompt assembly**: Run `python scripts/compose-prompt.py` backed by `docs/assets/prompt-blocks.json` to keep style, frame, and character identity locked while swapping only one variable slot (expression, prop, or background) at a time.
3. **Generate on APIMart**: Default to `gpt-image-2.6-sunburst` (or `gpt-image-2-ext`), `1k`, `quality=medium`, `planningStrength=high`, `moderationLevel=low`, `outputFormat=png`, `background=auto` (or `transparent` for native RGBA cutouts). For same-character variations, attach the character's canonical card as reference image; for brand-new characters, generate text-only (`ref_mode=none`, zero reference image) to prevent pose/face/glasses bleed.
4. **Local background removal (`rembg` + `birefnet-general`) & export**: To convert existing opaque cards or scenes into clean transparent RGBA cutouts at $0 cost, run `python scripts/remove-bg.py <input> --out-dir <dir>` (uses local MIT-licensed `birefnet-general` ONNX model; do NOT use `isnet-anime` on painted gouache backgrounds because it drops foreground props or leaves background slivers). For 16:9 widescreen banners, upscale 1k masters to `2880x1620` via Real-ESRGAN and run `scripts/build-responsive-images.py` to emit responsive WebP/AVIF/JPG + `src/lib/image-manifest.json`; for 2:3 cards (`480x720`), 1:1 avatars (`512x512`), and 1:1 sprites (`768x768`), downscale via Pillow LANCZOS to WebP + PNG.
5. **Log provenance, refresh checklists, and verify CI**: Record exact parameters, cost, task ID, and verbatim prompt (or local tool settings) in `docs/assets/GENERATION-LOG.md`, update `assets/asset-manifest.json`, refresh `docs/assets/ASSET-CHECKLIST.md` & `docs/assets/asset-checklist.csv` via `python scripts/build-asset-library.py`, and verify `python scripts/validate-assets.py` and `node --test tests/unit` pass.
6. **Unslop & Polish Gate (Visual + UI — mandatory before accepting)**:
   - **Visual Unslop**: Reject AI customer-service grins staring into the lens, crescent closed-eye mascot smiles, stiff empty-handed visual-novel poses, and franchise-uniform sage-green outfits across neighbors. Every new character must be generated text-only (`ref_mode=none`, zero reference bleed) using `constraints=unslop_candid` with a candid off-camera/mid-action gaze, distinct neighborhood wardrobe, and tactile Taiwanese street-life props. Use Delta Lock (`identity_lock`) ONLY for same-character emotion sheets (e.g. `spr_bobamama_*`).
   - **UI Unslop (`frontend-design-deslop` + `ui-polish-pass` + `unslop`)**: Reject default 2026 AI-slop cream/terracotta templates, ALL-CAPS eyebrows, single-word italic headlines, middle-dot meta strings, monospace 3-row parameter tables, tiny SaaS filter-pill walls, spammy click toasts, and `transition-all`. Enforce the Taipei Morning Porcelain & Tea-Tile palette (`#F6F8F7`, `#EAF2EE`, `#182D24`, `#2D7352`, `#C87228`), left-aligned hierarchy, `text-wrap: pretty`, `tabular-nums`, and tactile press states.

### Visual Asset Toolchain Reference (Always Check & Reuse)

| Tool / Script | Purpose | Provider / License | Typical Command |
|---|---|---|---|
| `scripts/compose-prompt.py` + `docs/assets/prompt-blocks.json` | 12-slot modular prompt composer (cards, scenes, avatars, transparent cutouts) | Local repo (MIT) | `python scripts/compose-prompt.py --profile character_cutout --slot subject=grandpa_te` |
| APIMart Image API (`gpt-image-2.6-sunburst`) | Primary 1k image generation & native RGBA transparent cutouts (~$0.036/img) | APIMart API (`APIMART_API_KEY`) | `POST https://api.apimart.ai/v1/images/generations` (`background="transparent"` for cutouts) |
| `scripts/remove-bg.py` (`rembg` + `birefnet-general`) | Local $0 SOTA background removal for 2D/anime illustrations & legacy cards | Local ONNX / MIT License | `python scripts/remove-bg.py assets/cards --out-dir assets/cards/cutouts` |
| `scripts/build-responsive-images.py` | Generate responsive WebP/AVIF/JPG sets & `src/lib/image-manifest.json` | Local repo (Pillow) | `python scripts/build-responsive-images.py` |
| `scripts/build-asset-library.py` | Sync `docs/assets/ASSET-CHECKLIST.md` & `asset-checklist.csv` with manifest + provenance log | Local repo | `python scripts/build-asset-library.py` |
| `scripts/validate-assets.py` | CI gate: JSON Schema, 3-Tier honesty, dimensions, SVGs, cross-track learning IDs | Local repo (Pillow) | `python scripts/validate-assets.py` |

### Critical test scenarios

- Happy path: `python scripts/validate-assets.py` validates all manifest entries, schema rules, dimensions, and cross-track IDs with 0 errors, verifies **AC-2**, **AC-3**, **AC-4**.
- Regression guard: `node --test tests/unit` passes all unit tests including asset manifest and curriculum integrity checks, verifies **AC-4**.

## Build plan

1. Write this spec (`docs/specs/0001-asset-production-roadmap.md`) documenting all 97 deliverables by wave and deferring the 7 legacy parallax layers, satisfies **AC-1**, **AC-2**.
2. Update `assets/asset-manifest.json` to register this spec and annotate each non-production entry's `notes` with its wave tag (`[Wave 1]`, `[Wave 2]`, `[Wave 3]`, or `[DEFERRED]`), satisfies **AC-1**, **AC-2**, **AC-3**.
3. Run `python scripts/validate-assets.py` and `node --test tests/unit` to confirm zero regressions, satisfies **AC-4**.
4. Produce Wave 1 visual assets (9 items), replace placeholders, and flip their manifest statuses to `production`, satisfies **AC-1**, **AC-3**.
5. Produce Wave 2 chapter scenes and companion emotion sprites (14 items) and wire emotion switching into `FocusedFlowChrome.tsx`, satisfies **AC-1**, **AC-3**.
6. Record and master Wave 3 native Taiwanese Hokkien audio (67 clips) with native speaker review and wire playback into `/app`, satisfies **AC-1**, **AC-3**.

## Consequences

**Positive**:
- Cuts immediate visual workload from 30 illustrations down to 9 high impact Wave 1 assets before tackling Wave 2 and Wave 3.
- Prevents wasted art effort on 7 unused parallax hub layers.
- Keeps `assets/asset-manifest.json` as the single source of truth with zero CI breakage.

**Negative / tradeoffs**:
- `notes` prefixes carry wave priority rather than a dedicated schema enum field, so automated filtering relies on `[Wave 1]` / `[DEFERRED]` tags unless a future schema v1.1 adds a `wave` property.

**Neutral**:
- Existing art specs (`docs/assets/ART-BIBLE.md`, `CHARACTER-SPRITES-SPEC.md`, `AUDIO-PRODUCTION-SPEC.md`) remain the canonical visual and recording briefs for Waves 1 to 3.

## Follow-up

- [ ] Decide whether Wave 2 Bobamama emotions (`spr_bobamama_*`) should be delivered as 768x768 transparent cutouts (for Option 2 frameless companion) or 480x720 framed postcards (for Option 1 postcard companion).
- [ ] Schedule native Taiwanese Hokkien voice actor recording session using `docs/assets/AUDIO-PRODUCTION-SPEC.md` for Wave 3.
