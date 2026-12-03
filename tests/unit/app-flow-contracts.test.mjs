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

function stripComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:])\/\/.*$/gm, "$1");
}

test("Contract: SandhiLabView.tsx reads expectedSurfaceTone and never syl.surfaceTone", () => {
  const src = stripComments(readText("src/components/app/SandhiLabView.tsx"));

  assert.match(
    src,
    /\.expectedSurfaceTone\b/,
    "SandhiLabView.tsx must read syl.expectedSurfaceTone from analyzePhrase()"
  );
  assert.doesNotMatch(
    src,
    /\.surfaceTone\b/,
    "SandhiLabView.tsx must not read undefined syl.surfaceTone"
  );
});

test("Contract: DailyReviewView.tsx reads card.targetSyllable rather than relying solely on top-level card.surfaceTone", () => {
  const src = stripComments(readText("src/components/app/DailyReviewView.tsx"));

  assert.match(
    src,
    /card\??\.targetSyllable\b/,
    "DailyReviewView.tsx must read card.targetSyllable"
  );
  assert.match(
    src,
    /(?:targetSyl|targetSyllable)\??\.surfaceTone\b/,
    "DailyReviewView.tsx must read surfaceTone from card.targetSyllable"
  );
});

test("Contract: AppShell.tsx unwraps .profile from every recordAttempt(...) result", () => {
  const src = stripComments(readText("src/pages/AppShell.tsx"));

  const callMatches = [...src.matchAll(/\brecordAttempt\s*\(/g)];
  assert.ok(
    callMatches.length >= 3,
    `Expected at least 3 recordAttempt(...) calls in AppShell.tsx, found ${callMatches.length}`
  );

  for (const match of callMatches) {
    const idx = match.index ?? 0;
    const before = src.slice(Math.max(0, idx - 80), idx);
    const after = src.slice(idx, Math.min(src.length, idx + 450));

    const destructuresProfile = /\{\s*profile(?:\s*:\s*[A-Za-z_$][\w$]*)?[^}]*\}\s*=\s*$/.test(
      before.trimEnd()
    );
    const accessesProfileProperty = /\)\s*\.profile\b/.test(after);

    assert.ok(
      destructuresProfile || accessesProfileProperty,
      `Every recordAttempt(...) call in AppShell.tsx must unwrap .profile instead of storing { profile, backflowItem, unlockedNow }.\nContext:\n${before.slice(-40)}${after.slice(0, 120)}`
    );
  }
});

test("Contract: src/index.css styles active .nav-pill-3d[data-state=\"active\"] with #F6F8F7 light foreground", () => {
  const css = stripComments(readText("src/index.css"));
  const activeRuleMatch = css.match(
    /\.nav-pill-3d\[data-state=(?:"active"|'active')\](?:[^{]*)\{([^}]*)\}/
  );

  assert.ok(
    activeRuleMatch,
    'src/index.css must define .nav-pill-3d[data-state="active"]'
  );
  assert.match(
    activeRuleMatch[1],
    /color\s*:\s*#F6F8F7\b/i,
    '.nav-pill-3d[data-state="active"] must set light foreground color: #F6F8F7'
  );
  assert.match(
    activeRuleMatch[1],
    /background-color\s*:\s*#182D24\b/i,
    '.nav-pill-3d[data-state="active"] must set dark oolong background-color: #182D24'
  );
});
