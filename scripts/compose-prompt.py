#!/usr/bin/env python3
"""
Bobamama 6-Slot Modular Visual Prompt Composer.

Assembles repeatable prompts from docs/assets/prompt-blocks.json without
making any network or paid API calls. Optionally appends a ready-to-fill
YAML provenance entry to docs/assets/GENERATION-LOG.md.

Usage:
  python scripts/compose-prompt.py --list
  python scripts/compose-prompt.py --char grandma --expr proud --prop counter_hands --bg boba_counter --frame card_2x3
  python scripts/compose-prompt.py --char grandma --expr proud --prop counter_hands --bg boba_counter --frame card_2x3 --asset-id spr_bobamama_proud --log
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BLOCKS_PATH = ROOT / "docs" / "assets" / "prompt-blocks.json"
LOG_PATH = ROOT / "docs" / "assets" / "GENERATION-LOG.md"


def load_blocks() -> dict:
    return json.loads(BLOCKS_PATH.read_text(encoding="utf-8"))


def compose_prompt(
    blocks: dict,
    char_key: str,
    expr_key: str,
    prop_key: str,
    bg_key: str,
    frame_key: str,
    use_delta_lock: bool,
    extra: str | None,
) -> tuple[str, dict]:
    frame = blocks["frames"][frame_key]
    char = blocks["characters"][char_key]
    expr = blocks["expressions"][expr_key]
    prop = blocks["props"][prop_key]
    bg = blocks["backgrounds"][bg_key]

    parts: list[str] = []
    if use_delta_lock:
        parts.append(blocks["deltaLockTemplate"])
    parts.append(blocks["styleAnchor"])
    parts.append("")
    parts.append(frame["description"])
    parts.append(f"Subject: {char['description']}")
    parts.append(f"Expression & Pose: {expr}")
    if prop_key != "none":
        parts.append(f"Props & Details: {prop}")
    parts.append(f"Background: {bg}")
    if extra:
        parts.append(f"Extra Detail: {extra.strip()}")

    meta = {
        "aspectRatio": frame["aspectRatio"],
        "defaultRef": char["defaultRef"],
        "charLabel": char["label"],
    }
    return "\n".join(parts), meta


def format_log_block(
    blocks: dict,
    asset_id: str,
    prompt: str,
    aspect_ratio: str,
    ref_path: str | None,
    output_path: str,
) -> str:
    today = dt.date.today().isoformat()
    dp = blocks["defaultParams"]
    indented_prompt = "\n".join(f"    {line}" if line else "" for line in prompt.splitlines())
    ref_yaml = f"    - {ref_path}" if ref_path else "    []"
    return (
        f"- runId: PENDING-{asset_id}\n"
        f"  assetId: {asset_id}\n"
        f"  status: draft\n"
        f"  date: {today}\n"
        f"  provider: {blocks['defaultProvider']}\n"
        f"  model: {blocks['defaultModel']}\n"
        f"  params:\n"
        f"    resolution: {dp['resolution']}\n"
        f"    aspectRatio: {aspect_ratio}\n"
        f"    outputFormat: {dp['outputFormat']}\n"
        f"    background: {dp['background']}\n"
        f"    moderationLevel: {dp['moderationLevel']}\n"
        f"    imageCount: {dp['imageCount']}\n"
        f"    quality: {dp['quality']}\n"
        f"    planningStrength: {dp['planningStrength']}\n"
        f"    annotationLayer: {dp['annotationLayer']}\n"
        f"    contentModeration: {str(dp['contentModeration']).lower()}\n"
        f"    officialChannelFallback: {str(dp['officialChannelFallback']).lower()}\n"
        f"  referenceImages:\n"
        f"{ref_yaml}\n"
        f"  prompt: |\n"
        f"{indented_prompt}\n"
        f"  postProcessing: TBD\n"
        f"  outputFiles:\n"
        f"    - {output_path}\n"
        f"  notes: Composed via scripts/compose-prompt.py\n"
    )


def main() -> None:
    blocks = load_blocks()
    parser = argparse.ArgumentParser(description="Compose a repeatable Bobamama 6-slot visual prompt.")
    parser.add_argument("--list", action="store_true", help="List all available block keys and exit.")
    parser.add_argument("--char", choices=sorted(blocks["characters"].keys()), help="Character key.")
    parser.add_argument("--expr", choices=sorted(blocks["expressions"].keys()), default="warm", help="Expression key.")
    parser.add_argument("--prop", choices=sorted(blocks["props"].keys()), default="counter_hands", help="Prop key.")
    parser.add_argument("--bg", choices=sorted(blocks["backgrounds"].keys()), default="boba_counter", help="Background key.")
    parser.add_argument("--frame", choices=sorted(blocks["frames"].keys()), default="card_2x3", help="Frame key.")
    parser.add_argument("--ref", help="Override reference image path (defaults to character canonical card). Use 'none' for no ref.")
    parser.add_argument("--no-delta-lock", action="store_true", help="Omit the reference-image delta lock line.")
    parser.add_argument("--extra", help="Optional one-line extra detail.")
    parser.add_argument("--asset-id", default="custom_asset", help="Asset ID for --log block.")
    parser.add_argument("--out", default="assets/TBD.webp", help="Expected output path for --log block.")
    parser.add_argument("--log", action="store_true", help="Append a draft YAML block to docs/assets/GENERATION-LOG.md.")
    args = parser.parse_args()

    if args.list:
        for section in ("frames", "characters", "expressions", "props", "backgrounds"):
            print(f"{section}: {', '.join(blocks[section].keys())}")
        return

    if not args.char:
        parser.error("--char is required unless --list is set.")

    ref_path = None if args.ref == "none" else (args.ref or blocks["characters"][args.char]["defaultRef"])
    use_delta = bool(ref_path) and not args.no_delta_lock

    prompt, meta = compose_prompt(
        blocks,
        char_key=args.char,
        expr_key=args.expr,
        prop_key=args.prop,
        bg_key=args.bg,
        frame_key=args.frame,
        use_delta_lock=use_delta,
        extra=args.extra,
    )

    print("=== APIMART SETTINGS ===")
    print(f"Provider : {blocks['defaultProvider']}")
    print(f"Model    : {blocks['defaultModel']}")
    print(f"Ratio    : {meta['aspectRatio']} | Resolution: {blocks['defaultParams']['resolution']} | Quality: {blocks['defaultParams']['quality']} | Planning: {blocks['defaultParams']['planningStrength']}")
    print(f"Ref Image: {ref_path or 'none'}")
    print("\n=== PROMPT ===\n")
    print(prompt)

    if args.log:
        block = format_log_block(blocks, args.asset_id, prompt, meta["aspectRatio"], ref_path, args.out)
        existing = LOG_PATH.read_text(encoding="utf-8")
        marker = "\n```"
        idx = existing.rfind(marker)
        if idx != -1:
            updated = existing[:idx] + "\n\n" + block.rstrip() + existing[idx:]
        else:
            updated = existing + "\n```yaml\n" + block + "```\n"
        LOG_PATH.write_text(updated, encoding="utf-8")
        print(f"\nAppended draft run block for {args.asset_id} -> {LOG_PATH}")


if __name__ == "__main__":
    main()
