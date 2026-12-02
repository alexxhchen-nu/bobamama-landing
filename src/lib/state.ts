import { createLearnerProfile, type ChapterId } from './learning';

export const STORAGE_KEY = 'bobamama_mvp_state_v1';

export interface PersistedAppState {
  pearls: number;
  placementAnswers: Record<string, string>;
  placementResult: any | null;
  profile: any;
  completedTurns: string[];
  completedTurnsByChapter: Record<ChapterId, string[]>;
}

export function ensureProfileChapters(profile: any) {
  const fresh: any = createLearnerProfile('local-regular');
  if (!profile || typeof profile !== 'object') return fresh;
  const chapters = profile.chapters || {};
  return {
    ...fresh,
    ...profile,
    chapters: {
      ch1: { ...fresh.chapters.ch1, ...(chapters.ch1 || {}) },
      ch2: { ...fresh.chapters.ch2, ...(chapters.ch2 || {}) },
      ch3: { ...fresh.chapters.ch3, ...(chapters.ch3 || {}) },
    },
    unlocks: {
      ...fresh.unlocks,
      ...(profile.unlocks || {}),
    },
  };
}

export function createInitialState(): PersistedAppState {
  return {
    pearls: 0,
    placementAnswers: {},
    placementResult: null,
    profile: createLearnerProfile('local-regular'),
    completedTurns: [],
    completedTurnsByChapter: { ch1: [], ch2: [], ch3: [] },
  };
}

export function loadPersistedState(): PersistedAppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    const legacyCh1 = Array.isArray(parsed.completedTurns) ? parsed.completedTurns : [];
    const byChapter = parsed.completedTurnsByChapter || {};
    return {
      pearls: Number.isFinite(parsed.pearls) ? parsed.pearls : 0,
      placementAnswers:
        parsed.placementAnswers && typeof parsed.placementAnswers === 'object'
          ? parsed.placementAnswers
          : {},
      placementResult: parsed.placementResult || null,
      profile: ensureProfileChapters(parsed.profile),
      completedTurns: legacyCh1,
      completedTurnsByChapter: {
        ch1: Array.isArray(byChapter.ch1) ? byChapter.ch1 : legacyCh1,
        ch2: Array.isArray(byChapter.ch2) ? byChapter.ch2 : [],
        ch3: Array.isArray(byChapter.ch3) ? byChapter.ch3 : [],
      },
    };
  } catch {
    return createInitialState();
  }
}

export function savePersistedState(state: PersistedAppState) {
  try {
    const payload: PersistedAppState = {
      ...state,
      completedTurns: state.completedTurnsByChapter.ch1,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore private-mode storage quota failures gracefully
  }
}
