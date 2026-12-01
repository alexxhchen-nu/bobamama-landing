# AGENTS.md

## What this is
Bobamama: a static landing page plus a small learning app for Taiwanese Hokkien (Taigi), set in a grandma's pearl milk tea shop. No build step, no runtime dependencies.

## Layout
- `index.html`, `styles.css`, `app.js`, `privacy.html`, `terms.html`, `404.html`: landing site
- `app/`: learning app (`app/learning/data/*.json` curriculum, `app/learning/engine/*.mjs` pure ESM engines)
- `assets/`: images, UI icons, avatars, SFX engine, `asset-manifest.json`
- `docs/`: design, asset and learning specs (`docs/assets`, `docs/learning`, `docs/prd`)
- `scripts/`: `validate-assets.py`, `run-e2e.mjs`
- `tests/unit`, `tests/e2e`: tests
- `openspec/`: change specs. `PROJECT.md`: project history and interface contracts

## Run
- Preview: `python3 -m http.server 8000`
- Unit tests: `node --test tests/unit`
- Asset check: `python scripts/validate-assets.py` (needs `pip install Pillow`)

## CI
`.github/workflows/ci.yml` runs on pushes to `main` and on every PR: `node --test tests/unit` and `python scripts/validate-assets.py`. Both must pass. E2E tests are not in CI.

## Rules
- Taiwanese Hokkien content (Tai-lo spelling, tone sandhi, dialogue, vocab) must be reviewed by a native speaker before it is treated as final.
- Never fake native audio or upscale 1x placeholders as production. Keep `status` in `assets/asset-manifest.json` honest.
- Copy is English-first, no pricing, no dictionary/MOE as headline claims (see `PRODUCT.md`).
- Privacy: do not commit personal data, emails or secrets. Keep `privacy.html` in line with what is really collected.
- Do not commit local screenshots or scratch files (see `.gitignore`).
