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
