export type BobamamaEmotion = 'warm' | 'listen' | 'encourage' | 'proud' | 'tease';

export declare const BOBAMAMA_EMOTION_CARDS: Readonly<Record<BobamamaEmotion, string>>;

export declare function normalizeBobamamaEmotion(input?: string | null): BobamamaEmotion | null;

export declare function resolveBobamamaEmotionCard(
  emotionOrSpriteId?: string | null,
  reactState?: 'idle' | 'ok' | 'warn'
): string;
