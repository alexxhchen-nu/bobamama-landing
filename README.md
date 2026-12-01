# Bobamama - Landing Page

Static landing for the Taiwanese Hokkien learning app. World: grandma's pearl milk tea shop. No build step.

## Local preview

```bash
python3 -m http.server 8000
# http://localhost:8000
```

Static servers have no Cloudflare Functions, so `/api/waitlist` does not work in the preview above (the form shows an error). To run the form locally with a KV binding, use `npx wrangler pages dev . --kv WAITLIST`.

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
| Waitlist form | Live. `functions/api/waitlist.js` (Cloudflare Pages Function) stores emails in KV binding `WAITLIST`. See "Waitlist storage" below |
| Illustrations | v0.3 art; final 2x masters pending |
| Game systems | Check-ins / points / cards intentionally undefined |

## Waitlist storage

Waitlist emails are stored in Cloudflare KV (binding `WAITLIST`, one key per address: `email:<lowercase address>`, with `createdAt` in the key metadata). Export and delete with wrangler, using the KV namespace id from the Cloudflare dashboard:

```bash
npx wrangler kv key list --namespace-id <NAMESPACE_ID> --prefix "email:"      # export the list
npx wrangler kv key delete --namespace-id <NAMESPACE_ID> "email:<address>"   # remove one person
```

Never commit tokens, account ids or real addresses.

## Copy rules

From the positioning brief: tone correction + heritage speakers + learning loop. No dictionary/MOE as headline differentiators. English-first. No pricing.
