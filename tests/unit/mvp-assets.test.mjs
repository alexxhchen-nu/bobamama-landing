import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  SFX_IDS,
  SfxEngine,
  createSfxEngine,
} from '../../assets/audio/sfx-engine.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '../..');

const APPROVED_HEXES = new Set([
  '#FFF8F0', '#FFFCF7', '#FFF9EC',
  '#7A5649', '#5B3F34', '#3D2A22',
  '#B98962', '#D2A77C',
  '#739D5B', '#4C673C', '#B1D07F', '#EAF2D9',
  '#FFEF6E', '#F5A3A0',
  '#E8F0D8', '#F3E6D4',
  '#EFE6DA', '#6A4E42', '#8A6A5A', '#5F4136', '#2D1E18',
]);

const EXPECTED_UI_SVGS = [
  'icon-pearl.svg',
  'icon-boba-cup.svg',
  'icon-teacup.svg',
  'icon-lock.svg',
  'icon-unlocked.svg',
  'icon-audio.svg',
  'icon-mic.svg',
  'icon-tone-1.svg',
  'icon-tone-2.svg',
  'icon-tone-3.svg',
  'icon-tone-4.svg',
  'icon-tone-5.svg',
  'icon-tone-7.svg',
  'icon-tone-8.svg',
];

const CANONICAL_56_IDS = [
  // Bobamama sprites (5)
  'spr_bobamama_warm',
  'spr_bobamama_listen',
  'spr_bobamama_encourage',
  'spr_bobamama_proud',
  'spr_bobamama_tease',
  // A-Ming sprites (4)
  'spr_aming_cheerful',
  'spr_aming_shy',
  'spr_aming_curious',
  'spr_aming_celebrate',
  // Cast lock/open states (4)
  'spr_auntie_locked',
  'spr_auntie_open',
  'spr_uncle_locked',
  'spr_uncle_open',
  // Hub clickable layers (4)
  'hub_counter',
  'hub_menu_board',
  'hub_boba_pot',
  'hub_shop_cat',
  // Placement audio (9)
  'aud_place_welcome',
  'aud_place_l1',
  'aud_place_l2',
  'aud_place_l3',
  'aud_place_l4',
  'aud_place_t1_a',
  'aud_place_t1_b',
  'aud_place_t2_a',
  'aud_place_t2_b',
  // Chapter 1 dialogue audio (9)
  'aud_ch1_dlg_01',
  'aud_ch1_dlg_02',
  'aud_ch1_dlg_03',
  'aud_ch1_dlg_04',
  'aud_ch1_dlg_05',
  'aud_ch1_dlg_06',
  'aud_ch1_dlg_07',
  'aud_ch1_dlg_08',
  'aud_ch1_dlg_09',
  // Citation tone audio (7)
  'aud_tone_1',
  'aud_tone_2',
  'aud_tone_3',
  'aud_tone_4',
  'aud_tone_5',
  'aud_tone_7',
  'aud_tone_8',
  // Chapter 1 vocab audio (8)
  'aud_ch1_voc_ama',
  'aud_ch1_voc_tsiahpabe',
  'aud_ch1_voc_behlim',
  'aud_ch1_voc_tsitpue',
  'aud_ch1_voc_lingte',
  'aud_ch1_voc_maisiunntinn',
  'aud_ch1_voc_tosia',
  'aud_ch1_voc_holim',
  // UI SFX (6)
  'sfx_tap_wood',
  'sfx_pearl_pop',
  'sfx_cup_clink',
  'sfx_tone_correct',
  'sfx_gentle_nudge',
  'sfx_unlock_chime',
];

function createMockAudioContext(initialState = 'running') {
  const stats = {
    oscillators: [],
    gains: [],
    filters: [],
    resumed: 0,
  };

  const makeParam = () => ({
    value: 0,
    events: [],
    setValueAtTime(v, t) {
      this.value = v;
      this.events.push(['set', v, t]);
    },
    exponentialRampToValueAtTime(v, t) {
      this.value = v;
      this.events.push(['exp', v, t]);
    },
    linearRampToValueAtTime(v, t) {
      this.value = v;
      this.events.push(['lin', v, t]);
    },
  });

  const ctx = {
    state: initialState,
    currentTime: 1.0,
    destination: { kind: 'destination' },
    async resume() {
      stats.resumed += 1;
      this.state = 'running';
    },
    createOscillator() {
      const osc = {
        type: 'sine',
        frequency: makeParam(),
        connectedTo: [],
        startedAt: null,
        stoppedAt: null,
        connect(dest) {
          this.connectedTo.push(dest);
          return dest;
        },
        start(t) {
          this.startedAt = t;
        },
        stop(t) {
          this.stoppedAt = t;
        },
      };
      stats.oscillators.push(osc);
      return osc;
    },
    createGain() {
      const gain = {
        gain: makeParam(),
        connectedTo: [],
        connect(dest) {
          this.connectedTo.push(dest);
          return dest;
        },
      };
      stats.gains.push(gain);
      return gain;
    },
    createBiquadFilter() {
      const filter = {
        type: 'lowpass',
        frequency: makeParam(),
        Q: makeParam(),
        connectedTo: [],
        connect(dest) {
          this.connectedTo.push(dest);
          return dest;
        },
      };
      stats.filters.push(filter);
      return filter;
    },
  };

  return { ctx, stats };
}

test('1. python3 scripts/validate-assets.py exits 0', () => {
  const out = execFileSync('python3', [join(ROOT, 'scripts/validate-assets.py')], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  assert.match(out, /ASSET VALIDATION PASSED/);
});

test('2. sfx-engine.js plays all 6 canonical SFX IDs, respects mute/unlock, and rejects unknown IDs', async () => {
  assert.equal(SFX_IDS.length, 6);
  const { ctx, stats } = createMockAudioContext('suspended');
  const engine = createSfxEngine({ audioContext: ctx });
  assert.ok(engine instanceof SfxEngine);

  assert.equal(engine.isMuted(), false);
  const unlocked = await engine.unlock();
  assert.equal(unlocked, true);
  assert.equal(stats.resumed, 1);
  assert.equal(ctx.state, 'running');

  for (const sfxId of SFX_IDS) {
    const beforeOsc = stats.oscillators.length;
    const beforeGain = stats.gains.length;
    const played = engine.play(sfxId);
    assert.equal(played, true, `Expected ${sfxId} to play`);
    assert.ok(stats.oscillators.length > beforeOsc, `Expected oscillator created for ${sfxId}`);
    assert.ok(stats.gains.length > beforeGain, `Expected gain node created for ${sfxId}`);
  }

  // Verify started & stopped oscillators
  for (const osc of stats.oscillators) {
    assert.equal(typeof osc.startedAt, 'number');
    assert.equal(typeof osc.stoppedAt, 'number');
    assert.ok(osc.stoppedAt > osc.startedAt);
  }

  // Mute check
  engine.setMuted(true);
  assert.equal(engine.isMuted(), true);
  const oscCountBeforeMuted = stats.oscillators.length;
  assert.equal(engine.play('sfx_tap_wood'), false);
  assert.equal(stats.oscillators.length, oscCountBeforeMuted);

  // Unknown SFX ID degrades gracefully without throwing or creating audio nodes
  engine.setMuted(false);
  const oscCountBeforeUnknown = stats.oscillators.length;
  assert.equal(engine.play('sfx_nonexistent_buzzer'), false);
  assert.equal(stats.oscillators.length, oscCountBeforeUnknown);

  // Closed AudioContext: unlock() returns false, play() returns false with 0 created nodes
  const { ctx: closedCtx, stats: closedStats } = createMockAudioContext('closed');
  const closedEngine = createSfxEngine({ audioContext: closedCtx });
  assert.equal(await closedEngine.unlock(), false);
  assert.equal(closedStats.resumed, 0);
  assert.equal(closedEngine.play('sfx_tap_wood'), false);
  assert.equal(closedStats.oscillators.length, 0);
  assert.equal(closedStats.gains.length, 0);
  assert.equal(closedStats.filters.length, 0);

  // Rejected resume() on suspended AudioContext: unlock() catches cleanly and returns false
  const { ctx: rejectingCtx } = createMockAudioContext('suspended');
  rejectingCtx.resume = async () => {
    const err = new Error('AudioContext resume not allowed without user gesture');
    err.name = 'NotAllowedError';
    throw err;
  };
  const rejectingEngine = createSfxEngine({ audioContext: rejectingCtx });
  assert.equal(await rejectingEngine.unlock(), false);
});

test('3. All 14 assets/ui/*.svg exist with viewBox="0 0 48 48", <title>, and approved palette only', () => {
  const uiDir = join(ROOT, 'assets/ui');
  const actual = readdirSync(uiDir).filter((f) => f.endsWith('.svg')).sort();
  assert.deepEqual(actual, [...EXPECTED_UI_SVGS].sort());

  for (const filename of EXPECTED_UI_SVGS) {
    const raw = readFileSync(join(uiDir, filename), 'utf8');
    assert.match(raw, /xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, `${filename} missing SVG xmlns`);
    assert.match(raw, /viewBox="0 0 48 48"/, `${filename} must have viewBox="0 0 48 48"`);
    assert.match(raw, /<title>[^<]+<\/title>/, `${filename} missing non-empty <title>`);
    assert.doesNotMatch(raw, /linearGradient|radialGradient/i, `${filename} must not use gradients`);

    const hexes = raw.match(/#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})\b/g) || [];
    assert.ok(hexes.length > 0, `${filename} should contain palette hex colors`);
    for (const h of hexes) {
      const norm = h.length === 4
        ? `#${h[1]}${h[1]}${h[2]}${h[2]}${h[3]}${h[3]}`.toUpperCase()
        : h.toUpperCase();
      assert.ok(APPROVED_HEXES.has(norm), `${filename} uses unapproved color ${h} (${norm})`);
    }
  }
});

test('4. manifest.webmanifest and all 5 icons/*.png exist with valid PWA metadata', () => {
  const manifestPath = join(ROOT, 'manifest.webmanifest');
  assert.ok(existsSync(manifestPath));
  const pwa = JSON.parse(readFileSync(manifestPath, 'utf8'));

  assert.equal(pwa.name, 'Bobamama');
  assert.equal(pwa.short_name, 'Bobamama');
  assert.equal(pwa.theme_color, '#7A5649');
  assert.equal(pwa.background_color, '#FFF8F0');
  assert.equal(pwa.display, 'standalone');
  assert.equal(pwa.start_url, '/');
  assert.ok(Array.isArray(pwa.icons) && pwa.icons.length >= 4);

  const requiredIcons = [
    'icons/icon-192.png',
    'icons/icon-512.png',
    'icons/icon-maskable-192.png',
    'icons/icon-maskable-512.png',
    'icons/apple-touch-icon.png',
  ];
  for (const rel of requiredIcons) {
    assert.ok(existsSync(join(ROOT, rel)), `Missing icon file: ${rel}`);
  }
});

test('5. 100% cross-track ID alignment (all 56 canonical IDs + learning data JSONs) and honest statuses', () => {
  const manifest = JSON.parse(readFileSync(join(ROOT, 'assets/asset-manifest.json'), 'utf8'));
  const byId = new Map(manifest.assets.map((a) => [a.id, a]));

  assert.equal(CANONICAL_56_IDS.length, 56);
  for (const id of CANONICAL_56_IDS) {
    assert.ok(byId.has(id), `Canonical ID missing from asset-manifest.json: ${id}`);
  }

  // Verify every ID referenced in app/learning/data/*.json is registered
  const dataDir = join(ROOT, 'app/learning/data');
  const foundInLearning = new Set();
  const walk = (val) => {
    if (typeof val === 'string' && /^(aud_|spr_|sfx_|hub_)[a-z0-9_]+$/.test(val)) {
      foundInLearning.add(val);
    } else if (Array.isArray(val)) {
      val.forEach(walk);
    } else if (val && typeof val === 'object') {
      Object.values(val).forEach(walk);
    }
  };
  for (const f of readdirSync(dataDir).filter((n) => n.endsWith('.json'))) {
    walk(JSON.parse(readFileSync(join(dataDir, f), 'utf8')));
  }
  assert.ok(foundInLearning.size > 0);
  for (const id of foundInLearning) {
    assert.ok(byId.has(id), `Learning data ID missing from manifest: ${id}`);
  }

  // Honesty check: zero Tier 3 assets claiming production; all aud_* speech are Tier 3 external_required
  for (const entry of manifest.assets) {
    if (entry.tier === 3) {
      assert.notEqual(entry.status, 'production', `Tier 3 asset ${entry.id} must not claim production`);
    }
    if (entry.id.startsWith('aud_')) {
      assert.equal(entry.tier, 3, `Speech asset ${entry.id} must be Tier 3`);
      assert.equal(entry.status, 'external_required', `Speech asset ${entry.id} must be external_required`);
    }
  }
});

test('6. All 3 Chinese spec docs exist and contain all required canonical IDs', () => {
  const hubSpec = readFileSync(join(ROOT, 'docs/assets/HUB-LAYERS-SPEC.md'), 'utf8');
  for (const id of ['hub_counter', 'hub_menu_board', 'hub_boba_pot', 'hub_shop_cat']) {
    assert.ok(hubSpec.includes(id), `HUB-LAYERS-SPEC.md missing ${id}`);
  }

  const sprSpec = readFileSync(join(ROOT, 'docs/assets/CHARACTER-SPRITES-SPEC.md'), 'utf8');
  for (const id of CANONICAL_56_IDS.filter((x) => x.startsWith('spr_'))) {
    assert.ok(sprSpec.includes(id), `CHARACTER-SPRITES-SPEC.md missing ${id}`);
  }

  const audSpec = readFileSync(join(ROOT, 'docs/assets/AUDIO-PRODUCTION-SPEC.md'), 'utf8');
  for (const id of CANONICAL_56_IDS.filter((x) => x.startsWith('aud_') || x.startsWith('sfx_'))) {
    assert.ok(audSpec.includes(id), `AUDIO-PRODUCTION-SPEC.md missing ${id}`);
  }
});
