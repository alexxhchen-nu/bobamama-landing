import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../..");

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

function readJpegDimensions(relPath) {
  const buf = fs.readFileSync(path.join(ROOT, relPath));
  assert.ok(buf.length > 4, `${relPath} is too small to be a JPEG`);
  assert.equal(buf[0], 0xff, `${relPath} missing JPEG SOI byte 0`);
  assert.equal(buf[1], 0xd8, `${relPath} missing JPEG SOI byte 1`);

  let offset = 2;
  while (offset + 4 < buf.length) {
    if (buf[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    while (offset < buf.length && buf[offset] === 0xff) offset += 1;
    if (offset >= buf.length) break;
    const marker = buf[offset];
    offset += 1;

    // Standalone markers without length
    if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7)) {
      continue;
    }

    const segLen = buf.readUInt16BE(offset);
    // SOF0 (0xC0), SOF1 (0xC1), SOF2 (0xC2 — progressive JPEG)
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      const height = buf.readUInt16BE(offset + 3);
      const width = buf.readUInt16BE(offset + 5);
      return { width, height, bytes: buf.length };
    }
    offset += segLen;
  }
  throw new Error(`No SOF marker found in JPEG: ${relPath}`);
}

const APPROVED_SVG_PALETTE = new Set([
  "#FFF8F0",
  "#FFFCF7",
  "#FFF9EC",
  "#7A5649",
  "#5B3F34",
  "#3D2A22",
  "#B98962",
  "#D2A77C",
  "#739D5B",
  "#4C673C",
  "#B1D07F",
  "#EAF2D9",
  "#FFEF6E",
  "#F5A3A0",
  "#E8F0D8",
  "#F3E6D4",
  "#EFE6DA",
]);

test("A-05: docs/assets/ART-BIBLE.md exists in Chinese with all 16 DESIGN.md tokens and canonical character sheets", () => {
  const content = readText("docs/assets/ART-BIBLE.md");
  assert.ok(content.length > 2000, "ART-BIBLE.md should be comprehensive");
  assert.match(content, /[\u4e00-\u9fff]/, "ART-BIBLE.md must be written in Chinese");

  const canonicalTokens = [
    "#FFF8F0",
    "#FFFCF7",
    "#FFF9EC",
    "#7A5649",
    "#5B3F34",
    "#3D2A22",
    "#B98962",
    "#D2A77C",
    "#739D5B",
    "#4C673C",
    "#B1D07F",
    "#EAF2D9",
    "#FFEF6E",
    "#F5A3A0",
    "#E8F0D8",
    "#F3E6D4",
  ];
  for (const hex of canonicalTokens) {
    assert.ok(content.includes(hex), `ART-BIBLE.md missing canonical token ${hex}`);
  }

  // Ink rules & Universal Safe Focal Zone
  assert.match(content, /3–4px|3-4px/, "ART-BIBLE.md must specify 3-4px bark ink outlines");
  for (const coord of ["34%", "66%", "14%", "52%"]) {
    assert.ok(content.includes(coord), `ART-BIBLE.md missing safe focal zone bound ${coord}`);
  }

  // Canonical character sheets resolving concept-art drift
  for (const required of [
    "Bobamama",
    "眼镜",
    "围裙",
    "珍珠勺",
    "A-Ming",
    "耳机",
    "斜挎",
    "Shop Cat",
    "Auntie Lin",
    "Uncle Chen",
    "#EFE6DA",
  ]) {
    assert.ok(content.includes(required), `ART-BIBLE.md missing canonical character detail: ${required}`);
  }
});

test("A-01 & A-03: docs/assets/LANDING-ASSETS-SPEC.md exists in Chinese with 2x specs, OG launch checklist, and drop-in guide", () => {
  const content = readText("docs/assets/LANDING-ASSETS-SPEC.md");
  assert.ok(content.length > 1500, "LANDING-ASSETS-SPEC.md should be comprehensive");
  assert.match(content, /[\u4e00-\u9fff]/, "LANDING-ASSETS-SPEC.md must be written in Chinese");

  for (const token of [
    "A-01",
    "A-02",
    "A-03",
    "A-04",
    "2560×1440",
    "1200×630",
    "34%",
    "66%",
    "14%",
    "52%",
    "interim_prototype",
    "https://",
    "<picture",
    "image-set(",
  ]) {
    assert.ok(content.includes(token), `LANDING-ASSETS-SPEC.md missing expected spec detail: ${token}`);
  }
});

test("A-02: assets/og-bobamama.jpg is exact 1200x630 <= 250 KB and 1x placeholders were not upscaled", () => {
  const og = readJpegDimensions("assets/og-bobamama.jpg");
  assert.equal(og.width, 1200, "OG image width must be 1200");
  assert.equal(og.height, 630, "OG image height must be 630");
  assert.ok(og.bytes > 10_000, "OG image should not be an empty stub");
  assert.ok(og.bytes <= 250 * 1024, `OG image exceeds 250 KB (${og.bytes} bytes)`);

  // Verify 1x concept-art placeholders were left untouched (never faked/upscaled)
  const hero = readJpegDimensions("assets/bobamama-shop-hero.jpg");
  assert.deepEqual({ width: hero.width, height: hero.height }, { width: 1280, height: 720 });
  const stage = readJpegDimensions("assets/bobamama-characters.jpg");
  assert.deepEqual({ width: stage.width, height: stage.height }, { width: 1280, height: 720 });
});

test("A-04: Tier 1 avatar SVGs are valid self-contained 256x256 XML with approved palette and distinct silhouettes", () => {
  const svgFiles = [
    "assets/avatars/avatar-frame.svg",
    "assets/avatars/auntie-lin-locked.svg",
    "assets/avatars/uncle-chen-locked.svg",
  ];
  const contents = {};

  for (const rel of svgFiles) {
    const svg = readText(rel);
    contents[rel] = svg;
    assert.match(svg, /^<svg\b[^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, `${rel} missing SVG root/xmlns`);
    assert.match(svg, /viewBox="0 0 256 256"/, `${rel} must use viewBox="0 0 256 256"`);
    assert.match(svg, /width="256"/, `${rel} missing width="256"`);
    assert.match(svg, /height="256"/, `${rel} missing height="256"`);
    assert.match(svg, /<title\b[^>]*>[^<]+<\/title>/, `${rel} missing accessible <title>`);
    assert.match(svg, /<\/svg>\s*$/, `${rel} missing closing </svg>`);

    // Security & self-containment checks
    assert.doesNotMatch(svg, /<script\b/i, `${rel} must not contain <script>`);
    assert.doesNotMatch(svg, /javascript:/i, `${rel} must not contain javascript:`);
    const withoutXmlns = svg.replace(/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/g, "");
    assert.doesNotMatch(withoutXmlns, /https?:\/\//i, `${rel} must not reference external URLs`);

    // Strict palette compliance
    const hexes = svg.match(/#[0-9a-fA-F]{6}\b/g) || [];
    assert.ok(hexes.length > 0, `${rel} should use approved palette colors`);
    for (const h of hexes) {
      assert.ok(
        APPROVED_SVG_PALETTE.has(h.toUpperCase()),
        `${rel} uses unapproved hex color ${h}`
      );
    }
  }

  // Auntie Lin and Uncle Chen silhouettes must be visually distinct
  const auntiePaths = (contents["assets/avatars/auntie-lin-locked.svg"].match(/d="[^"]+"/g) || []).join("|");
  const unclePaths = (contents["assets/avatars/uncle-chen-locked.svg"].match(/d="[^"]+"/g) || []).join("|");
  assert.notEqual(auntiePaths, unclePaths, "Auntie Lin and Uncle Chen locked SVGs must have distinct silhouettes");
});

test("A-01..A-04: index.html has OG/Twitter/manifest/theme-color, <picture>, 4 avatar slots, zero broken local assets, and honest prototype footer", () => {
  const html = readText("index.html");

  const requiredSnippets = [
    '<meta property="og:image" content="assets/og-bobamama.jpg">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta property="og:image:alt"',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:title"',
    '<meta name="twitter:description"',
    '<meta name="twitter:image" content="assets/og-bobamama.jpg">',
    '<meta name="theme-color" content="#7A5649">',
    '<link rel="manifest" href="manifest.webmanifest">',
    '<picture class="shop-picture">',
    'src="assets/bobamama-characters.jpg"',
    'src="assets/avatars/avatar-frame.svg"',
    'src="assets/avatars/auntie-lin-locked.svg"',
    'src="assets/avatars/uncle-chen-locked.svg"',
    "Design prototype. Shop art is temporary concept art; final illustrations TBD.",
  ];
  for (const snippet of requiredSnippets) {
    assert.ok(html.includes(snippet), `index.html missing required snippet: ${snippet}`);
  }

  // Verify all 4 cast buttons preserve data-who, data-open, and include .cast-avatar
  const castButtons = html.match(/<button\b[^>]*class="cast-btn[^"]*"[\s\S]*?<\/button>/g) || [];
  assert.equal(castButtons.length, 4, "index.html must contain 4 .cast-btn elements");
  const expectedCast = [
    ["grandma", "true"],
    ["learner", "true"],
    ["auntie", "false"],
    ["driver", "false"],
  ];
  castButtons.forEach((btn, i) => {
    const [who, open] = expectedCast[i];
    assert.ok(btn.includes(`data-who="${who}"`), `cast button ${i} missing data-who="${who}"`);
    assert.ok(btn.includes(`data-open="${open}"`), `cast button ${i} missing data-open="${open}"`);
    assert.ok(btn.includes('class="cast-avatar'), `cast button ${i} missing .cast-avatar slot`);
  });

  // Strip HTML comments and verify every active local asset/icon/script/style ref exists on disk
  // (manifest.webmanifest is M2's deliverable, intentionally allowed before M2 completes)
  const activeHtml = html.replace(/<!--[\s\S]*?-->/g, "");
  const assetRefs = [...activeHtml.matchAll(/\b(?:src|href|content)="(assets\/[^"]+)"/g)].map((m) => m[1]);
  assert.ok(assetRefs.length >= 6, "Expected active assets/ references in index.html");
  for (const rel of assetRefs) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Broken local asset reference in index.html: ${rel}`);
  }
});

test("styles.css defines cast avatar styles, Pressable active rule, mobile grid, reduced motion, and zero broken asset URLs", () => {
  const css = readText("styles.css");

  for (const rule of [
    ".shop-picture",
    ".cast-avatar",
    ".cast-meta",
    ".cast-btn:active:not(.locked)",
    "@media (max-width:720px)",
    "@media (prefers-reduced-motion:reduce)",
  ]) {
    assert.ok(css.includes(rule), `styles.css missing expected rule: ${rule}`);
  }

  // Aspect-ratio preservation on img and .shop-art (prevents vertical stretching of 1280x720)
  const imgRule = css.match(/(?:^|\n)img\{([^}]*)\}/);
  assert.ok(imgRule, "styles.css missing img rule");
  assert.match(imgRule[1], /\bheight\s*:\s*auto\b/, "img rule must declare height: auto");

  const shopArtRule = css.match(/\.shop-art\{([^}]*)\}/);
  assert.ok(shopArtRule, "styles.css missing .shop-art rule");
  assert.match(shopArtRule[1], /\bheight\s*:\s*auto\b/, ".shop-art rule must declare height: auto");

  // Locked cast buttons must not dim via opacity (preserves WCAG 2.1 AA >= 4.5:1 contrast)
  const lockedRule = css.match(/\.cast-btn\.locked\{([^}]*)\}/);
  assert.ok(lockedRule, "styles.css missing .cast-btn.locked rule");
  assert.doesNotMatch(lockedRule[1], /\bopacity\s*:/, ".cast-btn.locked must not use opacity dimming");

  // .cast-avatar must not clip SVG lock badge rim with overflow:hidden
  const avatarRule = css.match(/\.cast-avatar\{([^}]*)\}/);
  assert.ok(avatarRule, "styles.css missing .cast-avatar rule");
  assert.doesNotMatch(avatarRule[1], /\boverflow\s*:\s*hidden\b/, ".cast-avatar must not clip SVG badges with overflow: hidden");

  // Reduced motion must disable transitions on .btn, .cast-btn, and #try-path
  const reducedMotionBlock = css.match(/@media\s*\(prefers-reduced-motion\s*:\s*reduce\)\s*\{([\s\S]*?)\n\}/);
  assert.ok(reducedMotionBlock, "styles.css missing @media (prefers-reduced-motion: reduce) block");
  assert.match(
    reducedMotionBlock[1],
    /transition\s*:\s*none\s*!important/,
    "prefers-reduced-motion block must disable transitions"
  );
  assert.match(
    reducedMotionBlock[1],
    /#try-path[^{]*\{[^}]*transition\s*:\s*none\s*!important/,
    "prefers-reduced-motion block must disable transitions on #try-path"
  );

  // Strip CSS comments and verify every active url(assets/...) exists on disk
  const activeCss = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const urlRefs = [...activeCss.matchAll(/url\((['"]?)(assets\/[^'")]+)\1\)/g)].map((m) => m[2]);
  assert.ok(urlRefs.length >= 1, "Expected active url(assets/...) in styles.css");
  for (const rel of urlRefs) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Broken CSS asset reference: ${rel}`);
  }
});

test("app.js selector contract (.cast-btn, data-who, data-open) remains intact", () => {
  const js = readText("app.js");
  assert.ok(js.includes(".cast-btn"), "app.js must bind .cast-btn");
  assert.ok(js.includes("data-who"), "app.js must read data-who");
  assert.ok(js.includes("data-open"), "app.js must read data-open");
});
