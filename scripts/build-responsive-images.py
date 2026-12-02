"""
Scalable responsive image pipeline for Bobamama.

Exports HiDPI AVIF + WebP + 1280x720 JPEG fallback from lossless masters without
ever artificially upscaling low-resolution sources, and writes a typed JSON
manifest consumed by <ResponsivePicture />.

Usage:
  python scripts/build-responsive-images.py --map bobamama-shop-hero=path/to/master.png ...
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from PIL import Image, ImageOps, features

ROOT = Path(__file__).resolve().parent.parent
ASSETS_DIR = ROOT / "assets"
MANIFEST_OUT = ROOT / "src" / "lib" / "image-manifest.json"
MAX_HD_WIDTH = 2560


def export_scene(asset_id: str, master_path: Path) -> dict:
    im = Image.open(master_path).convert("RGB")
    src_w, src_h = im.size

    # Cap HD at native resolution (never artificially upscale) and <= 2560px wide
    if src_w > MAX_HD_WIDTH:
        hd_w = MAX_HD_WIDTH
        hd_h = round(src_h * (MAX_HD_WIDTH / src_w))
        hd_im = im.resize((hd_w, hd_h), Image.Resampling.LANCZOS)
    else:
        hd_w, hd_h = src_w, src_h
        hd_im = im

    # Standard 1x 1280x720 (exact 16:9 for legacy fallback & unit-test contract)
    im_1x = ImageOps.fit(im, (1280, 720), method=Image.Resampling.LANCZOS)

    has_avif = features.check("avif")
    has_webp = features.check("webp")

    jpg_path = ASSETS_DIR / f"{asset_id}.jpg"
    im_1x.save(jpg_path, format="JPEG", quality=88, optimize=True, progressive=True)

    entry: dict = {
        "id": asset_id,
        "width": 1280,
        "height": 720,
        "hdWidth": hd_w,
        "hdHeight": hd_h,
        "jpg": f"/assets/{asset_id}.jpg",
        "webp": [],
        "avif": [],
    }

    if has_webp:
        w1 = ASSETS_DIR / f"{asset_id}-1x.webp"
        wh = ASSETS_DIR / f"{asset_id}-hd.webp"
        im_1x.save(w1, format="WEBP", quality=90, method=6)
        hd_im.save(wh, format="WEBP", quality=92, method=6)
        entry["webp"] = [
            {"src": f"/assets/{w1.name}", "w": 1280},
            {"src": f"/assets/{wh.name}", "w": hd_w},
        ]

    if has_avif:
        a1 = ASSETS_DIR / f"{asset_id}-1x.avif"
        ah = ASSETS_DIR / f"{asset_id}-hd.avif"
        im_1x.save(a1, format="AVIF", quality=64, speed=6)
        hd_im.save(ah, format="AVIF", quality=68, speed=6)
        entry["avif"] = [
            {"src": f"/assets/{a1.name}", "w": 1280},
            {"src": f"/assets/{ah.name}", "w": hd_w},
        ]

    print(
        f"{asset_id}: native={hd_w}x{hd_h} | "
        f"hd.avif={(ASSETS_DIR / f'{asset_id}-hd.avif').stat().st_size / 1024:.1f}KB | "
        f"hd.webp={(ASSETS_DIR / f'{asset_id}-hd.webp').stat().st_size / 1024:.1f}KB | "
        f"1x.jpg={jpg_path.stat().st_size / 1024:.1f}KB"
    )
    return entry


def main() -> None:
    parser = argparse.ArgumentParser(description="Build responsive AVIF/WebP/JPEG assets.")
    parser.add_argument(
        "--map",
        nargs="+",
        required=True,
        help="Pairs of asset_id=master_file_path",
    )
    args = parser.parse_args()

    existing: dict = {}
    if MANIFEST_OUT.exists():
        existing = json.loads(MANIFEST_OUT.read_text(encoding="utf-8"))

    for pair in args.map:
        asset_id, raw_path = pair.split("=", 1)
        master_path = Path(raw_path)
        if not master_path.exists():
            raise FileNotFoundError(f"Master file not found: {master_path}")
        existing[asset_id] = export_scene(asset_id, master_path)

    MANIFEST_OUT.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST_OUT.write_text(json.dumps(existing, indent=2) + "\n", encoding="utf-8")
    print(f"Updated manifest -> {MANIFEST_OUT}")


if __name__ == "__main__":
    main()
