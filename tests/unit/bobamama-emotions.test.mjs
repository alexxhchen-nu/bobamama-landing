import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  BOBAMAMA_EMOTION_CARDS,
  normalizeBobamamaEmotion,
  resolveBobamamaEmotionCard,
} from "../../src/lib/bobamama-emotions.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

test("normalizeBobamamaEmotion accepts all 5 emotions and canonical spr_bobamama_* IDs", () => {
  const emotions = ["warm", "listen", "encourage", "proud", "tease"];
  for (const e of emotions) {
    assert.equal(normalizeBobamamaEmotion(e), e);
    assert.equal(normalizeBobamamaEmotion(`spr_bobamama_${e}`), e);
  }
  assert.equal(normalizeBobamamaEmotion("unknown"), null);
  assert.equal(normalizeBobamamaEmotion(null), null);
  assert.equal(normalizeBobamamaEmotion(""), null);
});

test("resolveBobamamaEmotionCard maps explicit emotions and reactState fallbacks cleanly", () => {
  assert.equal(resolveBobamamaEmotionCard("warm"), "/assets/sprites/spr_bobamama_warm.webp");
  assert.equal(resolveBobamamaEmotionCard("listen"), "/assets/sprites/spr_bobamama_listen.webp");
  assert.equal(resolveBobamamaEmotionCard("encourage"), "/assets/sprites/spr_bobamama_encourage.webp");
  assert.equal(resolveBobamamaEmotionCard("proud"), "/assets/sprites/spr_bobamama_proud.webp");
  assert.equal(resolveBobamamaEmotionCard("tease"), "/assets/sprites/spr_bobamama_tease.webp");
  assert.equal(resolveBobamamaEmotionCard("spr_bobamama_tease"), "/assets/sprites/spr_bobamama_tease.webp");

  // Fallbacks when explicit emotion is absent
  assert.equal(resolveBobamamaEmotionCard(null, "idle"), "/assets/sprites/spr_bobamama_warm.webp");
  assert.equal(resolveBobamamaEmotionCard(null, "ok"), "/assets/sprites/spr_bobamama_proud.webp");
  assert.equal(resolveBobamamaEmotionCard(null, "warn"), "/assets/sprites/spr_bobamama_encourage.webp");
});

test("all 5 Bobamama emotion card files exist on disk with valid WEBP headers", () => {
  for (const [emotion, webPath] of Object.entries(BOBAMAMA_EMOTION_CARDS)) {
    const abs = path.join(ROOT, webPath.replace(/^\//, ""));
    assert.ok(fs.existsSync(abs), `Missing emotion card for ${emotion}: ${webPath}`);
    const buf = fs.readFileSync(abs);
    assert.equal(buf.subarray(0, 4).toString("ascii"), "RIFF", `${webPath} missing RIFF header`);
    assert.equal(buf.subarray(8, 12).toString("ascii"), "WEBP", `${webPath} missing WEBP signature`);
  }
});

test("FocusedFlowChrome, ChapterStoryView, DailyReviewView, and PlacementView wire Bobamama emotions", () => {
  const chrome = fs.readFileSync(path.join(ROOT, "src/components/app/FocusedFlowChrome.tsx"), "utf8");
  const chapter = fs.readFileSync(path.join(ROOT, "src/components/app/ChapterStoryView.tsx"), "utf8");
  const daily = fs.readFileSync(path.join(ROOT, "src/components/app/DailyReviewView.tsx"), "utf8");
  const placement = fs.readFileSync(path.join(ROOT, "src/components/app/PlacementView.tsx"), "utf8");

  assert.match(chrome, /resolveBobamamaEmotionCard/);
  assert.match(chapter, /spriteId:\s*fb\?\.spriteId/);
  assert.match(chapter, /emotion=\{companionCharacter === 'grandma' \? companionEmotion : null\}/);
  assert.match(daily, /emotion=\{picked === null \? 'listen' : isCorrect \? 'proud' : 'encourage'\}/);
  assert.match(placement, /emotion=\{selectedOpt \? 'listen' : 'warm'\}/);
});
