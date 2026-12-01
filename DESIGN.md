---
name: Bobamama
description: Cozy Taiwanese Hokkien learning in grandma's pearl milk tea shop
colors:
  milk: "#F6F8F7"
  foam: "#FFFFFF"
  chalk: "#F9FBFA"
  surface-tint: "#EFF4F1"
  bark: "#2F433A"
  bark-deep: "#1E352B"
  ink: "#17231E"
  muted: "#51635B"
  leaf: "#2D7352"
  leaf-hover: "#235D41"
  leaf-ink: "#1D5239"
  leaf-light: "#86BFA3"
  leaf-pale: "#E6F2EC"
  cta: "#2D7352"
  cta-ink: "#FFFFFF"
  blush: "#D46A7A"
  ghibli-sky: "#2E8BC0"
  meadow-green: "#4D9E4A"
  linen-cream: "#F4EFE2"
  chestnut: "#B35C3E"
typography:
  display:
    fontFamily: "Playfair Display, Songti SC, Noto Serif TC, Georgia, serif"
    fontSize: "clamp(1.85rem, 4.2vw, 3.1rem)"
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  brand-mark:
    fontFamily: "Playfair Display, Songti SC, Noto Serif TC, Georgia, serif"
    fontSize: "clamp(2.4rem, 6vw, 4.2rem)"
    fontWeight: 500
    lineHeight: 1.08
  headline:
    fontFamily: "Playfair Display, Songti SC, Noto Serif TC, Georgia, serif"
    fontSize: "clamp(1.8rem, 3.5vw, 2.6rem)"
    fontWeight: 500
    lineHeight: 1.16
  title:
    fontFamily: "Playfair Display, Songti SC, Noto Serif TC, Georgia, serif"
    fontSize: "1.2rem"
    fontWeight: 500
    lineHeight: 1.2
  body:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, PingFang TC, Noto Sans TC, Microsoft JhengHei, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, monospace"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.2
  label:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1
rounded:
  pill: "999px"
  panel: "28px"
  bubble: "22px"
  chip: "18px"
  control: "16px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "36px"
  section-y: "72px"
  container: "960px"
  container-wide: "1120px"
components:
  button-primary:
    backgroundColor: "{colors.cta}"
    textColor: "{colors.bark-deep}"
    rounded: "{rounded.pill}"
    padding: "14px 22px"
  button-primary-hover:
    backgroundColor: "{colors.cta}"
    textColor: "{colors.bark-deep}"
  button-ghost:
    backgroundColor: "{colors.chalk}"
    textColor: "{colors.bark}"
    rounded: "{rounded.pill}"
    padding: "14px 22px"
  button-sm:
    backgroundColor: "{colors.cta}"
    textColor: "{colors.bark-deep}"
    rounded: "{rounded.pill}"
    padding: "8px 16px"
  chip:
    backgroundColor: "{colors.chalk}"
    textColor: "{colors.bark-deep}"
    rounded: "{rounded.pill}"
    padding: "12px 16px"
  chip-selected:
    backgroundColor: "{colors.cta}"
    textColor: "{colors.bark-deep}"
    rounded: "{rounded.pill}"
    padding: "12px 16px"
  cast-button:
    backgroundColor: "{colors.foam}"
    textColor: "{colors.bark-deep}"
    rounded: "{rounded.chip}"
    padding: "10px 14px"
  input-email:
    backgroundColor: "{colors.foam}"
    textColor: "{colors.bark-deep}"
    rounded: "{rounded.pill}"
    height: "52px"
    padding: "0 18px"
---

# Design System: Bobamama

<!-- impeccable:design-map -->
Name: Bobamama
Colors: primary: oolong-deep #1E352B; cta: matcha-jade #2D7352; neutral: porcelain #F6F8F7; surface: foam #FFFFFF; ink: #17231E; illustration-sky: ghibli-sky #2E8BC0; meadow-green #4D9E4A; linen-cream #F4EFE2
Fonts: Playfair Display (display, brand-mark, headline, title); Inter (body, label); JetBrains Mono (Tâi-lô / tone badges)
Spacing: xs 8px, sm 12px, md 16px, lg 24px, xl 36px, section-y 72px, container 960px, container-wide 1120px
Radius: pill 999px, panel 28px, bubble 22px, chip 18px, control 16px
North Star: "Grandma's Pearl Stall — First-Person Studio Ghibli Taipei Morning"
Rules:
- Zero Yellow / Zero Sepia Rule. Never use fluorescent yellow (#FFEF6E) or muddy amber/sepia washes on UI or illustrations.
- First-Person POV Illustration Rule. All hero and chapter scenes frame the NPC directly facing the learner across the counter or alley (no third-person bystander stealing focus).
- Studio Ghibli Theatrical Cel + Nicker Gouache Signature. Organic hand-inked charcoal outlines (#2B2624) on characters over luminous painterly gouache backgrounds with crisp Taipei morning daylight, cerulean sky (#2E8BC0), bougainvillea, dappled leaf shadows, and Taipei 101 continuity.
- The No-Eyebrow Rule. Do not add kicker labels above headings; the heading carries its own weight.
- The Pressable Rule. Interactive primary controls use crisp tactile elevation and smooth press feedback.
Don't:
- Don't center a coupon/redeem wooden-board form as the product metaphor.
- Don't introduce purple-on-white AI gradients, neon yellow accents, muddy sepia filters, or generic SaaS card grids.
- Don't put pricing, MOE/dictionary headlines, or search-volume claims on the landing.
Do:
- Do lead marketing heroes with Bobamama at brand-mark scale plus one headline and one Matcha Jade CTA group over full-bleed first-person shop art.
- Do use open/locked cast states to tease progression without inventing economy UI.
- Do honor `prefers-reduced-motion` (disable ken-burns, pop, draw animations).
Full: docs/assets/ART-BIBLE.md §8 & .impeccable/design-full.md
