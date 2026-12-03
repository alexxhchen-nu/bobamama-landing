import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  PILOT_10_SPEECH_IDS,
  SLOW_PLAYBACK_RATE,
  NORMAL_PLAYBACK_RATE,
  resolveSpeechSources,
  selectPreferredSource,
  createSpeechPlayer,
} from '../../src/lib/speech-audio.mjs';
import {
  MAX_RECORD_MS,
  pickSupportedMimeType,
  mapRecorderError,
  computeLevelBars,
} from '../../src/lib/voice-recorder.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');

test('Pilot 10 speech IDs match Chapter 1 dialogue + a-má vocab and asset-manifest.json', () => {
  assert.equal(PILOT_10_SPEECH_IDS.length, 10);
  const ch1 = JSON.parse(fs.readFileSync(path.join(ROOT, 'app/learning/data/chapter1-boba-shop.json'), 'utf8'));
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/asset-manifest.json'), 'utf8'));
  const manifestIds = new Set(manifest.assets.map((a) => a.id));

  for (const turn of ch1.dialogue) {
    assert.ok(PILOT_10_SPEECH_IDS.includes(turn.audioId), `Missing Chapter 1 turn audioId: ${turn.audioId}`);
  }
  assert.ok(PILOT_10_SPEECH_IDS.includes('aud_ch1_voc_ama'));
  for (const id of PILOT_10_SPEECH_IDS) {
    assert.ok(manifestIds.has(id), `Pilot speech ID missing from asset-manifest.json: ${id}`);
  }
});

test('src/lib/speech-manifest.json is valid JSON and only lists real files that exist on disk', () => {
  const speechManifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/lib/speech-manifest.json'), 'utf8'));
  assert.equal(typeof speechManifest.available, 'object');
  for (const [audioId, entry] of Object.entries(speechManifest.available)) {
    for (const key of ['ogg', 'mp3']) {
      if (entry[key]) {
        const rel = String(entry[key]).replace(/^\/+/, '');
        assert.ok(fs.existsSync(path.join(ROOT, rel)), `speech-manifest lists missing file for ${audioId}: ${rel}`);
      }
    }
  }
});

test('createSpeechPlayer degrades cleanly when clip is unavailable, respects mute, and supports slow playback', async () => {
  const emptyPlayer = createSpeechPlayer({ manifest: { available: {} }, muted: false });
  assert.equal(emptyPlayer.hasAudio('aud_ch1_dlg_01'), false);
  const missingRes = await emptyPlayer.play('aud_ch1_dlg_01');
  assert.deepEqual(missingRes, { ok: false, reason: 'unavailable' });

  const created = [];
  const fakeFactory = (url) => {
    const listeners = new Map();
    const el = {
      url,
      playbackRate: 1,
      currentTime: 0,
      paused: false,
      canPlayType(mime) {
        return mime.includes('mpeg') ? 'probably' : '';
      },
      addEventListener(type, fn) {
        listeners.set(type, fn);
      },
      removeEventListener(type) {
        listeners.delete(type);
      },
      async play() {
        this.paused = false;
      },
      pause() {
        this.paused = true;
      },
      emit(type) {
        listeners.get(type)?.();
      },
    };
    if (url) created.push(el);
    return el;
  };

  const manifest = {
    available: {
      aud_ch1_dlg_01: {
        ogg: '/assets/audio/speech/aud_ch1_dlg_01.ogg',
        mp3: '/assets/audio/speech/aud_ch1_dlg_01.mp3',
        durationMs: 2100,
      },
    },
  };

  const player = createSpeechPlayer({ manifest, muted: false, audioFactory: fakeFactory });
  assert.equal(player.hasAudio('aud_ch1_dlg_01'), true);

  const states = [];
  const res = await player.play('aud_ch1_dlg_01', {
    rate: SLOW_PLAYBACK_RATE,
    onStateChange: (s) => states.push(s),
  });
  assert.equal(res.ok, true);
  assert.equal(res.url, '/assets/audio/speech/aud_ch1_dlg_01.mp3');
  assert.equal(res.rate, SLOW_PLAYBACK_RATE);
  assert.deepEqual(states, ['playing']);

  created[0].emit('ended');
  assert.deepEqual(states, ['playing', 'idle']);

  player.setMuted(true);
  const mutedRes = await player.play('aud_ch1_dlg_01', { rate: NORMAL_PLAYBACK_RATE });
  assert.deepEqual(mutedRes, { ok: false, reason: 'muted' });
});

test('selectPreferredSource chooses OGG on Chromium and MP3 fallback on Safari', () => {
  const { sources } = resolveSpeechSources('aud_ch1_voc_ama', {
    available: {
      aud_ch1_voc_ama: {
        ogg: '/assets/audio/speech/aud_ch1_voc_ama.ogg',
        mp3: '/assets/audio/speech/aud_ch1_voc_ama.mp3',
      },
    },
  });
  assert.equal(
    selectPreferredSource(sources, (m) => (m.includes('ogg') ? 'probably' : 'maybe'))?.url,
    '/assets/audio/speech/aud_ch1_voc_ama.ogg'
  );
  assert.equal(
    selectPreferredSource(sources, (m) => (m.includes('mpeg') ? 'probably' : ''))?.url,
    '/assets/audio/speech/aud_ch1_voc_ama.mp3'
  );
});

test('voice-recorder helpers select Safari/Chrome MIME types, normalize bars, and map friendly errors', () => {
  assert.equal(MAX_RECORD_MS, 6000);
  assert.equal(
    pickSupportedMimeType((mime) => mime === 'audio/mp4'),
    'audio/mp4'
  );
  assert.equal(
    pickSupportedMimeType((mime) => mime === 'audio/webm;codecs=opus'),
    'audio/webm;codecs=opus'
  );
  assert.equal(
    pickSupportedMimeType(() => false),
    ''
  );

  const denied = mapRecorderError({ name: 'NotAllowedError' });
  assert.match(denied, /Microphone access is off/i);
  assert.doesNotMatch(denied, /NotAllowedError|getUserMedia|MediaRecorder/i);

  const bars = computeLevelBars([0.1, 0.9, 0.5, 0.2], 8);
  assert.equal(bars.length, 8);
  assert.ok(bars.every((b) => b >= 0.12 && b <= 1));
});
