export interface CastAvatarEntry {
  readonly unlocked: string;
  readonly locked: string | null;
}

export declare const CAST_AVATARS: {
  readonly grandma: CastAvatarEntry;
  readonly auntie: CastAvatarEntry;
  readonly driver: CastAvatarEntry;
};

export declare function resolveCastAvatarSrc(
  characterId: string,
  unlocked: boolean
): string | null;

export declare function resolveSpeakerAvatarSrc(
  speaker: string,
  unlocks?: Record<string, { unlocked?: boolean } | undefined>
): string | null;
