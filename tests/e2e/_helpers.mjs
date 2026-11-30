/**
 * Shared non-test utilities for Bobamama 4-Tier Opaque-Box E2E Suite.
 *
 * Design principles:
 * - Zero external npm dependencies (Node 22 stdlib + optional python3 Pillow checks).
 * - Dynamic imports for M1/M2/M3 modules so test files always load cleanly.
 * - Tolerant contract-reading adapters that strictly enforce PROJECT.md contracts
 *   without over-constraining unspecified internal property names.
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import http from 'node:http';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '..', '..');

// ---------------------------------------------------------------------------
// Canonical Constants from PROJECT.md & DESIGN.md
// ---------------------------------------------------------------------------

export const DESIGN_PALETTE_TOKENS = Object.freeze({
  milk: '#FFF8F0',
  foam: '#FFFCF7',
  chalk: '#FFF9EC',
  bark: '#7A5649',
  'bark-deep': '#5B3F34',
  ink: '#3D2A22',
  wood: '#B98962',
  'wood-light': '#D2A77C',
  leaf: '#739D5B',
  'leaf-ink': '#4C673C',
  'leaf-light': '#B1D07F',
  'leaf-pale': '#EAF2D9',
  cta: '#FFEF6E',
  blush: '#F5A3A0',
  'page-wash-top': '#E8F0D8',
  'page-wash-bottom': '#F3E6D4',
});

export const DESIGN_PALETTE_HEX_SET = new Set(Object.values(DESIGN_PALETTE_TOKENS));

/**
 * Allowed SVG hex colors per Explorer 1 Section 2.2:
 * - 16 canonical DESIGN.md tokens
 * - #EFE6DA (PROJECT.md §4 muted cream locked-avatar backing)
 * - #FFFFFF (specular highlight on pearl/cup icons)
 */
export const ALLOWED_SVG_HEX_SET = new Set([
  ...DESIGN_PALETTE_HEX_SET,
  '#EFE6DA',
  '#FFFFFF',
]);

export const CANONICAL_IDS = Object.freeze({
  bobamamaSprites: [
    'spr_bobamama_warm',
    'spr_bobamama_listen',
    'spr_bobamama_encourage',
    'spr_bobamama_proud',
    'spr_bobamama_tease',
  ],
  amingSprites: [
    'spr_aming_cheerful',
    'spr_aming_shy',
    'spr_aming_curious',
    'spr_aming_celebrate',
  ],
  castAvatars: [
    'spr_auntie_locked',
    'spr_auntie_open',
    'spr_uncle_locked',
    'spr_uncle_open',
  ],
  hubLayers: [
    'hub_counter',
    'hub_menu_board',
    'hub_boba_pot',
    'hub_shop_cat',
  ],
  placementAudio: [
    'aud_place_welcome',
    'aud_place_l1',
    'aud_place_l2',
    'aud_place_l3',
    'aud_place_l4',
    'aud_place_t1_a',
    'aud_place_t1_b',
    'aud_place_t2_a',
    'aud_place_t2_b',
  ],
  chapter1DialogueAudio: [
    'aud_ch1_dlg_01',
    'aud_ch1_dlg_02',
    'aud_ch1_dlg_03',
    'aud_ch1_dlg_04',
    'aud_ch1_dlg_05',
    'aud_ch1_dlg_06',
    'aud_ch1_dlg_07',
    'aud_ch1_dlg_08',
    'aud_ch1_dlg_09',
  ],
  citationToneAudio: [
    'aud_tone_1',
    'aud_tone_2',
    'aud_tone_3',
    'aud_tone_4',
    'aud_tone_5',
    'aud_tone_7',
    'aud_tone_8',
  ],
  chapter1VocabAudio: [
    'aud_ch1_voc_ama',
    'aud_ch1_voc_tsiahpabe',
    'aud_ch1_voc_behlim',
    'aud_ch1_voc_tsitpue',
    'aud_ch1_voc_lingte',
    'aud_ch1_voc_maisiunntinn',
    'aud_ch1_voc_tosia',
    'aud_ch1_voc_holim',
  ],
  sfx: [
    'sfx_tap_wood',
    'sfx_pearl_pop',
    'sfx_cup_clink',
    'sfx_tone_correct',
    'sfx_gentle_nudge',
    'sfx_unlock_chime',
  ],
});

export const ALL_56_CANONICAL_IDS = Object.freeze([
  ...CANONICAL_IDS.bobamamaSprites,
  ...CANONICAL_IDS.amingSprites,
  ...CANONICAL_IDS.castAvatars,
  ...CANONICAL_IDS.hubLayers,
  ...CANONICAL_IDS.placementAudio,
  ...CANONICAL_IDS.chapter1DialogueAudio,
  ...CANONICAL_IDS.citationToneAudio,
  ...CANONICAL_IDS.chapter1VocabAudio,
  ...CANONICAL_IDS.sfx,
]);

export const ALL_33_VOICE_AUDIO_IDS = Object.freeze([
  ...CANONICAL_IDS.placementAudio,
  ...CANONICAL_IDS.chapter1DialogueAudio,
  ...CANONICAL_IDS.citationToneAudio,
  ...CANONICAL_IDS.chapter1VocabAudio,
]);

export const REQUIRED_UI_ICON_FILES = Object.freeze([
  'icon-pearl.svg',
  'icon-boba-cup.svg',
  'icon-teacup.svg',
  'icon-lock.svg',
  'icon-unlocked.svg',
  'icon-audio.svg',
  'icon-mic.svg',
  'icon-tone-1.svg',
  'icon-tone-2.svg',
  'icon-tone-3.svg',
  'icon-tone-4.svg',
  'icon-tone-5.svg',
  'icon-tone-7.svg',
  'icon-tone-8.svg',
]);

export const REQUIRED_AVATAR_SVG_FILES = Object.freeze([
  'auntie-lin-locked.svg',
  'uncle-chen-locked.svg',
  'avatar-frame.svg',
]);

export const REQUIRED_PWA_ICONS = Object.freeze([
  { path: 'icons/apple-touch-icon.png', width: 180, height: 180 },
  { path: 'icons/icon-192.png', width: 192, height: 192 },
  { path: 'icons/icon-512.png', width: 512, height: 512 },
  { path: 'icons/icon-maskable-192.png', width: 192, height: 192 },
  { path: 'icons/icon-maskable-512.png', width: 512, height: 512 },
]);

export const VALID_HOKKIEN_TONES = Object.freeze([1, 2, 3, 4, 5, 7, 8]);

export const TRACKABLE_TONE_KEYS = Object.freeze([
  'T1',
  'T2',
  'T3',
  'T4',
  'T5',
  'T7',
  'T8',
]);

export const TRACKABLE_SANDHI_KEYS = Object.freeze([
  '1->7',
  '2->1',
  '3->2',
  '7->3',
  '5->7',
  '4p->8',
  '4h->2',
  '8p->4',
  '8h->3',
  'pre-neutral',
]);

// ---------------------------------------------------------------------------
// Filesystem & JSON Helpers
// ---------------------------------------------------------------------------

export function repoPath(...segments) {
  return path.join(REPO_ROOT, ...segments);
}

export function fileExists(relPath) {
  return fs.existsSync(repoPath(relPath));
}

export function readText(relPath) {
  return fs.readFileSync(repoPath(relPath), 'utf8');
}

export function readJson(relPath) {
  return JSON.parse(readText(relPath));
}

export function countCjkChars(text) {
  const matches = text.match(/[\u4E00-\u9FFF]/g);
  return matches ? matches.length : 0;
}

export function hasHanzi(text) {
  return /[\u4E00-\u9FFF]/.test(String(text));
}

// ---------------------------------------------------------------------------
// Dynamic Module Loaders (NEVER top-level static imports of M1/M2/M3)
// ---------------------------------------------------------------------------

export async function loadLearningBarrel() {
  const fullPath = repoPath('app', 'learning', 'index.mjs');
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing learning engine barrel: ${fullPath}`);
  }
  return import(pathToFileURL(fullPath).href);
}

export async function loadLearningEngine(name) {
  const fullPath = repoPath('app', 'learning', 'engine', `${name}.mjs`);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing learning engine module: ${fullPath}`);
  }
  return import(pathToFileURL(fullPath).href);
}

// ---------------------------------------------------------------------------
// Image Inspection (PNG/JPEG binary header + Python Pillow variance check)
// ---------------------------------------------------------------------------

/**
 * Reads PNG dimensions directly from the PNG IHDR chunk (zero external deps).
 */
export function readPngInfo(absPath) {
  const buf = fs.readFileSync(absPath);
  const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (buf.length < 24 || !buf.subarray(0, 8).equals(PNG_SIG)) {
    throw new Error(`Invalid PNG signature: ${absPath}`);
  }
  const chunkType = buf.subarray(12, 16).toString('ascii');
  if (chunkType !== 'IHDR') {
    throw new Error(`Missing PNG IHDR chunk: ${absPath}`);
  }
  return {
    format: 'PNG',
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
    bytes: buf.length,
  };
}

/**
 * Reads JPEG dimensions directly from SOF0/SOF1/SOF2 markers (zero external deps).
 */
export function readJpegInfo(absPath) {
  const buf = fs.readFileSync(absPath);
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) {
    throw new Error(`Invalid JPEG SOI signature: ${absPath}`);
  }
  let offset = 2;
  while (offset + 4 < buf.length) {
    if (buf[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    while (offset < buf.length && buf[offset] === 0xff) {
      offset += 1;
    }
    if (offset >= buf.length) break;
    const marker = buf[offset];
    offset += 1;
    // Standalone markers
    if (marker === 0xd9 || marker === 0xda) break;
    if (marker >= 0xd0 && marker <= 0xd7) continue;
    if (offset + 2 > buf.length) break;
    const segLen = buf.readUInt16BE(offset);
    if (
      marker === 0xc0 ||
      marker === 0xc1 ||
      marker === 0xc2 ||
      marker === 0xc3
    ) {
      const height = buf.readUInt16BE(offset + 3);
      const width = buf.readUInt16BE(offset + 5);
      return { format: 'JPEG', width, height, bytes: buf.length };
    }
    offset += segLen;
  }
  throw new Error(`Unable to locate JPEG SOF frame in: ${absPath}`);
}

/**
 * Uses python3 + Pillow to inspect raster format, exact dimensions, and pixel diversity.
 */
export function inspectRasterWithPillow(absPath) {
  const script = `
import json, sys
from PIL import Image
im = Image.open(sys.argv[1])
im.load()
rgb = im.convert("RGB")
extrema = rgb.getextrema()
channel_spans = [hi - lo for (lo, hi) in extrema]
colors = rgb.getcolors(maxcolors=256)
unique_colors_capped = len(colors) if colors is not None else 257
print(json.dumps({
  "format": im.format,
  "mode": im.mode,
  "width": im.width,
  "height": im.height,
  "channelSpans": channel_spans,
  "uniqueColorsCapped": unique_colors_capped
}))
`;
  const out = execFileSync('python3', ['-c', script, absPath], {
    encoding: 'utf8',
  });
  return JSON.parse(out.trim());
}

// ---------------------------------------------------------------------------
// Non-Brittle SVG Validator (Explorer 1 §2.2)
// ---------------------------------------------------------------------------

function normalizeColorToHex(raw) {
  if (!raw) return null;
  const val = raw.trim();
  const lower = val.toLowerCase();
  if (
    lower === 'none' ||
    lower === 'transparent' ||
    lower === 'currentcolor' ||
    lower === 'inherit'
  ) {
    return null;
  }

  if (lower.startsWith('url(')) {
    const closeIdx = val.indexOf(')');
    if (closeIdx === -1) return `UNRECOGNIZED:${val}`;
    const fallback = val.slice(closeIdx + 1).trim();
    if (!fallback) return null;
    return normalizeColorToHex(fallback);
  }

  // Hex: #RGB, #RGBA, #RRGGBB, #RRGGBBAA
  const hexMatch = /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(val);
  if (hexMatch) {
    const h = hexMatch[1].toUpperCase();
    if (h.length === 3 || h.length === 4) {
      return `#${h[0]}${h[0]}${h[1]}${h[1]}${h[2]}${h[2]}`;
    }
    return `#${h.slice(0, 6)}`;
  }

  // rgb(...) / rgba(...)
  const rgbMatch =
    /^rgba?\(\s*([0-9.]+)\s*[,\s]\s*([0-9.]+)\s*[,\s]\s*([0-9.]+)(?:\s*[,/]\s*[0-9.%]+)?\s*\)$/i.exec(
      val
    );
  if (rgbMatch) {
    const toHex = (n) =>
      Math.max(0, Math.min(255, Math.round(Number(n))))
        .toString(16)
        .padStart(2, '0')
        .toUpperCase();
    return `#${toHex(rgbMatch[1])}${toHex(rgbMatch[2])}${toHex(rgbMatch[3])}`;
  }

  // Named colors (e.g. white/black)
  if (lower === 'white') return '#FFFFFF';
  if (lower === 'black') return '#000000';

  return `UNRECOGNIZED:${val}`;
}

export function isAllowedSvgColor(raw) {
  const hex = normalizeColorToHex(raw);
  if (!hex) return true;
  return ALLOWED_SVG_HEX_SET.has(hex);
}

// ---------------------------------------------------------------------------
// Attribute-Order-Independent HTML Tag Helpers
// ---------------------------------------------------------------------------

export function stripHtmlComments(html) {
  return String(html || '').replace(/<!--[\s\S]*?-->/g, '');
}

export function findHtmlTags(html, tagName) {
  const clean = stripHtmlComments(html);
  const tagRegex = new RegExp(`<${tagName}\\b([^>]*)>`, 'gi');
  const attrRegex = /([a-zA-Z0-9_:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  const results = [];
  let m;
  while ((m = tagRegex.exec(clean)) !== null) {
    const attrs = {};
    const attrStr = m[1] || '';
    let am;
    while ((am = attrRegex.exec(attrStr)) !== null) {
      attrs[am[1].toLowerCase()] = am[2] ?? am[3] ?? '';
    }
    results.push(attrs);
  }
  return results;
}

export function hasMetaTag(html, attrName, attrValue, contentMatcher) {
  const targetAttr = attrName.toLowerCase();
  const targetVal = String(attrValue).toLowerCase();
  return findHtmlTags(html, 'meta').some((attrs) => {
    if (String(attrs[targetAttr] || '').toLowerCase() !== targetVal) return false;
    const content = attrs.content ?? '';
    if (contentMatcher instanceof RegExp) return contentMatcher.test(content);
    if (typeof contentMatcher === 'function') return Boolean(contentMatcher(content));
    return content === String(contentMatcher);
  });
}

export function hasLinkTag(html, relValue, hrefMatcher) {
  const targetRel = String(relValue).toLowerCase();
  return findHtmlTags(html, 'link').some((attrs) => {
    const relTokens = String(attrs.rel || '')
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    if (!relTokens.includes(targetRel)) return false;
    const href = attrs.href ?? '';
    if (hrefMatcher instanceof RegExp) return hrefMatcher.test(href);
    if (typeof hrefMatcher === 'function') return Boolean(hrefMatcher(href));
    return href === String(hrefMatcher);
  });
}

/**
 * Validates an SVG file for XML well-formedness (via Python ElementTree),
 * root <svg>, xmlns, viewBox, >=1 primitive, zero <script>/on* handlers,
 * valid url(#id) refs, and strict DESIGN.md palette compliance.
 */
export function validateSvgFile(absPath) {
  const xmlText = fs.readFileSync(absPath, 'utf8');
  const script = `
import json, re, sys
import xml.etree.ElementTree as ET

text = open(sys.argv[1], "r", encoding="utf-8").read()
try:
    root = ET.fromstring(text)
except ET.ParseError as exc:
    print(json.dumps({"ok": False, "error": f"XML ParseError: {exc}"}))
    sys.exit(0)

def local_name(tag):
    return tag.split("}", 1)[-1] if "}" in tag else tag

xmlns = root.tag.split("}", 1)[0].lstrip("{") if "}" in root.tag else ""
ids = set()
primitives = 0
scripts = []
event_attrs = []
color_values = []
url_refs = []

PRIMITIVE_TAGS = {"path", "circle", "rect", "ellipse", "polygon", "polyline", "line"}
COLOR_ATTRS = {"fill", "stroke", "stop-color", "flood-color", "lighting-color"}

for elem in root.iter():
    lname = local_name(elem.tag).lower()
    if lname == "script":
        scripts.append(lname)
    if lname in PRIMITIVE_TAGS:
        primitives += 1
    for k, v in elem.attrib.items():
        ak = local_name(k).lower()
        if ak == "id":
            ids.add(v)
        if ak.startswith("on"):
            event_attrs.append(ak)
        if ak in COLOR_ATTRS:
            color_values.append(v)
            m = re.search(r"url\\(#([^)]+)\\)", v)
            if m:
                url_refs.append(m.group(1))
        if ak == "style":
            for decl in v.split(";"):
                if ":" in decl:
                    prop, val = decl.split(":", 1)
                    if prop.strip().lower() in COLOR_ATTRS:
                        val_s = val.strip()
                        color_values.append(val_s)
                        m = re.search(r"url\\(#([^)]+)\\)", val_s)
                        if m:
                            url_refs.append(m.group(1))
    if lname == "style" and elem.text:
        for m in re.finditer(r"(?:fill|stroke|stop-color)\\s*:\\s*([^;}\\n]+)", elem.text, re.I):
            val_s = m.group(1).strip()
            color_values.append(val_s)
            um = re.search(r"url\\(#([^)]+)\\)", val_s)
            if um:
                url_refs.append(um.group(1))

print(json.dumps({
    "ok": True,
    "rootTag": local_name(root.tag),
    "xmlns": xmlns,
    "viewBox": root.attrib.get("viewBox", ""),
    "primitives": primitives,
    "scripts": scripts,
    "eventAttrs": event_attrs,
    "ids": sorted(ids),
    "urlRefs": url_refs,
    "colorValues": color_values
}))
`;
  const raw = execFileSync('python3', ['-c', script, absPath], {
    encoding: 'utf8',
  });
  const parsed = JSON.parse(raw.trim());
  const errors = [];

  if (!parsed.ok) {
    return { ok: false, errors: [parsed.error], colors: [], xmlText };
  }
  if (parsed.rootTag !== 'svg') {
    errors.push(`Root tag must be <svg>, got <${parsed.rootTag}>`);
  }
  if (parsed.xmlns !== 'http://www.w3.org/2000/svg') {
    errors.push(`Missing or invalid SVG xmlns: "${parsed.xmlns}"`);
  }
  const vbParts = String(parsed.viewBox || '')
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  if (
    vbParts.length !== 4 ||
    vbParts.some((n) => !Number.isFinite(n)) ||
    vbParts[2] <= 0 ||
    vbParts[3] <= 0
  ) {
    errors.push(`Invalid or missing viewBox: "${parsed.viewBox}"`);
  }
  if (parsed.primitives < 1) {
    errors.push('SVG contains zero drawing primitives');
  }
  if (parsed.scripts.length > 0) {
    errors.push('SVG contains forbidden <script> element');
  }
  if (parsed.eventAttrs.length > 0) {
    errors.push(`SVG contains forbidden inline event attributes: ${parsed.eventAttrs.join(', ')}`);
  }
  const idSet = new Set(parsed.ids);
  for (const refId of parsed.urlRefs) {
    if (!idSet.has(refId)) {
      errors.push(`Broken url(#${refId}) reference inside SVG`);
    }
  }

  const normalizedColors = [];
  for (const rawColor of parsed.colorValues) {
    const hex = normalizeColorToHex(rawColor);
    if (!hex) continue;
    normalizedColors.push(hex);
    if (!ALLOWED_SVG_HEX_SET.has(hex)) {
      errors.push(`Off-palette SVG color "${rawColor}" (normalized: ${hex})`);
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    colors: [...new Set(normalizedColors)],
    viewBox: parsed.viewBox,
    primitives: parsed.primitives,
    xmlText,
  };
}

// ---------------------------------------------------------------------------
// Web Audio Mock & Non-Brittle SFX Engine Loader (A-12)
// ---------------------------------------------------------------------------

export function createMockAudioContextClass() {
  const calls = {
    contextsCreated: 0,
    oscillatorsCreated: 0,
    bufferSourcesCreated: 0,
    gainsCreated: 0,
    filtersCreated: 0,
    starts: 0,
    stops: 0,
    connects: 0,
  };

  function makeParam(initial = 0) {
    return {
      value: initial,
      setValueAtTime() {},
      linearRampToValueAtTime() {},
      exponentialRampToValueAtTime() {},
      setTargetAtTime() {},
      cancelScheduledValues() {},
    };
  }

  function makeNode(extra = {}) {
    return {
      connect(dest) {
        calls.connects += 1;
        return dest || makeNode();
      },
      disconnect() {},
      ...extra,
    };
  }

  class MockAudioContext {
    constructor() {
      calls.contextsCreated += 1;
      this.currentTime = 0;
      this.sampleRate = 44100;
      this.state = 'running';
      this.destination = makeNode();
    }
    resume() {
      this.state = 'running';
      return Promise.resolve();
    }
    close() {
      this.state = 'closed';
      return Promise.resolve();
    }
    createGain() {
      calls.gainsCreated += 1;
      return makeNode({ gain: makeParam(1) });
    }
    createOscillator() {
      calls.oscillatorsCreated += 1;
      return makeNode({
        type: 'sine',
        frequency: makeParam(440),
        detune: makeParam(0),
        start() {
          calls.starts += 1;
        },
        stop() {
          calls.stops += 1;
        },
      });
    }
    createBiquadFilter() {
      calls.filtersCreated += 1;
      return makeNode({
        type: 'lowpass',
        frequency: makeParam(1000),
        Q: makeParam(1),
        gain: makeParam(0),
      });
    }
    createBuffer(channels, length, sampleRate) {
      const data = Array.from({ length: channels }, () => new Float32Array(length));
      return {
        numberOfChannels: channels,
        length,
        sampleRate,
        getChannelData(ch) {
          return data[ch] || new Float32Array(length);
        },
      };
    }
    createBufferSource() {
      calls.bufferSourcesCreated += 1;
      return makeNode({
        buffer: null,
        playbackRate: makeParam(1),
        start() {
          calls.starts += 1;
        },
        stop() {
          calls.stops += 1;
        },
      });
    }
  }

  return { MockAudioContext, calls };
}

/**
 * Loads `assets/audio/sfx-engine.js` whether authored as UMD/IIFE/CommonJS
 * or ES Module, with an injectable AudioContext (or undefined for headless fallback).
 */
export async function loadSfxEngine({ AudioContextClass } = {}) {
  const fullPath = repoPath('assets', 'audio', 'sfx-engine.js');
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing SFX engine: ${fullPath}`);
  }
  const source = fs.readFileSync(fullPath, 'utf8');
  const looksLikeEsm = /^\s*export\s+(?:default|const|function|class|async|\{)/m.test(source);

  let rawExport;

  if (looksLikeEsm) {
    const prevAC = globalThis.AudioContext;
    const prevWebkit = globalThis.webkitAudioContext;
    try {
      if (AudioContextClass) {
        globalThis.AudioContext = AudioContextClass;
        globalThis.webkitAudioContext = AudioContextClass;
      } else {
        delete globalThis.AudioContext;
        delete globalThis.webkitAudioContext;
      }
      // Load via data URL so each test gets a fresh module instance with its own AudioContext
      const encoded = Buffer.from(source, 'utf8').toString('base64');
      rawExport = await import(`data:text/javascript;base64,${encoded}`);
    } finally {
      if (prevAC === undefined) delete globalThis.AudioContext;
      else globalThis.AudioContext = prevAC;
      if (prevWebkit === undefined) delete globalThis.webkitAudioContext;
      else globalThis.webkitAudioContext = prevWebkit;
    }
  } else {
    const mod = { exports: {} };
    const win = {};
    if (AudioContextClass) {
      win.AudioContext = AudioContextClass;
      win.webkitAudioContext = AudioContextClass;
    }
    const sandbox = {
      window: win,
      self: win,
      globalThis: win,
      module: mod,
      exports: mod.exports,
      AudioContext: AudioContextClass,
      webkitAudioContext: AudioContextClass,
      console,
      Math,
      Float32Array,
      Set,
      Map,
      Promise,
      setTimeout,
      clearTimeout,
    };
    win.window = win;
    win.globalThis = win;
    vm.runInNewContext(source, sandbox, { filename: fullPath });

    // Discover exported object across CommonJS or global UMD namespace
    const exportedKeys = Object.keys(mod.exports || {});
    if (typeof mod.exports === 'function' || exportedKeys.length > 0) {
      rawExport = mod.exports;
    } else {
      rawExport =
        win.BobamamaSFX ||
        win.BobamamaSfx ||
        win.BobaSFX ||
        win.sfxEngine ||
        win.SFX ||
        win;
    }
  }

  // Normalize play invocation across plausible API shapes
  const target = rawExport?.default || rawExport;
  function play(id) {
    if (typeof target?.play === 'function') return target.play(id);
    if (typeof target?.playSfx === 'function') return target.playSfx(id);
    if (typeof target?.playSFX === 'function') return target.playSFX(id);
    if (typeof target?.trigger === 'function') return target.trigger(id);
    if (typeof target?.[id] === 'function') return target[id]();
    if (typeof rawExport?.play === 'function') return rawExport.play(id);
    if (typeof rawExport?.playSfx === 'function') return rawExport.playSfx(id);
    if (typeof rawExport?.[id] === 'function') return rawExport[id]();
    throw new Error(
      `Unable to find play/playSfx or "${id}" method on sfx-engine.js exports (keys: ${Object.keys(target || {}).join(', ')})`
    );
  }

  return { rawExport, target, play, source };
}

// ---------------------------------------------------------------------------
// Recursive JSON Inspection & Learning Engine Contract Adapters
// ---------------------------------------------------------------------------

/**
 * Recursively collects all string values matching a RegExp across any JSON value.
 */
export function extractMatchingStrings(value, regex, out = new Set()) {
  if (typeof value === 'string') {
    if (regex.test(value)) out.add(value);
    return out;
  }
  if (Array.isArray(value)) {
    for (const item of value) extractMatchingStrings(item, regex, out);
    return out;
  }
  if (value && typeof value === 'object') {
    for (const v of Object.values(value)) extractMatchingStrings(v, regex, out);
  }
  return out;
}

/**
 * Extracts all canonical-prefix IDs (spr_*, hub_*, aud_*, sfx_*) from a JSON structure.
 */
export function extractCanonicalIdsFromJson(json) {
  return extractMatchingStrings(json, /^(?:spr|hub|aud|sfx)_[a-z0-9_]+$/);
}

/**
 * Extracts all canonical IDs registered in assets/asset-manifest.json.
 * Checks entry.id, entry.canonicalId, and any canonical IDs inside entry.aliases/tags if present.
 */
export function getManifestEntryMap(manifest) {
  const byId = new Map();
  for (const entry of manifest?.assets || []) {
    if (entry?.id) byId.set(entry.id, entry);
  }
  return byId;
}

/**
 * Reads an unlock boolean from either `unlocks[key] === true` or
 * `unlocks[key]?.unlocked === true || unlocks[key]?.status === 'unlocked'`.
 */
export function isCharacterUnlocked(unlocks, charKey) {
  const val = unlocks?.[charKey];
  if (typeof val === 'boolean') return val;
  if (val && typeof val === 'object') {
    if (typeof val.unlocked === 'boolean') return val.unlocked;
    if (typeof val.isUnlocked === 'boolean') return val.isUnlocked;
    if (typeof val.status === 'string') {
      return val.status === 'unlocked' || val.status === 'open';
    }
  }
  return false;
}

/**
 * Reads mastery stats for a skill key across plausible profile shapes.
 */
export function getSkillMastery(profile, skillKey) {
  const candidates = [
    profile?.toneStats?.[skillKey],
    profile?.sandhiStats?.[skillKey],
    profile?.mastery?.[skillKey],
    profile?.skills?.[skillKey],
    profile?.skillMastery?.[skillKey],
    profile?.toneMastery?.[skillKey],
    profile?.sandhiMastery?.[skillKey],
    profile?.tones?.[skillKey],
    profile?.sandhi?.[skillKey],
    profile?.progress?.[skillKey],
    profile?.stats?.[skillKey],
  ];
  for (const c of candidates) {
    if (c && typeof c === 'object') return c;
  }
  return null;
}

/**
 * Reads the target/skill key from a backflowItem or getDueReviews() entry.
 */
export function getReviewItemKey(item) {
  if (!item || typeof item !== 'object') return undefined;
  return item.targetKey ?? item.skillKey ?? item.key ?? item.id;
}

/**
 * Builds a tolerant attempt payload for recordAttempt(profile, attempt, nowIso)
 * carrying standard documented aliases without coupling to undocumented field names.
 */
export function buildAttemptPayload({
  skillKey,
  isCorrect,
  itemId,
  sessionId,
  turnIndex,
  kind,
} = {}) {
  const inferredKind =
    kind ??
    (typeof skillKey === 'string' && (skillKey.includes('->') || skillKey === 'pre-neutral')
      ? 'sandhi'
      : 'tone');
  return {
    targetKey: skillKey,
    skillKey,
    key: skillKey,
    skill: skillKey,
    skillKeys: skillKey ? [skillKey] : [],
    kind: inferredKind,
    isCorrect: Boolean(isCorrect),
    correct: Boolean(isCorrect),
    itemId,
    id: itemId,
    ...(sessionId !== undefined ? { sessionId } : {}),
    ...(turnIndex !== undefined ? { turnIndex } : {}),
  };
}

/**
 * Reads the surface tone from an AnnotatedSyllable returned by analyzePhrase().
 */
export function getAnnotatedSurfaceTone(syl) {
  if (!syl || typeof syl !== 'object') return undefined;
  return (
    syl.surfaceTone ??
    syl.surface?.primary ??
    syl.primary ??
    syl.expectedSurfaceTone
  );
}

/**
 * Extracts the array of placement items from placement-v1.json regardless of key name.
 */
export function getPlacementItems(placementData) {
  if (Array.isArray(placementData)) return placementData;
  return (
    placementData?.items ||
    placementData?.questions ||
    placementData?.prompts ||
    []
  );
}

/**
 * Builds a tolerant placement response payload for an item from placement-v1.json.
 */
export function buildPlacementResponse(item, { correct = true } = {}) {
  const itemId = item.id ?? item.itemId;
  const options = item.options || item.choices || [];
  let selectedOptionId = null;

  if (options.length > 0) {
    const correctOpt = options.find(
      (o) =>
        o.isCorrect === true ||
        o.correct === true ||
        (item.correctOptionId && (o.id === item.correctOptionId || o.optionId === item.correctOptionId)) ||
        (item.answer && (o.id === item.answer || o.value === item.answer))
    );
    const wrongOpt = options.find((o) => o !== correctOpt);
    const chosen = correct ? (correctOpt || options[0]) : (wrongOpt || options[options.length - 1]);
    selectedOptionId = chosen?.id ?? chosen?.optionId ?? chosen?.value ?? (correct ? 'correct' : 'wrong');
  } else {
    selectedOptionId = correct
      ? (item.correctOptionId ?? item.answer ?? 'correct')
      : '__wrong__';
  }

  return {
    itemId,
    id: itemId,
    selectedOptionId,
    optionId: selectedOptionId,
    answer: selectedOptionId,
    isCorrect: Boolean(correct),
    correct: Boolean(correct),
  };
}

/**
 * Extracts dialogue turns array from chapter1-boba-shop.json.
 */
export function getChapter1Turns(ch1Data) {
  return (
    ch1Data?.dialogue ||
    ch1Data?.turns ||
    ch1Data?.dialogueTurns ||
    ch1Data?.script?.turns ||
    []
  );
}

/**
 * Extracts core vocab array from chapter1-boba-shop.json.
 */
export function getChapter1Vocab(ch1Data) {
  return (
    ch1Data?.vocabulary ||
    ch1Data?.vocab ||
    ch1Data?.coreVocabulary ||
    ch1Data?.coreVocab ||
    []
  );
}

/**
 * Extracts 5-stage loop array from chapter1-boba-shop.json.
 */
export function getChapter1Stages(ch1Data) {
  return (
    ch1Data?.stages ||
    ch1Data?.learningLoop?.stages ||
    ch1Data?.loop?.stages ||
    ch1Data?.learningLoop ||
    []
  );
}

/**
 * Extracts feedback template list from feedback-templates.json.
 */
export function getFeedbackTemplatesList(templatesData) {
  if (Array.isArray(templatesData)) return templatesData;
  if (Array.isArray(templatesData?.templates)) return templatesData.templates;
  if (templatesData?.templates && typeof templatesData.templates === 'object') {
    return Object.values(templatesData.templates);
  }
  return Object.values(templatesData || {}).filter((v) => v && typeof v === 'object');
}

/**
 * Mutates a cloned profile's chapter completion, roleplay accuracy, review sessions,
 * and skill mastery in a shape-aware manner so exact boundary tests work cleanly.
 */
export function configureProfileForUnlockBoundary(
  baseProfile,
  {
    chapter1Completed = false,
    bestRoleplayAccuracy = 0,
    skills = {},
    reviewSessionsCompleted = 0,
    auntieUnlocked = false,
  } = {}
) {
  const p = structuredClone(baseProfile);

  // Chapter 1 completion & roleplay accuracy
  const chapterStatus = chapter1Completed ? 'completed' : 'in_progress';
  if (p.chapters && typeof p.chapters === 'object') {
    const ch1Keys = Object.keys(p.chapters).filter((k) => k === 'ch1' || k === 'chapter1');
    const targetKeys = ch1Keys.length > 0 ? ch1Keys : ['ch1'];
    for (const chKey of targetKeys) {
      const chObj = p.chapters[chKey] || (p.chapters[chKey] = {});
      chObj.status = chapterStatus;
      chObj.completed = chapter1Completed;
      chObj.isCompleted = chapter1Completed;
      chObj.bestRoleplayAccuracy = bestRoleplayAccuracy;
      chObj.roleplayAccuracy = bestRoleplayAccuracy;
    }
  } else {
    p.chapters = {
      chapter1: {
        status: chapterStatus,
        completed: chapter1Completed,
        isCompleted: chapter1Completed,
        bestRoleplayAccuracy,
        roleplayAccuracy: bestRoleplayAccuracy,
      },
      ch1: {
        status: chapterStatus,
        completed: chapter1Completed,
        isCompleted: chapter1Completed,
        bestRoleplayAccuracy,
        roleplayAccuracy: bestRoleplayAccuracy,
      },
    };
  }
  if ('chapter1Completed' in p || !p.chapters) {
    p.chapter1Completed = chapter1Completed;
  }
  if ('bestRoleplayAccuracy' in p || !p.chapters) {
    p.bestRoleplayAccuracy = bestRoleplayAccuracy;
  }

  // Review session counter (mirror across any present fields)
  let mirroredReviewField = false;
  if ('reviewSessionsCompleted' in p) {
    p.reviewSessionsCompleted = reviewSessionsCompleted;
    mirroredReviewField = true;
  }
  if ('completedReviewSessions' in p) {
    p.completedReviewSessions = reviewSessionsCompleted;
    mirroredReviewField = true;
  }
  if ('reviewSessions' in p) {
    if (typeof p.reviewSessions === 'number') {
      p.reviewSessions = reviewSessionsCompleted;
    } else if (Array.isArray(p.reviewSessions)) {
      p.reviewSessions = Array.from({ length: reviewSessionsCompleted }, (_, i) => ({
        id: `rev_${i + 1}`,
        completed: true,
      }));
    }
    mirroredReviewField = true;
  }
  if (p.stats && typeof p.stats === 'object') {
    p.stats.reviewSessionsCompleted = reviewSessionsCompleted;
    p.stats.reviewSessions = reviewSessionsCompleted;
    mirroredReviewField = true;
  }
  if (!mirroredReviewField) {
    p.reviewSessionsCompleted = reviewSessionsCompleted;
  }

  // Mastery map (supports split toneStats/sandhiStats as well as unified mastery/skills)
  const hasSplitStats =
    (p.toneStats && typeof p.toneStats === 'object') ||
    (p.sandhiStats && typeof p.sandhiStats === 'object');
  const masteryBucket =
    p.mastery || p.skills || p.skillMastery || (hasSplitStats ? null : (p.mastery = {}));

  for (const [key, val] of Object.entries(skills)) {
    const isToneKey = /^T[1234578]$/.test(key);
    if (hasSplitStats) {
      const splitBucket = isToneKey
        ? (p.toneStats || (p.toneStats = {}))
        : (p.sandhiStats || (p.sandhiStats = {}));
      const existing = splitBucket[key] || {};
      splitBucket[key] = {
        ...existing,
        attempts: val.attempts,
        emaAccuracy: val.emaAccuracy,
        ema: val.emaAccuracy,
        missCount: val.missCount ?? existing.missCount ?? 0,
        box: val.box ?? existing.box ?? 1,
      };
    }
    if (masteryBucket) {
      const existing = masteryBucket[key] || {};
      masteryBucket[key] = {
        ...existing,
        attempts: val.attempts,
        emaAccuracy: val.emaAccuracy,
        ema: val.emaAccuracy,
        missCount: val.missCount ?? existing.missCount ?? 0,
        box: val.box ?? existing.box ?? 1,
      };
    }
  }

  // Auntie unlock state
  if (p.unlocks && typeof p.unlocks === 'object') {
    if (typeof p.unlocks.auntie === 'boolean') {
      p.unlocks.auntie = auntieUnlocked;
    } else if (p.unlocks.auntie && typeof p.unlocks.auntie === 'object') {
      p.unlocks.auntie.unlocked = auntieUnlocked;
      p.unlocks.auntie.status = auntieUnlocked ? 'unlocked' : 'locked';
    } else {
      p.unlocks.auntie = auntieUnlocked;
    }
  }

  return p;
}

// ---------------------------------------------------------------------------
// Ephemeral Static HTTP Server (Tier 4)
// ---------------------------------------------------------------------------

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

export function startStaticRepoServer(rootDir = REPO_ROOT) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
      let relPath = decodeURIComponent(reqUrl.pathname);
      if (relPath === '/') relPath = '/index.html';
      const normalized = path.normalize(relPath).replace(/^(\.\.(\/|\\|$))+/, '');
      const fullPath = path.join(rootDir, normalized);

      if (!fullPath.startsWith(rootDir) || !fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }

      const ext = path.extname(fullPath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      const body = fs.readFileSync(fullPath);
      res.writeHead(200, { 'Content-Type': contentType, 'Content-Length': body.length });
      res.end(body);
    });

    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        server,
        baseUrl: `http://127.0.0.1:${addr.port}`,
        close: () => new Promise((r) => server.close(() => r())),
      });
    });
  });
}

/**
 * Runs a python3 script synchronously and returns { status, stdout, stderr }.
 */
export function runPythonScript(scriptPath, { cwd = REPO_ROOT, args = [] } = {}) {
  const res = spawnSync('python3', [scriptPath, ...args], {
    cwd,
    encoding: 'utf8',
  });
  return {
    status: res.status,
    stdout: res.stdout || '',
    stderr: res.stderr || '',
  };
}
