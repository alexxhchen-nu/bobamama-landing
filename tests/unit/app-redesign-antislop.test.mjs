import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { analyzePhrase } from "../../app/learning/engine/sandhi.mjs";
import { buildWarmupCards } from "../../app/learning/engine/review-mapper.mjs";
import {
  createLearnerProfile,
  evaluateUnlocks,
  recordAttempt,
} from "../../app/learning/engine/progress.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../..");

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

function getAppViewFiles() {
  const appDir = path.join(ROOT, "src/components/app");
  const componentFiles = fs
    .readdirSync(appDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".tsx"))
    .map((entry) => `src/components/app/${entry.name}`)
    .sort();
  return ["src/pages/AppShell.tsx", ...componentFiles];
}

function stripComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:])\/\/.*$/gm, "$1");
}

function extractJsxOpeningTags(source) {
  const tags = [];
  let i = 0;
  while (i < source.length) {
    if (source[i] !== "<") {
      i += 1;
      continue;
    }
    const next = source[i + 1];
    if (!next || !/[A-Za-z_]/.test(next)) {
      i += 1;
      continue;
    }
    const start = i;
    let braceDepth = 0;
    let quote = null;
    i += 1;
    while (i < source.length) {
      const ch = source[i];
      if (quote) {
        if (ch === "\\" && i + 1 < source.length) {
          i += 2;
          continue;
        }
        if (ch === quote) quote = null;
        i += 1;
        continue;
      }
      if (ch === "'" || ch === '"' || ch === "`") {
        quote = ch;
        i += 1;
        continue;
      }
      if (ch === "{") {
        braceDepth += 1;
        i += 1;
        continue;
      }
      if (ch === "}") {
        if (braceDepth > 0) braceDepth -= 1;
        i += 1;
        continue;
      }
      if (ch === ">" && braceDepth === 0) {
        tags.push(source.slice(start, i + 1));
        i += 1;
        break;
      }
      i += 1;
    }
  }
  return tags;
}

const BANNED_LEGACY_HEXES = [
  "FCF9F2",
  "FBF2E3",
  "F9F1DB",
  "F5ECE0",
  "FAF0EE",
  "FDF2F0",
  "241912",
  "5D3D21",
  "5C3719",
  "6E5643",
  "35261B",
  "986524",
  "D99156",
  "CD6227",
  "2775B6",
  "1E4F7A",
  "8E443D",
  "5C231D",
  "3B2616",
  "F4A83A",
];

const BANNED_HEX_RE = new RegExp(
  `(?:#|%23)(?:${BANNED_LEGACY_HEXES.join("|")})(?![0-9a-fA-F])`,
  "gi"
);

test("SPEC §2.1 & §4: zero legacy cream/brown hexes (including %23 SVG hexes) in /app, App.tsx, learning.ts, and .theme-* rules", () => {
  const targetFiles = [
    ...getAppViewFiles(),
    "src/App.tsx",
    "src/lib/learning.ts",
  ];

  for (const relPath of targetFiles) {
    const src = readText(relPath);
    const matches = src.match(BANNED_HEX_RE);
    assert.equal(
      matches,
      null,
      `${relPath} contains banned legacy hex(es): ${matches?.join(", ")}`
    );
  }

  const css = readText("src/index.css");
  const themeBlocks = css.match(/\.theme-[a-z0-9-]+\s*\{[^}]*\}/gi) ?? [];
  assert.ok(
    themeBlocks.length >= 3,
    `Expected at least 3 .theme-* blocks in src/index.css, found ${themeBlocks.length}`
  );

  for (const requiredTheme of [
    ".theme-paper-boba",
    ".theme-dihua-brick",
    ".theme-dadaocheng-porcelain",
  ]) {
    const block = themeBlocks.find((b) => b.startsWith(requiredTheme));
    assert.ok(block, `src/index.css missing ${requiredTheme}`);
    const hexMatches = block.match(BANNED_HEX_RE);
    assert.equal(
      hexMatches,
      null,
      `${requiredTheme} in src/index.css contains banned legacy hex(es): ${hexMatches?.join(", ")}`
    );
    assert.match(
      block,
      /background-color:\s*#F6F8F7/i,
      `${requiredTheme} must use Porcelain White background #F6F8F7`
    );
    assert.match(
      block,
      /--scene-text-accent:\s*#2D7352/i,
      `${requiredTheme} must define --scene-text-accent: #2D7352 for WCAG AA small text`
    );
  }
});

test("SPEC §4 & §7: zero uppercase, wide tracking, italic/<em>, middle dots, toasts, or transition-all across /app and UI primitives", () => {
  const appFiles = getAppViewFiles();

  for (const relPath of appFiles) {
    const code = stripComments(readText(relPath));

    assert.equal(
      code.match(/\buppercase\b/),
      null,
      `${relPath} must not contain 'uppercase'`
    );
    assert.equal(
      code.match(/\btracking-(?:wider|widest)\b/),
      null,
      `${relPath} must not contain tracking-wider or tracking-widest`
    );
    assert.equal(
      code.match(/tracking-\[0\.(?:1\d*|20*)em\]/),
      null,
      `${relPath} must not contain wide arbitrary letter-spacing tracking-[0.1..0.2em]`
    );
    assert.equal(
      code.match(/<em(?:\s|>)/),
      null,
      `${relPath} must not contain <em> italic headline markup`
    );
    assert.equal(
      code.match(/(?<![-\w])italic(?![-\w])/),
      null,
      `${relPath} must not contain 'italic' styling`
    );
    assert.equal(
      code.match(/\u00b7|&middot;|\\u00b7/i),
      null,
      `${relPath} must not contain middle-dot (·) separators`
    );
    assert.equal(
      code.match(/\btoast\s*\(|\btoast\.(?:success|error|info|warning)\s*\(|from\s+['"]sonner['"]/),
      null,
      `${relPath} must not import sonner or trigger toast() calls`
    );
    assert.equal(
      code.match(/\btransition-all\b/),
      null,
      `${relPath} must not use transition-all`
    );
  }

  const learningTs = stripComments(readText("src/lib/learning.ts"));
  assert.equal(
    learningTs.match(/\u00b7|&middot;|\\u00b7/i),
    null,
    "src/lib/learning.ts must not contain middle-dot (·) separators"
  );

  for (const uiFile of [
    "src/components/ui/button.tsx",
    "src/components/ui/progress.tsx",
    "src/components/ui/tabs.tsx",
  ]) {
    const uiCode = stripComments(readText(uiFile));
    assert.equal(
      uiCode.match(/\btransition-all\b/),
      null,
      `${uiFile} must not use transition-all`
    );
  }
});

test("SPEC §2.1 & §5.8: WCAG AA small-text contrast on /app labels and zero nested <Card> in SandhiLabView", () => {
  const smallTextRe = /(?<![-\w])text-(?:xs|sm|\[1[0-2]px\])(?![-\w])/;
  const badTailwindTextColorRe =
    /text-\[(?:#C87228|var\(--scene-accent(?:\s*,[^)\]]+)?\))\]/i;
  const badInlineColorRe =
    /\bcolor\s*:\s*[^;}]*(?:#C87228|var\(--scene-accent(?:\s*,|\s*\)))/i;

  for (const relPath of getAppViewFiles()) {
    const code = stripComments(readText(relPath));
    const tags = extractJsxOpeningTags(code);
    for (const tag of tags) {
      if (!smallTextRe.test(tag)) continue;
      assert.equal(
        badTailwindTextColorRe.test(tag),
        false,
        `${relPath} applies #C87228 or var(--scene-accent) text color on a small label: ${tag}`
      );
      assert.equal(
        badInlineColorRe.test(tag),
        false,
        `${relPath} applies #C87228 or var(--scene-accent) inline color on a small label: ${tag}`
      );
    }
  }

  const sandhiLab = stripComments(readText("src/components/app/SandhiLabView.tsx"));
  assert.equal(
    sandhiLab.match(/<Card\b/),
    null,
    "SandhiLabView.tsx must not use <Card> or nested <Card> elements"
  );
  assert.equal(
    sandhiLab.match(/from\s+['"]@\/components\/ui\/card['"]/),
    null,
    "SandhiLabView.tsx must not import unused @/components/ui/card components"
  );
});

test("SPEC §5: .tile-stage celadon grid primitive is defined in src/index.css and wired across all 5 /app views", () => {
  const css = readText("src/index.css");
  assert.match(css, /\.tile-stage\s*\{/, "src/index.css must define .tile-stage");

  for (const relPath of [
    "src/components/app/ShopHubView.tsx",
    "src/components/app/FocusedFlowChrome.tsx",
    "src/components/app/ChapterStoryView.tsx",
    "src/components/app/PlacementView.tsx",
    "src/components/app/SandhiLabView.tsx",
  ]) {
    const code = stripComments(readText(relPath));
    assert.match(
      code,
      /\btile-stage\b/,
      `${relPath} must use the .tile-stage celadon tile surface`
    );
  }
});

test("Regression: SandhiLabView reads analyzePhrase().expectedSurfaceTone (never .surfaceTone) with defined numeric tones", () => {
  const sandhiLab = stripComments(readText("src/components/app/SandhiLabView.tsx"));
  assert.match(
    sandhiLab,
    /\bexpectedSurfaceTone\b/,
    "SandhiLabView.tsx must read expectedSurfaceTone from analyzePhrase()"
  );
  assert.equal(
    sandhiLab.match(/\.surfaceTone\b/),
    null,
    "SandhiLabView.tsx must not reference undefined .surfaceTone on analyzePhrase() output"
  );

  const analyzed = analyzePhrase(
    [
      { text: "Tsia̍h", citationTone: 8, coda: "h", isFinal: false },
      { text: "pá", citationTone: 2, isFinal: true },
      { text: "--bē", citationTone: 7, isNeutral: true, isFinal: true },
    ],
    { accent: "general" }
  );

  assert.equal(analyzed.length, 3);
  for (const syl of analyzed) {
    assert.equal(
      typeof syl.expectedSurfaceTone,
      "number",
      `Expected numeric expectedSurfaceTone for "${syl.text}", got ${String(syl.expectedSurfaceTone)}`
    );
    assert.ok(
      Number.isFinite(syl.expectedSurfaceTone),
      `Expected finite expectedSurfaceTone for "${syl.text}"`
    );
  }
  assert.deepEqual(
    analyzed.map((s) => s.expectedSurfaceTone),
    [3, 2, 0]
  );
});

function extractLayerBlocks(cssText, layerName) {
  const blocks = [];
  const re = new RegExp(`@layer\\s+${layerName}\\s*\\{`, "g");
  let match;
  while ((match = re.exec(cssText)) !== null) {
    let depth = 1;
    let i = match.index + match[0].length;
    const bodyStart = i;
    while (i < cssText.length && depth > 0) {
      if (cssText[i] === "{") depth += 1;
      else if (cssText[i] === "}") depth -= 1;
      i += 1;
    }
    if (depth === 0) {
      blocks.push(cssText.slice(bodyStart, i - 1));
    }
  }
  return blocks;
}

function findRecordAttemptCalls(source) {
  const calls = [];
  const re = /\brecordAttempt\s*\(/g;
  let match;
  while ((match = re.exec(source)) !== null) {
    let depth = 1;
    let i = match.index + match[0].length;
    let quote = null;
    while (i < source.length && depth > 0) {
      const ch = source[i];
      if (quote) {
        if (ch === "\\" && i + 1 < source.length) {
          i += 2;
          continue;
        }
        if (ch === quote) quote = null;
        i += 1;
        continue;
      }
      if (ch === "'" || ch === '"' || ch === "`") {
        quote = ch;
        i += 1;
        continue;
      }
      if (ch === "(") depth += 1;
      else if (ch === ")") depth -= 1;
      i += 1;
    }
    const lineStart = source.lastIndexOf("\n", match.index) + 1;
    const prefix = source.slice(lineStart, match.index);
    const suffix = source.slice(i, i + 20);
    calls.push({ prefix, suffix, snippet: source.slice(lineStart, Math.min(source.length, i + 20)) });
  }
  return calls;
}

test("Regression: DailyReviewView reads targetSyllable.surfaceTone and buildWarmupCards emits finite numeric tones", () => {
  const dailyReview = stripComments(readText("src/components/app/DailyReviewView.tsx"));
  assert.match(
    dailyReview,
    /\bcard\??\.targetSyllable\b/,
    "DailyReviewView.tsx must read card.targetSyllable"
  );
  assert.match(
    dailyReview,
    /(?:targetSyllable|targetSyl)\??\.surfaceTone\b/,
    "DailyReviewView.tsx must read surfaceTone from card.targetSyllable"
  );
  assert.doesNotMatch(
    dailyReview,
    /===\s*card\.surfaceTone\b/,
    "DailyReviewView.tsx must not grade against undefined top-level card.surfaceTone"
  );
  assert.doesNotMatch(
    dailyReview,
    /Tone \$\{card\.surfaceTone\}/,
    "DailyReviewView.tsx must not interpolate undefined card.surfaceTone in feedback copy"
  );

  const chapter1Data = JSON.parse(readText("app/learning/data/chapter1-boba-shop.json"));
  const chapter2Data = JSON.parse(readText("app/learning/data/chapter2-snack-lane.json"));
  const chapter3Data = JSON.parse(readText("app/learning/data/chapter3-scooter-run.json"));
  const profile = createLearnerProfile("qa-warmup-regression");
  const cards = buildWarmupCards(
    profile,
    { chapter1Data, chapter2Data, chapter3Data },
    { limit: 4 }
  );

  assert.equal(cards.length, 4);
  for (const card of cards) {
    assert.ok(card.targetSyllable, `Expected targetSyllable on warmup card ${card.itemId}`);
    assert.equal(
      typeof card.targetSyllable.surfaceTone,
      "number",
      `Expected numeric targetSyllable.surfaceTone on ${card.itemId}, got ${String(card.targetSyllable.surfaceTone)}`
    );
    assert.ok(
      Number.isFinite(card.targetSyllable.surfaceTone),
      `Expected finite targetSyllable.surfaceTone on ${card.itemId}`
    );
  }
});

test("Regression: AppShell unwraps recordAttempt().profile and Chapter 1 completion unlocks Auntie Lin", () => {
  const appShell = stripComments(readText("src/pages/AppShell.tsx"));
  const calls = findRecordAttemptCalls(appShell);
  assert.ok(calls.length >= 4, `Expected >=4 recordAttempt calls in AppShell.tsx, found ${calls.length}`);

  for (const call of calls) {
    const unwrapsViaSuffix = /^\s*\.profile\b/.test(call.suffix);
    const unwrapsViaDestructure = /\{\s*[^}]*\bprofile\b[^}]*\}\s*=\s*$/.test(call.prefix);
    assert.ok(
      unwrapsViaSuffix || unwrapsViaDestructure,
      `AppShell.tsx recordAttempt() call must unwrap .profile instead of using wrapper object directly: ${call.snippet.trim()}`
    );
  }

  const now = "2026-12-03T14:30:00.000Z";
  let profile = createLearnerProfile("qa-ch1-unlock");
  for (const targetKey of ["T2", "2->1", "1->7"]) {
    profile = recordAttempt(
      profile,
      { itemId: `ch1:${targetKey}:1`, targetKey, isCorrect: true, chapterId: "ch1" },
      now
    ).profile;
    profile = recordAttempt(
      profile,
      { itemId: `ch1:${targetKey}:2`, targetKey, isCorrect: true, chapterId: "ch1" },
      now
    ).profile;
  }

  const finished = recordAttempt(
    profile,
    { chapterId: "ch1", chapterCompleted: true, roleplayAccuracy: 0.85 },
    now
  );
  const next = evaluateUnlocks(finished.profile, now);
  assert.equal(
    next.unlocks.auntie.unlocked,
    true,
    "Completing Chapter 1 with core mastery must unlock Auntie Lin"
  );
});

test("Regression: src/index.css wraps .nav-pill-3d inside @layer components so active tab text #F6F8F7 wins", () => {
  const css = readText("src/index.css");
  const componentBlocks = extractLayerBlocks(css, "components");
  assert.ok(
    componentBlocks.length >= 1,
    "src/index.css must define @layer components"
  );
  assert.ok(
    componentBlocks.some((block) => /\.nav-pill-3d\s*\{/.test(block)),
    "src/index.css must wrap .nav-pill-3d inside @layer components so @layer utilities data-[state=active]:text-[#F6F8F7] wins"
  );
});
