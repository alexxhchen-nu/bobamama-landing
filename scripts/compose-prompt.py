#!/usr/bin/env python3
"""
Bobamama Universal Modular Visual Prompt Composer (v2).

100% data-driven from docs/assets/prompt-blocks.json: add any new style,
character, layout, camera, lighting, palette, or custom slot in JSON (or
inline via --set) without editing this script. Never makes paid API calls.

Examples:
  python scripts/compose-prompt.py --list
  python scripts/compose-prompt.py --profile bobamama_card --slot expression=proud
  python scripts/compose-prompt.py --slot style=indie_watercolor_summer --slot subject=grandma,aming --slot background=boba_counter --slot layout=card_2x3 --ref none
  python scripts/compose-prompt.py --profile bobamama_scene_16x9 --set weather="gentle Taipei afternoon drizzle" --param resolution=2k --param background=transparent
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


def parse_kv(items: list[str] | None) -> list[tuple[str, str]]:
    out: list[tuple[str, str]] = []
    for raw in items or []:
        if "=" not in raw:
            raise ValueError(f"Expected key=value, got: {raw!r}")
        k, v = raw.split("=", 1)
        out.append((k.strip(), v.strip()))
    return out


def coerce_param(val: str):
    low = val.lower()
    if low == "true":
        return True
    if low == "false":
        return False
    if val.isdigit():
        return int(val)
    return val


def resolve_slot_entry(blocks: dict, slot_name: str, preset_csv: str) -> tuple[str, list[str], str | None]:
    slot_dict = blocks["slots"].get(slot_name)
    if slot_dict is None:
        valid = ", ".join(blocks["slots"].keys())
        raise ValueError(f"Unknown slot '{slot_name}'. Defined slots: {valid} (or use --set {slot_name}=\"...\")")
    texts: list[str] = []
    refs: list[str] = []
    ratio: str | None = None
    for key in [k.strip() for k in preset_csv.split(",") if k.strip()]:
        if key not in slot_dict:
            valid = ", ".join(slot_dict.keys())
            raise ValueError(f"Unknown preset '{key}' for slot '{slot_name}'. Valid: {valid}")
        val = slot_dict[key]
        if isinstance(val, dict):
            if val.get("text"):
                texts.append(val["text"])
            if val.get("defaultRef"):
                refs.append(val["defaultRef"])
            if val.get("aspectRatio"):
                ratio = val["aspectRatio"]
        elif isinstance(val, str) and val:
            texts.append(val)
    return " ".join(texts), refs, ratio


def compose(
    blocks: dict,
    selected_slots: dict[str, str],
    raw_overrides: dict[str, str],
    omitted: set[str],
) -> tuple[str, list[str], str | None]:
    ordered_keys = list(blocks.get("slotOrder", []))
    for k in list(selected_slots.keys()) + list(raw_overrides.keys()):
        if k not in ordered_keys:
            ordered_keys.append(k)

    labels = blocks.get("slotLabels", {})
    lines: list[str] = []
    auto_refs: list[str] = []
    inferred_ratio: str | None = None

    for key in ordered_keys:
        if key in omitted:
            continue
        text = ""
        if key in raw_overrides:
            text = raw_overrides[key]
        elif key in selected_slots:
            text, refs, ratio = resolve_slot_entry(blocks, key, selected_slots[key])
            auto_refs.extend(refs)
            if ratio:
                inferred_ratio = ratio
        if not text:
            continue
        label = labels.get(key, key.replace("_", " ").title())
        lines.append(f"{label}: {text}" if label else text)

    return "\n".join(lines), auto_refs, inferred_ratio


def format_log_block(
    provider: str,
    model: str,
    params: dict,
    asset_id: str,
    prompt: str,
    refs: list[str],
    output_path: str,
) -> str:
    today = dt.date.today().isoformat()
    indented_prompt = "\n".join(f"    {line}" if line else "" for line in prompt.splitlines())
    ref_yaml = "\n".join(f"    - {r}" for r in refs) if refs else "    []"
    param_lines = []
    for k, v in params.items():
        rendered = str(v).lower() if isinstance(v, bool) else str(v)
        param_lines.append(f"    {k}: {rendered}")
    params_yaml = "\n".join(param_lines)
    return (
        f"- runId: PENDING-{asset_id}\n"
        f"  assetId: {asset_id}\n"
        f"  status: draft\n"
        f"  date: {today}\n"
        f"  provider: {provider}\n"
        f"  model: {model}\n"
        f"  params:\n"
        f"{params_yaml}\n"
        f"  referenceImages:\n"
        f"{ref_yaml}\n"
        f"  prompt: |\n"
        f"{indented_prompt}\n"
        f"  postProcessing: TBD\n"
        f"  outputFiles:\n"
        f"    - {output_path}\n"
        f"  notes: Composed via scripts/compose-prompt.py (v2 universal schema)\n"
    )


def main() -> None:
    blocks = load_blocks()
    parser = argparse.ArgumentParser(description="Universal modular prompt composer for Bobamama (v2).")
    parser.add_argument("--list", action="store_true", help="List profiles, slots, and preset keys.")
    parser.add_argument("--profile", choices=sorted(blocks.get("profiles", {}).keys()), help="Starter profile.")
    parser.add_argument("--slot", action="append", help="Preset slot key=preset[,preset2] (repeatable).")
    parser.add_argument("--set", dest="raw_set", action="append", help="Ad-hoc free-text slot key=text (repeatable).")
    parser.add_argument("--omit", action="append", help="Remove a slot inherited from profile (repeatable).")
    parser.add_argument("--ref", action="append", help="Reference image path, 'auto', or 'none' (repeatable).")
    parser.add_argument("--param", action="append", help="Override generation param key=val (repeatable).")
    # Backward-compatible v1 shorthand flags
    parser.add_argument("--char", help="Shorthand for --slot subject=<val>.")
    parser.add_argument("--expr", help="Shorthand for --slot expression=<val>.")
    parser.add_argument("--prop", help="Shorthand for --slot prop=<val>.")
    parser.add_argument("--bg", help="Shorthand for --slot background=<val>.")
    parser.add_argument("--frame", help="Shorthand for --slot layout=<val>.")
    parser.add_argument("--asset-id", default="custom_asset", help="Asset ID for --log block.")
    parser.add_argument("--out", default="assets/TBD.webp", help="Expected output path for --log block.")
    parser.add_argument("--log", action="store_true", help="Append draft YAML block to docs/assets/GENERATION-LOG.md.")
    args = parser.parse_args()

    if args.list:
        print("=== PROFILES ===")
        for name, cfg in blocks.get("profiles", {}).items():
            print(f"  {name}: {cfg.get('description', '')}")
        print("\n=== SLOTS (in assembly order) ===")
        for slot_name in blocks.get("slotOrder", []):
            keys = ", ".join(blocks["slots"].get(slot_name, {}).keys())
            print(f"  {slot_name}: {keys}")
        return

    selected_slots: dict[str, str] = {}
    params: dict = dict(blocks["defaultParams"])
    provider = blocks["defaultProvider"]
    model = blocks["defaultModel"]

    if args.profile:
        prof = blocks["profiles"][args.profile]
        selected_slots.update(prof.get("slots", {}))
        params.update(prof.get("params", {}))

    # Apply backward-compatible shorthand flags
    for flag_val, slot_name in (
        (args.char, "subject"),
        (args.expr, "expression"),
        (args.prop, "prop"),
        (args.bg, "background"),
        (args.frame, "layout"),
    ):
        if flag_val:
            if flag_val == "none":
                selected_slots.pop(slot_name, None)
            else:
                selected_slots[slot_name] = flag_val

    for k, v in parse_kv(args.slot):
        selected_slots[k] = v

    raw_overrides = dict(parse_kv(args.raw_set))
    omitted = set(args.omit or [])

    # Default style if user used shorthand without --profile
    if "style" not in selected_slots and "style" not in raw_overrides and "style" not in omitted:
        selected_slots["style"] = "ghibli_nicker_v03"

    # Resolve references before composing so ref_mode=none when no ref is attached
    prompt_preview, auto_refs, inferred_ratio = compose(blocks, selected_slots, raw_overrides, omitted)

    if args.ref:
        if "none" in args.ref:
            refs: list[str] = []
        else:
            refs = []
            for r in args.ref:
                if r == "auto":
                    refs.extend(auto_refs)
                else:
                    refs.append(r)
    else:
        refs = auto_refs if selected_slots.get("ref_mode") not in (None, "none") else []

    if not refs and selected_slots.get("ref_mode") in ("identity_lock", "character_only", "style_only"):
        omitted.add("ref_mode")
        prompt_preview, _, _ = compose(blocks, selected_slots, raw_overrides, omitted)

    if inferred_ratio and params.get("aspectRatio") == "auto":
        params["aspectRatio"] = inferred_ratio

    for k, v in parse_kv(args.param):
        if k == "provider":
            provider = v
        elif k == "model":
            model = v
        else:
            params[k] = coerce_param(v)

    print("=== GENERATION SETTINGS ===")
    print(f"Provider : {provider}")
    print(f"Model    : {model}")
    print(f"Params   : " + " | ".join(f"{k}={v}" for k, v in params.items()))
    print(f"Ref Image: {', '.join(refs) if refs else 'none'}")
    print("\n=== PROMPT ===\n")
    print(prompt_preview)

    if args.log:
        block = format_log_block(provider, model, params, args.asset_id, prompt_preview, refs, args.out)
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
