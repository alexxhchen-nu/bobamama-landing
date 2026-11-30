#!/usr/bin/env python3
"""
Bobamama Automated Asset Validator (A-13)
Pure Python 3 stdlib + Pillow (zero external pip dependencies beyond Pillow).

Validates 8 invariants:
  1. assets/asset-manifest.json JSON validity & schema conformance against docs/assets/ASSET-MANIFEST-SCHEMA.json
  2. On-disk existence for all assets with status in {production, vector_ready, interim_prototype, placeholder_1x}
  3. Exact PNG/JPG dimensions via Pillow (canonical required dimensions + all declared manifest widths/heights)
  4. XML well-formedness, viewBox, non-empty <title>, and approved DESIGN.md/ART-BIBLE.md palette for all SVGs in assets/ui/ and assets/avatars/
  5. manifest.webmanifest JSON validity, required PWA fields, and referenced icon existence + exact dimensions
  6. index.html required OG/Twitter/PWA meta & link tags
  7. 3-Tier Honesty invariant: zero Tier 3 assets claiming "production", zero aud_* speech assets claiming "production" without real audio files, and external_required must be Tier 3
  8. Cross-track ID alignment: 100% of (aud_|spr_|sfx_|hub_)* IDs referenced in app/learning/data/*.json are registered in assets/asset-manifest.json
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from typing import Any

from PIL import Image

APPROVED_HEXES = {
    # 16 Canonical DESIGN.md tokens
    "#FFF8F0", "#FFFCF7", "#FFF9EC",
    "#7A5649", "#5B3F34", "#3D2A22",
    "#B98962", "#D2A77C",
    "#739D5B", "#4C673C", "#B1D07F", "#EAF2D9",
    "#FFEF6E", "#F5A3A0",
    "#E8F0D8", "#F3E6D4",
    # 5 Approved ART-BIBLE.md §2.2 auxiliary UI tokens
    "#EFE6DA", "#6A4E42", "#8A6A5A", "#5F4136", "#2D1E18",
}

FORBIDDEN_HEXES = {"#000000", "#FFFFFF", "#000", "#FFF"}

REQUIRED_RASTER_DIMS = {
    "assets/og-bobamama.jpg": (1200, 630),
    "icons/icon-192.png": (192, 192),
    "icons/icon-512.png": (512, 512),
    "icons/icon-maskable-192.png": (192, 192),
    "icons/icon-maskable-512.png": (512, 512),
    "icons/apple-touch-icon.png": (180, 180),
    "assets/bobamama-shop-hero.jpg": (1280, 720),
    "assets/bobamama-characters.jpg": (1280, 720),
}

EXPECTED_PIL_FORMATS = {
    "png": "PNG",
    "jpg": "JPEG",
    "jpeg": "JPEG",
    "webp": "WEBP",
}

DISK_REQUIRED_STATUSES = {"production", "vector_ready", "interim_prototype", "placeholder_1x"}
CROSS_TRACK_ID_RE = re.compile(r"^(aud_|spr_|sfx_|hub_)[a-z0-9_]+$")
HEX_COLOR_RE = re.compile(r"#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b")
FUNC_COLOR_RE = re.compile(r"\b(?:rgba?|hsla?)\s*\(", re.IGNORECASE)
STYLE_COLOR_PROP_RE = re.compile(
    r"(?:^|[;{])\s*(fill|stroke|stop-color|color|flood-color|lighting-color)\s*:\s*([^;!}]+)",
    re.IGNORECASE,
)
CSS_COMMENT_RE = re.compile(r"/\*.*?\*/", re.DOTALL)
DANGEROUS_URI_RE = re.compile(r"^\s*(?:javascript|data)\s*:", re.IGNORECASE)
COLOR_ATTRS = {"fill", "stroke", "stop-color", "color", "flood-color", "lighting-color"}
ALLOWED_COLOR_KEYWORDS = {"none", "transparent", "currentcolor", "inherit"}
ISO_DT_RE = re.compile(r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$")


def normalize_hex(token: str) -> str:
    t = token.upper()
    if len(t) == 4:
        return f"#{t[1]*2}{t[2]*2}{t[3]*2}"
    return t


def safe_resolve_under_root(
    root: Path, rel: Any, errors: list[str], label: str
) -> Path | None:
    if not isinstance(rel, str) or not rel.strip():
        errors.append(f"[PATH] {label}: path must be a non-empty string, got {rel!r}")
        return None
    if "\x00" in rel:
        errors.append(f"[PATH] {label}: NUL byte not allowed in path ({rel!r})")
        return None
    if "\\" in rel:
        errors.append(f"[PATH] {label}: backslash not allowed in relative path {rel!r}")
        return None
    rel_path = Path(rel)
    if rel.startswith("/") or rel_path.is_absolute():
        errors.append(f"[PATH] {label}: absolute path not allowed ({rel!r})")
        return None
    if ".." in rel_path.parts:
        errors.append(f"[PATH] {label}: parent traversal ('..') not allowed ({rel!r})")
        return None

    root_resolved = root.resolve()
    try:
        candidate = (root_resolved / rel_path).resolve()
    except (OSError, ValueError, RuntimeError) as exc:
        errors.append(f"[PATH] {label}: failed to resolve path {rel!r}: {exc}")
        return None

    if not candidate.is_relative_to(root_resolved):
        errors.append(f"[PATH] {label}: resolved path escapes repository root ({rel!r})")
        return None
    return candidate


def verify_raster_image(
    full: Path,
    rel: str,
    expected_fmt: str | None,
    errors: list[str],
    tag: str,
) -> tuple[int, int] | None:
    try:
        with Image.open(full) as im:
            w, h = im.size
            actual_fmt = im.format
            im.load()
    except Exception as exc:
        errors.append(f"[{tag}] Could not decode raster image {rel}: {exc}")
        return None

    if expected_fmt:
        exp_pil = EXPECTED_PIL_FORMATS.get(expected_fmt.lower())
        if exp_pil and actual_fmt != exp_pil:
            errors.append(
                f"[{tag}] {rel} format mismatch: expected {exp_pil} ({expected_fmt}), got {actual_fmt!r}"
            )
    return (w, h)


def check_hex_and_func_colors(
    text: str, rel: Path, source_desc: str, errors: list[str]
) -> None:
    if FUNC_COLOR_RE.search(text):
        errors.append(
            f"[SVG] {rel} uses forbidden functional CSS color (rgb/rgba/hsl/hsla) in {source_desc}"
        )
    for match in HEX_COLOR_RE.findall(text):
        if len(match) in (5, 9):
            errors.append(
                f"[SVG] {rel} uses unapproved alpha hex {match} in {source_desc}"
            )
            continue
        norm = normalize_hex(match)
        if match.upper() in FORBIDDEN_HEXES or norm in FORBIDDEN_HEXES:
            errors.append(f"[SVG] {rel} uses forbidden hex {match} in {source_desc}")
        elif norm not in APPROVED_HEXES:
            errors.append(
                f"[SVG] {rel} uses unapproved hex {match} ({norm}) in {source_desc}"
            )


def check_color_value(
    val: str, rel: Path, source_desc: str, errors: list[str]
) -> None:
    trimmed = val.strip()
    if not trimmed:
        return
    check_hex_and_func_colors(trimmed, rel, source_desc, errors)
    low = trimmed.lower()
    if low in ALLOWED_COLOR_KEYWORDS:
        return
    if re.match(r"^url\s*\(", low):
        return
    if trimmed.startswith("#"):
        if not HEX_COLOR_RE.fullmatch(trimmed):
            errors.append(f"[SVG] {rel} uses malformed hex {trimmed!r} in {source_desc}")
        return
    if FUNC_COLOR_RE.search(trimmed):
        return
    errors.append(f"[SVG] {rel} uses unapproved named color {trimmed!r} in {source_desc}")


class HeadMetaParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.meta_props: dict[str, str] = {}
        self.meta_names: dict[str, str] = {}
        self.links: list[dict[str, str]] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attr_map = {k.lower(): (v or "") for k, v in attrs}
        t = tag.lower()
        if t == "meta":
            if "property" in attr_map:
                self.meta_props[attr_map["property"].lower()] = attr_map.get("content", "")
            if "name" in attr_map:
                self.meta_names[attr_map["name"].lower()] = attr_map.get("content", "")
        elif t == "link":
            self.links.append(attr_map)


def load_json(path: Path, errors: list[str], label: str) -> Any | None:
    if not path.is_file():
        errors.append(f"[MISSING] {label}: {path}")
        return None
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception as exc:
        errors.append(f"[JSON] {label} invalid JSON ({path}): {exc}")
        return None


def validate_schema_and_manifest(
    root: Path, manifest: dict[str, Any], schema: dict[str, Any], errors: list[str]
) -> dict[str, dict[str, Any]]:
    by_id: dict[str, dict[str, Any]] = {}
    if not isinstance(manifest, dict):
        errors.append("[SCHEMA] Manifest root must be a JSON object.")
        return by_id

    required_top = set(schema.get("required", []))
    allowed_top = set(schema.get("properties", {}).keys())
    missing_top = required_top - set(manifest.keys())
    extra_top = set(manifest.keys()) - allowed_top
    if missing_top:
        errors.append(f"[SCHEMA] Missing top-level keys: {sorted(missing_top)}")
    if extra_top:
        errors.append(f"[SCHEMA] Unexpected top-level keys: {sorted(extra_top)}")

    expected_ver = schema.get("properties", {}).get("schemaVersion", {}).get("const", "1.0.0")
    if manifest.get("schemaVersion") != expected_ver:
        errors.append(f"[SCHEMA] schemaVersion must be {expected_ver!r}, got {manifest.get('schemaVersion')!r}")

    gen_at = manifest.get("generatedAt", "")
    if not isinstance(gen_at, str) or not ISO_DT_RE.match(gen_at):
        errors.append(f"[SCHEMA] generatedAt must be ISO-8601 UTC/offset datetime, got {gen_at!r}")

    palette = manifest.get("paletteTokens")
    if not isinstance(palette, dict) or len(palette) < 16:
        errors.append("[SCHEMA] paletteTokens must be an object with at least 16 hex tokens.")
    else:
        for k, v in palette.items():
            if not isinstance(v, str) or not re.match(r"^#[0-9A-Fa-f]{6}$", v):
                errors.append(f"[SCHEMA] paletteTokens.{k} has invalid hex {v!r}")

    assets = manifest.get("assets")
    if not isinstance(assets, list) or len(assets) == 0:
        errors.append("[SCHEMA] assets must be a non-empty array.")
        return by_id

    entry_def = schema.get("$defs", {}).get("AssetEntry", {})
    file_def = schema.get("$defs", {}).get("AssetFile", {})
    req_entry = set(entry_def.get("required", []))
    allowed_entry = set(entry_def.get("properties", {}).keys())
    allowed_file_keys = set(file_def.get("properties", {}).keys())
    valid_tracks = set(entry_def.get("properties", {}).get("track", {}).get("enum", []))
    valid_tiers = set(entry_def.get("properties", {}).get("tier", {}).get("enum", []))
    valid_statuses = set(entry_def.get("properties", {}).get("status", {}).get("enum", []))
    valid_categories = set(entry_def.get("properties", {}).get("category", {}).get("enum", []))
    valid_formats = set(file_def.get("properties", {}).get("format", {}).get("enum", []))
    id_pat = re.compile(entry_def.get("properties", {}).get("id", {}).get("pattern", r"^[a-z0-9][a-z0-9_-]*$"))
    fid_pat = re.compile(entry_def.get("properties", {}).get("featureId", {}).get("pattern", r"^A-(0[1-9]|1[0-3])$"))

    for idx, entry in enumerate(assets):
        ctx = f"assets[{idx}]"
        if not isinstance(entry, dict):
            errors.append(f"[SCHEMA] {ctx} must be an object.")
            continue

        missing = req_entry - set(entry.keys())
        extra = set(entry.keys()) - allowed_entry
        if missing:
            errors.append(f"[SCHEMA] {ctx} missing required fields: {sorted(missing)}")
        if extra:
            errors.append(f"[SCHEMA] {ctx} has unexpected fields: {sorted(extra)}")

        aid = entry.get("id")
        if not isinstance(aid, str) or not id_pat.match(aid):
            errors.append(f"[SCHEMA] {ctx}.id invalid: {aid!r}")
        elif aid in by_id:
            errors.append(f"[SCHEMA] Duplicate asset id: {aid!r}")
        else:
            by_id[aid] = entry

        if "featureId" in entry:
            fid = entry.get("featureId")
            if not isinstance(fid, str) or not fid_pat.match(fid):
                errors.append(f"[SCHEMA] {ctx} ({aid}) invalid featureId: {fid!r}")

        if entry.get("track") not in valid_tracks:
            errors.append(f"[SCHEMA] {ctx} ({aid}) invalid track: {entry.get('track')!r}")
        if entry.get("tier") not in valid_tiers or isinstance(entry.get("tier"), bool):
            errors.append(f"[SCHEMA] {ctx} ({aid}) invalid tier: {entry.get('tier')!r}")
        if entry.get("status") not in valid_statuses:
            errors.append(f"[SCHEMA] {ctx} ({aid}) invalid status: {entry.get('status')!r}")
        if entry.get("category") not in valid_categories:
            errors.append(f"[SCHEMA] {ctx} ({aid}) invalid category: {entry.get('category')!r}")
        if not isinstance(entry.get("notes"), str) or not entry["notes"].strip():
            errors.append(f"[SCHEMA] {ctx} ({aid}) notes must be a non-empty string.")

        files = entry.get("files")
        if not isinstance(files, list) or len(files) == 0:
            errors.append(f"[SCHEMA] {ctx} ({aid}) files must be a non-empty array.")
        else:
            for fidx, fobj in enumerate(files):
                if not isinstance(fobj, dict):
                    errors.append(f"[SCHEMA] {ctx}.files[{fidx}] must be an object.")
                    continue
                if allowed_file_keys:
                    extra_file_keys = set(fobj.keys()) - allowed_file_keys
                    if extra_file_keys:
                        errors.append(
                            f"[SCHEMA] {ctx}.files[{fidx}] has unexpected fields: {sorted(extra_file_keys)}"
                        )
                rel = fobj.get("path")
                if not isinstance(rel, str) or not rel.strip():
                    errors.append(f"[SCHEMA] {ctx}.files[{fidx}].path must be a non-empty string.")
                else:
                    safe_resolve_under_root(root, rel, errors, f"{ctx}.files[{fidx}].path")
                if fobj.get("format") not in valid_formats:
                    errors.append(f"[SCHEMA] {ctx}.files[{fidx}].format invalid: {fobj.get('format')!r}")
                for dim in ("width", "height"):
                    if dim in fobj:
                        val = fobj[dim]
                        if not isinstance(val, int) or isinstance(val, bool) or val < 1:
                            errors.append(f"[SCHEMA] {ctx}.files[{fidx}].{dim} must be positive int.")

    return by_id


def validate_disk_and_dimensions(
    root: Path, assets: list[Any], errors: list[str]
) -> None:
    for idx, entry in enumerate(assets):
        if not isinstance(entry, dict):
            continue
        aid = entry.get("id", f"<index:{idx}>")
        status = entry.get("status")
        if status not in DISK_REQUIRED_STATUSES:
            continue
        files = entry.get("files")
        if not isinstance(files, list):
            continue
        for fidx, fobj in enumerate(files):
            if not isinstance(fobj, dict):
                continue
            rel = fobj.get("path")
            if not isinstance(rel, str) or not rel.strip():
                continue
            full = safe_resolve_under_root(root, rel, errors, f"asset {aid!r} files[{fidx}]")
            if full is None:
                continue
            if not full.is_file():
                errors.append(f"[DISK] Asset {aid!r} (status={status}) missing file: {rel}")
                continue
            fmt = fobj.get("format")
            if fmt in {"png", "jpg", "webp"}:
                dims = verify_raster_image(full, rel, fmt, errors, "IMAGE")
                if dims is None:
                    continue
                w, h = dims
                if "width" in fobj and w != fobj["width"]:
                    errors.append(f"[DIM] {rel} width={w}, manifest declares {fobj['width']}")
                if "height" in fobj and h != fobj["height"]:
                    errors.append(f"[DIM] {rel} height={h}, manifest declares {fobj['height']}")

    # Always verify canonical required raster dimensions and integrity
    for rel, (exp_w, exp_h) in REQUIRED_RASTER_DIMS.items():
        full = safe_resolve_under_root(root, rel, errors, f"required raster {rel}")
        if full is None:
            continue
        if not full.is_file():
            errors.append(f"[DIM] Required raster file missing: {rel}")
            continue
        ext_fmt = full.suffix.lstrip(".").lower()
        dims = verify_raster_image(full, rel, ext_fmt, errors, "DIM")
        if dims is None:
            continue
        w, h = dims
        if (w, h) != (exp_w, exp_h):
            errors.append(f"[DIM] {rel} has dimensions {w}x{h}, expected {exp_w}x{exp_h}")


def validate_svgs(root: Path, errors: list[str]) -> int:
    svg_dirs = [root / "assets" / "ui", root / "assets" / "avatars"]
    svg_files: list[Path] = []
    for d in svg_dirs:
        if d.is_dir():
            svg_files.extend(sorted(d.glob("*.svg")))
        else:
            errors.append(f"[SVG] Expected SVG directory missing: {d.relative_to(root)}")

    if not (root / "assets" / "ui").is_dir() or len(list((root / "assets" / "ui").glob("*.svg"))) < 14:
        errors.append("[SVG] Expected at least 14 SVGs in assets/ui/.")

    for svg_path in svg_files:
        rel = svg_path.relative_to(root)
        try:
            raw = svg_path.read_text(encoding="utf-8")
        except (OSError, UnicodeDecodeError) as exc:
            errors.append(f"[SVG] Could not read UTF-8 SVG {rel}: {exc}")
            continue
        try:
            tree_root = ET.fromstring(raw)
        except ET.ParseError as exc:
            errors.append(f"[SVG] XML parse error in {rel}: {exc}")
            continue

        tag_local = tree_root.tag.split("}")[-1]
        if tag_local != "svg":
            errors.append(f"[SVG] {rel} root element is <{tag_local}>, expected <svg>")

        viewbox = tree_root.attrib.get("viewBox", "").strip()
        if not viewbox:
            errors.append(f"[SVG] {rel} missing viewBox attribute")

        # Check non-empty <title>
        titles = [
            (el.text or "").strip()
            for el in tree_root.iter()
            if el.tag.split("}")[-1] == "title"
        ]
        if not any(titles):
            errors.append(f"[SVG] {rel} missing non-empty <title> element")

        # Disallow script, external image, foreignObject, gradients, XSS vectors, and off-palette colors
        for el in tree_root.iter():
            local = el.tag.split("}")[-1]
            local_lower = local.lower()
            if local_lower in {"script", "image", "foreignobject"}:
                errors.append(f"[SVG] {rel} contains forbidden <{local}> element")
            if local_lower in {"lineargradient", "radialgradient"}:
                errors.append(f"[SVG] {rel} contains gradient <{local}> (flat hand-drawn tokens only)")
            if local_lower == "style":
                style_text = CSS_COMMENT_RE.sub("", el.text or "")
                check_hex_and_func_colors(style_text, rel, "<style>", errors)
                for prop_name, prop_val in STYLE_COLOR_PROP_RE.findall(style_text):
                    check_color_value(prop_val, rel, f"<style> {prop_name}", errors)

            for attr_k, attr_v in el.attrib.items():
                attr_local = attr_k.split("}")[-1].lower()
                if attr_local.startswith("on"):
                    errors.append(f"[SVG] {rel} contains forbidden event handler attribute {attr_k!r}")
                if not attr_v:
                    continue
                if DANGEROUS_URI_RE.match(attr_v):
                    errors.append(f"[SVG] {rel} contains forbidden javascript:/data: URI in {attr_k!r}")
                if attr_local in COLOR_ATTRS:
                    check_color_value(attr_v, rel, attr_k, errors)
                elif attr_local == "style":
                    style_attr = CSS_COMMENT_RE.sub("", attr_v)
                    check_hex_and_func_colors(style_attr, rel, "style", errors)
                    for prop_name, prop_val in STYLE_COLOR_PROP_RE.findall(style_attr):
                        check_color_value(prop_val, rel, f"style {prop_name}", errors)
                else:
                    check_hex_and_func_colors(attr_v, rel, attr_k, errors)

    return len(svg_files)


def validate_pwa_manifest(root: Path, errors: list[str]) -> None:
    pwa_path = root / "manifest.webmanifest"
    pwa = load_json(pwa_path, errors, "manifest.webmanifest")
    if pwa is None:
        return
    if not isinstance(pwa, dict):
        errors.append("[PWA] manifest.webmanifest root must be a JSON object.")
        return

    for field in ("name", "short_name", "theme_color", "background_color", "display", "start_url", "icons"):
        if field not in pwa or not pwa[field]:
            errors.append(f"[PWA] manifest.webmanifest missing required field: {field}")

    icons = pwa.get("icons", [])
    if not isinstance(icons, list) or len(icons) == 0:
        errors.append("[PWA] manifest.webmanifest icons must be a non-empty list.")
        return

    for idx, icon in enumerate(icons):
        if not isinstance(icon, dict):
            errors.append(f"[PWA] manifest.webmanifest icons[{idx}] must be an object.")
            continue
        src = icon.get("src")
        sizes = icon.get("sizes")
        full = safe_resolve_under_root(root, src, errors, f"manifest.webmanifest icons[{idx}].src")
        if full is None:
            continue
        if not full.is_file():
            errors.append(f"[PWA] manifest.webmanifest icons[{idx}] file missing: {src}")
            continue
        if not isinstance(sizes, str):
            errors.append(f"[PWA] manifest.webmanifest icons[{idx}] sizes must be a 'WxH' string, got {sizes!r}")
            continue
        m = re.match(r"^(\d+)x(\d+)$", sizes)
        if not m:
            errors.append(f"[PWA] manifest.webmanifest icons[{idx}] invalid sizes {sizes!r}; expected 'WxH'")
            continue
        exp_w, exp_h = int(m.group(1)), int(m.group(2))
        ext_fmt = full.suffix.lstrip(".").lower()
        dims = verify_raster_image(full, str(src), ext_fmt if ext_fmt in EXPECTED_PIL_FORMATS else None, errors, "PWA")
        if dims is not None:
            w, h = dims
            if (w, h) != (exp_w, exp_h):
                errors.append(f"[PWA] Icon {src} is {w}x{h}, manifest declares {sizes}")


def validate_index_html(root: Path, errors: list[str]) -> None:
    html_path = root / "index.html"
    if not html_path.is_file():
        errors.append(f"[HTML] index.html missing at {html_path}")
        return
    try:
        html_text = html_path.read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError) as exc:
        errors.append(f"[HTML] Could not read UTF-8 index.html: {exc}")
        return
    parser = HeadMetaParser()
    parser.feed(html_text)

    for prop in ("og:image", "og:image:width", "og:image:height"):
        if not parser.meta_props.get(prop):
            errors.append(f"[HTML] index.html missing <meta property=\"{prop}\">")
    for name in ("twitter:card", "theme-color"):
        if not parser.meta_names.get(name):
            errors.append(f"[HTML] index.html missing <meta name=\"{name}\">")
    has_manifest = any(
        link.get("rel", "").lower() == "manifest" and link.get("href", "").strip()
        for link in parser.links
    )
    if not has_manifest:
        errors.append('[HTML] index.html missing <link rel="manifest" href="...">')


def validate_honesty(root: Path, assets: list[Any], errors: list[str]) -> None:
    for entry in assets:
        if not isinstance(entry, dict):
            continue
        aid = entry.get("id", "<unknown>")
        tier = entry.get("tier")
        status = entry.get("status")

        if tier == 3 and status == "production":
            errors.append(f"[HONESTY] Tier 3 asset {aid!r} MUST NOT claim status='production'.")
        if tier == 2 and status == "production":
            errors.append(f"[HONESTY] Tier 2 asset {aid!r} MUST NOT claim status='production'.")
        if status == "external_required" and tier != 3:
            errors.append(f"[HONESTY] Asset {aid!r} with status='external_required' must be tier=3 (got {tier}).")
        if isinstance(aid, str) and aid.startswith("aud_") and status == "production":
            files = entry.get("files")
            has_real_audio = False
            if isinstance(files, list):
                for fidx, f in enumerate(files):
                    if not isinstance(f, dict):
                        continue
                    if f.get("format") not in {"mp3", "ogg", "wav"}:
                        continue
                    resolved = safe_resolve_under_root(root, f.get("path"), errors, f"honesty {aid!r} files[{fidx}]")
                    if resolved is not None and resolved.is_file():
                        has_real_audio = True
                        break
            if not has_real_audio:
                errors.append(
                    f"[HONESTY] Speech asset {aid!r} claims status='production' without real audio files on disk."
                )


def collect_cross_track_ids(obj: Any, found: set[str]) -> None:
    if isinstance(obj, str):
        if CROSS_TRACK_ID_RE.match(obj):
            found.add(obj)
    elif isinstance(obj, list):
        for item in obj:
            collect_cross_track_ids(item, found)
    elif isinstance(obj, dict):
        for val in obj.values():
            collect_cross_track_ids(val, found)


def validate_cross_track_ids(
    root: Path, manifest_by_id: dict[str, dict[str, Any]], errors: list[str]
) -> int:
    data_dir = root / "app" / "learning" / "data"
    if not data_dir.is_dir():
        errors.append(f"[XTRACK] Missing learning data directory: {data_dir.relative_to(root)}")
        return 0

    referenced: set[str] = set()
    for json_path in sorted(data_dir.glob("*.json")):
        data = load_json(json_path, errors, str(json_path.relative_to(root)))
        if data is not None:
            collect_cross_track_ids(data, referenced)

    missing = sorted(referenced - set(manifest_by_id.keys()))
    for mid in missing:
        errors.append(f"[XTRACK] Learning data ID {mid!r} is NOT registered in assets/asset-manifest.json")

    return len(referenced)


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate Bobamama assets, manifest, SVGs, PWA, and cross-track IDs.")
    parser.add_argument(
        "--root",
        type=Path,
        default=Path(__file__).resolve().parent.parent,
        help="Repository root directory (defaults to parent of scripts/).",
    )
    args = parser.parse_args()
    root = args.root.resolve()

    errors: list[str] = []

    schema = load_json(root / "docs" / "assets" / "ASSET-MANIFEST-SCHEMA.json", errors, "ASSET-MANIFEST-SCHEMA.json")
    manifest = load_json(root / "assets" / "asset-manifest.json", errors, "assets/asset-manifest.json")

    if schema is not None and not isinstance(schema, dict):
        errors.append("[SCHEMA] ASSET-MANIFEST-SCHEMA.json root must be a JSON object.")
    if manifest is not None and not isinstance(manifest, dict):
        errors.append("[SCHEMA] assets/asset-manifest.json root must be a JSON object.")

    manifest_by_id: dict[str, dict[str, Any]] = {}
    if isinstance(schema, dict) and isinstance(manifest, dict):
        manifest_by_id = validate_schema_and_manifest(root, manifest, schema, errors)
        assets = manifest.get("assets", []) if isinstance(manifest.get("assets"), list) else []
        validate_disk_and_dimensions(root, assets, errors)
        validate_honesty(root, assets, errors)
    svg_count = validate_svgs(root, errors)
    validate_pwa_manifest(root, errors)
    validate_index_html(root, errors)
    xtrack_count = validate_cross_track_ids(root, manifest_by_id, errors)

    if errors:
        print(f"ASSET VALIDATION FAILED ({len(errors)} error(s)):", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print(
        f"ASSET VALIDATION PASSED: "
        f"{len(manifest_by_id)} manifest entries, "
        f"{svg_count} SVGs validated, "
        f"{len(REQUIRED_RASTER_DIMS)} required rasters verified, "
        f"{xtrack_count} learning-data cross-track IDs aligned."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
