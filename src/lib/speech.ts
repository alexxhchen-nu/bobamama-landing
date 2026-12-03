import speechManifest from './speech-manifest.json';
import {
  PILOT_10_SPEECH_IDS as RAW_PILOT_10_SPEECH_IDS,
  SLOW_PLAYBACK_RATE as RAW_SLOW_PLAYBACK_RATE,
  NORMAL_PLAYBACK_RATE as RAW_NORMAL_PLAYBACK_RATE,
  resolveSpeechSources as rawResolveSpeechSources,
  createSpeechPlayer as rawCreateSpeechPlayer,
} from './speech-audio.mjs';
import {
  MAX_RECORD_MS as RAW_MAX_RECORD_MS,
  mapRecorderError as rawMapRecorderError,
  createVoiceRecorder as rawCreateVoiceRecorder,
} from './voice-recorder.mjs';

export interface SpeechManifestEntry {
  ogg?: string;
  mp3?: string;
  durationMs?: number;
}

export interface SpeechManifest {
  schemaVersion?: string;
  updatedAt?: string;
  note?: string;
  available?: Record<string, SpeechManifestEntry>;
}

export interface SpeechSource {
  url: string;
  type: string;
}

export type SpeechPlayState = 'idle' | 'playing' | 'unavailable' | 'error';

export interface SpeechPlayResult {
  ok: boolean;
  reason?: 'unavailable' | 'muted' | 'playback_error';
  url?: string;
  rate?: number;
}

export interface SpeechPlayer {
  hasAudio: (audioId?: string | null) => boolean;
  play: (
    audioId?: string | null,
    options?: {
      rate?: number;
      onStateChange?: (state: SpeechPlayState) => void;
    }
  ) => Promise<SpeechPlayResult>;
  stop: () => void;
  setMuted: (muted: boolean) => void;
  setManifest: (manifest: SpeechManifest) => void;
  isMuted: () => boolean;
}

export interface VoiceRecording {
  url: string;
  blob: Blob;
  mimeType: string;
  durationMs: number;
  bars: number[];
}

export interface VoiceRecorderController {
  isSupported: () => boolean;
  start: () => Promise<void>;
  stop: () => Promise<VoiceRecording | null>;
  cancel: () => void;
  dispose: (recording?: VoiceRecording | null) => void;
  isRecording: () => boolean;
}

export const PILOT_10_SPEECH_IDS: readonly string[] = RAW_PILOT_10_SPEECH_IDS;
export const SLOW_PLAYBACK_RATE: number = RAW_SLOW_PLAYBACK_RATE;
export const NORMAL_PLAYBACK_RATE: number = RAW_NORMAL_PLAYBACK_RATE;
export const MAX_RECORD_MS: number = RAW_MAX_RECORD_MS;

export const defaultSpeechManifest: SpeechManifest = speechManifest as SpeechManifest;

export function resolveSpeechSources(
  audioId?: string | null,
  manifest: SpeechManifest | null = defaultSpeechManifest
): {
  available: boolean;
  sources: SpeechSource[];
  durationMs: number | null;
} {
  return rawResolveSpeechSources(audioId, manifest);
}

export function createSpeechPlayer(options?: {
  manifest?: SpeechManifest;
  muted?: boolean;
  audioFactory?: (url: string) => HTMLAudioElement;
}): SpeechPlayer {
  return rawCreateSpeechPlayer(options) as SpeechPlayer;
}

export function createAppSpeechPlayer(muted = false): SpeechPlayer {
  return createSpeechPlayer({ manifest: defaultSpeechManifest, muted });
}

export function mapRecorderError(err: unknown): string {
  return rawMapRecorderError(err);
}

export function createVoiceRecorder(options?: {
  maxDurationMs?: number;
  onLevel?: (level: number, elapsedMs: number) => void;
  onAutoStop?: (recording: VoiceRecording) => void;
}): VoiceRecorderController {
  return rawCreateVoiceRecorder(options) as VoiceRecorderController;
}
