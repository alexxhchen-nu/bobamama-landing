# Bobamama - Landing Page

Static landing for the Taiwanese Hokkien learning app. World: grandma's pearl milk tea shop. No build step.

## Local preview

```bash
python3 -m http.server 8000
# http://localhost:8000
```

## Checks

```bash
node --test tests/unit
python scripts/validate-assets.py   # needs: pip install Pillow
```

CI runs both on every PR. See `AGENTS.md` for the project layout and rules.

## Design notes

- Spec: `docs/superpowers/specs/2026-11-24-bobamama-boba-shop-landing-design.md`
- Craft reference extract: `docs/DESIGN-catsnsoup-extract.md`
- Art status: v0.3 art is in `assets/` (shop hero, cast, chapter 2 and 3 scenes). Final 2x masters and native audio are still pending; `assets/asset-manifest.json` is the source of truth per asset.

## Status

| Item | Notes |
|---|---|
| Waitlist form | Backend being connected, see the separate PR. Until it lands, the form does not store email |
| Illustrations | v0.3 art; final 2x masters pending |
| Game systems | Check-ins / points / cards intentionally undefined |

## Copy rules

From the positioning brief: tone correction + heritage speakers + learning loop. No dictionary/MOE as headline differentiators. English-first. No pricing.
