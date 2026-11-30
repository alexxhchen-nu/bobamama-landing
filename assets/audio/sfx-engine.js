/**
 * Bobamama Cozy UI SFX Engine (A-12)
 * Zero-dependency Web Audio API procedural sound effects.
 * Warm, low-energy wooden/ceramic/marimba timbres — never harsh buzzers.
 */

export const SFX_IDS = Object.freeze([
  'sfx_tap_wood',
  'sfx_pearl_pop',
  'sfx_cup_clink',
  'sfx_tone_correct',
  'sfx_gentle_nudge',
  'sfx_unlock_chime',
]);

const SFX_SET = new Set(SFX_IDS);

function safeExpRamp(param, value, endTime) {
  if (typeof param.exponentialRampToValueAtTime === 'function') {
    param.exponentialRampToValueAtTime(Math.max(0.0001, value), endTime);
  } else if (typeof param.linearRampToValueAtTime === 'function') {
    param.linearRampToValueAtTime(value, endTime);
  } else {
    param.value = value;
  }
}

function safeSetValue(param, value, time) {
  if (typeof param.setValueAtTime === 'function') {
    param.setValueAtTime(value, time);
  } else {
    param.value = value;
  }
}

function connectChain(nodes) {
  for (let i = 0; i < nodes.length - 1; i += 1) {
    nodes[i].connect(nodes[i + 1]);
  }
}

export class SfxEngine {
  /**
   * @param {{ audioContext?: AudioContext | null, AudioContextCtor?: typeof AudioContext, muted?: boolean }} [options]
   */
  constructor(options = {}) {
    const opts = options && typeof options === 'object' ? options : {};
    this._ctx = opts.audioContext ?? null;
    this._AudioContextCtor =
      opts.AudioContextCtor ??
      (typeof globalThis !== 'undefined'
        ? globalThis.AudioContext || globalThis.webkitAudioContext || null
        : null);
    this._muted = Boolean(opts.muted ?? false);
  }

  _getContext() {
    if (this._ctx) {
      return this._ctx;
    }
    const Ctor =
      this._AudioContextCtor ||
      (typeof globalThis !== 'undefined'
        ? globalThis.AudioContext || globalThis.webkitAudioContext
        : null);
    if (typeof Ctor !== 'function') {
      return null;
    }
    try {
      this._ctx = new Ctor();
      return this._ctx;
    } catch {
      return null;
    }
  }

  /** @returns {boolean} */
  isMuted() {
    return this._muted;
  }

  /** @param {boolean} muted */
  setMuted(muted) {
    this._muted = Boolean(muted);
  }

  /**
   * Unlocks / resumes a suspended AudioContext after a user gesture.
   * @returns {Promise<boolean>}
   */
  async unlock() {
    const ctx = this._getContext();
    if (!ctx || ctx.state === 'closed') {
      return false;
    }
    if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }
    return ctx.state !== 'suspended' && ctx.state !== 'closed';
  }

  /**
   * Plays one of the 6 canonical cozy SFX IDs.
   * Returns false gracefully on unknown sfxId, when muted, or if Web Audio is unavailable or closed.
   * @param {string} sfxId
   * @returns {boolean}
   */
  play(sfxId) {
    if (!SFX_SET.has(sfxId)) {
      return false;
    }
    if (this._muted) {
      return false;
    }
    const ctx = this._getContext();
    if (!ctx) {
      return false;
    }

    try {
      if (ctx.state === 'closed') {
        return false;
      }

      const now = Number.isFinite(ctx.currentTime) && ctx.currentTime >= 0 ? ctx.currentTime : 0;

      switch (sfxId) {
        case 'sfx_tap_wood':
          this._playTapWood(ctx, now);
          break;
        case 'sfx_pearl_pop':
          this._playPearlPop(ctx, now);
          break;
        case 'sfx_cup_clink':
          this._playCupClink(ctx, now);
          break;
        case 'sfx_tone_correct':
          this._playToneCorrect(ctx, now);
          break;
        case 'sfx_gentle_nudge':
          this._playGentleNudge(ctx, now);
          break;
        case 'sfx_unlock_chime':
          this._playUnlockChime(ctx, now);
          break;
        default:
          return false;
      }
      return true;
    } catch {
      return false;
    }
  }

  /** Soft wooden counter tap (bandpass-filtered woody transient). */
  _playTapWood(ctx, now) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    safeSetValue(osc.frequency, 340, now);
    safeExpRamp(osc.frequency, 150, now + 0.055);

    safeSetValue(gain.gain, 0.001, now);
    safeExpRamp(gain.gain, 0.22, now + 0.006);
    safeExpRamp(gain.gain, 0.0008, now + 0.065);

    if (typeof ctx.createBiquadFilter === 'function') {
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      safeSetValue(filter.frequency, 420, now);
      if (filter.Q) safeSetValue(filter.Q, 2.2, now);
      connectChain([osc, filter, gain, ctx.destination]);
    } else {
      connectChain([osc, gain, ctx.destination]);
    }

    osc.start(now);
    osc.stop(now + 0.075);
  }

  /** Warm tapioca pearl bubble pop (upward sine pitch sweep ~240 -> 520Hz). */
  _playPearlPop(ctx, now) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    safeSetValue(osc.frequency, 240, now);
    safeExpRamp(osc.frequency, 520, now + 0.085);

    safeSetValue(gain.gain, 0.001, now);
    safeExpRamp(gain.gain, 0.2, now + 0.012);
    safeExpRamp(gain.gain, 0.0008, now + 0.095);

    connectChain([osc, gain, ctx.destination]);
    osc.start(now);
    osc.stop(now + 0.105);
  }

  /** Gentle ceramic teacup clink (two soft high-mid partials with quick decay). */
  _playCupClink(ctx, now) {
    const partials = [
      { freq: 1180, amp: 0.12, dur: 0.19 },
      { freq: 1780, amp: 0.07, dur: 0.14 },
    ];
    for (const part of partials) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      safeSetValue(osc.frequency, part.freq, now);

      safeSetValue(gain.gain, 0.001, now);
      safeExpRamp(gain.gain, part.amp, now + 0.005);
      safeExpRamp(gain.gain, 0.0006, now + part.dur);

      connectChain([osc, gain, ctx.destination]);
      osc.start(now);
      osc.stop(now + part.dur + 0.02);
    }
  }

  /** Warm 2-note marimba/chime rising fifth (C5 -> G5). */
  _playToneCorrect(ctx, now) {
    const notes = [
      { freq: 523.25, offset: 0, dur: 0.16 },
      { freq: 783.99, offset: 0.09, dur: 0.24 },
    ];
    for (const note of notes) {
      const t0 = now + note.offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      safeSetValue(osc.frequency, note.freq, t0);

      safeSetValue(gain.gain, 0.001, t0);
      safeExpRamp(gain.gain, 0.18, t0 + 0.01);
      safeExpRamp(gain.gain, 0.0008, t0 + note.dur);

      connectChain([osc, gain, ctx.destination]);
      osc.start(t0);
      osc.stop(t0 + note.dur + 0.02);
    }
  }

  /** Soft muffled low wood double-tap (warm non-shaming retry nudge). */
  _playGentleNudge(ctx, now) {
    const taps = [
      { freq: 185, offset: 0, dur: 0.075 },
      { freq: 155, offset: 0.095, dur: 0.085 },
    ];
    for (const tap of taps) {
      const t0 = now + tap.offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      safeSetValue(osc.frequency, tap.freq, t0);
      safeExpRamp(osc.frequency, tap.freq * 0.84, t0 + tap.dur);

      safeSetValue(gain.gain, 0.001, t0);
      safeExpRamp(gain.gain, 0.15, t0 + 0.008);
      safeExpRamp(gain.gain, 0.0008, t0 + tap.dur);

      if (typeof ctx.createBiquadFilter === 'function') {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        safeSetValue(filter.frequency, 480, t0);
        connectChain([osc, filter, gain, ctx.destination]);
      } else {
        connectChain([osc, gain, ctx.destination]);
      }

      osc.start(t0);
      osc.stop(t0 + tap.dur + 0.015);
    }
  }

  /** Warm cozy 4-note rising arpeggio chime (C5 -> E5 -> G5 -> C6). */
  _playUnlockChime(ctx, now) {
    const notes = [
      { freq: 523.25, offset: 0.0, dur: 0.22 },
      { freq: 659.25, offset: 0.08, dur: 0.22 },
      { freq: 783.99, offset: 0.16, dur: 0.24 },
      { freq: 1046.5, offset: 0.24, dur: 0.36 },
    ];
    for (const note of notes) {
      const t0 = now + note.offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      safeSetValue(osc.frequency, note.freq, t0);

      safeSetValue(gain.gain, 0.001, t0);
      safeExpRamp(gain.gain, 0.16, t0 + 0.012);
      safeExpRamp(gain.gain, 0.0006, t0 + note.dur);

      connectChain([osc, gain, ctx.destination]);
      osc.start(t0);
      osc.stop(t0 + note.dur + 0.02);
    }
  }
}

export function createSfxEngine(options = {}) {
  return new SfxEngine(options);
}

const defaultEngine = new SfxEngine();

export const play = (sfxId) => defaultEngine.play(sfxId);
export const unlock = () => defaultEngine.unlock();
export const setMuted = (muted) => defaultEngine.setMuted(muted);
export const isMuted = () => defaultEngine.isMuted();

export default defaultEngine;
