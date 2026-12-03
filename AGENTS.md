# AGENTS.md

## What this is
Bobamama: a static landing page plus a small learning app for Taiwanese Hokkien (Taigi), set in a grandma's pearl milk tea shop. No build step, no runtime dependencies.

## Layout
- `index.html`, `styles.css`, `app.js`, `privacy.html`, `terms.html`, `404.html`: landing site
- `functions/api/waitlist.js`: Cloudflare Pages Function. Stores waitlist emails in KV binding `WAITLIST`. `app.js` submits with fetch; without JS the form POSTs natively and gets a 303 back to `/?waitlist=<status>#waitlist`
- `app/`: learning app (`app/learning/data/*.json` curriculum, `app/learning/engine/*.mjs` pure ESM engines)
- `assets/`: images, UI icons, avatars, SFX engine, `asset-manifest.json`
- `docs/`: design, asset and learning specs (`docs/assets`, `docs/learning`, `docs/prd`)
- `scripts/`: `validate-assets.py`, `run-e2e.mjs`, `compose-prompt.py` (12-slot prompt composer), `remove-bg.py` (local $0 BiRefNet background removal via `rembg`), `build-asset-library.py` (syncs `ASSET-CHECKLIST.md`/`.csv`), `build-responsive-images.py`
- `tests/unit`, `tests/e2e`: tests
- `openspec/`: change specs. `PROJECT.md`: project history and interface contracts

## Run
- Preview: `python3 -m http.server 8000` (static only: `/api/waitlist` is unavailable here). Run the form locally with `npx wrangler pages dev . --kv WAITLIST`
- Waitlist export: `npx wrangler kv key list --namespace-id <NAMESPACE_ID> --prefix "email:"`. Delete one: `npx wrangler kv key delete --namespace-id <NAMESPACE_ID> "email:<address>"`
- Unit tests: `node --test tests/unit`
- Asset check: `python scripts/validate-assets.py` (needs `pip install Pillow`)
- Visual asset toolchain (see `docs/specs/0001-asset-production-roadmap.md` for full table):
  - Prompt assembly: `python scripts/compose-prompt.py --profile character_cutout --slot subject=<id>`
  - Local free SOTA background removal (BiRefNet, MIT): `python scripts/remove-bg.py <input_file_or_dir> --out-dir <out_dir>` (needs `pip install rembg onnxruntime Pillow`)
  - Refresh asset checklists: `python scripts/build-asset-library.py`

## CI
`.github/workflows/ci.yml` runs on pushes to `main` and on every PR: `node --test tests/unit` and `python scripts/validate-assets.py`. Both must pass. E2E tests are not in CI. E2E tests mock `/api/waitlist`; they never touch real KV.

## Rules
- Visual design system, Taipei Morning Porcelain & Tea-Tile palette (`#F6F8F7` / `#EAF2EE` / `#182D24` / `#2D7352` / `#C87228`), typography, and component rules live in `DESIGN.md` and `docs/specs/0001-asset-production-roadmap.md`.
- Unslop & polish workflow (mandatory for both art and UI):
  - **Visual unslop**: generate brand-new characters text-only (`ref_mode=none`, `constraints=unslop_candid`) with candid off-camera mid-action gazes, distinct neighborhood wardrobes, and real Taiwanese props; reject AI customer-service grins, stiff visual-novel stares, and uniform outfit clones. Reserve Delta Lock (`identity_lock`) strictly for same-character emotion sheets.
  - **UI & copy unslop**: run `frontend-design-deslop`, `ui-polish-pass`, and `unslop` before shipping. Never use default cream/terracotta AI templates, ALL-CAPS eyebrows, single-word italic headlines, middle-dot meta strings, spammy click toasts, or `transition-all`.
- Taiwanese Hokkien content (Tai-lo spelling, tone sandhi, dialogue, vocab) must be reviewed by a native speaker before it is treated as final.
- Never fake native audio or upscale 1x placeholders as production. Keep `status` in `assets/asset-manifest.json` honest.
- Copy is English-first, no pricing, no dictionary/MOE as headline claims (see `PRODUCT.md`).
- Privacy: do not commit personal data, emails or secrets. Keep `privacy.html` in line with what is really collected.
- Do not commit local screenshots or scratch files (see `.gitignore`).
