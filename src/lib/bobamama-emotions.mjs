export const BOBAMAMA_EMOTION_CARDS = Object.freeze({
  warm: "/assets/sprites/spr_bobamama_warm.webp",
  listen: "/assets/sprites/spr_bobamama_listen.webp",
  encourage: "/assets/sprites/spr_bobamama_encourage.webp",
  proud: "/assets/sprites/spr_bobamama_proud.webp",
  tease: "/assets/sprites/spr_bobamama_tease.webp",
});

const SPRITE_ID_TO_EMOTION = Object.freeze({
  spr_bobamama_warm: "warm",
  spr_bobamama_listen: "listen",
  spr_bobamama_encourage: "encourage",
  spr_bobamama_proud: "proud",
  spr_bobamama_tease: "tease",
});

/**
 * Map a canonical spriteId (e.g. "spr_bobamama_tease") or raw emotion key
 * to one of Bobamama's 5 emotion keys.
 */
export function normalizeBobamamaEmotion(input) {
  if (typeof input !== "string" || !input) return null;
  if (Object.prototype.hasOwnProperty.call(BOBAMAMA_EMOTION_CARDS, input)) {
    return input;
  }
  if (Object.prototype.hasOwnProperty.call(SPRITE_ID_TO_EMOTION, input)) {
    return SPRITE_ID_TO_EMOTION[input];
  }
  return null;
}

/**
 * Resolve the 2:3 postcard path for Grandma Bobamama given an explicit
 * emotion/spriteId and fallback reactState ("idle" | "ok" | "warn").
 */
export function resolveBobamamaEmotionCard(emotionOrSpriteId, reactState = "idle") {
  const explicit = normalizeBobamamaEmotion(emotionOrSpriteId);
  if (explicit) return BOBAMAMA_EMOTION_CARDS[explicit];
  if (reactState === "ok") return BOBAMAMA_EMOTION_CARDS.proud;
  if (reactState === "warn") return BOBAMAMA_EMOTION_CARDS.encourage;
  return BOBAMAMA_EMOTION_CARDS.warm;
}
