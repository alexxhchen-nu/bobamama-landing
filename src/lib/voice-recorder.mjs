// Local-only browser voice recorder for side-by-side self-listening.
// Recordings stay strictly in browser memory (Blob URL) and are revoked when dismissed.

export const MAX_RECORD_MS = 6000;

export const PREFERRED_MIME_TYPES = Object.freeze([
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/mp4',
  'audio/ogg;codecs=opus',
]);

/**
 * Pick the first MediaRecorder MIME type supported by the current browser.
 * Falls back to empty string (browser default) if none match explicitly.
 * @param {(mime: string) => boolean} [isTypeSupported]
 */
export function pickSupportedMimeType(isTypeSupported) {
  const check =
    typeof isTypeSupported === 'function'
      ? isTypeSupported
      : typeof MediaRecorder !== 'undefined' && typeof MediaRecorder.isTypeSupported === 'function'
        ? (mime) => MediaRecorder.isTypeSupported(mime)
        : null;

  if (!check) return '';
  for (const mime of PREFERRED_MIME_TYPES) {
    try {
      if (check(mime)) return mime;
    } catch {
      // Continue to next candidate.
    }
  }
  return '';
}

/**
 * Map raw browser media errors into warm, human Bobamama copy (no engineering jargon).
 * @param {unknown} err
 */
export function mapRecorderError(err) {
  const name = typeof err === 'object' && err !== null && 'name' in err ? String(err.name) : '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
    return "Microphone access is off. No worries, you can keep practicing with the tone shapes below.";
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return "No microphone found on this device. You can still practice visually below.";
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return "Another app is using your microphone right now. Try again in a moment, or practice below.";
  }
  if (name === 'UnsupportedError') {
    return "This browser does not support quick voice recording. You can still practice with the tones below.";
  }
  return "Could not start the microphone just now. You can try again or practice visually below.";
}

/**
 * Reduce raw amplitude samples [0..1] into a compact fixed bar array for visual feedback.
 * @param {number[]} samples
 * @param {number} [barCount]
 */
export function computeLevelBars(samples, barCount = 16) {
  const count = Math.max(4, Math.min(32, Math.floor(barCount) || 16));
  if (!Array.isArray(samples) || samples.length === 0) {
    return Array.from({ length: count }, () => 0.14);
  }

  const bars = [];
  const step = samples.length / count;
  for (let i = 0; i < count; i += 1) {
    const start = Math.floor(i * step);
    const end = Math.max(start + 1, Math.floor((i + 1) * step));
    let peak = 0;
    for (let j = start; j < end && j < samples.length; j += 1) {
      const val = Number(samples[j]);
      if (Number.isFinite(val) && val > peak) peak = val;
    }
    bars.push(Math.max(0.12, Math.min(1, Number(peak.toFixed(3)))));
  }
  return bars;
}

/**
 * Create a local-only voice recorder controller.
 * @param {{
 *   maxDurationMs?: number;
 *   onLevel?: (level: number, elapsedMs: number) => void;
 *   onAutoStop?: (recording: { url: string; blob: Blob; mimeType: string; durationMs: number; bars: number[] }) => void;
 * }} [options]
 */
export function createVoiceRecorder(options = {}) {
  const maxDurationMs = Math.max(1500, Math.min(12000, Number(options.maxDurationMs) || MAX_RECORD_MS));
  let mediaRecorder = null;
  let stream = null;
  let audioCtx = null;
  let meterTimer = null;
  let autoStopTimer = null;
  let chunks = [];
  let levelSamples = [];
  let startedAt = 0;
  let stopPromiseResolve = null;

  function isSupported() {
    return (
      typeof navigator !== 'undefined' &&
      Boolean(navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function') &&
      typeof MediaRecorder !== 'undefined'
    );
  }

  function releaseHardware() {
    if (meterTimer) {
      clearInterval(meterTimer);
      meterTimer = null;
    }
    if (autoStopTimer) {
      clearTimeout(autoStopTimer);
      autoStopTimer = null;
    }
    if (stream) {
      for (const track of stream.getTracks()) {
        try {
          track.stop();
        } catch {
          // Ignore track stop errors.
        }
      }
      stream = null;
    }
    if (audioCtx) {
      try {
        audioCtx.close().catch(() => {});
      } catch {
        // Ignore AudioContext close errors.
      }
      audioCtx = null;
    }
  }

  function finalizeRecording(mimeType) {
    const durationMs = Math.max(150, Date.now() - startedAt);
    const blob = new Blob(chunks, { type: mimeType || 'audio/webm' });
    const url = URL.createObjectURL(blob);
    const bars = computeLevelBars(levelSamples, 16);
    chunks = [];
    levelSamples = [];
    mediaRecorder = null;
    releaseHardware();

    const recording = {
      url,
      blob,
      mimeType: blob.type || mimeType || 'audio/webm',
      durationMs,
      bars,
    };

    if (stopPromiseResolve) {
      const resolve = stopPromiseResolve;
      stopPromiseResolve = null;
      resolve(recording);
    } else {
      options.onAutoStop?.(recording);
    }
  }

  async function start() {
    if (!isSupported()) {
      const err = new Error('MediaRecorder unsupported');
      err.name = 'UnsupportedError';
      throw err;
    }

    releaseHardware();
    chunks = [];
    levelSamples = [];

    stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });

    const mimeType = pickSupportedMimeType();
    mediaRecorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);

    mediaRecorder.addEventListener('dataavailable', (event) => {
      if (event.data && event.data.size > 0) {
        chunks.push(event.data);
      }
    });

    mediaRecorder.addEventListener('stop', () => {
      finalizeRecording(mediaRecorder?.mimeType || mimeType);
    });

    // Optional live level meter using Web Audio AnalyserNode
    try {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioContextCtor) {
        audioCtx = new AudioContextCtor();
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        meterTimer = setInterval(() => {
          analyser.getByteTimeDomainData(data);
          let sumSq = 0;
          for (let i = 0; i < data.length; i += 1) {
            const norm = (data[i] - 128) / 128;
            sumSq += norm * norm;
          }
          const rms = Math.sqrt(sumSq / data.length);
          const boosted = Math.min(1, rms * 3.4);
          levelSamples.push(boosted);
          options.onLevel?.(boosted, Date.now() - startedAt);
        }, 70);
      }
    } catch {
      // Visual level meter is optional; recording still works without it.
    }

    startedAt = Date.now();
    mediaRecorder.start();

    autoStopTimer = setTimeout(() => {
      if (mediaRecorder && mediaRecorder.state === 'recording') {
        try {
          mediaRecorder.stop();
        } catch {
          releaseHardware();
        }
      }
    }, maxDurationMs);
  }

  function stop() {
    if (!mediaRecorder || mediaRecorder.state !== 'recording') {
      releaseHardware();
      return Promise.resolve(null);
    }
    return new Promise((resolve) => {
      stopPromiseResolve = resolve;
      try {
        mediaRecorder.stop();
      } catch {
        stopPromiseResolve = null;
        releaseHardware();
        resolve(null);
      }
    });
  }

  function cancel() {
    stopPromiseResolve = null;
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      try {
        mediaRecorder.stop();
      } catch {
        // Ignore cancel stop errors.
      }
    }
    mediaRecorder = null;
    chunks = [];
    levelSamples = [];
    releaseHardware();
  }

  function dispose(recording) {
    if (recording && typeof recording.url === 'string' && recording.url.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(recording.url);
      } catch {
        // Ignore revoke errors.
      }
    }
  }

  return {
    isSupported,
    start,
    stop,
    cancel,
    dispose,
    isRecording: () => Boolean(mediaRecorder && mediaRecorder.state === 'recording'),
  };
}
