# Bobamama Visual Asset Generation Log (Provenance & Reproducibility)

> **Purpose**: Every AI-generated or upscaled visual asset in Bobamama MUST be logged here so any image can be reproduced, iterated, or audited later.
> **Linked Spec**: `docs/specs/0001-asset-production-roadmap.md`
> **Style Baseline**: `docs/assets/ART-BIBLE.md` (§8 v0.3 Miyazaki Cel-Shaded + Luminous Nicker Gouache)

## 0. Canonical Locked Style Anchor (Reuse Verbatim in Every Prompt)

```text
Classic 1990s-2010s Japanese theatrical hand-drawn animated film still (Studio Ghibli cel-animation aesthetic), organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shaded character layer seamlessly composited over a lush hand-painted Nicker gouache background with visible painterly brushwork, dappled morning leaf shadows, and subtle 35mm theatrical film warmth. Vivid cerulean blue sky (#2E8BC0), billowing porcelain-white cumulus clouds (#F5F8FA), sunlit viridian foliage (#4D9E4A), matte celadon-green tiles, natural linen cream (#F4EFE2), fresh Taipei morning daylight. ZERO yellow sepia tint, ZERO muddy amber glow, ZERO 3D render, strictly ZERO text, ZERO letters, ZERO Chinese characters, ZERO watermarks.
```

## 1. Mandatory Log Fields

Copy this block for every new generation run (including rejected takes if they inform prompt tuning):

```yaml
- runId: YYYY-MM-DD-NN
  assetId: <id from assets/asset-manifest.json>
  status: draft | selected | rejected | production
  date: YYYY-MM-DD
  provider: APIMart
  model: GPT Image 2 Ext (gpt-image-2-ext)
  params:
    resolution: 1k | 2k | 4k
    aspectRatio: auto | 16:9 | 2:3 | 1:1
    outputFormat: png | jpeg | webp
    background: auto | opaque | transparent
    moderationLevel: low | auto
    imageCount: 1
    quality: low | medium | high
    planningStrength: low | medium | high
    annotationLayer: none | <value>
    contentModeration: false
    officialChannelFallback: false
    estimatedCredits: <number>
  referenceImages:
    - <exact repo path or none>
  prompt: |
    <exact verbatim prompt used>
  postProcessing: <e.g., Real-ESRGAN 2880x1620 -> scripts/build-responsive-images.py -> webp/avif/jpg>
  outputFiles:
    - <exact repo path>
  notes: <what worked, what drifted, why selected or rejected>
```

---

## 2. Historical Backfill (Existing v0.3 16:9 Scene Masters & Character Cards)

```yaml
- runId: 2026-12-01-01
  assetId: landing_shop_stage_1x_placeholder
  status: selected
  date: 2026-12-01
  provider: APIMart
  model: GPT Image 2 Ext (gpt-image-2-ext)
  params:
    resolution: 1k
    aspectRatio: 16:9
    imageCount: 1
    contentModeration: false
    officialChannelFallback: false
  referenceImages: []
  prompt: |
    Classic 1990s-2010s Japanese theatrical hand-drawn animated film still (Studio Ghibli cel-animation aesthetic), organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shaded character layer seamlessly composited over a lush hand-painted Nicker gouache background with visible painterly brushwork, dappled morning leaf shadows, and subtle 35mm theatrical film warmth. Vivid cerulean blue sky (#2E8BC0), billowing porcelain-white cumulus clouds (#F5F8FA), sunlit viridian foliage (#4D9E4A), matte celadon-green tiles, natural linen cream (#F4EFE2), fresh Taipei morning daylight. ZERO yellow sepia tint, ZERO muddy amber glow, ZERO 3D render, strictly ZERO text, ZERO letters, ZERO Chinese characters, ZERO watermarks. 16:9 widescreen FIRST-PERSON POV directly across the pale wooden counter of Grandma Bobamama's Taipei neighborhood pearl milk tea stall (centered balanced framing for an interactive learning hub). Grandma Bobamama is the sole human focal star behind the counter: warm smiling Taiwanese grandmother with silver-gray hair in a neat high bun with breezy wisps, thin round wire glasses, crisp linen-cream apron over a muted sage-green rolled-sleeve cotton blouse, looking directly into the camera with gentle eyes as she slides a freshly made glass cup of pearl milk tea across the sunlit wooden counter toward the viewer. Matte celadon ceramic tiles, glass jars of dark tapioca pearls and tea leaves, small terracotta teapot, hanging sunlit green ferns, open wooden casement window showing Taipei alley rooftops, bougainvillea blossoms, green hills and bright blue sky with cumulus clouds. Plump orange-and-white tabby cat sleeping on the right corner of the wooden counter with dappled morning leaf shadows.
  postProcessing: Real-ESRGAN upscale to 2880x1620 (commit 98d77d9) -> scripts/build-responsive-images.py -> assets/bobamama-characters-{1x,hd}.{webp,avif} + .jpg
  outputFiles:
    - assets/bobamama-characters.jpg
    - assets/bobamama-characters-1x.webp
    - assets/bobamama-characters-hd.webp
    - assets/bobamama-characters-1x.avif
    - assets/bobamama-characters-hd.avif
  notes: Canonical v0.3 Bobamama (Ama) 16:9 hub scene master. Established the exact Nicker gouache + 35mm theatrical film warmth style anchor.

- runId: 2026-12-01-02
  assetId: ch2_scene
  status: selected
  date: 2026-12-01
  provider: APIMart
  model: GPT Image 2 Ext (gpt-image-2-ext)
  params:
    resolution: 1k
    aspectRatio: 16:9
    imageCount: 1
    contentModeration: false
    officialChannelFallback: false
  referenceImages: []
  prompt: |
    Classic 1990s-2010s Japanese theatrical hand-drawn animated film still (Studio Ghibli cel-animation aesthetic), organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shaded character layer seamlessly composited over a lush hand-painted Nicker gouache background with visible painterly brushwork, dappled morning leaf shadows, and subtle 35mm theatrical film warmth. Vivid cerulean blue sky (#2E8BC0), billowing porcelain-white cumulus clouds (#F5F8FA), sunlit viridian foliage (#4D9E4A), matte celadon-green tiles, natural linen cream (#F4EFE2), fresh Taipei morning daylight. ZERO yellow sepia tint, ZERO muddy amber glow, ZERO 3D render, strictly ZERO text, ZERO letters, ZERO Chinese characters, ZERO watermarks. 16:9 widescreen FIRST-PERSON POV sitting at a charming sunlit Taipei alley tofu pudding (douhua) stall in crisp morning daylight. Auntie Lin is the sole human focal star behind a tidy celadon-tiled and pale-wood counter: cheerful friendly middle-aged Taiwanese auntie with neat wavy dark-brown shoulder-length hair pinned slightly back, warm genuine smile looking directly into the camera welcoming the viewer, wearing a soft sage-green linen apron over a crisp cream cotton short-sleeve blouse. She is ladling silky white tofu pudding with peanuts and tapioca pearls into a handcrafted ceramic bowl on the foreground wooden counter. Neat glass topping jars, steam wisps, potted green herbs, whitewashed Taipei alley wall with pink bougainvillea and open blue sky with billowing white clouds behind.
  postProcessing: Real-ESRGAN upscale to 2880x1620 (commit 98d77d9) -> scripts/build-responsive-images.py -> assets/ch2-snack-lane-{1x,hd}.{webp,avif} + .jpg
  outputFiles:
    - assets/ch2-snack-lane.jpg
    - assets/ch2-snack-lane-1x.webp
    - assets/ch2-snack-lane-hd.webp
    - assets/ch2-snack-lane-1x.avif
    - assets/ch2-snack-lane-hd.avif
  notes: Canonical v0.3 Chapter 2 (Auntie Lin douhua stall) 16:9 scene master.

- runId: 2026-12-01-03
  assetId: ch3_scene
  status: selected
  date: 2026-12-01
  provider: APIMart
  model: GPT Image 2 Ext (gpt-image-2-ext)
  params:
    resolution: 1k
    aspectRatio: 16:9
    imageCount: 1
    contentModeration: false
    officialChannelFallback: false
  referenceImages: []
  prompt: |
    Classic 1990s-2010s Japanese theatrical hand-drawn animated film still (Studio Ghibli cel-animation aesthetic), organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shaded character layer seamlessly composited over a lush hand-painted Nicker gouache background with visible painterly brushwork, dappled morning leaf shadows, and subtle 35mm theatrical film warmth. Vivid cerulean blue sky (#2E8BC0), billowing porcelain-white cumulus clouds (#F5F8FA), sunlit viridian foliage (#4D9E4A), matte celadon-green tiles, natural linen cream (#F4EFE2), fresh Taipei morning daylight. ZERO yellow sepia tint, ZERO muddy amber glow, ZERO 3D render, strictly ZERO text, ZERO letters, ZERO Chinese characters, ZERO watermarks. 16:9 widescreen FIRST-PERSON POV standing in a quiet sunlit Taipei neighborhood alley facing friendly Uncle Chen, the sole human focal star, who has just pulled up on his clean pastel mint-grey Taiwanese scooter. Warm-hearted cheerful Taiwanese uncle in his late 40s wearing a neat open-face cream-and-sage scooter helmet with the clear visor pushed up showing his big friendly grin looking directly into the camera, dressed in a crisp light olive-sage casual utility jacket over a white cotton tee, holding out a neat kraft paper two-cup drink carrier with two iced boba milk teas toward the viewer. Quiet Taipei morning alley with dappled tree shadows on the pavement, potted ferns, whitewashed plaster walls, celadon-tiled storefront edge, distant Taipei greenery and vivid blue sky with fluffy cumulus clouds.
  postProcessing: Real-ESRGAN upscale to 2880x1620 (commit 98d77d9) -> scripts/build-responsive-images.py -> assets/ch3-scooter-run-{1x,hd}.{webp,avif} + .jpg
  outputFiles:
    - assets/ch3-scooter-run.jpg
    - assets/ch3-scooter-run-1x.webp
    - assets/ch3-scooter-run-hd.webp
    - assets/ch3-scooter-run-1x.avif
    - assets/ch3-scooter-run-hd.avif
  notes: Canonical v0.3 Chapter 3 (Uncle Chen scooter run) 16:9 scene master.

- runId: 2026-12-01-04
  assetId: card_bobamama
  status: selected
  date: 2026-12-01
  provider: APIMart
  model: GPT Image 2 Ext (gpt-image-2-ext)
  params:
    resolution: 1k
    aspectRatio: 2:3
    imageCount: 1
    contentModeration: unrecorded
    officialChannelFallback: unrecorded
  referenceImages:
    - assets/bobamama-characters.jpg (likely style anchor; unrecorded)
  prompt: |
    [Exact 2:3 card prompt unrecorded; derived from runId 2026-12-01-01 Bobamama character design]
  postProcessing: Exported to 480x720 WebP (commit 9e37b6f)
  outputFiles:
    - assets/cards/card_bobamama.webp
  notes: Canonical 2:3 reference card for Bobamama companion emotion postcards.

- runId: 2026-12-01-05
  assetId: card_auntie
  status: selected
  date: 2026-12-01
  provider: APIMart
  model: GPT Image 2 Ext (gpt-image-2-ext)
  params:
    resolution: 1k
    aspectRatio: 2:3
    imageCount: 1
    contentModeration: unrecorded
    officialChannelFallback: unrecorded
  referenceImages:
    - assets/ch2-snack-lane.jpg (likely style anchor; unrecorded)
  prompt: |
    [Exact 2:3 card prompt unrecorded; derived from runId 2026-12-01-02 Auntie Lin character design]
  postProcessing: Exported to 480x720 WebP (commit 9e37b6f)
  outputFiles:
    - assets/cards/card_auntie.webp
  notes: Canonical 2:3 reference card for Auntie Lin.

- runId: 2026-12-01-06
  assetId: card_uncle
  status: selected
  date: 2026-12-01
  provider: APIMart
  model: GPT Image 2 Ext (gpt-image-2-ext)
  params:
    resolution: 1k
    aspectRatio: 2:3
    imageCount: 1
    contentModeration: unrecorded
    officialChannelFallback: unrecorded
  referenceImages:
    - assets/ch3-scooter-run.jpg (likely style anchor; unrecorded)
  prompt: |
    [Exact 2:3 card prompt unrecorded; derived from runId 2026-12-01-03 Uncle Chen character design]
  postProcessing: Exported to 480x720 WebP (commit 9e37b6f)
  outputFiles:
    - assets/cards/card_uncle.webp
  notes: Canonical 2:3 reference card for Uncle Chen.
```

---

## 3. Production & Selected Runs (Logged Live)

```yaml
- runId: 2026-12-02-01
  assetId: card_aming
  status: selected
  date: 2026-12-02
  provider: APIMart
  model: GPT Image 2 Ext (gpt-image-2-ext)
  params:
    resolution: 1k
    aspectRatio: auto
    imageCount: 1
    contentModeration: false
    officialChannelFallback: false
  referenceImages:
    - assets/cards/card_bobamama.webp
  prompt: |
    Classic Japanese hand-drawn animated film still, Studio Ghibli inspired aesthetic, crisp cel-shaded character with clean fine dark charcoal ink outlines (#232B30), paired with luminous hand-painted gouache background.
    First-person POV medium close-up across a sunlit wooden boba shop counter: A-Ming, a friendly young Taiwanese-American learner in his early 20s with slightly messy warm-brown short hair, gentle shy-cheerful smile, wearing a crisp linen cream overshirt (#F4F0E4) over a muted sage-green t-shirt, sage-and-cream over-ear headphones resting around his neck, and the strap of a brown canvas crossbody satchel over one shoulder. He leans slightly forward over the light natural wood counter, playfully holding up a fresh iced pearl milk tea cup with a straw toward the viewer.
    Background: bright breezy Taipei neighborhood tea stall interior with celadon-green ceramic tiles (#2D7352), sunlit potted green ferns (#4D9E4A), and a sunlit window showing vivid cerulean blue sky (#3B93C7) and fluffy porcelain-white clouds (#F5F8FA).
    Lighting & Color: crisp fresh Taipei morning daylight, clean natural shadows, zero sepia or muddy yellow tint, zero text, zero letters, zero logos, zero watermarks, zero 3D render. Aspect ratio 2:3 vertical portrait.
  postProcessing: Downscaled from 682x1024 JPEG master via Pillow LANCZOS to exact 480x720 WebP (quality=90, method=6, 106.5 KB)
  outputFiles:
    - assets/cards/card_aming.webp
  notes: First fully traceable APIMart run. Clean v0.3 Miyazaki cel-shaded match with card_bobamama, card_auntie, and card_uncle; zero text artifacts; Taipei 101, celadon tiles, sage-and-cream headphones, and brown satchel all accurate.

- runId: 2026-12-02-02
  assetId: scene_aming_counter_16x9
  status: selected
  date: 2026-12-02
  provider: APIMart
  model: GPT Image 2 Ext (gpt-image-2-ext)
  params:
    resolution: 1k
    aspectRatio: 16:9
    imageCount: 1
    contentModeration: false
    officialChannelFallback: false
  referenceImages:
    - assets/cards/card_bobamama.webp
  prompt: |
    [Same verbatim prompt as runId 2026-12-02-01, with aspectRatio set to 16:9]
  postProcessing: Saved native 1024x576 master to WebP (quality=92, method=6, 192.1 KB); ready for Real-ESRGAN 2880x1620 upscale if promoted to responsive widescreen banner
  outputFiles:
    - assets/scenes/aming-counter-16x9.webp
  notes: High-consistency 16:9 widescreen variant of A-Ming across the boba counter; matches runId 2026-12-02-01 face, headphones, outfit, and Taipei 101 morning sky.

- runId: 2026-12-02-03
  assetId: scene_shop_cat_16x9
  status: selected
  date: 2026-12-02
  provider: APIMart
  model: GPT Image 2.6 Sunburst (gpt-image-2.6-sunburst)
  params:
    resolution: 1k
    aspectRatio: 16:9
    outputFormat: png
    background: auto
    moderationLevel: low
    imageCount: 1
    quality: medium
    planningStrength: high
    annotationLayer: none
    contentModeration: false
    officialChannelFallback: false
    estimatedCredits: 0.2218
  referenceImages:
    - assets/bobamama-shop-hero.jpg
  prompt: |
    Classic 1990s-2010s Japanese theatrical hand-drawn animated film still (Studio Ghibli cel-animation aesthetic), organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shaded character layer seamlessly composited over a lush hand-painted Nicker gouache background with visible painterly brushwork, dappled morning leaf shadows, and subtle 35mm theatrical film warmth. Vivid cerulean blue sky (#2E8BC0), billowing porcelain-white cumulus clouds (#F5F8FA), sunlit viridian foliage (#4D9E4A), matte celadon-green tiles, natural linen cream (#F4EFE2), fresh Taipei morning daylight. ZERO yellow sepia tint, ZERO muddy amber glow, ZERO 3D render, strictly ZERO text, ZERO letters, ZERO Chinese characters, ZERO watermarks.

    2:3 vertical FIRST-PERSON POV close-up at eye level across the sunlit pale wooden counter of Grandma Bobamama's Taipei neighborhood pearl milk tea stall.
    Subject: The plump, friendly orange-and-white tabby shop cat matching the exact fur markings from the reference image (warm ginger-orange tabby stripes on head and back, soft white muzzle, white chest, and white paws).
    Expression & Pose: Curled comfortably on the warm wooden counter with front paws neatly tucked, half-closed content golden-amber eyes looking warmly toward the viewer with a relaxed happy expression, tail wrapped softly around its side.
    Props & Details: Resting right beside a freshly poured glass of iced pearl milk tea with condensation droplets and dark tapioca pearls at the bottom, and a small matte terracotta teapot slightly behind.
    Background: Matte celadon-green ceramic wall tiles, wooden shelf holding glass jars of dark tapioca pearls and dried tea leaves, hanging sunlit green ferns casting dappled morning leaf shadows across the counter, and an open wooden casement window showing vivid cerulean Taipei morning sky with billowing porcelain-white cumulus clouds.
  postProcessing: Saved native 1024x576 master to WebP (quality=92, method=6, 152.4 KB)
  outputFiles:
    - assets/scenes/shop-cat-16x9.webp
  notes: First 6-slot modular prompt test on gpt-image-2.6-sunburst (planningStrength=high, quality=medium). Exceptional Nicker gouache brushwork, dappled leaf shadows, zero text artifacts, exact Taipei 101 morning sky and tabby markings. Note UI aspect ratio 16:9 overrode "2:3 vertical" text cleanly.

- runId: 2026-12-02-04
  assetId: avatar_aming_2x
  status: selected
  date: 2026-12-02
  provider: APIMart
  model: GPT Image 2.6 Sunburst (gpt-image-2.6-sunburst)
  taskId: task_01M8WS7GHMQTZ7BXCH15P47868
  params:
    resolution: 1k
    aspectRatio: 1:1
    outputFormat: png
    background: auto
    moderationLevel: low
    imageCount: 1
    quality: medium
    planningStrength: high
    annotationLayer: none
    contentModeration: false
    officialChannelFallback: false
    costUsd: 0.040834
    actualTimeSec: 30
  referenceImages:
    - assets/cards/card_aming.webp
  prompt: |
    Preserve the exact character face, hair, and outfit design from the reference image, while freely creating the new pose, framing, and background described below.
    Classic 1990s-2010s Japanese theatrical hand-drawn animated film still (Studio Ghibli cel-animation aesthetic), organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shaded character layer seamlessly composited over a lush hand-painted Nicker gouache background with visible painterly brushwork, dappled morning leaf shadows, and subtle 35mm theatrical film warmth. Vivid cerulean blue sky (#2E8BC0), billowing porcelain-white cumulus clouds (#F5F8FA), sunlit viridian foliage (#4D9E4A), matte celadon-green tiles, natural linen cream (#F4EFE2), fresh Taipei morning daylight.
    Format & Layout: 1:1 square centered head-and-shoulders portrait with generous breathing room around the head for circular avatar cropping.
    Subject: A-Ming, friendly young Taiwanese-American learner in his early 20s with slightly messy warm-brown short hair, wearing a crisp linen-cream overshirt (#F4EFE2) over a muted sage-green t-shirt, sage-and-cream over-ear headphones resting around his neck, and the strap of a brown canvas crossbody satchel over one shoulder.
    Expression & Pose: Bright friendly shy-cheerful smile with lively eyes, leaning forward eagerly toward the viewer.
    Background & World: Soft sunlit matte celadon-green bokeh and airy porcelain-white morning light with dappled green leaf highlights, clean unobstructed background.
    Constraints: ZERO yellow sepia tint, ZERO muddy amber glow, ZERO 3D render, strictly ZERO text, ZERO letters, ZERO Chinese characters, ZERO watermarks.
  postProcessing: Downscaled from 1024x1024 PNG master via Pillow LANCZOS to exact 512x512 WebP (quality=90, method=6, 73.6 KB)
  outputFiles:
    - assets/avatars/aming-2x.webp
  notes: Generated directly via APIMart API using compose-prompt.py v2 (bobamama_avatar profile, character_only ref_mode). 100% consistent with card_aming.webp face, hair, headphones, cream overshirt, sage tee, and satchel strap; clean circular-safe framing.

- runId: 2026-12-02-05
  assetId: avatar_bobamama_2x
  status: selected
  date: 2026-12-02
  provider: APIMart
  model: GPT Image 2.6 Sunburst (gpt-image-2.6-sunburst)
  taskId: task_01M8WSHWVGYK6GMTNGZBY81EDC
  params:
    resolution: 1k
    aspectRatio: 1:1
    outputFormat: png
    background: auto
    moderationLevel: low
    imageCount: 1
    quality: medium
    planningStrength: high
    annotationLayer: none
    contentModeration: false
    officialChannelFallback: false
    costUsd: 0.04075
    actualTimeSec: 28
  referenceImages:
    - assets/cards/card_bobamama.webp
  prompt: |
    Preserve the exact character face, hair, and outfit design from the reference image, while freely creating the new pose, framing, and background described below.
    Classic 1990s-2010s Japanese theatrical hand-drawn animated film still (Studio Ghibli cel-animation aesthetic), organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shaded character layer seamlessly composited over a lush hand-painted Nicker gouache background with visible painterly brushwork, dappled morning leaf shadows, and subtle 35mm theatrical film warmth. Vivid cerulean blue sky (#2E8BC0), billowing porcelain-white cumulus clouds (#F5F8FA), sunlit viridian foliage (#4D9E4A), matte celadon-green tiles, natural linen cream (#F4EFE2), fresh Taipei morning daylight.
    Format & Layout: 1:1 square centered head-and-shoulders portrait with generous breathing room around the head for circular avatar cropping.
    Subject: Grandma Bobamama, warm smiling Taiwanese grandmother with silver-gray hair in a neat high bun with breezy wisps, thin round wire glasses, crisp linen-cream apron (#F4EFE2) over a muted sage-green rolled-sleeve cotton blouse.
    Expression & Pose: Warm gentle smile with kind crinkled eyes, looking directly into the camera welcoming the viewer.
    Background & World: Soft sunlit matte celadon-green bokeh and airy porcelain-white morning light with dappled green leaf highlights, clean unobstructed background.
    Constraints: ZERO yellow sepia tint, ZERO muddy amber glow, ZERO 3D render, strictly ZERO text, ZERO letters, ZERO Chinese characters, ZERO watermarks.
  postProcessing: Downscaled from 1024x1024 PNG master via Pillow LANCZOS to exact 512x512 WebP (quality=90, method=6, 64.9 KB)
  outputFiles:
    - assets/avatars/bobamama-2x.webp
  notes: Dedicated 1:1 Grandma Bobamama avatar generated via APIMart API using compose-prompt.py v2 (bobamama_avatar profile, character_only ref_mode). Unified sunlit celadon bokeh + cerulean sky matching aming-2x.webp.

- runId: 2026-12-02-06
  assetId: avatar_auntie_2x
  status: selected
  date: 2026-12-02
  provider: APIMart
  model: GPT Image 2.6 Sunburst (gpt-image-2.6-sunburst)
  taskId: task_01M8WSHXT10RVB9RJT644M5Z3T
  params:
    resolution: 1k
    aspectRatio: 1:1
    outputFormat: png
    background: auto
    moderationLevel: low
    imageCount: 1
    quality: medium
    planningStrength: high
    annotationLayer: none
    contentModeration: false
    officialChannelFallback: false
    costUsd: 0.040714
    actualTimeSec: 29
  referenceImages:
    - assets/cards/card_auntie.webp
  prompt: |
    Preserve the exact character face, hair, and outfit design from the reference image, while freely creating the new pose, framing, and background described below.
    Classic 1990s-2010s Japanese theatrical hand-drawn animated film still (Studio Ghibli cel-animation aesthetic), organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shaded character layer seamlessly composited over a lush hand-painted Nicker gouache background with visible painterly brushwork, dappled morning leaf shadows, and subtle 35mm theatrical film warmth. Vivid cerulean blue sky (#2E8BC0), billowing porcelain-white cumulus clouds (#F5F8FA), sunlit viridian foliage (#4D9E4A), matte celadon-green tiles, natural linen cream (#F4EFE2), fresh Taipei morning daylight.
    Format & Layout: 1:1 square centered head-and-shoulders portrait with generous breathing room around the head for circular avatar cropping.
    Subject: Auntie Lin, cheerful friendly middle-aged Taiwanese auntie with neat wavy dark-brown shoulder-length hair pinned slightly back, wearing a soft sage-green linen apron over a crisp cream cotton short-sleeve blouse.
    Expression & Pose: Warm gentle smile with kind crinkled eyes, looking directly into the camera welcoming the viewer.
    Background & World: Soft sunlit matte celadon-green bokeh and airy porcelain-white morning light with dappled green leaf highlights, clean unobstructed background.
    Constraints: ZERO yellow sepia tint, ZERO muddy amber glow, ZERO 3D render, strictly ZERO text, ZERO letters, ZERO Chinese characters, ZERO watermarks.
  postProcessing: Downscaled from 1024x1024 PNG master via Pillow LANCZOS to exact 512x512 WebP (quality=90, method=6, 59.9 KB)
  outputFiles:
    - assets/avatars/auntie-lin-2x.webp
  notes: Dedicated 1:1 Auntie Lin avatar generated via APIMart API using compose-prompt.py v2 (bobamama_avatar profile, character_only ref_mode). Unified sunlit celadon bokeh + cerulean sky matching aming-2x.webp.

- runId: 2026-12-02-07
  assetId: avatar_uncle_2x
  status: selected
  date: 2026-12-02
  provider: APIMart
  model: GPT Image 2.6 Sunburst (gpt-image-2.6-sunburst)
  taskId: task_01M8WSHYVP0X1SAAJ58P7V0F7K
  params:
    resolution: 1k
    aspectRatio: 1:1
    outputFormat: png
    background: auto
    moderationLevel: low
    imageCount: 1
    quality: medium
    planningStrength: high
    annotationLayer: none
    contentModeration: false
    officialChannelFallback: false
    costUsd: 0.040734
    actualTimeSec: 27
  referenceImages:
    - assets/cards/card_uncle.webp
  prompt: |
    Preserve the exact character face, hair, and outfit design from the reference image, while freely creating the new pose, framing, and background described below.
    Classic 1990s-2010s Japanese theatrical hand-drawn animated film still (Studio Ghibli cel-animation aesthetic), organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shaded character layer seamlessly composited over a lush hand-painted Nicker gouache background with visible painterly brushwork, dappled morning leaf shadows, and subtle 35mm theatrical film warmth. Vivid cerulean blue sky (#2E8BC0), billowing porcelain-white cumulus clouds (#F5F8FA), sunlit viridian foliage (#4D9E4A), matte celadon-green tiles, natural linen cream (#F4EFE2), fresh Taipei morning daylight.
    Format & Layout: 1:1 square centered head-and-shoulders portrait with generous breathing room around the head for circular avatar cropping.
    Subject: Uncle Chen, warm-hearted cheerful Taiwanese uncle in his late 40s wearing a neat open-face cream-and-sage scooter helmet with the clear visor pushed up, dressed in a crisp light olive-sage casual utility jacket over a white cotton tee.
    Expression & Pose: Bright friendly shy-cheerful smile with lively eyes, leaning forward eagerly toward the viewer.
    Background & World: Soft sunlit matte celadon-green bokeh and airy porcelain-white morning light with dappled green leaf highlights, clean unobstructed background.
    Constraints: ZERO yellow sepia tint, ZERO muddy amber glow, ZERO 3D render, strictly ZERO text, ZERO letters, ZERO Chinese characters, ZERO watermarks.
  postProcessing: Downscaled from 1024x1024 PNG master via Pillow LANCZOS to exact 512x512 WebP (quality=90, method=6, 63.0 KB)
  outputFiles:
    - assets/avatars/uncle-chen-2x.webp
  notes: Dedicated 1:1 Uncle Chen avatar generated via APIMart API using compose-prompt.py v2 (bobamama_avatar profile, character_only ref_mode). Unified sunlit celadon bokeh + cerulean sky matching aming-2x.webp.

- runId: 2026-12-02-08
  assetId: card_bobamama_proud
  status: selected
  date: 2026-12-02
  provider: APIMart
  model: GPT Image 2.6 Sunburst (gpt-image-2.6-sunburst)
  taskId: task_01M8WV4HBW473KZFG7JS12B8N3
  params:
    resolution: 1k
    aspectRatio: 2:3
    outputFormat: png
    background: auto
    moderationLevel: low
    imageCount: 1
    quality: medium
    planningStrength: high
    annotationLayer: none
    contentModeration: false
    officialChannelFallback: false
    costUsd: 0.033582
    actualTimeSec: 25
  referenceImages:
    - assets/cards/card_bobamama.webp
  prompt: |
    Keep character identity, outfit, line weight, lighting, framing, and background 100% identical to the reference image. Change ONLY the Expression & Pose (and specified prop if changed) below.
    Classic 1990s-2010s Japanese theatrical hand-drawn animated film still (Studio Ghibli cel-animation aesthetic), organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shaded character layer seamlessly composited over a lush hand-painted Nicker gouache background with visible painterly brushwork, dappled morning leaf shadows, and subtle 35mm theatrical film warmth. Vivid cerulean blue sky (#2E8BC0), billowing porcelain-white cumulus clouds (#F5F8FA), sunlit viridian foliage (#4D9E4A), matte celadon-green tiles, natural linen cream (#F4EFE2), fresh Taipei morning daylight.
    Format & Layout: 2:3 vertical FIRST-PERSON POV medium close-up across a sunlit wooden counter (companion postcard framing).
    Subject: Grandma Bobamama, warm smiling Taiwanese grandmother with silver-gray hair in a neat high bun with breezy wisps, thin round wire glasses, crisp linen-cream apron (#F4EFE2) over a muted sage-green rolled-sleeve cotton blouse.
    Expression & Pose: Beaming joyful smile with crinkled happy eyes, clapping hands softly above the counter in proud celebration.
    Props & Details: A freshly poured glass cup of iced pearl milk tea with condensation droplets and dark tapioca pearls resting neatly on the sunlit pale wooden counter in front of her.
    Background & World: Grandma Bobamama's Taipei neighborhood pearl milk tea stall: pale sunlit wooden counter, matte celadon-green ceramic wall tiles, wooden shelf with glass jars of dark tapioca pearls and tea leaves, small terracotta teapot, hanging sunlit green ferns casting dappled leaf shadows, open wooden casement window showing Taipei alley rooftops, Taipei 101 in the distance, green hills, and vivid blue sky with billowing cumulus clouds.
    Constraints: ZERO yellow sepia tint, ZERO muddy amber glow, ZERO 3D render, strictly ZERO text, ZERO letters, ZERO Chinese characters, ZERO watermarks.
  postProcessing: Downscaled from 1024x1536 PNG master via Pillow LANCZOS to exact 480x720 WebP (quality=90, method=6, 98.8 KB)
  outputFiles:
    - assets/cards/card_bobamama_proud.webp
  notes: First Wave 2 Delta Lock emotion postcard test (proud). Background, shelf jars, tiles, ferns, and iced boba glass stayed pixel-consistent with card_bobamama.webp; only Grandma's beaming smile and clapping hands changed cleanly.

- runId: 2026-12-02-09
  assetId: card_bobamama_listen
  status: rejected
  date: 2026-12-02
  provider: APIMart
  model: GPT Image 2.6 Sunburst (gpt-image-2.6-sunburst)
  taskId: task_01M8WVBVW4FJ9W8GK9J9FG4JEG
  params:
    resolution: 1k
    aspectRatio: 2:3
    outputFormat: png
    background: auto
    moderationLevel: low
    imageCount: 1
    quality: medium
    planningStrength: high
    annotationLayer: none
    contentModeration: false
    officialChannelFallback: false
    costUsd: 0.033574
    actualTimeSec: 35
  referenceImages:
    - assets/cards/card_bobamama.webp
  prompt: |
    Keep character identity, outfit, line weight, lighting, framing, and background 100% identical to the reference image. Change ONLY the Expression & Pose (and specified prop if changed) below.
    Classic 1990s-2010s Japanese theatrical hand-drawn animated film still (Studio Ghibli cel-animation aesthetic), organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shaded character layer seamlessly composited over a lush hand-painted Nicker gouache background with visible painterly brushwork, dappled morning leaf shadows, and subtle 35mm theatrical film warmth. Vivid cerulean blue sky (#2E8BC0), billowing porcelain-white cumulus clouds (#F5F8FA), sunlit viridian foliage (#4D9E4A), matte celadon-green tiles, natural linen cream (#F4EFE2), fresh Taipei morning daylight.
    Format & Layout: 2:3 vertical FIRST-PERSON POV medium close-up across a sunlit wooden counter (companion postcard framing).
    Subject: Grandma Bobamama, warm smiling Taiwanese grandmother with silver-gray hair in a neat high bun with breezy wisps, thin round wire glasses, crisp linen-cream apron (#F4EFE2) over a muted sage-green rolled-sleeve cotton blouse.
    Expression & Pose: Leaning slightly closer with attentive warm eyes, head tilted slightly in patient listening, calm reassuring expression.
    Props & Details: A freshly poured glass cup of iced pearl milk tea with condensation droplets and dark tapioca pearls resting neatly on the sunlit pale wooden counter in front of her.
    Background & World: Grandma Bobamama's Taipei neighborhood pearl milk tea stall: pale sunlit wooden counter, matte celadon-green ceramic wall tiles, wooden shelf with glass jars of dark tapioca pearls and tea leaves, small terracotta teapot, hanging sunlit green ferns casting dappled leaf shadows, open wooden casement window showing Taipei alley rooftops, Taipei 101 in the distance, green hills, and vivid blue sky with billowing cumulus clouds.
    Constraints: ZERO yellow sepia tint, ZERO muddy amber glow, ZERO 3D render, strictly ZERO text, ZERO letters, ZERO Chinese characters, ZERO watermarks.
  postProcessing: Downscaled from 1024x1536 PNG master via Pillow LANCZOS to exact 480x720 WebP (quality=90, method=6, 89.3 KB)
  outputFiles:
    - assets/cards/card_bobamama_listen.webp
  notes: Wave 2 Delta Lock Grandma emotion postcard (listen) via compose-prompt.py v2 (bobamama_card + boba_on_counter). Background, tiles, jars, ferns, and iced boba glass locked to card_bobamama.webp.

- runId: 2026-12-02-10
  assetId: card_bobamama_encourage
  status: selected
  date: 2026-12-02
  provider: APIMart
  model: GPT Image 2.6 Sunburst (gpt-image-2.6-sunburst)
  taskId: task_01M8WVBWGNY57M3SYCFHS0468J
  params:
    resolution: 1k
    aspectRatio: 2:3
    outputFormat: png
    background: auto
    moderationLevel: low
    imageCount: 1
    quality: medium
    planningStrength: high
    annotationLayer: none
    contentModeration: false
    officialChannelFallback: false
    costUsd: 0.033582
    actualTimeSec: 24
  referenceImages:
    - assets/cards/card_bobamama.webp
  prompt: |
    Keep character identity, outfit, line weight, lighting, framing, and background 100% identical to the reference image. Change ONLY the Expression & Pose (and specified prop if changed) below.
    Classic 1990s-2010s Japanese theatrical hand-drawn animated film still (Studio Ghibli cel-animation aesthetic), organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shaded character layer seamlessly composited over a lush hand-painted Nicker gouache background with visible painterly brushwork, dappled morning leaf shadows, and subtle 35mm theatrical film warmth. Vivid cerulean blue sky (#2E8BC0), billowing porcelain-white cumulus clouds (#F5F8FA), sunlit viridian foliage (#4D9E4A), matte celadon-green tiles, natural linen cream (#F4EFE2), fresh Taipei morning daylight.
    Format & Layout: 2:3 vertical FIRST-PERSON POV medium close-up across a sunlit wooden counter (companion postcard framing).
    Subject: Grandma Bobamama, warm smiling Taiwanese grandmother with silver-gray hair in a neat high bun with breezy wisps, thin round wire glasses, crisp linen-cream apron (#F4EFE2) over a muted sage-green rolled-sleeve cotton blouse.
    Expression & Pose: Gentle reassuring smile with soft eyebrows, lightly gesturing with one hand in warmth as if saying take your time.
    Props & Details: A freshly poured glass cup of iced pearl milk tea with condensation droplets and dark tapioca pearls resting neatly on the sunlit pale wooden counter in front of her.
    Background & World: Grandma Bobamama's Taipei neighborhood pearl milk tea stall: pale sunlit wooden counter, matte celadon-green ceramic wall tiles, wooden shelf with glass jars of dark tapioca pearls and tea leaves, small terracotta teapot, hanging sunlit green ferns casting dappled leaf shadows, open wooden casement window showing Taipei alley rooftops, Taipei 101 in the distance, green hills, and vivid blue sky with billowing cumulus clouds.
    Constraints: ZERO yellow sepia tint, ZERO muddy amber glow, ZERO 3D render, strictly ZERO text, ZERO letters, ZERO Chinese characters, ZERO watermarks.
  postProcessing: Downscaled from 1024x1536 PNG master via Pillow LANCZOS to exact 480x720 WebP (quality=90, method=6, 99.9 KB)
  outputFiles:
    - assets/cards/card_bobamama_encourage.webp
  notes: Wave 2 Delta Lock Grandma emotion postcard (encourage) via compose-prompt.py v2 (bobamama_card + boba_on_counter). Background, tiles, jars, ferns, and iced boba glass locked to card_bobamama.webp.

- runId: 2026-12-02-11
  assetId: card_bobamama_tease
  status: selected
  date: 2026-12-02
  provider: APIMart
  model: GPT Image 2.6 Sunburst (gpt-image-2.6-sunburst)
  taskId: task_01M8WVBXEPDTT3ZV9KE9JA437Q
  params:
    resolution: 1k
    aspectRatio: 2:3
    outputFormat: png
    background: auto
    moderationLevel: low
    imageCount: 1
    quality: medium
    planningStrength: high
    annotationLayer: none
    contentModeration: false
    officialChannelFallback: false
    costUsd: 0.033582
    actualTimeSec: 26
  referenceImages:
    - assets/cards/card_bobamama.webp
  prompt: |
    Keep character identity, outfit, line weight, lighting, framing, and background 100% identical to the reference image. Change ONLY the Expression & Pose (and specified prop if changed) below.
    Classic 1990s-2010s Japanese theatrical hand-drawn animated film still (Studio Ghibli cel-animation aesthetic), organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shaded character layer seamlessly composited over a lush hand-painted Nicker gouache background with visible painterly brushwork, dappled morning leaf shadows, and subtle 35mm theatrical film warmth. Vivid cerulean blue sky (#2E8BC0), billowing porcelain-white cumulus clouds (#F5F8FA), sunlit viridian foliage (#4D9E4A), matte celadon-green tiles, natural linen cream (#F4EFE2), fresh Taipei morning daylight.
    Format & Layout: 2:3 vertical FIRST-PERSON POV medium close-up across a sunlit wooden counter (companion postcard framing).
    Subject: Grandma Bobamama, warm smiling Taiwanese grandmother with silver-gray hair in a neat high bun with breezy wisps, thin round wire glasses, crisp linen-cream apron (#F4EFE2) over a muted sage-green rolled-sleeve cotton blouse.
    Expression & Pose: Playful amused half-smile, one eyebrow lightly raised, resting chin gently on one hand with warm humor.
    Props & Details: A freshly poured glass cup of iced pearl milk tea with condensation droplets and dark tapioca pearls resting neatly on the sunlit pale wooden counter in front of her.
    Background & World: Grandma Bobamama's Taipei neighborhood pearl milk tea stall: pale sunlit wooden counter, matte celadon-green ceramic wall tiles, wooden shelf with glass jars of dark tapioca pearls and tea leaves, small terracotta teapot, hanging sunlit green ferns casting dappled leaf shadows, open wooden casement window showing Taipei alley rooftops, Taipei 101 in the distance, green hills, and vivid blue sky with billowing cumulus clouds.
    Constraints: ZERO yellow sepia tint, ZERO muddy amber glow, ZERO 3D render, strictly ZERO text, ZERO letters, ZERO Chinese characters, ZERO watermarks.
  postProcessing: Downscaled from 1024x1536 PNG master via Pillow LANCZOS to exact 480x720 WebP (quality=90, method=6, 93.6 KB)
  outputFiles:
    - assets/cards/card_bobamama_tease.webp
  notes: Wave 2 Delta Lock Grandma emotion postcard (tease) via compose-prompt.py v2 (bobamama_card + boba_on_counter). Background, tiles, jars, ferns, and iced boba glass locked to card_bobamama.webp.

- runId: 2026-12-02-12
  assetId: card_bobamama_listen
  status: selected
  date: 2026-12-02
  provider: APIMart
  model: GPT Image 2.6 Sunburst (gpt-image-2.6-sunburst)
  taskId: task_01M8WVJYMZMQ3WAP773E1PGNB9
  params:
    resolution: 1k
    aspectRatio: 2:3
    outputFormat: png
    background: auto
    moderationLevel: low
    imageCount: 1
    quality: medium
    planningStrength: high
    annotationLayer: none
    contentModeration: false
    officialChannelFallback: false
    costUsd: 0.033694
    actualTimeSec: 30
  referenceImages:
    - assets/cards/card_bobamama.webp
  prompt: |
    Keep character identity, outfit, line weight, lighting, framing, and background 100% identical to the reference image. Change ONLY the Expression & Pose (and specified prop if changed) below.
    Classic 1990s-2010s Japanese theatrical hand-drawn animated film still (Studio Ghibli cel-animation aesthetic), organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shaded character layer seamlessly composited over a lush hand-painted Nicker gouache background with visible painterly brushwork, dappled morning leaf shadows, and subtle 35mm theatrical film warmth. Vivid cerulean blue sky (#2E8BC0), billowing porcelain-white cumulus clouds (#F5F8FA), sunlit viridian foliage (#4D9E4A), matte celadon-green tiles, natural linen cream (#F4EFE2), fresh Taipei morning daylight.
    Format & Layout: 2:3 vertical FIRST-PERSON POV medium close-up across a sunlit wooden counter (companion postcard framing).
    Subject: Grandma Bobamama, warm smiling Taiwanese grandmother with silver-gray hair in a neat high bun with breezy wisps, thin round wire glasses, crisp linen-cream apron (#F4EFE2) over a muted sage-green rolled-sleeve cotton blouse.
    Expression & Pose: Leaning slightly closer with bright attentive warm eyes and a soft reassuring smile, head tilted gently in patient listening, both hands softly curled into loose gentle fists held close to her chest in quiet anticipation (hands completely off and away from the boba cup).
    Props & Details: A freshly poured glass cup of iced pearl milk tea with condensation droplets and dark tapioca pearls resting neatly on the sunlit pale wooden counter in front of her.
    Background & World: Grandma Bobamama's Taipei neighborhood pearl milk tea stall: pale sunlit wooden counter, matte celadon-green ceramic wall tiles, wooden shelf with glass jars of dark tapioca pearls and tea leaves, small terracotta teapot, hanging sunlit green ferns casting dappled leaf shadows, open wooden casement window showing Taipei alley rooftops, Taipei 101 in the distance, green hills, and vivid blue sky with billowing cumulus clouds.
    Constraints: ZERO yellow sepia tint, ZERO muddy amber glow, ZERO 3D render, strictly ZERO text, ZERO letters, ZERO Chinese characters, ZERO watermarks.
  postProcessing: Downscaled from 1024x1536 PNG master via Pillow LANCZOS to exact 480x720 WebP (quality=90, method=6, 94.7 KB)
  outputFiles:
    - assets/cards/card_bobamama_listen.webp
  notes: Supersedes runId 2026-12-02-09 (hands stayed on cup). Warm softly curled fists near chest, gentle head tilt, hands completely off iced boba glass, background 100% Delta-Locked.

- runId: 2026-12-02-13
  assetId: spr_bobamama_warm
  status: selected
  date: 2026-12-02
  provider: APIMart
  model: GPT Image 2.6 Sunburst (gpt-image-2.6-sunburst)
  taskId: task_01M8X1MWMHZH1Y0T4MH4AG53M7
  params:
    resolution: 1k
    aspectRatio: 1:1
    outputFormat: png
    background: transparent
    moderationLevel: low
    imageCount: 1
    quality: medium
    planningStrength: high
    annotationLayer: none
    contentModeration: false
    officialChannelFallback: false
    costUsd: 0.040362
    actualTimeSec: 20
  referenceImages:
    - assets/cards/card_bobamama.webp
  prompt: |
    Preserve the exact character face, hair, and outfit design from the reference image, while freely creating the new pose, framing, and background described below.
    Classic 1990s-2010s Japanese theatrical hand-drawn anime character cel (Studio Ghibli cel-animation aesthetic), crisp organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shading and fresh morning daylight rim highlights. Isolated character sprite only, pure empty transparent alpha background.
    Format & Layout: 1:1 square centered waist-up character sprite cutout, clean generous margin around head and shoulders, isolated solely on a pure transparent background with NO background scenery, NO counter, NO room, NO sky, NO floor shadow.
    Subject: Grandma Bobamama, warm smiling Taiwanese grandmother with silver-gray hair in a neat high bun with breezy wisps, thin round wire glasses, crisp linen-cream apron (#F4EFE2) over a muted sage-green rolled-sleeve cotton blouse.
    Expression & Pose: Warm gentle smile with kind crinkled eyes, looking directly into the camera welcoming the viewer.
    Constraints: Clean isolated character cutout on pure transparent background, zero cast floor shadow, zero text, zero letters, zero watermarks.
  postProcessing: Downscaled from 1024x1024 RGBA PNG master (47.9% pure alpha) via Pillow LANCZOS to exact 768x768 RGBA WebP (115.6 KB) & PNG (578.2 KB)
  outputFiles:
    - assets/sprites/spr_bobamama_warm.webp
    - assets/sprites/spr_bobamama_warm.png
  notes: First true RGBA transparent character cutout test via character_cutout profile. Clean zero-fringe alpha channel, flush bottom edge, worldview-independent, ready to layer over any future background.

- runId: 2026-12-02-14
  assetId: spr_grandpa_te_warm
  status: selected
  date: 2026-12-02
  provider: APIMart
  model: GPT Image 2.6 Sunburst (gpt-image-2.6-sunburst)
  taskId: task_01M8X1TS2EZKQ5XATEF6E496R1
  params:
    resolution: 1k
    aspectRatio: 1:1
    outputFormat: png
    background: transparent
    moderationLevel: low
    imageCount: 1
    quality: medium
    planningStrength: high
    annotationLayer: none
    contentModeration: false
    officialChannelFallback: false
    costUsd: 0.04245
    actualTimeSec: 23
  referenceImages:
    - assets/sprites/spr_bobamama_warm.png
  prompt: |
    Borrow ONLY the brushwork, line weight, color harmony, and lighting texture of the reference image. Do NOT copy its characters, props, or layout.
    Classic 1990s-2010s Japanese theatrical hand-drawn anime character cel (Studio Ghibli cel-animation aesthetic), crisp organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shading and fresh morning daylight rim highlights. Isolated character sprite only, pure empty transparent alpha background.
    Format & Layout: 1:1 square centered waist-up character sprite cutout, clean generous margin around head and shoulders, isolated solely on a pure transparent background with NO background scenery, NO counter, NO room, NO sky, NO floor shadow.
    Subject: Grandpa Te (Hsu Ching-Te), kind wise Taiwanese grandfather in his early 70s with neat silver-white cropped hair, thin round reading glasses perched comfortably on his nose, warm laugh lines, wearing a crisp natural linen-cream short-sleeve Mandarin-collar shirt (#F4EFE2).
    Expression & Pose: Warm gentle smile with kind crinkled eyes, looking directly into the camera welcoming the viewer.
    Constraints: Clean isolated character cutout on pure transparent background, zero cast floor shadow, zero text, zero letters, zero watermarks.
  postProcessing: Downscaled from 1024x1024 RGBA PNG master (50.7% pure alpha) via Pillow LANCZOS to exact 768x768 RGBA WebP (88.0 KB) & PNG (515.9 KB)
  outputFiles:
    - assets/sprites/spr_grandpa_te_warm.webp
    - assets/sprites/spr_grandpa_te_warm.png
  notes: New Taiwanese-drama cast member Grandpa Te (清德阿公) generated via character_cutout + style_only ref_mode. Worldview-independent clean transparent RGBA sprite.

- runId: 2026-12-02-15
  assetId: spr_meifeng_cheerful
  status: selected
  date: 2026-12-02
  provider: APIMart
  model: GPT Image 2.6 Sunburst (gpt-image-2.6-sunburst)
  taskId: task_01M8X1TSPZQ74J4A9A6GCQMSGA
  params:
    resolution: 1k
    aspectRatio: 1:1
    outputFormat: png
    background: transparent
    moderationLevel: low
    imageCount: 1
    quality: medium
    planningStrength: high
    annotationLayer: none
    contentModeration: false
    officialChannelFallback: false
    costUsd: 0.042478
    actualTimeSec: 23
  referenceImages:
    - assets/sprites/spr_bobamama_warm.png
  prompt: |
    Borrow ONLY the brushwork, line weight, color harmony, and lighting texture of the reference image. Do NOT copy its characters, props, or layout.
    Classic 1990s-2010s Japanese theatrical hand-drawn anime character cel (Studio Ghibli cel-animation aesthetic), crisp organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shading and fresh morning daylight rim highlights. Isolated character sprite only, pure empty transparent alpha background.
    Format & Layout: 1:1 square centered waist-up character sprite cutout, clean generous margin around head and shoulders, isolated solely on a pure transparent background with NO background scenery, NO counter, NO room, NO sky, NO floor shadow.
    Subject: Sister Mei-Feng (Wu Mei-Feng), energetic warm Taiwanese breakfast shop boss lady in her early 50s with neat dark-brown hair tied in a practical high ponytail, a soft light-checked cotton hand towel draped around her neck, wearing a muted indigo-denim apron over a crisp cream short-sleeve cotton shirt.
    Expression & Pose: Bright friendly shy-cheerful smile with lively eyes, leaning forward eagerly toward the viewer.
    Constraints: Clean isolated character cutout on pure transparent background, zero cast floor shadow, zero text, zero letters, zero watermarks.
  postProcessing: Downscaled from 1024x1024 RGBA PNG master (44.7% pure alpha) via Pillow LANCZOS to exact 768x768 RGBA WebP (107.9 KB) & PNG (588.9 KB)
  outputFiles:
    - assets/sprites/spr_meifeng_cheerful.webp
    - assets/sprites/spr_meifeng_cheerful.png
  notes: New Taiwanese-drama cast member Sister Mei-Feng (美凤姐) generated via character_cutout + style_only ref_mode. Worldview-independent clean transparent RGBA sprite.

- runId: 2026-12-02-16
  assetId: spr_aong_cheerful
  status: selected
  date: 2026-12-02
  provider: APIMart
  model: GPT Image 2.6 Sunburst (gpt-image-2.6-sunburst)
  taskId: task_01M8X1TTJRMA4YJ4YQZ2G17NRH
  params:
    resolution: 1k
    aspectRatio: 1:1
    outputFormat: png
    background: transparent
    moderationLevel: low
    imageCount: 1
    quality: medium
    planningStrength: high
    annotationLayer: none
    contentModeration: false
    officialChannelFallback: false
    costUsd: 0.042438
    actualTimeSec: 23
  referenceImages:
    - assets/sprites/spr_bobamama_warm.png
  prompt: |
    Borrow ONLY the brushwork, line weight, color harmony, and lighting texture of the reference image. Do NOT copy its characters, props, or layout.
    Classic 1990s-2010s Japanese theatrical hand-drawn anime character cel (Studio Ghibli cel-animation aesthetic), crisp organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shading and fresh morning daylight rim highlights. Isolated character sprite only, pure empty transparent alpha background.
    Format & Layout: 1:1 square centered waist-up character sprite cutout, clean generous margin around head and shoulders, isolated solely on a pure transparent background with NO background scenery, NO counter, NO room, NO sky, NO floor shadow.
    Subject: Boss A-Ong (Tsai A-Ong), cheerful big-hearted Taiwanese night market stall chef in his early 40s with short tousled black hair, light friendly stubble, wide hearty grin, wearing a muted deep-teal cotton t-shirt under a sturdy warm-brown canvas work apron.
    Expression & Pose: Bright friendly shy-cheerful smile with lively eyes, leaning forward eagerly toward the viewer.
    Constraints: Clean isolated character cutout on pure transparent background, zero cast floor shadow, zero text, zero letters, zero watermarks.
  postProcessing: Downscaled from 1024x1024 RGBA PNG master (38.7% pure alpha) via Pillow LANCZOS to exact 768x768 RGBA WebP (103.3 KB) & PNG (624.8 KB)
  outputFiles:
    - assets/sprites/spr_aong_cheerful.webp
    - assets/sprites/spr_aong_cheerful.png
  notes: New Taiwanese-drama cast member Boss A-Ong (阿旺哥) generated via character_cutout + style_only ref_mode. Worldview-independent clean transparent RGBA sprite.

- runId: 2026-12-02-17
  assetId: spr_ahao_cheerful
  status: selected
  date: 2026-12-02
  provider: APIMart
  model: GPT Image 2.6 Sunburst (gpt-image-2.6-sunburst)
  taskId: task_01M8X1TVB30R2QRF6FAJGN4R0B
  params:
    resolution: 1k
    aspectRatio: 1:1
    outputFormat: png
    background: transparent
    moderationLevel: low
    imageCount: 1
    quality: medium
    planningStrength: high
    annotationLayer: none
    contentModeration: false
    officialChannelFallback: false
    costUsd: 0.042438
    actualTimeSec: 25
  referenceImages:
    - assets/sprites/spr_bobamama_warm.png
  prompt: |
    Borrow ONLY the brushwork, line weight, color harmony, and lighting texture of the reference image. Do NOT copy its characters, props, or layout.
    Classic 1990s-2010s Japanese theatrical hand-drawn anime character cel (Studio Ghibli cel-animation aesthetic), crisp organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shading and fresh morning daylight rim highlights. Isolated character sprite only, pure empty transparent alpha background.
    Format & Layout: 1:1 square centered waist-up character sprite cutout, clean generous margin around head and shoulders, isolated solely on a pure transparent background with NO background scenery, NO counter, NO room, NO sky, NO floor shadow.
    Subject: Brother A-Hao (Chang Chia-Hao), friendly tanned Taiwanese neighborhood fruit-stall brother in his early 30s with a bright easygoing smile, wearing a clean sage-and-cream baseball cap, a breathable striped cotton polo shirt, and a neat dark-canvas waist change apron.
    Expression & Pose: Bright friendly shy-cheerful smile with lively eyes, leaning forward eagerly toward the viewer.
    Constraints: Clean isolated character cutout on pure transparent background, zero cast floor shadow, zero text, zero letters, zero watermarks.
  postProcessing: Downscaled from 1024x1024 RGBA PNG master (45.1% pure alpha) via Pillow LANCZOS to exact 768x768 RGBA WebP (107.4 KB) & PNG (600.4 KB)
  outputFiles:
    - assets/sprites/spr_ahao_cheerful.webp
    - assets/sprites/spr_ahao_cheerful.png
  notes: New Taiwanese-drama cast member Brother A-Hao (阿豪) generated via character_cutout + style_only ref_mode. Worldview-independent clean transparent RGBA sprite.

- runId: 2026-12-02-18
  assetId: spr_yating_warm
  status: rejected
  date: 2026-12-02
  provider: APIMart
  model: GPT Image 2.6 Sunburst (gpt-image-2.6-sunburst)
  taskId: task_01M8X1TWAGXZPDK8HRP9YG1EBT
  params:
    resolution: 1k
    aspectRatio: 1:1
    outputFormat: png
    background: transparent
    moderationLevel: low
    imageCount: 1
    quality: medium
    planningStrength: high
    annotationLayer: none
    contentModeration: false
    officialChannelFallback: false
    costUsd: 0.04245
    actualTimeSec: 26
  referenceImages:
    - assets/sprites/spr_bobamama_warm.png
  prompt: |
    Borrow ONLY the brushwork, line weight, color harmony, and lighting texture of the reference image. Do NOT copy its characters, props, or layout.
    Classic 1990s-2010s Japanese theatrical hand-drawn anime character cel (Studio Ghibli cel-animation aesthetic), crisp organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shading and fresh morning daylight rim highlights. Isolated character sprite only, pure empty transparent alpha background.
    Format & Layout: 1:1 square centered waist-up character sprite cutout, clean generous margin around head and shoulders, isolated solely on a pure transparent background with NO background scenery, NO counter, NO room, NO sky, NO floor shadow.
    Subject: Ya-Ting (Chou Ya-Ting), gentle warm Taiwanese corner florist in her late 20s with soft chestnut-brown wavy hair in a loose low side braid, kind calm smile, wearing an oat-cream linen canvas apron with subtle botanical leaf embroidery over a crisp off-white cotton blouse.
    Expression & Pose: Warm gentle smile with kind crinkled eyes, looking directly into the camera welcoming the viewer.
    Constraints: Clean isolated character cutout on pure transparent background, zero cast floor shadow, zero text, zero letters, zero watermarks.
  postProcessing: Downscaled from 1024x1024 RGBA PNG master (48.4% pure alpha) via Pillow LANCZOS to exact 768x768 RGBA WebP (120.4 KB) & PNG (587.9 KB)
  outputFiles:
    - assets/sprites/spr_yating_warm.webp
    - assets/sprites/spr_yating_warm.png
  notes: New Taiwanese-drama cast member Ya-Ting (雅婷) generated via character_cutout + style_only ref_mode. Worldview-independent clean transparent RGBA sprite.

- runId: 2026-12-02-19
  assetId: spr_yating_warm
  status: selected
  date: 2026-12-02
  provider: APIMart
  model: GPT Image 2.6 Sunburst (gpt-image-2.6-sunburst)
  taskId: task_01M8X29N2SX3RVQP5PSCVSVG13
  params:
    resolution: 1k
    aspectRatio: 1:1
    outputFormat: png
    background: transparent
    moderationLevel: low
    imageCount: 1
    quality: medium
    planningStrength: high
    annotationLayer: none
    contentModeration: false
    officialChannelFallback: false
    costUsd: 0.0362
    actualTimeSec: 21
  referenceImages: []
  prompt: |
    Classic 1990s-2010s Japanese theatrical hand-drawn anime character cel (Studio Ghibli cel-animation aesthetic), crisp organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shading and fresh morning daylight rim highlights. Isolated character sprite only, pure empty transparent alpha background.

    Format & Layout: 1:1 square centered waist-up character sprite cutout, clean generous margin around head and shoulders, isolated solely on a pure transparent background with NO background scenery, NO counter, NO room, NO sky, NO floor shadow.
    Subject: Ya-Ting (Chou Ya-Ting), a poised, cool-composed Taiwanese woman in her late 20s inspired by 2000s Taipei drama older-sister archetypes: slender narrow oval face, clean straight nose, calm refined almond-shaped dark eyes, sleek arched eyebrows (NOT round/chubby cheeks, NO glasses). Wearing a tilted matte dark charcoal-black beret over long, sleek, straight jet-black hair falling cleanly past her shoulders. Dressed in a deep navy sleeveless cotton top layered under a clean minimalist oat-linen florist waist apron with a dark strap.
    Expression & Pose: Relaxed upright three-quarter posture facing slightly toward the viewer, calm composed gaze with a subtle dry-witted cool half-smile (warm beneath a cool exterior), arms relaxed naturally at her sides with one hand lightly resting near her apron pocket (NO leaning forward, NO hands near face or chin).
    Constraints: Clean isolated character cutout on pure transparent background, zero cast floor shadow, zero yellow sepia tint, zero 3D render, strictly ZERO text, ZERO subtitles, ZERO letters, ZERO Chinese characters, ZERO watermarks.
  postProcessing: Downscaled from 1024x1024 RGBA PNG master (62.7% pure alpha) via Pillow LANCZOS to exact 768x768 RGBA WebP (61.4 KB) & PNG (372.6 KB)
  outputFiles:
    - assets/sprites/spr_yating_warm.webp
    - assets/sprites/spr_yating_warm.png
  notes: Supersedes runId 2026-12-02-18 (too similar to Grandma pose/face). Generated text-only with ZERO cross-character reference; sleek 2000s Taipei drama cool older-sister silhouette (beret, jet-black straight hair, navy top, oat apron, hand in pocket).

- runId: 2026-12-02-20
  assetId: spr_fruit_auntie_warm
  status: selected
  date: 2026-12-02
  provider: APIMart
  model: GPT Image 2.6 Sunburst (gpt-image-2.6-sunburst)
  taskId: task_01M8X2HYWW43T60SJK8VFKBWPT
  params:
    resolution: 1k
    aspectRatio: 1:1
    outputFormat: png
    background: transparent
    moderationLevel: low
    imageCount: 1
    quality: medium
    planningStrength: high
    annotationLayer: none
    contentModeration: false
    officialChannelFallback: false
    costUsd: 0.036268
    actualTimeSec: 24
  referenceImages: []
  prompt: |
    Classic 1990s-2010s Japanese theatrical hand-drawn anime character cel (Studio Ghibli cel-animation aesthetic), crisp organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shading and fresh morning daylight rim highlights. Isolated character sprite only, pure empty transparent alpha background.

    Format & Layout: 1:1 square centered waist-up character sprite cutout, clean generous margin around head, raised hands, and shoulders, isolated solely on a pure transparent background with NO background scenery, NO scale, NO counter, NO menu signs, NO wall, NO floor shadow.
    Subject: Sister Hsiu-Chin (水果店大姐), an authentic, down-to-earth Taiwanese traditional fruit-stall auntie in her late 40s to early 50s: practical short-cropped straight black hair tucked behind her ears with a tiny simple clip on one side, honest expressive everyday Taiwanese face with focused brows and warm no-nonsense market charm (NO glasses, NOT overly cute or glamorous). Wearing a bright warm tangerine-orange cotton V-neck t-shirt and iconic long elbow-length cream-cuffed bright coral-red rubber market gloves.
    Expression & Pose: Standing upright in a lively candid working pose, looking down slightly with focused practical concentration as she holds and inspects a ripe green Taiwanese custard apple (sugar apple / shijia) wrapped in white protective foam netting between her red-gloved hands, fingers spread expressively mid-motion as if checking ripeness for a customer (NO hands near face or chin).
    Constraints: Clean isolated character cutout on pure transparent background, zero cast floor shadow, zero yellow sepia tint, zero 3D render, strictly ZERO text, ZERO signs, ZERO numbers, ZERO letters, ZERO Chinese characters, ZERO watermarks.
  postProcessing: Downscaled from 1024x1024 RGBA PNG master (43.3% pure alpha) via Pillow LANCZOS to exact 768x768 RGBA WebP (95.3 KB) & PNG (569.9 KB)
  outputFiles:
    - assets/sprites/spr_fruit_auntie_warm.webp
    - assets/sprites/spr_fruit_auntie_warm.png
  notes: Iconic Taiwanese fruit-stall auntie (秀琴姐) generated text-only with ZERO cross-character reference. Short black hair with clip, bright tangerine V-neck tee, elbow-length red-and-cream rubber gloves inspecting white foam-netted green sugar apple (释迦).
```

---

## 4. Ready-to-Run Queue (Wave 1 & Wave 2 Templates)

Fill in `runId`, `date`, `status`, and `postProcessing` as soon as you generate each asset. All new prompts inherit Section 0 Canonical Locked Style Anchor verbatim.

```yaml
- runId: PENDING-avatar-aming
  assetId: avatar_aming_2x
  status: draft
  date: TBD
  provider: APIMart
  model: GPT Image 2 Ext (gpt-image-2-ext)
  params:
    resolution: 1k
    aspectRatio: 1:1
    imageCount: 1
    contentModeration: false
    officialChannelFallback: false
  referenceImages:
    - assets/cards/card_aming.webp
  prompt: |
    Classic 1990s-2010s Japanese theatrical hand-drawn animated film still (Studio Ghibli cel-animation aesthetic), organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shaded character layer seamlessly composited over a lush hand-painted Nicker gouache background with visible painterly brushwork, dappled morning leaf shadows, and subtle 35mm theatrical film warmth. Vivid cerulean blue sky (#2E8BC0), billowing porcelain-white cumulus clouds (#F5F8FA), sunlit viridian foliage (#4D9E4A), matte celadon-green tiles, natural linen cream (#F4EFE2), fresh Taipei morning daylight. ZERO yellow sepia tint, ZERO muddy amber glow, ZERO 3D render, strictly ZERO text, ZERO letters, ZERO Chinese characters, ZERO watermarks.
    1:1 square centered head-and-shoulders portrait of A-Ming, matching the exact face, slightly messy warm-brown short hair, sage-and-cream over-ear headphones around his neck, and linen cream overshirt over muted sage tee from the reference image. Soft sunlit matte celadon-green bokeh and airy porcelain-white morning light behind him with generous breathing room around the head for circular avatar cropping.
  postProcessing: Resize to 512x512 WebP
  outputFiles:
    - assets/avatars/aming-2x.webp
  notes: Wave 1 missing A-Ming circular avatar; uses canonical Section 0 Nicker gouache style anchor + card_aming.webp reference.
```

### Run `2026-12-02-21`
- assetId: `spr_grandpa_te_warm`
- targetPath: `assets/sprites/spr_grandpa_te_warm.webp` (plus lossless `assets/sprites/spr_grandpa_te_warm.png`)
- provider: `APIMart`
- model: `gpt-image-2.6-sunburst`
- taskId: `task_01M8X2RDHQYK3TN4E8AX9XTEMZ`
- referenceImages: `none` (text-only zero-bleed redesign from user-supplied Taipei mahjong parlor elder photo)
- params: `size=1:1, resolution=1k, quality=medium, complexity=high, background=transparent, output_format=png`
- costUsd: `0.036376`
- elapsedSec: `23.7`
- outputSpec: `768x768 RGBA (pureAlpha=32.3%, webp=95.9KB, png=690.4KB)`
- verdict: `accepted`
- notes: `v2 zero-reference-bleed redesign of Grandpa Te (清德阿公): thinning combed-back silver-grey hair, thick rectangular dark glasses perched down nose, dark navy plaid short-sleeve collared shirt, holding ivory-and-green four-bamboo mahjong tile with zero text.`
- prompt:
```text
Classic 1990s-2010s Japanese theatrical hand-drawn anime character cel (Studio Ghibli cel-animation aesthetic), crisp organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shading and fresh morning daylight rim highlights. Isolated character sprite only, pure empty transparent alpha background.

Format & Layout: 1:1 square centered waist-up character sprite cutout, clean generous margin around head and shoulders, isolated solely on a pure transparent background with NO background scenery, NO counter, NO room, NO sky, NO floor shadow.
Subject: Grandpa Te (清德阿公), an authentic, down-to-earth Taiwanese neighborhood grandfather in his mid-70s inspired by old-school Taipei tea-house and mahjong parlor elders: broad warm weathered face, high forehead with thinning neatly combed-back silver-grey hair, thick expressive brows, gentle age lines, and bold dark-rimmed rectangular reading glasses perched slightly down his nose (NOT round wire glasses). Wearing a relaxed dark navy-blue subtle plaid short-sleeve collared button-up shirt with the top collar comfortably open.
Expression & Pose: Focused, unhurried, gently wry expression: eyebrows lightly knitted in thoughtful concentration with a faint knowing warmth, peering down slightly through his dark rectangular glasses while deciding his next move.
Body Pose: Relaxed three-quarter waist-up seated posture with slightly hunched shoulders leaning casually forward, both forearms raised comfortably at chest-to-waist height.
Props & Details: Holding a single classic ivory-and-emerald-green-backed mahjong tile lightly between the thumb and fingertips of his right hand as if about to play it, with his left hand resting relaxed near his waist (the tile shows only simple clean geometric jade-green bamboo dots, strictly NO Chinese characters or text).
Constraints: Clean isolated character cutout on pure transparent background, zero cast floor shadow, zero text, zero letters, zero watermarks.
```

### Run `2026-12-02-22`
- assetId: `spr_aong_cheerful`
- targetPath: `assets/sprites/spr_aong_cheerful.webp` (plus lossless `assets/sprites/spr_aong_cheerful.png`)
- provider: `APIMart`
- model: `gpt-image-2.6-sunburst`
- taskId: `task_01M8X2VJ48R5AVSQ5T5AE9HJ0P`
- referenceImages: `none` (text-only zero-bleed redesign from user-supplied retro cool veteran boss reference photo)
- params: `size=1:1, resolution=1k, quality=medium, complexity=high, background=transparent, output_format=png`
- costUsd: `0.036368`
- elapsedSec: `26.1`
- outputSpec: `768x768 RGBA (pureAlpha=35.8%, webp=102.0KB, png=671.5KB)`
- verdict: `accepted`
- notes: `v2 zero-reference-bleed redesign of Boss A-Ong (阿旺哥): thick salt-and-pepper cropped hair, deadpan cool gaze, ice-grey and cobalt-blue patterned open-collar shirt with knotted black knit sweater over shoulders, holding vintage yellow-floral iced tea tumbler.`
- prompt:
```text
Classic 1990s-2010s Japanese theatrical hand-drawn anime character cel (Studio Ghibli cel-animation aesthetic), crisp organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shading and fresh morning daylight rim highlights. Isolated character sprite only, pure empty transparent alpha background.

Format & Layout: 1:1 square centered waist-up character sprite cutout, clean generous margin around head and shoulders, isolated solely on a pure transparent background with NO background scenery, NO counter, NO room, NO sky, NO floor shadow.
Subject: Boss A-Ong (阿旺哥), a charismatic, stoic old-school Taiwanese neighborhood boss in his late 50s with unmistakable veteran cool: thick short salt-and-pepper cropped hair with a low straight hairline, strong weathered angular face, heavy-lidded calm calculating eyes, subtle dry deadpan smirk, and NO glasses. Wearing a retro pale ice-grey and deep cobalt-blue abstract patterned long-sleeve collared shirt with the top button open, and a dark charcoal-black knit sweater loosely draped and tied over his shoulders with effortless swagger.
Expression & Pose: Cool, unbothered, deadpan charismatic expression: heavy-lidded half-closed eyes looking slightly sideways with dry understated humor and quiet neighborhood authority, mouth set in a relaxed barely-there smirk.
Body Pose: Relaxed three-quarter waist-up posture with broad steady shoulders, leaning slightly forward with unhurried poise.
Props & Details: Casually holding a small vintage clear glass tumbler of amber iced oolong tea with a subtle retro yellow floral print in his right hand at chest height, his left arm resting relaxed at his side (strictly NO mahjong tiles, NO text or letters anywhere).
Constraints: Clean isolated character cutout on pure transparent background, zero cast floor shadow, zero text, zero letters, zero watermarks.
```

### Run `2026-12-02-23`
- assetId: `spr_ahao_cheerful`
- targetPath: `assets/sprites/spr_ahao_cheerful.webp` (plus lossless `assets/sprites/spr_ahao_cheerful.png`)
- provider: `APIMart`
- model: `gpt-image-2.6-sunburst`
- taskId: `task_01M8X2ZCES8J7RKRZ6HSWZ8GQH`
- referenceImages: `none` (text-only zero-bleed redesign from user-supplied 1990s indie-cinema young man reference photo)
- params: `size=1:1, resolution=1k, quality=medium, complexity=high, background=transparent, output_format=png`
- costUsd: `0.036432`
- elapsedSec: `21.5`
- outputSpec: `768x768 RGBA (pureAlpha=46.0%, webp=63.2KB, png=477.6KB)`
- verdict: `superseded`
- notes: `v2 zero-reference-bleed redesign of Brother A-Hao (阿豪): 90s Taipei indie-cinema heartthrob with tousled dark-espresso curtain-bangs hair, tiny silver earrings, dark navy vintage blazer with brass buttons and clean geometric crest, white shirt and loosened diagonal-striped necktie.`
- prompt:
```text
Classic 1990s-2010s Japanese theatrical hand-drawn anime character cel (Studio Ghibli cel-animation aesthetic), crisp organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shading and fresh morning daylight rim highlights. Isolated character sprite only, pure empty transparent alpha background.

Format & Layout: 1:1 square centered waist-up character sprite cutout, clean generous margin around head and shoulders, isolated solely on a pure transparent background with NO background scenery, NO counter, NO room, NO sky, NO floor shadow.
Subject: Brother A-Hao (阿豪), a charismatic, effortlessly cool 1990s Taiwanese young man in his early 20s inspired by retro 90s Taipei indie-cinema heartthrobs: slender sharp jawline, clean straight nose, calm expressive dark almond eyes, medium-long airy tousled dark-espresso layered hair with soft center-parted curtain bangs brushing past his ears and collar, tiny subtle silver earrings, and NO glasses. Wearing a slightly relaxed dark navy-blue vintage tailored blazer with brass buttons and a small clean geometric crest (no letters), over a crisp white collared shirt with a loosely knotted navy-and-slate diagonal striped necktie.
Expression & Pose: Effortlessly cool, slightly enigmatic 1990s indie-drama gaze looking directly into the camera with relaxed calm dark eyes and a faint warm understated closed-mouth half-smile (NOT goofy, NOT exaggerated).
Body Pose: Relaxed three-quarter waist-up posture leaning slightly forward with casual swagger, right hand tucked loosely into his navy blazer pocket and left shoulder angled slightly back.
Props & Details: Empty-handed minimalist 90s styling, letting his loosened diagonal-striped necktie, brass blazer buttons, and small silver earrings carry the silhouette (strictly NO props, NO text, NO letters on the blazer crest).
Constraints: Clean isolated character cutout on pure transparent background, zero cast floor shadow, zero text, zero letters, zero watermarks.
```

### Run `2026-12-02-24`
- assetId: `spr_aming_cheerful`
- targetPath: `assets/sprites/spr_aming_cheerful.webp` (plus lossless `assets/sprites/spr_aming_cheerful.png`)
- provider: `APIMart`
- model: `gpt-image-2.6-sunburst`
- taskId: `task_01M8X34EK2PJ063AQC5CTDF64D`
- referenceImages: `none` (text-only zero-bleed redesign from user-supplied boy hugging tall stack of books photo)
- params: `size=1:1, resolution=1k, quality=medium, complexity=high, background=transparent, output_format=png`
- costUsd: `0.036372`
- elapsedSec: `23.8`
- outputSpec: `768x768 RGBA (pureAlpha=43.4%, webp=109.8KB, png=695.4KB)`
- verdict: `accepted`
- notes: `Zero-reference-bleed transparent cutout of A-Ming (阿明): short jet-black hair, earnest focused brows, oversized cream-and-olive-brown gingham shirt, chin steadying a tall stack of 12 colorful blank-spine books hugged tightly against his chest.`
- prompt:
```text
Classic 1990s-2010s Japanese theatrical hand-drawn anime character cel (Studio Ghibli cel-animation aesthetic), crisp organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shading and fresh morning daylight rim highlights. Isolated character sprite only, pure empty transparent alpha background.

Format & Layout: 1:1 square centered waist-up character sprite cutout, clean generous margin around head and shoulders, isolated solely on a pure transparent background with NO background scenery, NO counter, NO room, NO sky, NO floor shadow.
Subject: A-Ming (阿明), an earnest, endearing young Taiwanese-American learner in his early 20s with classic 1990s college-boy charm: neat short jet-black cropped hair with soft natural bangs, thick expressive dark eyebrows, bright focused dark eyes, clean boyish features, and NO glasses. Wearing an oversized relaxed cream-and-olive-brown small gingham-checkered cotton button-up shirt with loose rolled sleeves.
Expression & Pose: Earnest, slightly flustered, intensely focused yet endearing expression: wide concentrated dark eyes looking slightly downward-forward, thick brows lightly knitted in determined balance as he tries not to drop his tall book stack.
Body Pose: Waist-up three-quarter posture hunched slightly forward over a tall stack of books, chin resting snugly right on top of the highest book to steady the tower while both arms wrap tightly underneath the bottom of the stack.
Props & Details: Hugging a precarious tall vertical stack of 10 to 12 assorted paperback and hardcover books in muted vintage colors (cream, warm crimson, mustard yellow, cobalt blue, sage olive, tan) with clean blank spines and paper edges, strictly ZERO text, ZERO letters, and ZERO symbols on any book.
Constraints: Clean isolated character cutout on pure transparent background, zero cast floor shadow, zero text, zero letters, zero watermarks.
```

### Run `2026-12-02-25`
- assetId: `card_cutouts_batch` (`card_aming`, `card_auntie`, `card_bobamama`, `card_bobamama_encourage`, `card_bobamama_listen`, `card_bobamama_proud`, `card_bobamama_tease`, `card_uncle`)
- targetPath: `assets/cards/cutouts/*_cutout.webp` (plus lossless `assets/cards/cutouts/*_cutout.png`, 8 pairs / 16 files total)
- provider: `local-rembg` (`scripts/remove-bg.py`)
- model: `birefnet-general` (BiRefNet-general-epoch_244.onnx, MIT License, free commercial use)
- taskId: `local-batch-2026-12-02-25`
- referenceImages: `assets/cards/*.webp` (all 8 existing 480x720 companion cards, untouched)
- params: `model=birefnet-general, post_process_mask=True, webp_quality=90, output_format=png+webp`
- costUsd: `0.0`
- elapsedSec: `298.1` (includes one-time 106.1s download of 973MB ONNX model; ~20-34s per card locally thereafter)
- outputSpec: `8x 480x720 RGBA cutouts (alpha 24.4%-54.7%, webp 42.7-63.4KB, png 277.4-461.9KB)`
- verdict: `accepted`
- notes: `Replaces earlier local isnet-anime trial (which dropped the boba cup in card_bobamama_proud and left background wall/counter slivers in encourage/listen/tease/aming). BiRefNet (birefnet-general) cleanly separated all 8 painted gouache cards with 0 background residue and 100% preserved foreground props (boba cups, douhua bowl, two-cup carrier). Added reusable CLI wrapper at scripts/remove-bg.py and registered in AGENTS.md and docs/specs/0001-asset-production-roadmap.md.`
- prompt:
```text
python scripts/remove-bg.py assets/cards --out-dir assets/cards/cutouts --model birefnet-general
```

### Run `2026-12-02-26`
- assetId: `spr_bobamama_listen`
- targetPath: `assets/sprites/spr_bobamama_listen.webp` (plus lossless `assets/sprites/spr_bobamama_listen.png`)
- provider: `APIMart`
- model: `gpt-image-2.6-sunburst`
- taskId: `task_01M8X5SWCX69PJTQCBNCW0Q69H`
- referenceImages: `assets/sprites/spr_bobamama_warm.png` (Delta Lock identity_lock, cup-free waist-up transparent cutout)
- params: `size=1:1, resolution=1k, quality=medium, complexity=high, background=transparent, output_format=png`
- costUsd: `0.042766`
- elapsedSec: `26.5`
- outputSpec: `768x768 RGBA (pureAlpha=46.0%, webp=109.3KB, png=571.8KB)`
- verdict: `accepted`
- notes: `Cup-free 768x768 transparent RGBA Bobamama 'listen' expression matching spr_bobamama_warm.png flush-bottom geometry.`
- prompt:
```text
Keep Grandma Bobamama's exact face, silver bun hairstyle, thin round wire glasses, sage-green rolled-sleeve blouse, linen-cream apron, line weight, cel-shading, framing, waist-up crop, and pure transparent alpha background 100% identical to the reference image. Change ONLY her facial expression and hand gesture below. Strictly NO boba cup, NO glass, NO counter, NO props.

Classic 1990s-2010s Japanese theatrical hand-drawn anime character cel (Studio Ghibli cel-animation aesthetic), crisp organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shading and fresh morning daylight rim highlights. Isolated character sprite only, pure empty transparent alpha background.

Format & Layout: 1:1 square centered waist-up character sprite cutout, clean generous margin around head and shoulders, isolated solely on a pure transparent background with NO background scenery, NO counter, NO room, NO sky, NO floor shadow.
Subject: Grandma Bobamama, warm smiling Taiwanese grandmother with silver-gray hair in a neat high bun with breezy wisps, thin round wire glasses, crisp linen-cream apron (#F4EFE2) over a muted sage-green rolled-sleeve cotton blouse.
Expression & Pose: Leaning slightly closer with bright attentive warm eyes and a soft reassuring smile, head tilted gently in patient listening, both hands softly curled into loose gentle fists held close to her chest in quiet anticipation.
Constraints: Clean isolated character cutout on pure transparent background, zero cast floor shadow, zero text, zero letters, zero watermarks. Strictly NO boba tea cup, NO props, NO table or counter.
```

### Run `2026-12-02-27`
- assetId: `spr_bobamama_encourage`
- targetPath: `assets/sprites/spr_bobamama_encourage.webp` (plus lossless `assets/sprites/spr_bobamama_encourage.png`)
- provider: `APIMart`
- model: `gpt-image-2.6-sunburst`
- taskId: `task_01M8X5SWVMP5HTT0684P5KY37B`
- referenceImages: `assets/sprites/spr_bobamama_warm.png` (Delta Lock identity_lock, cup-free waist-up transparent cutout)
- params: `size=1:1, resolution=1k, quality=medium, complexity=high, background=transparent, output_format=png`
- costUsd: `0.042746`
- elapsedSec: `27.1`
- outputSpec: `768x768 RGBA (pureAlpha=44.1%, webp=109.2KB, png=597.5KB)`
- verdict: `accepted`
- notes: `Cup-free 768x768 transparent RGBA Bobamama 'encourage' expression matching spr_bobamama_warm.png flush-bottom geometry.`
- prompt:
```text
Keep Grandma Bobamama's exact face, silver bun hairstyle, thin round wire glasses, sage-green rolled-sleeve blouse, linen-cream apron, line weight, cel-shading, framing, waist-up crop, and pure transparent alpha background 100% identical to the reference image. Change ONLY her facial expression and hand gesture below. Strictly NO boba cup, NO glass, NO counter, NO props.

Classic 1990s-2010s Japanese theatrical hand-drawn anime character cel (Studio Ghibli cel-animation aesthetic), crisp organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shading and fresh morning daylight rim highlights. Isolated character sprite only, pure empty transparent alpha background.

Format & Layout: 1:1 square centered waist-up character sprite cutout, clean generous margin around head and shoulders, isolated solely on a pure transparent background with NO background scenery, NO counter, NO room, NO sky, NO floor shadow.
Subject: Grandma Bobamama, warm smiling Taiwanese grandmother with silver-gray hair in a neat high bun with breezy wisps, thin round wire glasses, crisp linen-cream apron (#F4EFE2) over a muted sage-green rolled-sleeve cotton blouse.
Expression & Pose: Gentle reassuring smile with soft eyebrows, lightly gesturing with one open palm turned gently upward in warmth as if saying take your time, other hand resting relaxed near her waist.
Constraints: Clean isolated character cutout on pure transparent background, zero cast floor shadow, zero text, zero letters, zero watermarks. Strictly NO boba tea cup, NO props, NO table or counter.
```

### Run `2026-12-02-28`
- assetId: `spr_bobamama_proud`
- targetPath: `assets/sprites/spr_bobamama_proud.webp` (plus lossless `assets/sprites/spr_bobamama_proud.png`)
- provider: `APIMart`
- model: `gpt-image-2.6-sunburst`
- taskId: `task_01M8X5SW8TJKTW3CZ5Q54NBQTR`
- referenceImages: `assets/sprites/spr_bobamama_warm.png` (Delta Lock identity_lock, cup-free waist-up transparent cutout)
- params: `size=1:1, resolution=1k, quality=medium, complexity=high, background=transparent, output_format=png`
- costUsd: `0.04273`
- elapsedSec: `26.3`
- outputSpec: `768x768 RGBA (pureAlpha=47.2%, webp=111.7KB, png=566.7KB)`
- verdict: `accepted`
- notes: `Cup-free 768x768 transparent RGBA Bobamama 'proud' expression matching spr_bobamama_warm.png flush-bottom geometry.`
- prompt:
```text
Keep Grandma Bobamama's exact face, silver bun hairstyle, thin round wire glasses, sage-green rolled-sleeve blouse, linen-cream apron, line weight, cel-shading, framing, waist-up crop, and pure transparent alpha background 100% identical to the reference image. Change ONLY her facial expression and hand gesture below. Strictly NO boba cup, NO glass, NO counter, NO props.

Classic 1990s-2010s Japanese theatrical hand-drawn anime character cel (Studio Ghibli cel-animation aesthetic), crisp organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shading and fresh morning daylight rim highlights. Isolated character sprite only, pure empty transparent alpha background.

Format & Layout: 1:1 square centered waist-up character sprite cutout, clean generous margin around head and shoulders, isolated solely on a pure transparent background with NO background scenery, NO counter, NO room, NO sky, NO floor shadow.
Subject: Grandma Bobamama, warm smiling Taiwanese grandmother with silver-gray hair in a neat high bun with breezy wisps, thin round wire glasses, crisp linen-cream apron (#F4EFE2) over a muted sage-green rolled-sleeve cotton blouse.
Expression & Pose: Beaming joyful smile with crinkled happy eyes and open happy laugh, clapping both hands softly together in front of her chest in proud celebration.
Constraints: Clean isolated character cutout on pure transparent background, zero cast floor shadow, zero text, zero letters, zero watermarks. Strictly NO boba tea cup, NO props, NO table or counter.
```

### Run `2026-12-02-29`
- assetId: `spr_bobamama_tease`
- targetPath: `assets/sprites/spr_bobamama_tease.webp` (plus lossless `assets/sprites/spr_bobamama_tease.png`)
- provider: `APIMart`
- model: `gpt-image-2.6-sunburst`
- taskId: `task_01M8X5SWTWEWE1K7MJPMCXMK8J`
- referenceImages: `assets/sprites/spr_bobamama_warm.png` (Delta Lock identity_lock, cup-free waist-up transparent cutout)
- params: `size=1:1, resolution=1k, quality=medium, complexity=high, background=transparent, output_format=png`
- costUsd: `0.042746`
- elapsedSec: `26.8`
- outputSpec: `768x768 RGBA (pureAlpha=47.8%, webp=106.6KB, png=556.5KB)`
- verdict: `accepted`
- notes: `Cup-free 768x768 transparent RGBA Bobamama 'tease' expression matching spr_bobamama_warm.png flush-bottom geometry.`
- prompt:
```text
Keep Grandma Bobamama's exact face, silver bun hairstyle, thin round wire glasses, sage-green rolled-sleeve blouse, linen-cream apron, line weight, cel-shading, framing, waist-up crop, and pure transparent alpha background 100% identical to the reference image. Change ONLY her facial expression and hand gesture below. Strictly NO boba cup, NO glass, NO counter, NO props.

Classic 1990s-2010s Japanese theatrical hand-drawn anime character cel (Studio Ghibli cel-animation aesthetic), crisp organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shading and fresh morning daylight rim highlights. Isolated character sprite only, pure empty transparent alpha background.

Format & Layout: 1:1 square centered waist-up character sprite cutout, clean generous margin around head and shoulders, isolated solely on a pure transparent background with NO background scenery, NO counter, NO room, NO sky, NO floor shadow.
Subject: Grandma Bobamama, warm smiling Taiwanese grandmother with silver-gray hair in a neat high bun with breezy wisps, thin round wire glasses, crisp linen-cream apron (#F4EFE2) over a muted sage-green rolled-sleeve cotton blouse.
Expression & Pose: Playful amused half-smile, one eyebrow lightly raised in warm neighborhood humor, resting her chin gently on one curled hand while her other arm rests relaxed at her waist.
Constraints: Clean isolated character cutout on pure transparent background, zero cast floor shadow, zero text, zero letters, zero watermarks. Strictly NO boba tea cup, NO props, NO table or counter.
```

### Run `2026-12-03-01`
- assetId: `spr_auntie_open`
- targetPath: `assets/sprites/spr_auntie_open.webp` (plus lossless `assets/sprites/spr_auntie_open.png`)
- provider: `APIMart`
- model: `gpt-image-2.6-sunburst`
- taskId: `task_01M8XEC1306C5ZD0GARVGRV190`
- referenceImages: `none` (text-only zero-bleed 1:1 transparent cutout matching cast style)
- params: `size=1:1, resolution=1k, quality=medium, complexity=high, background=transparent, output_format=png`
- costUsd: `0.03622`
- elapsedSec: `26.1`
- outputSpec: `768x768 RGBA (pureAlpha=44.1%, webp=96.6KB, png=601.2KB)`
- verdict: `superseded`
- notes: `Remade native 1:1 768x768 transparent RGBA sprite for spr_auntie_open matching flush-bottom geometry of all cast sprites.`
- prompt:
```text
Classic 1990s-2010s Japanese theatrical hand-drawn anime character cel (Studio Ghibli cel-animation aesthetic), crisp organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shading and fresh morning daylight rim highlights. Isolated character sprite only, pure empty transparent alpha background.

Format & Layout: 1:1 square centered waist-up character sprite cutout, clean generous margin around head and shoulders, isolated solely on a pure transparent background with NO background scenery, NO counter, NO room, NO sky, NO floor shadow.
Subject: Auntie Lin (林阿姨), an authentic, warm-hearted Taiwanese traditional snack-lane douhua stall owner in her early 50s: slightly wavy dark-chestnut shoulder-length hair pinned neatly back on one side with a small tortoiseshell clip, cheerful expressive crinkly eyes, warm everyday neighborhood smile, NO glasses. Wearing a soft muted sage-green linen work apron over a crisp breathable cream cotton short-sleeve collared blouse.
Expression & Pose: Bright, welcoming neighborhood auntie smile with friendly crinkled eyes, looking warmly toward the viewer as she serves a fresh bowl.
Body Pose: Relaxed waist-up three-quarter posture leaning slightly forward with lively energy, flush waist-up bottom edge.
Props & Details: Holding a handcrafted speckled ceramic bowl of silky white Taiwanese tofu pudding (douhua) topped with peanuts and glossy dark tapioca pearls in her left hand while ladling golden syrup gently with a stainless ladle in her right hand (strictly NO table, NO counter, NO text).
Constraints: Clean isolated character cutout on pure transparent background, zero cast floor shadow, zero text, zero letters, zero watermarks.
```

### Run `2026-12-03-02`
- assetId: `spr_uncle_open`
- targetPath: `assets/sprites/spr_uncle_open.webp` (plus lossless `assets/sprites/spr_uncle_open.png`)
- provider: `APIMart`
- model: `gpt-image-2.6-sunburst`
- taskId: `task_01M8XEC132CCVK8GMF6TY75KX2`
- referenceImages: `none` (text-only zero-bleed 1:1 transparent cutout matching cast style)
- params: `size=1:1, resolution=1k, quality=medium, complexity=high, background=transparent, output_format=png`
- costUsd: `0.036204`
- elapsedSec: `28.5`
- outputSpec: `768x768 RGBA (pureAlpha=40.6%, webp=103.9KB, png=653.7KB)`
- verdict: `superseded`
- notes: `Remade native 1:1 768x768 transparent RGBA sprite for spr_uncle_open matching flush-bottom geometry of all cast sprites.`
- prompt:
```text
Classic 1990s-2010s Japanese theatrical hand-drawn anime character cel (Studio Ghibli cel-animation aesthetic), crisp organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shading and fresh morning daylight rim highlights. Isolated character sprite only, pure empty transparent alpha background.

Format & Layout: 1:1 square centered waist-up character sprite cutout, clean generous margin around head and shoulders, isolated solely on a pure transparent background with NO background scenery, NO counter, NO room, NO sky, NO floor shadow.
Subject: Uncle Chen (陳叔), an authentic, upbeat Taiwanese neighborhood scooter-delivery uncle in his late 40s: sun-tanned friendly face with hearty laugh lines, short salt-and-pepper bangs peeking beneath a classic cream-and-sage Taiwanese open-face scooter helmet with the clear visor flipped up and chin strap neatly buckled, NO glasses. Wearing a relaxed olive-sage cotton utility overshirt with rolled cuffs over a clean white cotton t-shirt.
Expression & Pose: Big cheerful open grin with crinkly happy eyes and genuine neighborhood warmth, looking directly at the viewer.
Body Pose: Lively waist-up front-facing posture leaning slightly forward as if handing over a fresh delivery, flush waist-up bottom edge.
Props & Details: Holding out a neat kraft paper two-cup drink carrier with two clear iced pearl milk tea cups (with dark tapioca pearls and wide black straws) securely with both hands at chest height (strictly NO scooter, NO background, NO text or logos on the cups).
Constraints: Clean isolated character cutout on pure transparent background, zero cast floor shadow, zero text, zero letters, zero watermarks.
```

### Run `2026-12-03-03`
- assetId: `spr_auntie_open`
- targetPath: `assets/sprites/spr_auntie_open.webp` (plus lossless `assets/sprites/spr_auntie_open.png`)
- provider: `APIMart`
- model: `gpt-image-2.6-sunburst`
- taskId: `task_01M8XEXBNQ32CKZS5XJ447ZAAN`
- referenceImages: `none` (unslop candid 1990s Taipei mid-action redesign, zero camera grin, zero uniform palette)
- params: `size=1:1, resolution=1k, quality=medium, complexity=high, background=transparent, output_format=png`
- costUsd: `0.036324`
- elapsedSec: `28.7`
- outputSpec: `768x768 RGBA (pureAlpha=42.2%, webp=113.4KB, png=654.7KB)`
- verdict: `accepted`
- notes: `Unslopped candid 1990s Taipei film-still redesign of spr_auntie_open: off-camera gaze, authentic everyday props, non-uniform wardrobe, zero customer-service grin.`
- prompt:
```text
Classic 1990s-2010s Japanese theatrical hand-drawn anime character cel (Studio Ghibli cel-animation aesthetic), crisp organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shading and fresh morning daylight rim highlights. Isolated character sprite only, pure empty transparent alpha background.

Format & Layout: 1:1 square centered waist-up character sprite cutout, clean generous margin around head and shoulders, isolated solely on a pure transparent background with NO background scenery, NO counter, NO room, NO sky, NO floor shadow.
Subject: Auntie Lin (林阿姨), an authentic, down-to-earth Taiwanese traditional douhua stall auntie in her early 50s from a 1990s Taipei neighborhood film: slightly wavy dark-brown hair tied loosely back with a simple dark clip and natural stray wisps by her ears, warm weathered everyday Taiwanese face, NO glasses. Wearing a faded indigo-blue small-checked cotton work apron over a comfortable washed cream-white short-sleeve cotton t-shirt (strictly NO sage green).
Expression & Pose: Candid, unposed expression looking DOWN intently at her bowl with calm focused eyes and a subtle, content closed-mouth half-smile (strictly NOT looking at the camera, NO wide open-mouth grin).
Body Pose: Natural waist-up three-quarter working posture leaning slightly over her hands, flush waist-up bottom edge.
Props & Details: Carefully ladling a silky slice of white Taiwanese tofu pudding (douhua) with a flat stainless skimmer ladle into a rustic speckled stoneware ceramic bowl with peanuts and dark tapioca pearls held steadily in her left hand (strictly NO table, NO counter, NO text).
Constraints: Clean isolated character cutout on pure transparent background, zero cast floor shadow, zero text, zero letters, zero watermarks.
```

### Run `2026-12-03-04`
- assetId: `spr_uncle_open`
- targetPath: `assets/sprites/spr_uncle_open.webp` (plus lossless `assets/sprites/spr_uncle_open.png`)
- provider: `APIMart`
- model: `gpt-image-2.6-sunburst`
- taskId: `task_01M8XEXBNJ1BTJ0YW2XVQ8W8EH`
- referenceImages: `none` (unslop candid 1990s Taipei mid-action redesign, zero camera grin, zero uniform palette)
- params: `size=1:1, resolution=1k, quality=medium, complexity=high, background=transparent, output_format=png`
- costUsd: `0.036312`
- elapsedSec: `28.4`
- outputSpec: `768x768 RGBA (pureAlpha=35.0%, webp=118.2KB, png=750.0KB)`
- verdict: `accepted`
- notes: `Unslopped candid 1990s Taipei film-still redesign of spr_uncle_open: off-camera gaze, authentic everyday props, non-uniform wardrobe, zero customer-service grin.`
- prompt:
```text
Classic 1990s-2010s Japanese theatrical hand-drawn anime character cel (Studio Ghibli cel-animation aesthetic), crisp organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shading and fresh morning daylight rim highlights. Isolated character sprite only, pure empty transparent alpha background.

Format & Layout: 1:1 square centered waist-up character sprite cutout, clean generous margin around head and shoulders, isolated solely on a pure transparent background with NO background scenery, NO counter, NO room, NO sky, NO floor shadow.
Subject: Uncle Chen (陳叔), a seasoned, wry-humored Taiwanese neighborhood scooter-delivery uncle in his late 40s from a 1990s Taipei street film: sun-tanned weathered face with light friendly stubble and character lines, short salt-and-pepper hair peeking beneath a slightly scuffed matte-white and faded-terracotta vintage open-face Taipei scooter helmet with the clear visor flipped up, NO glasses. Wearing a faded slate-blue cotton polo shirt under a worn washed denim utility vest (strictly NO sage green).
Expression & Pose: Candid dry-humored expression squinting slightly downward-sideways with a subtle knowing half-smirk (strictly NOT grinning at the camera, NO wide open-mouth smile).
Body Pose: Relaxed waist-up three-quarter posture leaning slightly to one side, flush waist-up bottom edge.
Props & Details: Resting his right hand up on the rim of his pushed-up helmet visor while his left hand holds a small crumpled blank paper delivery slip at chest height (strictly ZERO text, ZERO letters, ZERO numbers on the paper, NO scooter, NO drinks).
Constraints: Clean isolated character cutout on pure transparent background, zero cast floor shadow, zero text, zero letters, zero watermarks.
```

### Run `2026-12-03-05`
- assetId: `spr_yating_warm`
- targetPath: `assets/sprites/spr_yating_warm.webp` (plus lossless `assets/sprites/spr_yating_warm.png`)
- provider: `APIMart`
- model: `gpt-image-2.6-sunburst`
- taskId: `task_01M8XEXBNM5JZ83RRDFV2V92XV`
- referenceImages: `none` (unslop candid 1990s Taipei mid-action redesign, zero camera grin, zero uniform palette)
- params: `size=1:1, resolution=1k, quality=medium, complexity=high, background=transparent, output_format=png`
- costUsd: `0.036204`
- elapsedSec: `30.9`
- outputSpec: `768x768 RGBA (pureAlpha=47.2%, webp=104.6KB, png=570.3KB)`
- verdict: `accepted`
- notes: `Unslopped candid 1990s Taipei film-still redesign of spr_yating_warm: off-camera gaze, authentic everyday props, non-uniform wardrobe, zero customer-service grin.`
- prompt:
```text
Classic 1990s-2010s Japanese theatrical hand-drawn anime character cel (Studio Ghibli cel-animation aesthetic), crisp organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shading and fresh morning daylight rim highlights. Isolated character sprite only, pure empty transparent alpha background.

Format & Layout: 1:1 square centered waist-up character sprite cutout, clean generous margin around head and shoulders, isolated solely on a pure transparent background with NO background scenery, NO counter, NO room, NO sky, NO floor shadow.
Subject: Ya-Ting (雅婷), a poised, cool-composed Taiwanese woman in her late 20s inspired by 1990s Taipei indie cinema: slender oval face, natural clean features, sleek straight jet-black hair tucked behind one ear under a tilted matte charcoal-black beret, NO glasses. Wearing a deep navy-blue sleeveless cotton top paired with a worn heavy natural-canvas florist tool waist-apron tied at the hip.
Expression & Pose: Candid quiet concentration looking DOWN at the flowers in her hands with calm almond eyes and relaxed unposed neutral lips (strictly NOT posing for the camera, NOT a visual-novel stare).
Body Pose: Natural candid waist-up three-quarter working posture with shoulders relaxed and angled slightly, flush waist-up bottom edge.
Props & Details: Holding a small fresh bundle of white jasmine sprigs and green eucalyptus stems in her left hand while cleanly trimming a stem with dark iron florist shears in her right hand at chest height (strictly NO text, NO table).
Constraints: Clean isolated character cutout on pure transparent background, zero cast floor shadow, zero text, zero letters, zero watermarks.
```

### Run `2026-12-03-06`
- assetId: `spr_ahao_cheerful`
- targetPath: `assets/sprites/spr_ahao_cheerful.webp` (plus lossless `assets/sprites/spr_ahao_cheerful.png`)
- provider: `APIMart`
- model: `gpt-image-2.6-sunburst`
- taskId: `task_01M8XEXBNM7NDFQD7Q19E2SRYC`
- referenceImages: `none` (unslop candid 1990s Taipei mid-action redesign, zero camera grin, zero uniform palette)
- params: `size=1:1, resolution=1k, quality=medium, complexity=high, background=transparent, output_format=png`
- costUsd: `0.036292`
- elapsedSec: `28.4`
- outputSpec: `768x768 RGBA (pureAlpha=44.2%, webp=110.0KB, png=665.8KB)`
- verdict: `accepted`
- notes: `Unslopped candid 1990s Taipei film-still redesign of spr_ahao_cheerful: off-camera gaze, authentic everyday props, non-uniform wardrobe, zero customer-service grin.`
- prompt:
```text
Classic 1990s-2010s Japanese theatrical hand-drawn anime character cel (Studio Ghibli cel-animation aesthetic), crisp organic hand-inked dark warm-charcoal outlines (#2B2624) with clean two-tone cel-shading and fresh morning daylight rim highlights. Isolated character sprite only, pure empty transparent alpha background.

Format & Layout: 1:1 square centered waist-up character sprite cutout, clean generous margin around head and shoulders, isolated solely on a pure transparent background with NO background scenery, NO counter, NO room, NO sky, NO floor shadow.
Subject: Brother A-Hao (阿豪), an authentic laid-back 1990s Taiwanese university student in his early 20s from a nostalgic Taipei street film: slightly tousled medium-short dark-brown hair with natural airy bangs, honest boyish everyday features (NOT overly glossy anime idol), NO glasses. Wearing a washed faded-burgundy cotton crewneck t-shirt under an unbuttoned worn stone-grey chambray overshirt, with the wide strap of a faded olive canvas messenger bag slung across his chest.
Expression & Pose: Candid relaxed off-camera glance with easygoing slightly sleepy dark eyes and a faint natural closed-mouth half-smile (strictly NOT posing stiffly for the camera, NO exaggerated grin).
Body Pose: Casual slouching waist-up three-quarter posture, flush waist-up bottom edge.
Props & Details: Tucking a scuffed matte-black Taipei half-shell scooter helmet casually under his left arm while his right hand holds the thin classic red-and-white striped Taiwanese plastic bag sling carrying a clear iced amber tea cup with a straw (strictly ZERO text, ZERO logos on cup or bag).
Constraints: Clean isolated character cutout on pure transparent background, zero cast floor shadow, zero text, zero letters, zero watermarks.
```

### Run `2026-12-03-07..13` (Scene Wave — `indie_manga_komorebi` + Night-Market Chiaroscuro Batch)
- assetIds:
  - `scene_vintage_tea_drygoods` -> `assets/scenes/vintage-tea-drygoods-16x9.webp` (`1024x576`)
  - `scene_ch1_opening_master` -> `assets/scenes/ch1-boba-shop-opening-16x9.webp` (`1024x576`)
  - `scene_ch2_snack_lane_master` -> `assets/scenes/ch2-snack-lane-16x9.webp` (`1024x578`, redesigned outdoor striped-awning diagonal perspective)
  - `scene_ch3_scooter_run_master` -> `assets/scenes/ch3-scooter-run-16x9.webp` (`1024x576`)
  - `scene_night_market_lamb_stall` -> `assets/scenes/night-market-lamb-stall-16x9.webp` (`1024x576`, painterly chiaroscuro study)
  - `scene_alley_bbq_twilight` -> `assets/scenes/alley-bbq-twilight-16x9.webp` (`1024x576`, Taiwanese twilight sidewalk charcoal BBQ)
  - `scene_banyan_chess_corner` -> `assets/scenes/banyan-chess-corner-16x9.webp` (`1024x576`, blue-white-red tarp banyan chess table)
- provider: `User-run external generator (pure-text prompts authored in repo)`
- referenceImages: `none` (text-only `indie_manga_komorebi` and painterly chiaroscuro prompts; zero cross-image bleed)
- params: `aspectRatio=16:9, format=webp (quality=92, method=6), native 1k resolution (no fake upscaling)`
- verdict: `accepted`
- notes: `All 6 empty background scenes follow anti-slop 1990s Taipei neighborhood realism (zero people, zero readable text/gibberish, distinct spatial layouts per chapter, open center staging for transparent 768x768 character cutouts). Night-market lamb stall saved as atmospheric painterly study.`

### Run `2026-12-03-14`
- assetId: `scene_fruit_market_stall`
- targetPath: `assets/scenes/fruit-market-stall-16x9.webp`
- provider: `APIMart`
- model: `gpt-image-2.6-sunburst`
- taskId: `task_01M8Z4TGS72XMKSVB3N5SVGF1C`
- referenceImages: `none` (text-only `indie_manga_komorebi` empty background)
- params: `size=16:9, resolution=1k, quality=medium, complexity=high, background=auto, output_format=png, moderation=low`
- costUsd: `0.024444`
- elapsedSec: `38.4`
- outputSpec: `1536x864 RGB WebP (quality=92, method=6)`
- verdict: `accepted`
- notes: `Sister Hsiu-Chin (秀琴姐) morning fruit market stall empty 16x9 background: wax apples, mangoes, guavas, foam-netted sugar apples, bananas, red hanging spring scale, red-white plastic bag roll, zero people, zero text.`

### Run `2026-12-03-15`
- assetId: `scene_daan_corner_florist`
- targetPath: `assets/scenes/daan-corner-florist-16x9.webp`
- provider: `APIMart`
- model: `gpt-image-2.6-sunburst`
- taskId: `task_01M8Z4THX64WXHXSFHPBDSANK8`
- referenceImages: `none` (text-only `indie_manga_komorebi` empty background)
- params: `size=16:9, resolution=1k, quality=medium, complexity=high, background=auto, output_format=png, moderation=low`
- costUsd: `0.024468`
- elapsedSec: `44.4`
- outputSpec: `1536x864 RGB WebP (quality=92, method=6)`
- verdict: `accepted`
- notes: `Ya-Ting (雅婷) Da'an corner florist storefront empty 16x9 background: galvanized buckets of jasmine, eucalyptus, chamomile, freesia, peach roses, kraft paper and shears on wooden stool, banyan tree, bougainvillea wall, pastel bicycle, zero people, zero text.`

### Run `2026-12-03-16..18` (Wave 2 A-Ming Transparent Emotion Sheet — Delta Lock)
- assetIds:
  - `spr_aming_shy` -> `assets/sprites/spr_aming_shy.{webp,png}` (`768x768 RGBA`, `pureAlpha=47.8%`, `task_01M8ZKP6D5KCRHDR1F32246QAE`, `costUsd=0.042402`, `40.6s`)
  - `spr_aming_curious` -> `assets/sprites/spr_aming_curious.{webp,png}` (`768x768 RGBA`, `pureAlpha=34.8%`, `task_01M8ZKP7X8PE3RVTTHS2BSSH8J`, `costUsd=0.042458`, `59.0s`)
  - `spr_aming_celebrate` -> `assets/sprites/spr_aming_celebrate.{webp,png}` (`768x768 RGBA`, `pureAlpha=46.8%`, `task_01M8ZKP9Q7ZRWFMHWC4V38XDBD`, `costUsd=0.042386`, `78.6s`)
- provider: `APIMart`
- model: `gpt-image-2.6-sunburst`
- referenceImages: `assets/sprites/spr_aming_cheerful.png` (Delta Lock face/hair/gingham-shirt identity lock)
- params: `size=1:1, resolution=1k, quality=medium, complexity=high, background=transparent, output_format=png, moderation=low`
- totalCostUsd: `0.127246`
- verdict: `accepted`
- notes: `Completes all 4 Wave 2 A-Ming transparent RGBA emotion sprites (cheerful, shy, curious, celebrate). Zero text on notebook, clean alpha channel, 100% consistent 1990s Ghibli linework and gingham shirt.`

### Run `2026-12-03-19..22` (Wave 2 Neighbor Reaction Sprites, Delta Lock)
- assetIds: `spr_auntie_encourage` (task_01M8ZMGZ9DVKY1QD1JVX5PZBXV, 0.042306, 39.4s, pureAlpha 46.6%), `spr_auntie_proud` (task_01M8ZMH02M9F6WKE213Q6FEA82, 0.04231, 51.7s, 46.1%), `spr_uncle_encourage` (task_01M8ZMH1SJQEMM5GF9D6Z0M13T, 0.042314, 62.7s, 44.8%), `spr_uncle_proud` (task_01M8ZMH3EZF5M7F0CEP81278R6, 0.042294, 75.7s, 41.5%)
- provider: `APIMart`, model: `gpt-image-2.6-sunburst`
- referenceImages: `assets/sprites/spr_auntie_open.png`, `assets/sprites/spr_uncle_open.png` (identity lock)
- params: `size=1:1, resolution=1k, quality=medium, complexity=high, background=transparent, output_format=png`
- totalCostUsd: `0.169224`
- verdict: `accepted`
- notes: `Wired into CompanionPostcard and ChapterStoryView: correct answer shows proud, wrong answer shows encourage, idle keeps open pose. Zero text, clean alpha.`
