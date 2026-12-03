#!/usr/bin/env python3
"""
Local free SOTA background removal CLI for Bobamama visual assets.
Defaults to BiRefNet (`birefnet-general`, MIT license, commercial-safe) via `rembg`.

Examples:
  python scripts/remove-bg.py assets/cards --out-dir assets/cards/cutouts
  python scripts/remove-bg.py assets/cards/card_bobamama.webp --out-dir assets/cards/cutouts
  python scripts/remove-bg.py assets/cards/card_uncle.webp --model birefnet-general --suffix _cutout
"""

from __future__ import annotations

import argparse
import sys
import time
from pathlib import Path
from PIL import Image

SUPPORTED_EXTS = {".png", ".webp", ".jpg", ".jpeg"}


def collect_inputs(target: Path) -> list[Path]:
    if target.is_file():
        return [target]
    if target.is_dir():
        return sorted(
            p for p in target.iterdir()
            if p.is_file() and p.suffix.lower() in SUPPORTED_EXTS
        )
    raise FileNotFoundError(f"Input path does not exist: {target}")


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Remove backgrounds locally using rembg + BiRefNet (MIT, free)."
    )
    parser.add_argument("input", type=Path, help="Input image file or directory")
    parser.add_argument(
        "--out-dir",
        type=Path,
        default=None,
        help="Output directory (defaults to <input_dir>/cutouts)",
    )
    parser.add_argument(
        "--model",
        default="birefnet-general",
        help="rembg model name (default: birefnet-general, MIT license)",
    )
    parser.add_argument(
        "--suffix",
        default="_cutout",
        help="Filename suffix before extension (default: _cutout)",
    )
    parser.add_argument(
        "--webp-quality",
        type=int,
        default=90,
        help="WebP compression quality 1-100 (default: 90)",
    )
    parser.add_argument(
        "--no-post-process",
        action="store_true",
        help="Disable rembg mask morphological post-processing",
    )
    args = parser.parse_args()

    try:
        from rembg import new_session, remove
    except ImportError:
        print(
            "ERROR: rembg is not installed. Run: pip install rembg onnxruntime Pillow",
            file=sys.stderr,
        )
        return 1

    inputs = collect_inputs(args.input)
    if not inputs:
        print(f"No supported images found in {args.input}", file=sys.stderr)
        return 1

    base_dir = args.input.parent if args.input.is_file() else args.input
    out_dir = args.out_dir or (base_dir / "cutouts")
    out_dir.mkdir(parents=True, exist_ok=True)

    t0 = time.time()
    print(f"Loading rembg model '{args.model}'...", flush=True)
    session = new_session(args.model)
    print(f"Model ready in {time.time() - t0:.1f}s ({len(inputs)} image(s))", flush=True)

    for src in inputs:
        t1 = time.time()
        im = Image.open(src).convert("RGBA")
        out = remove(im, session=session, post_process_mask=not args.no_post_process)
        out_png = out_dir / f"{src.stem}{args.suffix}.png"
        out_webp = out_dir / f"{src.stem}{args.suffix}.webp"
        out.save(out_png, format="PNG", optimize=True)
        out.save(out_webp, format="WEBP", quality=args.webp_quality, method=6)
        alpha_vals = list(out.getchannel("A").get_flattened_data())
        pure_alpha_pct = round(
            100.0 * sum(1 for a in alpha_vals if a == 0) / len(alpha_vals), 1
        )
        print(
            f"OK {src.name} -> {out_webp.name} + {out_png.name} "
            f"({out.size[0]}x{out.size[1]}, alpha={pure_alpha_pct}%, "
            f"webp={out_webp.stat().st_size / 1024:.1f}KB, "
            f"png={out_png.stat().st_size / 1024:.1f}KB, {time.time() - t1:.1f}s)",
            flush=True,
        )

    print(f"DONE: {len(inputs)} image(s) processed in {time.time() - t0:.1f}s", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
