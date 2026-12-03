#!/usr/bin/env python3
"""Master raw Taiwanese Hokkien human recordings into Bobamama delivery assets.

Specs (from docs/assets/AUDIO-PRODUCTION-SPEC.md):
  - Mono, 48 kHz
  - Integrated loudness: -16 LUFS, True Peak <= -1.0 dBTP (ITU-R BS.1770-4)
  - Trim excessive silence while preserving ~100 ms natural breath padding
  - Output formats: OGG/Opus (96 kbps) + MP3 fallback (128 kbps CBR)
  - Refresh src/lib/speech-manifest.json with mastered clip paths & durations

Usage:
  python scripts/master-speech-audio.py <raw_audio_dir>
  python scripts/master-speech-audio.py <raw_audio_dir> --dry-run
  python scripts/master-speech-audio.py --scan-only
"""

from __future__ import annotations

import argparse
import datetime
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SPEECH_OUT_DIR = ROOT / "assets" / "audio" / "speech"
SPEECH_MANIFEST_PATH = ROOT / "src" / "lib" / "speech-manifest.json"
ASSET_MANIFEST_PATH = ROOT / "assets" / "asset-manifest.json"

SUPPORTED_INPUT_EXTS = {".wav", ".m4a", ".mp3", ".flac", ".ogg", ".aac", ".aif", ".aiff"}
CANONICAL_ID_RE = re.compile(r"^aud_[a-z0-9_]+$")


def load_registered_audio_ids() -> set[str]:
    if not ASSET_MANIFEST_PATH.exists():
        return set()
    data = json.loads(ASSET_MANIFEST_PATH.read_text(encoding="utf-8"))
    return {
        entry["id"]
        for entry in data.get("assets", [])
        if isinstance(entry.get("id"), str) and entry["id"].startswith("aud_")
    }


def require_binary(name: str) -> str:
    found = shutil.which(name)
    if not found:
        raise RuntimeError(
            f"Required binary '{name}' not found on PATH. Install ffmpeg (which includes ffprobe) first."
        )
    return found


def probe_duration_ms(ffprobe_bin: str, media_path: Path) -> int | None:
    cmd = [
        ffprobe_bin,
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        str(media_path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        return None
    try:
        seconds = float(res.stdout.strip())
        return max(1, int(round(seconds * 1000)))
    except ValueError:
        return None


def measure_loudnorm(ffmpeg_bin: str, src: Path, base_filter: str) -> dict[str, str] | None:
    cmd = [
        ffmpeg_bin,
        "-hide_banner",
        "-y",
        "-i",
        str(src),
        "-af",
        f"{base_filter},loudnorm=I=-16:TP=-1.0:LRA=11:print_format=json",
        "-f",
        "null",
        "-",
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        return None
    match = re.search(r"\{\s*\"input_i\"[\s\S]*?\}", res.stderr)
    if not match:
        return None
    try:
        return json.loads(match.group(0))
    except json.JSONDecodeError:
        return None


def master_single_clip(ffmpeg_bin: str, src: Path, audio_id: str, dry_run: bool) -> tuple[Path, Path]:
    ogg_out = SPEECH_OUT_DIR / f"{audio_id}.ogg"
    mp3_out = SPEECH_OUT_DIR / f"{audio_id}.mp3"

    # Light high-pass rumble cleanup + gentle silence trim + 100ms head/tail breath pad
    base_filter = (
        "highpass=f=70,"
        "silenceremove=start_periods=1:start_duration=0.05:start_threshold=-45dB,"
        "areverse,"
        "silenceremove=start_periods=1:start_duration=0.05:start_threshold=-45dB,"
        "areverse,"
        "adelay=100|100,"
        "apad=pad_dur=0.10"
    )

    if dry_run:
        print(f"[dry-run] {src.name} -> {ogg_out.relative_to(ROOT)} + {mp3_out.relative_to(ROOT)}")
        return ogg_out, mp3_out

    SPEECH_OUT_DIR.mkdir(parents=True, exist_ok=True)
    stats = measure_loudnorm(ffmpeg_bin, src, base_filter)
    if stats and all(
        k in stats for k in ("input_i", "input_tp", "input_lra", "input_thresh", "target_offset")
    ):
        norm_filter = (
            f"loudnorm=I=-16:TP=-1.0:LRA=11:linear=true:"
            f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
            f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
            f"offset={stats['target_offset']}"
        )
    else:
        norm_filter = "loudnorm=I=-16:TP=-1.0:LRA=11"

    full_filter = f"{base_filter},{norm_filter}"

    # 1) OGG/Opus primary web asset (96 kbps, 48 kHz mono)
    ogg_cmd = [
        ffmpeg_bin,
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-i",
        str(src),
        "-ac",
        "1",
        "-ar",
        "48000",
        "-af",
        full_filter,
        "-c:a",
        "libopus",
        "-b:a",
        "96k",
        str(ogg_out),
    ]
    subprocess.run(ogg_cmd, check=True)

    # 2) MP3 fallback for Safari/iOS (128 kbps CBR, 48 kHz mono)
    mp3_cmd = [
        ffmpeg_bin,
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-i",
        str(src),
        "-ac",
        "1",
        "-ar",
        "48000",
        "-af",
        full_filter,
        "-c:a",
        "libmp3lame",
        "-b:a",
        "128k",
        str(mp3_out),
    ]
    subprocess.run(mp3_cmd, check=True)

    print(f"[ok] {audio_id}: wrote {ogg_out.name} and {mp3_out.name}")
    return ogg_out, mp3_out


def rebuild_speech_manifest(ffprobe_bin: str | None, dry_run: bool) -> dict:
    available: dict[str, dict[str, object]] = {}
    if SPEECH_OUT_DIR.exists():
        clip_ids = sorted(
            {
                p.stem
                for p in SPEECH_OUT_DIR.iterdir()
                if p.is_file() and p.suffix.lower() in {".ogg", ".mp3"} and CANONICAL_ID_RE.match(p.stem)
            }
        )
        for audio_id in clip_ids:
            ogg_file = SPEECH_OUT_DIR / f"{audio_id}.ogg"
            mp3_file = SPEECH_OUT_DIR / f"{audio_id}.mp3"
            entry: dict[str, object] = {}
            if ogg_file.exists():
                entry["ogg"] = f"/assets/audio/speech/{audio_id}.ogg"
            if mp3_file.exists():
                entry["mp3"] = f"/assets/audio/speech/{audio_id}.mp3"
            probe_target = ogg_file if ogg_file.exists() else mp3_file
            if ffprobe_bin and probe_target.exists():
                dur = probe_duration_ms(ffprobe_bin, probe_target)
                if dur is not None:
                    entry["durationMs"] = dur
            if entry:
                available[audio_id] = entry

    payload = {
        "schemaVersion": "1.0.0",
        "updatedAt": datetime.date.today().isoformat(),
        "note": "Populated by scripts/master-speech-audio.py once real Taiwanese Hokkien human recordings are mastered into assets/audio/speech/.",
        "available": available,
    }
    if dry_run:
        print(f"[dry-run] Would write {SPEECH_MANIFEST_PATH.relative_to(ROOT)} with {len(available)} clips")
    else:
        SPEECH_MANIFEST_PATH.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
        print(f"[manifest] Updated {SPEECH_MANIFEST_PATH.relative_to(ROOT)} ({len(available)} ready clips)")
    return payload


def main() -> int:
    parser = argparse.ArgumentParser(description="Master Bobamama native Taiwanese Hokkien recordings.")
    parser.add_argument(
        "raw_dir",
        nargs="?",
        help="Folder containing raw recordings named <audioId>.wav/.m4a/.mp3 (e.g. aud_ch1_dlg_01.m4a)",
    )
    parser.add_argument("--scan-only", action="store_true", help="Only refresh speech-manifest.json from assets/audio/speech/")
    parser.add_argument("--dry-run", action="store_true", help="Preview operations without writing files")
    args = parser.parse_args()

    if not args.scan_only and not args.raw_dir:
        parser.error("Provide <raw_dir> or pass --scan-only.")

    registered_ids = load_registered_audio_ids()
    ffprobe_bin = shutil.which("ffprobe")

    if not args.scan_only:
        raw_path = Path(args.raw_dir).resolve()
        if not raw_path.exists() or not raw_path.is_dir():
            print(f"Input directory not found: {raw_path}", file=sys.stderr)
            return 1

        ffmpeg_bin = "ffmpeg" if args.dry_run else require_binary("ffmpeg")
        raw_files = sorted(
            p for p in raw_path.iterdir() if p.is_file() and p.suffix.lower() in SUPPORTED_INPUT_EXTS
        )
        matched = []
        skipped = []
        for src in raw_files:
            audio_id = src.stem
            if not CANONICAL_ID_RE.match(audio_id):
                skipped.append(src.name)
                continue
            if registered_ids and audio_id not in registered_ids:
                print(f"[warn] {audio_id} is not registered in assets/asset-manifest.json; skipping")
                skipped.append(src.name)
                continue
            matched.append((src, audio_id))

        if not matched:
            print("No files matching canonical audio IDs (e.g. aud_ch1_dlg_01.m4a) found.", file=sys.stderr)
            return 1

        for src, audio_id in matched:
            master_single_clip(ffmpeg_bin, src, audio_id, dry_run=args.dry_run)

        if skipped:
            print(f"[info] Skipped {len(skipped)} unmatched file(s): {', '.join(skipped)}")

    rebuild_speech_manifest(ffprobe_bin, dry_run=args.dry_run)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
