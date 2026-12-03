import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  CAST_AVATARS,
  resolveCastAvatarSrc,
  resolveSpeakerAvatarSrc,
} from "../../src/lib/cast-avatars.mjs";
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

test("resolveCastAvatarSrc resolves unlocked/locked paths for cast and returns null for unknown or avatarless keys", () => {
  assert.equal(resolveCastAvatarSrc("grandma", true), "/assets/avatars/bobamama-2x.webp");
  assert.equal(resolveCastAvatarSrc("grandma", false), null);

  assert.equal(resolveCastAvatarSrc("auntie", true), "/assets/avatars/auntie-lin-2x.webp");
  assert.equal(resolveCastAvatarSrc("auntie", false), "/assets/avatars/auntie-lin-locked.svg");

  assert.equal(resolveCastAvatarSrc("driver", true), "/assets/avatars/uncle-chen-2x.webp");
  assert.equal(resolveCastAvatarSrc("driver", false), "/assets/avatars/uncle-chen-locked.svg");

  for (const key of ["learner", "aming", "shop_cat", "unknown", "", "toString", "__proto__", "constructor"]) {
    assert.equal(resolveCastAvatarSrc(key, true), null, `expected null for unlocked=${key}`);
    assert.equal(resolveCastAvatarSrc(key, false), null, `expected null for locked=${key}`);
  }

  for (const invalid of [null, undefined, 42, {}, []]) {
    assert.equal(resolveCastAvatarSrc(invalid, true), null);
    assert.equal(resolveCastAvatarSrc(invalid, false), null);
  }
});

test("resolveSpeakerAvatarSrc handles grandma, auntie, driver, avatarless speakers, and missing/partial unlocks", () => {
  const lockedOutputs = [
    undefined,
    null,
    {},
    { auntie: undefined, driver: undefined },
    { auntie: {}, driver: {} },
    { auntie: { unlocked: false }, driver: { unlocked: false } },
  ];

  for (const unlocks of lockedOutputs) {
    assert.equal(resolveSpeakerAvatarSrc("grandma", unlocks), "/assets/avatars/bobamama-2x.webp");
    assert.equal(resolveSpeakerAvatarSrc("auntie", unlocks), "/assets/avatars/auntie-lin-locked.svg");
    assert.equal(resolveSpeakerAvatarSrc("driver", unlocks), "/assets/avatars/uncle-chen-locked.svg");
    assert.equal(resolveSpeakerAvatarSrc("learner", unlocks), null);
    assert.equal(resolveSpeakerAvatarSrc("aming", unlocks), null);
    assert.equal(resolveSpeakerAvatarSrc("shop_cat", unlocks), null);
    assert.equal(resolveSpeakerAvatarSrc("unknown", unlocks), null);
  }

  const auntieOnlyUnlocks = { auntie: { unlocked: true }, driver: { unlocked: false } };
  assert.equal(resolveSpeakerAvatarSrc("grandma", auntieOnlyUnlocks), "/assets/avatars/bobamama-2x.webp");
  assert.equal(resolveSpeakerAvatarSrc("auntie", auntieOnlyUnlocks), "/assets/avatars/auntie-lin-2x.webp");
  assert.equal(resolveSpeakerAvatarSrc("driver", auntieOnlyUnlocks), "/assets/avatars/uncle-chen-locked.svg");

  const allUnlocks = { auntie: { unlocked: true }, driver: { unlocked: true } };
  assert.equal(resolveSpeakerAvatarSrc("auntie", allUnlocks), "/assets/avatars/auntie-lin-2x.webp");
  assert.equal(resolveSpeakerAvatarSrc("driver", allUnlocks), "/assets/avatars/uncle-chen-2x.webp");
  assert.equal(resolveSpeakerAvatarSrc("learner", allUnlocks), null);
  assert.equal(resolveSpeakerAvatarSrc("aming", allUnlocks), null);
  assert.equal(resolveSpeakerAvatarSrc("shop_cat", allUnlocks), null);
});

test("progress.mjs unlock progression updates resolved cast avatars across Ch1 -> Ch2 -> Ch3", () => {
  const now = "2026-12-03T02:00:00.000Z";
  let profile = createLearnerProfile("qa-avatar-learner");

  // Initial / locked state
  const initialEval = evaluateUnlocks(profile, now);
  assert.equal(initialEval.unlocks.grandma.unlocked, true);
  assert.equal(initialEval.unlocks.auntie.unlocked, false);
  assert.equal(initialEval.unlocks.driver.unlocked, false);
  assert.equal(resolveSpeakerAvatarSrc("grandma", initialEval.unlocks), "/assets/avatars/bobamama-2x.webp");
  assert.equal(resolveSpeakerAvatarSrc("auntie", initialEval.unlocks), "/assets/avatars/auntie-lin-locked.svg");
  assert.equal(resolveSpeakerAvatarSrc("driver", initialEval.unlocks), "/assets/avatars/uncle-chen-locked.svg");

  // Unlock Ch2 (Auntie Lin): T2, 2->1, 1->7 attempts >= 2 & emaAccuracy >= 0.65 + Ch1 completed >= 0.70
  for (const targetKey of ["T2", "2->1", "1->7"]) {
    profile = recordAttempt(profile, { itemId: `item-${targetKey}-1`, targetKey, isCorrect: true, chapterId: "ch1" }, now).profile;
    profile = recordAttempt(profile, { itemId: `item-${targetKey}-2`, targetKey, isCorrect: true, chapterId: "ch1" }, now).profile;
  }
  const ch1Complete = recordAttempt(
    profile,
    { chapterId: "ch1", chapterCompleted: true, roleplayAccuracy: 0.85 },
    now
  );
  profile = ch1Complete.profile;

  assert.equal(profile.unlocks.auntie.unlocked, true);
  assert.equal(profile.unlocks.driver.unlocked, false);
  assert.equal(resolveSpeakerAvatarSrc("auntie", profile.unlocks), "/assets/avatars/auntie-lin-2x.webp");
  assert.equal(resolveSpeakerAvatarSrc("driver", profile.unlocks), "/assets/avatars/uncle-chen-locked.svg");

  // Unlock Ch3 (Uncle Chen): complete Ch2
  const ch2Complete = recordAttempt(
    profile,
    { chapterId: "ch2", chapterCompleted: true, roleplayAccuracy: 0.85 },
    now
  );
  profile = ch2Complete.profile;

  assert.equal(profile.unlocks.auntie.unlocked, true);
  assert.equal(profile.unlocks.driver.unlocked, true);
  assert.equal(resolveSpeakerAvatarSrc("auntie", profile.unlocks), "/assets/avatars/auntie-lin-2x.webp");
  assert.equal(resolveSpeakerAvatarSrc("driver", profile.unlocks), "/assets/avatars/uncle-chen-2x.webp");

  // Also verify cumulative_mastery path (without Ch2 completed) unlocks Uncle Chen
  let altProfile = createLearnerProfile("qa-avatar-learner-alt");
  for (const targetKey of ["T2", "2->1", "1->7", "T1", "T5"]) {
    altProfile = recordAttempt(altProfile, { itemId: `alt-${targetKey}-1`, targetKey, isCorrect: true, chapterId: "ch1" }, now).profile;
    altProfile = recordAttempt(altProfile, { itemId: `alt-${targetKey}-2`, targetKey, isCorrect: true, chapterId: "ch1" }, now).profile;
  }
  altProfile = recordAttempt(altProfile, { chapterId: "ch1", chapterCompleted: true, roleplayAccuracy: 0.8 }, now).profile;
  assert.equal(resolveSpeakerAvatarSrc("auntie", altProfile.unlocks), "/assets/avatars/auntie-lin-2x.webp");
  assert.equal(resolveSpeakerAvatarSrc("driver", altProfile.unlocks), "/assets/avatars/uncle-chen-locked.svg");

  for (let i = 0; i < 3; i += 1) {
    altProfile = recordAttempt(altProfile, { reviewSessionCompleted: true }, now).profile;
  }
  assert.equal(altProfile.unlocks.driver.unlocked, true);
  assert.equal(resolveSpeakerAvatarSrc("driver", altProfile.unlocks), "/assets/avatars/uncle-chen-2x.webp");
});

test("all .webp and .svg paths in CAST_AVATARS and required auntie/uncle assets exist on disk with valid headers", () => {
  const referencedPaths = new Set([
    "assets/avatars/auntie-lin-2x.webp",
    "assets/avatars/uncle-chen-2x.webp",
    "assets/avatars/auntie-lin-locked.svg",
    "assets/avatars/uncle-chen-locked.svg",
  ]);

  for (const entry of Object.values(CAST_AVATARS)) {
    for (const candidate of [entry.unlocked, entry.locked]) {
      if (candidate) {
        assert.ok(candidate.startsWith("/assets/avatars/"), `Expected root-relative /assets/avatars/ path: ${candidate}`);
        referencedPaths.add(candidate.slice(1));
      }
    }
  }

  for (const relPath of referencedPaths) {
    const absPath = path.join(ROOT, relPath);
    assert.ok(fs.existsSync(absPath), `Missing avatar asset on disk: ${relPath}`);
    const buf = fs.readFileSync(absPath);
    assert.ok(buf.length > 0, `Empty avatar asset on disk: ${relPath}`);

    if (relPath.endsWith(".webp")) {
      assert.equal(buf.subarray(0, 4).toString("ascii"), "RIFF", `${relPath} missing RIFF header`);
      assert.equal(buf.subarray(8, 12).toString("ascii"), "WEBP", `${relPath} missing WEBP header`);
    } else if (relPath.endsWith(".svg")) {
      const text = buf.toString("utf8");
      assert.match(text, /^<svg\b/, `${relPath} missing <svg root`);
      assert.match(text, /<\/svg>\s*$/, `${relPath} missing closing </svg>`);
    } else {
      assert.fail(`Unexpected avatar extension: ${relPath}`);
    }
  }
});

test("ShopHubView.tsx wires unlocked 2x.webp vs locked .svg strictly via unlocked and unclipped classes", () => {
  const src = readText("src/components/app/ShopHubView.tsx");

  assert.match(src, /resolveCastAvatarSrc/);
  assert.ok(src.includes("'/assets/avatars/auntie-lin-2x.webp'"), "ShopHubView.tsx missing auntie-lin-2x.webp");
  assert.ok(src.includes("'/assets/avatars/uncle-chen-2x.webp'"), "ShopHubView.tsx missing uncle-chen-2x.webp");
  assert.ok(src.includes("'/assets/avatars/auntie-lin-locked.svg'"), "ShopHubView.tsx missing auntie-lin-locked.svg");
  assert.ok(src.includes("'/assets/avatars/uncle-chen-locked.svg'"), "ShopHubView.tsx missing uncle-chen-locked.svg");

  // Strictly gate fallback on unlocked (must not short-circuit unlocked .webp when unlocked is false)
  assert.match(src, /resolveCastAvatarSrc\(\s*member\.id\s*,\s*unlocked\s*\)/);
  assert.match(src, /unlocked\s*\?\s*member\.avatarSrc\s*:\s*member\.lockedImg/);
  assert.doesNotMatch(src, /member\.avatarSrc\s*\?\s*<AvatarImage/);

  // Unclipped styling when rendering -locked.svg
  assert.match(src, /isLockedSvg\s*=\s*Boolean\(\s*!unlocked\s*&&\s*resolvedAvatarSrc\?\.endsWith\('-locked\.svg'\)\s*\)/);
  assert.ok(src.includes("overflow-visible"), "ShopHubView.tsx must apply overflow-visible for locked SVG");
  assert.ok(src.includes("rounded-none"), "ShopHubView.tsx must apply rounded-none for locked SVG");
  assert.match(src, /isLockedSvg\s*&&\s*'overflow-visible rounded-none'/);
});

test("ShopCastSection.tsx preserves locked landing defaults, gates avatarSrc on member.open, and avoids clipping locked SVGs", () => {
  const src = readText("src/components/landing/ShopCastSection.tsx");

  // Preserve literal locked and unlocked paths
  for (const literal of [
    "/assets/avatars/bobamama-2x.webp",
    "/assets/avatars/auntie-lin-2x.webp",
    "/assets/avatars/uncle-chen-2x.webp",
    "/assets/avatars/auntie-lin-locked.svg",
    "/assets/avatars/uncle-chen-locked.svg",
  ]) {
    assert.ok(src.includes(literal), `ShopCastSection.tsx missing literal path: ${literal}`);
  }

  // auntie & driver remain open: false on the landing page
  const auntieBlock = src.match(/id:\s*'auntie'[\s\S]*?id:\s*'driver'/);
  assert.ok(auntieBlock, "ShopCastSection.tsx missing auntie block");
  assert.match(auntieBlock[0], /open:\s*false/, "auntie must remain open: false in ShopCastSection.tsx");

  const driverBlock = src.match(/id:\s*'driver'[\s\S]*?\];/);
  assert.ok(driverBlock, "ShopCastSection.tsx missing driver block");
  assert.match(driverBlock[0], /open:\s*false/, "driver must remain open: false in ShopCastSection.tsx");

  // Gates avatarSrc on member.open and passes unclipped classes on locked SVG
  assert.match(src, /member\.open\s*&&\s*member\.avatarSrc/);
  assert.match(src, /!member\.open\s*&&\s*member\.lockedAvatarSrc/);
  assert.match(src, /isLockedAvatar\s*&&\s*'overflow-visible rounded-none/);
});

test("ChapterStoryView.tsx resolves turn speaker avatars via resolveSpeakerAvatarSrc and renders unclipped locked silhouette on isLocked screen", () => {
  const src = readText("src/components/app/ChapterStoryView.tsx");

  assert.match(src, /resolveSpeakerAvatarSrc\s*\(\s*turn\.speaker\s*,\s*unlocks\s*\)/);
  assert.match(src, /isSpeakerLockedSvg\s*&&\s*'overflow-visible rounded-none/);

  // isLocked screen uses standalone <img> with resolveCastAvatarSrc(meta.unlockKey, false) and no overflow-hidden/rounded-full clipping on the image
  const lockedScreenMatch = src.match(/if\s*\(\s*isLocked\s*\)\s*\{\s*const lockedAvatarSrc[\s\S]*?\n\s{2}\}/);
  assert.ok(lockedScreenMatch, "ChapterStoryView.tsx missing if (isLocked) render screen");
  const lockedBlock = lockedScreenMatch[0];
  assert.match(lockedBlock, /resolveCastAvatarSrc\s*\(\s*meta\.unlockKey\s*,\s*false\s*\)/);
  const imgTagMatch = lockedBlock.match(/<img\b[\s\S]*?\/>/);
  assert.ok(imgTagMatch, "ChapterStoryView.tsx isLocked screen missing standalone <img>");
  assert.match(imgTagMatch[0], /src=\{lockedAvatarSrc\}/);
  assert.doesNotMatch(imgTagMatch[0], /overflow-hidden|rounded-full/);
  assert.doesNotMatch(lockedBlock, /<Avatar\b/);
});

test("DailyReviewView.tsx, PlacementView.tsx, and FocusedFlowChrome.tsx remain clean and untouched for R1 avatar wiring", () => {
  const dailySrc = readText("src/components/app/DailyReviewView.tsx");
  const placementSrc = readText("src/components/app/PlacementView.tsx");
  const chromeSrc = readText("src/components/app/FocusedFlowChrome.tsx");

  for (const [name, src] of [
    ["DailyReviewView.tsx", dailySrc],
    ["PlacementView.tsx", placementSrc],
  ]) {
    assert.ok(src.includes("/assets/avatars/bobamama-2x.webp"), `${name} should retain Grandma Bobamama avatar`);
    assert.doesNotMatch(src, /auntie-lin-|uncle-chen-|resolveCastAvatarSrc|resolveSpeakerAvatarSrc/, `${name} must remain untouched by auntie/driver avatar wiring`);
  }

  for (const postcard of [
    "/assets/sprites/spr_bobamama_warm.webp",
    "/assets/cards/cutouts/card_auntie_cutout.webp",
    "/assets/cards/cutouts/card_uncle_cutout.webp",
  ]) {
    assert.ok(chromeSrc.includes(postcard), `FocusedFlowChrome.tsx missing transparent cutout postcard ${postcard}`);
  }
  assert.doesNotMatch(chromeSrc, /\/assets\/avatars\//, "FocusedFlowChrome.tsx must not switch 2:3 postcards to 1:1 avatars");
});
