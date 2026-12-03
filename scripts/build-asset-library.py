#!/usr/bin/env python3
"""
Bobamama Visual Asset Library & Production Checklist Generator.

Reads two single sources of truth:
  1. assets/asset-manifest.json
  2. docs/assets/GENERATION-LOG.md

Emits a self-contained, offline-ready visual contact sheet & QA checklist at:
  docs/assets/asset-library.html

Zero external dependencies (pure Python 3 stdlib).
"""

from __future__ import annotations

import csv
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MANIFEST_PATH = ROOT / "assets" / "asset-manifest.json"
GEN_LOG_PATH = ROOT / "docs" / "assets" / "GENERATION-LOG.md"
OUT_PATH = ROOT / "docs" / "assets" / "asset-library.html"
OUT_MD = ROOT / "docs" / "assets" / "ASSET-CHECKLIST.md"
OUT_CSV = ROOT / "docs" / "assets" / "asset-checklist.csv"

IMAGE_FORMATS = {"png", "jpg", "jpeg", "webp", "avif", "svg"}
AUDIO_FORMATS = {"ogg", "mp3", "wav"}


def detect_wave(entry: dict) -> str:
    notes = entry.get("notes", "")
    if notes.startswith("[Wave 1"):
        return "wave1"
    if notes.startswith("[Wave 2"):
        return "wave2"
    if notes.startswith("[Wave 3"):
        return "wave3"
    if notes.startswith("[DEFERRED]"):
        return "deferred"
    if entry.get("status") in ("production", "vector_ready"):
        return "done"
    return "other"


def parse_generation_log(text: str) -> dict[str, list[dict]]:
    """Lightweight parser for YAML run blocks in docs/assets/GENERATION-LOG.md."""
    by_asset: dict[str, list[dict]] = {}
    blocks = re.findall(r"```yaml\s*\n(.*?)```", text, flags=re.S)
    for block in blocks:
        # Split on top-level "- runId:"
        chunks = re.split(r"(?m)^(?=- runId:\s*)", block.strip())
        for chunk in chunks:
            chunk = chunk.strip()
            if not chunk.startswith("- runId:"):
                continue
            run_id = _rx(chunk, r"^- runId:\s*(.+)$")
            if not run_id or run_id.startswith("YYYY-") or run_id.startswith("PENDING-"):
                continue
            asset_id = _rx(chunk, r"(?m)^\s+assetId:\s*(.+)$") or ""
            status = _rx(chunk, r"(?m)^\s+status:\s*(.+)$") or ""
            date = _rx(chunk, r"(?m)^\s+date:\s*(.+)$") or ""
            provider = _rx(chunk, r"(?m)^\s+provider:\s*(.+)$") or "APIMart"
            model = _rx(chunk, r"(?m)^\s+model:\s*(.+)$") or ""
            post_proc = _rx(chunk, r"(?m)^\s+postProcessing:\s*(.+)$") or ""
            notes = _rx(chunk, r"(?m)^\s+notes:\s*(.+)$") or ""

            params: dict[str, str] = {}
            pm = re.search(r"(?m)^\s+params:\s*\n((?:\s{4,}\S[^\n]*\n?)+)", chunk)
            if pm:
                for line in pm.group(1).splitlines():
                    if ":" in line:
                        k, v = line.strip().split(":", 1)
                        params[k.strip()] = v.strip()

            refs: list[str] = []
            rm = re.search(r"(?m)^\s+referenceImages:\s*\n((?:\s{4,}- [^\n]+\n?)+)", chunk)
            if rm:
                for line in rm.group(1).splitlines():
                    refs.append(line.strip().lstrip("- ").strip())

            outputs: list[str] = []
            om = re.search(r"(?m)^\s+outputFiles:\s*\n((?:\s{4,}- [^\n]+\n?)+)", chunk)
            if om:
                for line in om.group(1).splitlines():
                    outputs.append(line.strip().lstrip("- ").strip())

            prompt = ""
            prm = re.search(r"(?m)^\s+prompt:\s*\|\s*\n((?:(?:    [^\n]*|)\n?)+?)(?=^\s{2}[a-zA-Z]+:|\Z)", chunk)
            if prm:
                prompt = "\n".join(l[4:] if l.startswith("    ") else l for l in prm.group(1).splitlines()).strip()

            rec = {
                "runId": run_id,
                "assetId": asset_id,
                "status": status,
                "date": date,
                "provider": provider,
                "model": model,
                "params": params,
                "referenceImages": refs,
                "outputFiles": outputs,
                "prompt": prompt,
                "postProcessing": post_proc,
                "notes": notes,
            }
            by_asset.setdefault(asset_id, []).append(rec)
    return by_asset


def _rx(text: str, pattern: str) -> str | None:
    m = re.search(pattern, text, flags=re.M)
    return m.group(1).strip() if m else None


def suggest_compose_cmd(entry: dict) -> str | None:
    aid = entry["id"]
    cat = entry["category"]
    if cat == "audio_speech" or cat in ("spec", "schema", "script", "pwa", "audio_sfx"):
        return None
    if aid.startswith("spr_bobamama_"):
        expr = aid.replace("spr_bobamama_", "")
        return f"python scripts/compose-prompt.py --profile bobamama_card --slot expression={expr} --asset-id {aid} --out {entry['files'][0]['path']} --log"
    if aid.startswith("spr_aming_"):
        expr = aid.replace("spr_aming_", "")
        return f"python scripts/compose-prompt.py --profile bobamama_card --slot subject=aming --slot expression={expr} --asset-id {aid} --out {entry['files'][0]['path']} --log"
    if aid == "avatar_aming_2x":
        return f"python scripts/compose-prompt.py --profile bobamama_avatar --slot subject=aming --asset-id {aid} --out {entry['files'][0]['path']} --log"
    if aid == "avatar_bobamama_2x":
        return f"python scripts/compose-prompt.py --profile bobamama_avatar --slot subject=grandma --slot expression=warm --asset-id {aid} --out {entry['files'][0]['path']} --log"
    if cat in ("scene", "hero"):
        return f"python scripts/compose-prompt.py --profile bobamama_scene_16x9 --asset-id {aid} --out {entry['files'][0]['path']} --log"
    return None


def build_records() -> tuple[list[dict], dict]:
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    gen_log = parse_generation_log(GEN_LOG_PATH.read_text(encoding="utf-8")) if GEN_LOG_PATH.exists() else {}

    records: list[dict] = []
    known_paths: set[str] = set()

    for entry in manifest["assets"]:
        files_info = []
        primary_preview = None
        primary_audio = None
        any_exists = False
        for fl in entry.get("files", []):
            rel = fl["path"]
            known_paths.add(rel)
            full = ROOT / rel
            exists = full.exists()
            size_kb = round(full.stat().st_size / 1024, 1) if exists else None
            if exists:
                any_exists = True
                if primary_preview is None and fl["format"] in IMAGE_FORMATS:
                    primary_preview = rel
                if primary_audio is None and fl["format"] in AUDIO_FORMATS:
                    primary_audio = rel
            files_info.append({
                "path": rel,
                "format": fl["format"],
                "width": fl.get("width"),
                "height": fl.get("height"),
                "exists": exists,
                "sizeKb": size_kb,
            })

        runs = gen_log.get(entry["id"], [])
        records.append({
            "id": entry["id"],
            "featureId": entry.get("featureId", ""),
            "track": entry.get("track", ""),
            "tier": entry.get("tier", 1),
            "status": entry.get("status", ""),
            "category": entry.get("category", ""),
            "wave": detect_wave(entry),
            "notes": entry.get("notes", ""),
            "files": files_info,
            "exists": any_exists,
            "previewPath": primary_preview,
            "audioPath": primary_audio,
            "runs": runs,
            "composeCmd": suggest_compose_cmd(entry),
        })

    # Include extra logged visual masters (e.g. scene_aming_counter_16x9, scene_shop_cat_16x9)
    manifest_ids = {r["id"] for r in records}
    for asset_id, runs in gen_log.items():
        if asset_id in manifest_ids:
            continue
        latest = runs[-1]
        files_info = []
        preview = None
        any_exists = False
        for rel in latest.get("outputFiles", []):
            full = ROOT / rel
            exists = full.exists()
            if exists:
                any_exists = True
                if preview is None:
                    preview = rel
            files_info.append({
                "path": rel,
                "format": Path(rel).suffix.lstrip("."),
                "width": None,
                "height": None,
                "exists": exists,
                "sizeKb": round(full.stat().st_size / 1024, 1) if exists else None,
            })
        records.append({
            "id": asset_id,
            "featureId": "GEN",
            "track": "mvp",
            "tier": 2,
            "status": "interim_prototype",
            "category": "scene",
            "wave": "wave1",
            "notes": latest.get("notes", "Logged in GENERATION-LOG.md"),
            "files": files_info,
            "exists": any_exists,
            "previewPath": preview,
            "audioPath": None,
            "runs": runs,
            "composeCmd": None,
        })

    meta = {
        "generatedAt": manifest.get("generatedAt", ""),
        "totalManifest": len(manifest["assets"]),
        "totalLoggedRuns": sum(len(v) for v in gen_log.values()),
    }
    return records, meta


def render_html(records: list[dict], meta: dict) -> str:
    payload_json = json.dumps(records, ensure_ascii=False).replace("</", "<\\/")
    meta_json = json.dumps(meta, ensure_ascii=False)
    return f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Bobamama Visual Asset Library &amp; Checklist</title>
  <style>
    *, *::before, *::after {{ box-sizing: border-box; margin: 0; padding: 0; }}
    :root {{
      --paper: #FCF9F2;
      --paper-2: #FBF2E3;
      --card: #FFFFFF;
      --ink: #241912;
      --muted: #6E5643;
      --rule: rgba(93, 61, 33, 0.16);
      --accent: #986524;
      --jade: #2D7352;
      --rose: #8E443D;
      --blue: #2775B6;
      --font-sans: system-ui, -apple-system, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
      --font-serif: Georgia, 'Times New Roman', serif;
      --font-mono: ui-monospace, 'Cascadia Code', Consolas, monospace;
    }}
    body {{
      font-family: var(--font-sans);
      background: var(--paper);
      color: var(--ink);
      line-height: 1.5;
      padding: 28px 20px 80px;
    }}
    .wrap {{ max-width: 1280px; margin: 0 auto; }}
    header {{
      display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between;
      gap: 16px; border-bottom: 1px solid var(--rule); padding-bottom: 18px; margin-bottom: 20px;
    }}
    .eyebrow {{
      font-family: var(--font-mono); font-size: 11px; letter-spacing: 0.14em;
      text-transform: uppercase; color: var(--muted); margin-bottom: 4px;
    }}
    h1 {{ font-family: var(--font-serif); font-size: 28px; font-weight: 500; }}
    .meta-pill {{
      font-family: var(--font-mono); font-size: 12px; color: var(--muted);
      background: var(--paper-2); border: 1px solid var(--rule); border-radius: 999px; padding: 6px 12px;
    }}

    /* Wave progress cards */
    .waves {{
      display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 12px; margin-bottom: 20px;
    }}
    .wave-card {{
      background: var(--card); border: 1px solid var(--rule); border-radius: 8px;
      padding: 12px 14px; cursor: pointer; transition: border-color 140ms ease;
    }}
    .wave-card:hover, .wave-card.active {{ border-color: var(--ink); }}
    .wave-top {{ display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 6px; }}
    .wave-name {{ font-weight: 600; font-size: 13px; }}
    .wave-count {{ font-family: var(--font-mono); font-size: 12px; color: var(--muted); }}
    .bar {{ height: 6px; background: rgba(93, 61, 33, 0.12); border-radius: 999px; overflow: hidden; }}
    .bar-fill {{ height: 100%; background: var(--jade); border-radius: 999px; }}
    .wave-sub {{ font-size: 11px; color: var(--muted); margin-top: 6px; }}

    /* Filter toolbar */
    .controls {{
      background: var(--paper-2); border: 1px solid var(--rule); border-radius: 10px;
      padding: 14px; margin-bottom: 20px; display: flex; flex-direction: column; gap: 10px;
    }}
    .control-row {{ display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }}
    .row-label {{
      font-family: var(--font-mono); font-size: 11px; text-transform: uppercase;
      letter-spacing: 0.1em; color: var(--muted); min-width: 72px;
    }}
    .chip {{
      border: 1px solid var(--rule); background: var(--card); color: var(--ink);
      font-size: 12px; padding: 4px 10px; border-radius: 999px; cursor: pointer;
    }}
    .chip.active {{ background: var(--ink); color: var(--paper); border-color: var(--ink); }}
    .search {{
      flex: 1; min-width: 220px; padding: 7px 12px; border: 1px solid var(--rule);
      border-radius: 8px; background: var(--card); font-size: 13px; color: var(--ink);
    }}
    .summary-line {{
      display: flex; justify-content: space-between; align-items: center;
      font-size: 13px; color: var(--muted); margin-bottom: 14px;
    }}

    /* Visual Grid */
    .grid {{
      display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 16px;
    }}
    .card {{
      background: var(--card); border: 1px solid var(--rule); border-radius: 10px;
      overflow: hidden; display: flex; flex-direction: column;
    }}
    .card.missing {{ border-style: dashed; background: #FDFBF7; }}
    .thumb-box {{
      position: relative; height: 184px; display: flex; align-items: center; justify-content: center;
      overflow: hidden; border-bottom: 1px solid var(--rule);
      background-color: #F4EFE6;
      background-image: linear-gradient(45deg, rgba(93,61,33,0.05) 25%, transparent 25%),
                        linear-gradient(-45deg, rgba(93,61,33,0.05) 25%, transparent 25%),
                        linear-gradient(45deg, transparent 75%, rgba(93,61,33,0.05) 75%),
                        linear-gradient(-45deg, transparent 75%, rgba(93,61,33,0.05) 75%);
      background-size: 16px 16px;
      background-position: 0 0, 0 8px, 8px -8px, -8px 0;
      cursor: zoom-in;
    }}
    .thumb-box img {{ max-width: 100%; max-height: 100%; object-fit: contain; display: block; }}
    .thumb-empty {{
      text-align: center; padding: 16px; color: var(--muted); cursor: default;
      font-family: var(--font-mono); font-size: 12px;
    }}
    .thumb-empty strong {{ display: block; font-size: 15px; color: var(--ink); margin-bottom: 4px; }}
    .card-body {{ padding: 12px 14px; display: flex; flex-direction: column; gap: 8px; flex: 1; }}
    .card-head {{ display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }}
    .asset-id {{ font-family: var(--font-mono); font-size: 12px; font-weight: 600; word-break: break-all; }}
    .badges {{ display: flex; flex-wrap: wrap; gap: 5px; }}
    .badge {{
      font-family: var(--font-mono); font-size: 10px; padding: 2px 7px; border-radius: 4px;
      border: 1px solid var(--rule); background: var(--paper-2); color: var(--ink);
    }}
    .b-prod {{ background: #E6F3EC; color: var(--jade); border-color: rgba(45,115,82,0.3); }}
    .b-interim {{ background: #FDF3DF; color: var(--accent); border-color: rgba(152,101,36,0.35); }}
    .b-missing {{ background: #FAECEB; color: var(--rose); border-color: rgba(142,68,61,0.3); }}
    .b-prov {{ background: #E9F2FA; color: var(--blue); border-color: rgba(39,117,182,0.3); }}
    .notes {{ font-size: 12px; color: var(--muted); }}
    .file-list {{ font-family: var(--font-mono); font-size: 11px; color: var(--ink); }}
    .file-list div {{ white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }}

    details {{
      border-top: 1px dashed var(--rule); padding-top: 8px; margin-top: 4px; font-size: 12px;
    }}
    summary {{ cursor: pointer; font-weight: 600; color: var(--blue); user-select: none; }}
    .prov-box {{
      margin-top: 8px; background: var(--paper); border: 1px solid var(--rule);
      border-radius: 6px; padding: 8px 10px; font-family: var(--font-mono); font-size: 11px;
      white-space: pre-wrap; word-break: break-word; max-height: 220px; overflow-y: auto;
    }}
    .btn-row {{ display: flex; gap: 6px; margin-top: auto; padding-top: 6px; }}
    .btn {{
      font-family: var(--font-mono); font-size: 11px; padding: 5px 9px; border-radius: 6px;
      border: 1px solid var(--rule); background: var(--paper-2); color: var(--ink); cursor: pointer;
    }}
    .btn:hover {{ background: var(--ink); color: var(--paper); }}

    /* Audio QA table */
    .audio-list {{ display: flex; flex-direction: column; gap: 8px; }}
    .audio-row {{
      background: var(--card); border: 1px solid var(--rule); border-radius: 8px;
      padding: 10px 14px; display: flex; flex-wrap: wrap; align-items: center;
      justify-content: space-between; gap: 10px;
    }}
    .qa-checks {{ display: flex; gap: 12px; font-size: 12px; color: var(--muted); }}
    .qa-checks label {{ display: inline-flex; align-items: center; gap: 4px; cursor: pointer; }}

    /* Lightbox */
    .modal {{
      position: fixed; inset: 0; background: rgba(20, 14, 10, 0.84); display: none;
      align-items: center; justify-content: center; padding: 24px; z-index: 99;
    }}
    .modal.open {{ display: flex; }}
    .modal-inner {{
      background: var(--card); border-radius: 10px; max-width: 92vw; max-height: 92vh;
      padding: 16px; display: flex; flex-direction: column; gap: 10px; overflow: auto;
    }}
    .modal-inner img {{ max-width: 84vw; max-height: 74vh; object-fit: contain; }}
    .modal-bar {{ display: flex; justify-content: space-between; align-items: center; gap: 12px; }}
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <div class="eyebrow">Bobamama Asset Operations · Manifest + Provenance Driven</div>
        <h1>Visual Asset Library &amp; Production Checklist</h1>
      </div>
      <div class="meta-pill" id="metaPill">Loading...</div>
    </header>

    <section class="waves" id="waveCards"></section>

    <section class="controls">
      <div class="control-row">
        <span class="row-label">Search</span>
        <input id="searchInput" class="search" type="search" placeholder="Filter by ID, path, model, prompt, or notes..." />
      </div>
      <div class="control-row" id="waveChips"></div>
      <div class="control-row" id="statusChips"></div>
      <div class="control-row" id="catChips"></div>
    </section>

    <div class="summary-line">
      <span id="countText"></span>
      <span style="font-family:var(--font-mono);font-size:11px;">Checklist state saved locally in browser</span>
    </div>

    <main id="content"></main>
  </div>

  <div class="modal" id="lightbox" onclick="if(event.target===this) closeModal()">
    <div class="modal-inner">
      <div class="modal-bar">
        <strong id="lbTitle" style="font-family:var(--font-mono);font-size:13px;"></strong>
        <button class="btn" onclick="closeModal()">Close</button>
      </div>
      <img id="lbImg" alt="" />
      <div id="lbMeta" style="font-size:12px;color:var(--muted);"></div>
    </div>
  </div>

  <script>
    const ASSETS = {payload_json};
    const META = {meta_json};
    const QA_KEY = 'bobamama_asset_qa_v1';
    const qaState = JSON.parse(localStorage.getItem(QA_KEY) || '{{}}');

    const state = {{ wave: 'all', status: 'all', category: 'all', q: '' }};

    const WAVE_LABELS = {{
      all: 'All Waves',
      wave1: 'Wave 1 · Landing & Cards',
      wave2: 'Wave 2 · Scenes & Sprites',
      wave3: 'Wave 3 · Native Audio',
      done: 'Done · Prod & Vector',
      deferred: 'Deferred · Parallax Hub'
    }};

    function saveQa(id, field, val) {{
      qaState[id] = qaState[id] || {{}};
      qaState[id][field] = val;
      localStorage.setItem(QA_KEY, JSON.stringify(qaState));
    }}

    function copyText(text, btn) {{
      navigator.clipboard.writeText(text).then(() => {{
        const prev = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => btn.textContent = prev, 1200);
      }});
    }}

    function openModal(src, title, meta) {{
      document.getElementById('lbImg').src = src;
      document.getElementById('lbTitle').textContent = title;
      document.getElementById('lbMeta').textContent = meta;
      document.getElementById('lightbox').classList.add('open');
    }}
    function closeModal() {{ document.getElementById('lightbox').classList.remove('open'); }}

    function renderWaveCards() {{
      const order = ['wave1', 'wave2', 'wave3', 'done', 'deferred'];
      const el = document.getElementById('waveCards');
      el.innerHTML = order.map(w => {{
        const items = ASSETS.filter(a => a.wave === w);
        const ready = items.filter(a => a.exists).length;
        const pct = items.length ? Math.round((ready / items.length) * 100) : 0;
        const active = state.wave === w ? 'active' : '';
        return `
          <div class="wave-card ${{active}}" onclick="setFilter('wave', '${{w}}')">
            <div class="wave-top">
              <span class="wave-name">${{WAVE_LABELS[w]}}</span>
              <span class="wave-count">${{ready}}/${{items.length}}</span>
            </div>
            <div class="bar"><div class="bar-fill" style="width:${{pct}}%"></div></div>
            <div class="wave-sub">${{pct}}% on disk</div>
          </div>`;
      }}).join('');
    }}

    function renderChips(containerId, label, key, values, labelMap = {{}}) {{
      const el = document.getElementById(containerId);
      el.innerHTML = `<span class="row-label">${{label}}</span>` + values.map(v => {{
        const active = state[key] === v ? 'active' : '';
        const text = labelMap[v] || v;
        return `<button class="chip ${{active}}" onclick="setFilter('${{key}}', '${{v}}')">${{text}}</button>`;
      }}).join('');
    }}

    function setFilter(key, val) {{
      state[key] = (state[key] === val && val !== 'all') ? 'all' : val;
      renderAll();
    }}

    function statusClass(s) {{
      if (s === 'production' || s === 'vector_ready') return 'b-prod';
      if (s === 'interim_prototype' || s === 'placeholder_1x') return 'b-interim';
      return 'b-missing';
    }}

    function esc(s) {{
      return String(s || '').replace(/[&<>"']/g, c => ({{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}}[c]));
    }}

    function renderContent() {{
      const q = state.q.trim().toLowerCase();
      const filtered = ASSETS.filter(a => {{
        if (state.wave !== 'all' && a.wave !== state.wave) return false;
        if (state.status !== 'all' && a.status !== state.status) return false;
        if (state.category !== 'all' && a.category !== state.category) return false;
        if (q) {{
          const hay = [a.id, a.notes, a.category, a.status, ...a.files.map(f => f.path), ...a.runs.map(r => r.model + ' ' + r.prompt)].join(' ').toLowerCase();
          if (!hay.includes(q)) return false;
        }}
        return true;
      }});

      document.getElementById('countText').textContent = `Showing ${{filtered.length}} of ${{ASSETS.length}} assets`;

      const audioItems = filtered.filter(a => a.category === 'audio_speech');
      const visualItems = filtered.filter(a => a.category !== 'audio_speech');

      let htmlOut = '';

      if (visualItems.length) {{
        htmlOut += '<div class="grid">' + visualItems.map(a => {{
          const first = a.files[0] || {{}};
          const dims = (first.width && first.height) ? `${{first.width}}x${{first.height}}` : 'vector/doc';
          const sizeTxt = first.sizeKb ? ` · ${{first.sizeKb}} KB` : '';
          const relSrc = a.previewPath ? '../../' + a.previewPath : '';
          const thumb = a.previewPath
            ? `<div class="thumb-box" onclick="openModal('${{esc(relSrc)}}', '${{esc(a.id)}}', '${{esc(dims + sizeTxt)}}')"><img src="${{esc(relSrc)}}" loading="lazy" alt="${{esc(a.id)}}" /></div>`
            : `<div class="thumb-box thumb-empty"><div><strong>${{esc(dims)}}</strong>${{esc(a.category)}} · ${{a.exists ? 'on disk' : 'missing'}}</div></div>`;

          const latestRun = a.runs.length ? a.runs[a.runs.length - 1] : null;
          const provBadge = latestRun ? `<span class="badge b-prov">${{esc(latestRun.runId)}} · ${{esc(latestRun.model.split(' ')[0])}}</span>` : '';
          const provDetails = latestRun ? `
            <details>
              <summary>Provenance (${{esc(latestRun.provider)}} · ${{esc(latestRun.model)}})</summary>
              <div class="prov-box">runId: ${{esc(latestRun.runId)}}
date: ${{esc(latestRun.date)}}
params: ${{esc(JSON.stringify(latestRun.params))}}
refs: ${{esc((latestRun.referenceImages || []).join(', ') || 'none')}}
post: ${{esc(latestRun.postProcessing)}}

PROMPT:
${{esc(latestRun.prompt)}}</div>
            </details>` : '';

          const cmdBtn = a.composeCmd
            ? `<button class="btn" onclick="copyText('${{esc(a.composeCmd).replace(/'/g, "\\\\'")}}', this)">Copy compose cmd</button>`
            : '';
          const promptBtn = latestRun && latestRun.prompt
            ? `<button class="btn" onclick="copyText(decodeURIComponent('${{encodeURIComponent(latestRun.prompt)}}'), this)">Copy prompt</button>`
            : '';

          return `
            <article class="card ${{a.exists ? '' : 'missing'}}">
              ${{thumb}}
              <div class="card-body">
                <div class="card-head">
                  <span class="asset-id">${{esc(a.id)}}</span>
                  <span class="badge ${{statusClass(a.status)}}">${{esc(a.status)}}</span>
                </div>
                <div class="badges">
                  <span class="badge">${{esc(a.wave)}}</span>
                  <span class="badge">${{esc(a.category)}}</span>
                  <span class="badge">${{esc(dims)}}${{esc(sizeTxt)}}</span>
                  ${{provBadge}}
                </div>
                <p class="notes">${{esc(a.notes)}}</p>
                <div class="file-list">${{a.files.map(f => `<div title="${{esc(f.path)}}">${{f.exists ? '✓' : '○'}} ${{esc(f.path)}}</div>`).join('')}}</div>
                ${{provDetails}}
                ${{(cmdBtn || promptBtn) ? `<div class="btn-row">${{cmdBtn}}${{promptBtn}}</div>` : ''}}
              </div>
            </article>`;
        }}).join('') + '</div>';
      }}

      if (audioItems.length) {{
        htmlOut += `<h2 style="font-family:var(--font-serif);font-size:20px;margin:28px 0 12px;">Native Taiwanese Hokkien Speech Checklist (${{audioItems.length}})</h2>`;
        htmlOut += '<div class="audio-list">' + audioItems.map(a => {{
          const qas = qaState[a.id] || {{}};
          const player = a.audioPath ? `<audio controls preload="none" src="../../${{esc(a.audioPath)}}" style="height:30px;"></audio>` : '';
          return `
            <div class="audio-row">
              <div>
                <div class="asset-id">${{esc(a.id)}} <span class="badge ${{statusClass(a.status)}}">${{esc(a.status)}}</span></div>
                <div class="notes">${{esc(a.notes)}}</div>
              </div>
              ${{player}}
              <div class="qa-checks">
                <label><input type="checkbox" ${{qas.rec ? 'checked' : ''}} onchange="saveQa('${{esc(a.id)}}','rec',this.checked)"/> Recorded</label>
                <label><input type="checkbox" ${{qas.native ? 'checked' : ''}} onchange="saveQa('${{esc(a.id)}}','native',this.checked)"/> Native OK</label>
                <label><input type="checkbox" ${{qas.lufs ? 'checked' : ''}} onchange="saveQa('${{esc(a.id)}}','lufs',this.checked)"/> -16 LUFS</label>
              </div>
            </div>`;
        }}).join('') + '</div>';
      }}

      if (!htmlOut) {{
        htmlOut = '<p style="padding:32px;text-align:center;color:var(--muted);">No matching assets for current filters.</p>';
      }}
      document.getElementById('content').innerHTML = htmlOut;
    }}

    function renderAll() {{
      document.getElementById('metaPill').textContent = `${{META.totalManifest}} manifest items · ${{META.totalLoggedRuns}} logged runs`;
      renderWaveCards();
      renderChips('waveChips', 'Wave', 'wave', ['all', 'wave1', 'wave2', 'wave3', 'done', 'deferred'], WAVE_LABELS);
      renderChips('statusChips', 'Status', 'status', ['all', 'production', 'vector_ready', 'interim_prototype', 'placeholder_1x', 'external_required']);
      const cats = ['all', ...Array.from(new Set(ASSETS.map(a => a.category))).sort()];
      renderChips('catChips', 'Category', 'category', cats);
      renderContent();
    }}

    document.getElementById('searchInput').addEventListener('input', e => {{
      state.q = e.target.value;
      renderContent();
    }});

    renderAll();
  </script>
</body>
</html>
"""


STATUS_ZH = {
    "production": "已上线",
    "vector_ready": "矢量就绪",
    "interim_prototype": "过渡原型",
    "placeholder_1x": "1x 占位",
    "external_required": "待制作",
}

CAT_ZH = {
    "hero": "首页横幅",
    "og": "分享图 OG",
    "scene": "场景/竖卡",
    "avatar": "头像",
    "sprite": "情绪立绘",
    "hub_layer": "视差层",
    "ui_icon": "UI 图标",
    "icon": "应用图标",
    "pwa": "PWA 清单",
    "audio_speech": "台语人声",
    "audio_sfx": "交互音效",
    "spec": "规范文档",
    "schema": "结构校验",
    "script": "脚本工具",
}

WAVE_ZH = {
    "wave1": "第一波 · 着陆页与角色卡片",
    "wave2": "第二波 · 章节场景与情绪立绘",
    "wave3": "第三波 · 台语真人语音",
    "deferred": "已延后 · 旧版五层视差店面",
    "done": "已完成 · 正式与矢量资产",
}


def write_markdown(records: list[dict], meta: dict) -> None:
    wave_order = ["wave1", "wave2", "wave3", "deferred", "done"]
    lines = [
        "# Bobamama 资产清单与更新进度表",
        "",
        f"> 由 `assets/asset-manifest.json`（{meta['totalManifest']} 项）与 `docs/assets/GENERATION-LOG.md`（{meta['totalLoggedRuns']} 条溯源记录）自动生成。更新命令：`python scripts/build-asset-library.py`。",
        "",
        "## 总览",
        "",
        "| 波次 | 磁盘已有 | 总数 |",
        "|---|---:|---:|",
    ]
    for wkey in wave_order:
        items = [r for r in records if r["wave"] == wkey]
        ready = sum(1 for r in items if r["exists"])
        lines.append(f"| {WAVE_ZH[wkey]} | {ready} | {len(items)} |")

    for wkey in wave_order:
        items = [r for r in records if r["wave"] == wkey]
        if not items:
            continue
        lines.extend([
            "",
            f"## {WAVE_ZH[wkey]}（{len(items)} 项）",
            "",
            "| 完成 | 资产 ID | 状态 | 分类 | 尺寸 | 文件路径 | 溯源记录 / 模型 |",
            "|---|---|---|---|---|---|---|",
        ])
        for r in items:
            box = "[x]" if r["status"] in ("production", "vector_ready") else "[ ]"
            f0 = r["files"][0] if r["files"] else {}
            dims = f"{f0['width']}x{f0['height']}" if f0.get("width") and f0.get("height") else "-"
            path = f0.get("path", "-")
            if r["runs"]:
                last = r["runs"][-1]
                prov = f"`{last['runId']}`（{last['model']}）"
            else:
                prov = "-"
            st_zh = STATUS_ZH.get(r["status"], r["status"])
            cat_zh = CAT_ZH.get(r["category"], r["category"])
            lines.append(f"| {box} | `{r['id']}` | {st_zh} | {cat_zh} | {dims} | `{path}` | {prov} |")

    OUT_MD.write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")


def write_csv(records: list[dict]) -> None:
    fields = [
        "波次", "状态", "磁盘已有", "资产ID", "分类", "轨道", "分级",
        "尺寸", "体积KB", "主文件路径", "溯源ID", "生成模型", "备注",
    ]
    with OUT_CSV.open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        for r in records:
            f0 = r["files"][0] if r["files"] else {}
            dims = f"{f0['width']}x{f0['height']}" if f0.get("width") and f0.get("height") else ""
            last = r["runs"][-1] if r["runs"] else {}
            w.writerow({
                "波次": WAVE_ZH.get(r["wave"], r["wave"]),
                "状态": STATUS_ZH.get(r["status"], r["status"]),
                "磁盘已有": "是" if r["exists"] else "否",
                "资产ID": r["id"],
                "分类": CAT_ZH.get(r["category"], r["category"]),
                "轨道": r["track"],
                "分级": f"T{r['tier']}",
                "尺寸": dims,
                "体积KB": f0.get("sizeKb") or "",
                "主文件路径": f0.get("path", ""),
                "溯源ID": last.get("runId", ""),
                "生成模型": last.get("model", ""),
                "备注": r["notes"],
            })


def main() -> None:
    records, meta = build_records()
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    write_markdown(records, meta)
    write_csv(records)
    print(f"Generated {OUT_MD} and {OUT_CSV} ({len(records)} items, {meta['totalLoggedRuns']} provenance runs linked)")


if __name__ == "__main__":
    main()
