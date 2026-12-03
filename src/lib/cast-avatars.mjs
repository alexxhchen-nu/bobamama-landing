export const CAST_AVATARS = Object.freeze({
  grandma: Object.freeze({
    unlocked: '/assets/avatars/bobamama-2x.webp',
    locked: null,
  }),
  auntie: Object.freeze({
    unlocked: '/assets/avatars/auntie-lin-2x.webp',
    locked: '/assets/avatars/auntie-lin-locked.svg',
  }),
  driver: Object.freeze({
    unlocked: '/assets/avatars/uncle-chen-2x.webp',
    locked: '/assets/avatars/uncle-chen-locked.svg',
  }),
});

/**
 * Resolve the avatar image URL for a cast character given unlock state.
 * Returns null for characters without avatar assets (e.g. learner, aming, shop_cat).
 *
 * @param {string} characterId
 * @param {boolean} unlocked
 * @returns {string | null}
 */
export function resolveCastAvatarSrc(characterId, unlocked) {
  if (typeof characterId !== 'string' || !Object.hasOwn(CAST_AVATARS, characterId)) {
    return null;
  }
  const entry = CAST_AVATARS[characterId];
  return unlocked ? entry.unlocked : entry.locked;
}

/**
 * Resolve a chapter dialogue speaker's avatar URL using learner unlock state.
 *
 * @param {string} speaker
 * @param {Record<string, { unlocked?: boolean } | undefined>} [unlocks]
 * @returns {string | null}
 */
export function resolveSpeakerAvatarSrc(speaker, unlocks) {
  if (speaker === 'grandma') {
    return resolveCastAvatarSrc('grandma', true);
  }
  if (speaker === 'auntie') {
    return resolveCastAvatarSrc('auntie', Boolean(unlocks?.auntie?.unlocked));
  }
  if (speaker === 'driver') {
    return resolveCastAvatarSrc('driver', Boolean(unlocks?.driver?.unlocked));
  }
  return null;
}
