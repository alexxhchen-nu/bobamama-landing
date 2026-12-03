// Pure ESM speech playback helper for Bobamama native Taiwanese Hokkien clips.
// Never synthesizes fake TTS speech; degrades cleanly when a clip is not yet recorded.

export const PILOT_10_SPEECH_IDS = Object.freeze([
  'aud_ch1_voc_ama',
  'aud_ch1_dlg_01',
  'aud_ch1_dlg_02',
  'aud_ch1_dlg_03',
  'aud_ch1_dlg_04',
  'aud_ch1_dlg_05',
  'aud_ch1_dlg_06',
  'aud_ch1_dlg_07',
  'aud_ch1_dlg_08',
  'aud_ch1_dlg_09',
]);

export const SLOW_PLAYBACK_RATE = 0.78;
export const NORMAL_PLAYBACK_RATE = 1.0;

/**
 * Resolve available audio URLs for a canonical speech audioId from speech-manifest.json.
 * @param {string | null | undefined} audioId
 * @param {{ available?: Record<string, { ogg?: string; mp3?: string; durationMs?: number }> } | null | undefined} manifest
 */
export function resolveSpeechSources(audioId, manifest) {
  if (!audioId || typeof audioId !== 'string') {
    return { available: false, sources: [], durationMs: null };
  }
  const entry = manifest?.available?.[audioId];
  if (!entry || typeof entry !== 'object') {
    return { available: false, sources: [], durationMs: null };
  }

  const sources = [];
  if (typeof entry.ogg === 'string' && entry.ogg.trim()) {
    sources.push({ url: entry.ogg.trim(), type: 'audio/ogg; codecs="opus"' });
  }
  if (typeof entry.mp3 === 'string' && entry.mp3.trim()) {
    sources.push({ url: entry.mp3.trim(), type: 'audio/mpeg' });
  }

  return {
    available: sources.length > 0,
    sources,
    durationMs: typeof entry.durationMs === 'number' && Number.isFinite(entry.durationMs)
      ? entry.durationMs
      : null,
  };
}

/**
 * Pick the best supported URL from ordered sources using HTMLAudioElement.canPlayType.
 * Prefers Opus/OGG when supported and falls back to MP3 (e.g. Safari/iOS).
 * @param {Array<{ url: string; type: string }>} sources
 * @param {(mime: string) => string} [canPlayType]
 */
export function selectPreferredSource(sources, canPlayType) {
  if (!Array.isArray(sources) || sources.length === 0) return null;
  if (typeof canPlayType !== 'function') return sources[0];

  for (const src of sources) {
    const verdict = canPlayType(src.type);
    if (verdict === 'probably' || verdict === 'maybe') {
      return src;
    }
  }
  return sources[sources.length - 1];
}

/**
 * Create a lightweight single-channel player for native Taiwanese Hokkien recordings.
 * @param {{
 *   manifest?: { available?: Record<string, { ogg?: string; mp3?: string; durationMs?: number }> };
 *   muted?: boolean;
 *   audioFactory?: (url: string) => HTMLAudioElement;
 * }} [options]
 */
export function createSpeechPlayer(options = {}) {
  let manifest = options.manifest ?? { available: {} };
  let muted = Boolean(options.muted);
  let activeAudio = null;
  let activeCleanup = null;

  const defaultAudioFactory = (url) => {
    if (typeof Audio === 'undefined') {
      throw new Error('Audio playback is unavailable in this environment.');
    }
    const el = new Audio(url);
    el.preload = 'auto';
    return el;
  };
  const audioFactory = options.audioFactory ?? defaultAudioFactory;

  function stop() {
    if (activeCleanup) {
      const fn = activeCleanup;
      activeCleanup = null;
      fn();
    }
    if (activeAudio) {
      try {
        activeAudio.pause();
        activeAudio.currentTime = 0;
      } catch {
        // Ignore teardown errors on already-disposed elements.
      }
      activeAudio = null;
    }
  }

  function hasAudio(audioId) {
    return resolveSpeechSources(audioId, manifest).available;
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    if (muted) {
      stop();
    }
  }

  function setManifest(nextManifest) {
    manifest = nextManifest ?? { available: {} };
  }

  async function play(audioId, playOptions = {}) {
    const { rate = NORMAL_PLAYBACK_RATE, onStateChange } = playOptions;

    if (muted) {
      onStateChange?.('idle');
      return { ok: false, reason: 'muted' };
    }

    const resolved = resolveSpeechSources(audioId, manifest);
    if (!resolved.available) {
      onStateChange?.('unavailable');
      return { ok: false, reason: 'unavailable' };
    }

    stop();

    let probeEl = null;
    try {
      probeEl = audioFactory('');
    } catch {
      probeEl = null;
    }
    const chosen = selectPreferredSource(
      resolved.sources,
      probeEl && typeof probeEl.canPlayType === 'function'
        ? (mime) => probeEl.canPlayType(mime)
        : undefined
    );
    if (!chosen) {
      onStateChange?.('unavailable');
      return { ok: false, reason: 'unavailable' };
    }

    try {
      const audio = audioFactory(chosen.url);
      audio.playbackRate = Math.max(0.5, Math.min(1.5, Number(rate) || NORMAL_PLAYBACK_RATE));
      activeAudio = audio;

      const handleEnded = () => {
        if (activeAudio === audio) {
          activeAudio = null;
          activeCleanup = null;
          onStateChange?.('idle');
        }
      };
      const handleError = () => {
        if (activeAudio === audio) {
          activeAudio = null;
          activeCleanup = null;
          onStateChange?.('error');
        }
      };

      if (typeof audio.addEventListener === 'function') {
        audio.addEventListener('ended', handleEnded);
        audio.addEventListener('error', handleError);
        activeCleanup = () => {
          audio.removeEventListener('ended', handleEnded);
          audio.removeEventListener('error', handleError);
        };
      }

      onStateChange?.('playing');
      await audio.play();
      return { ok: true, url: chosen.url, rate: audio.playbackRate };
    } catch {
      stop();
      onStateChange?.('error');
      return { ok: false, reason: 'playback_error' };
    }
  }

  return {
    hasAudio,
    play,
    stop,
    setMuted,
    setManifest,
    isMuted: () => muted,
  };
}
