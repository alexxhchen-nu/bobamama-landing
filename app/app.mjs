import { getNextPlacementItem, evaluatePlacement } from './learning/engine/placement.mjs';
import { getSurfaceTone, analyzePhrase } from './learning/engine/sandhi.mjs';
import { resolveFeedback } from './learning/engine/feedback.mjs';
import {
  createLearnerProfile,
  recordAttempt,
  getDueReviews,
  evaluateUnlocks,
} from './learning/engine/progress.mjs';
import { SfxEngine } from '../assets/audio/sfx-engine.js';

const STORAGE_KEY = 'bobamama_mvp_state_v1';

const TONE_META = {
  1: { label: 'Tone 1 · High flat', freq: [340, 340], path: 'M66,38 C140,38 220,38 308,38' },
  2: { label: 'Tone 2 · High falling', freq: [360, 210], path: 'M66,38 C145,44 220,104 308,128' },
  3: { label: 'Tone 3 · Low falling', freq: [220, 170], path: 'M66,104 C145,112 225,126 308,136' },
  4: { label: 'Tone 4 · Mid checked', freq: [265, 250], path: 'M110,82 C160,82 200,88 235,92' },
  5: { label: 'Tone 5 · Rising', freq: [215, 330], path: 'M66,120 C145,116 225,74 308,42' },
  7: { label: 'Tone 7 · Mid flat', freq: [270, 270], path: 'M66,80 C145,80 225,80 308,80' },
  8: { label: 'Tone 8 · High checked', freq: [335, 325], path: 'M110,42 C160,42 200,46 235,48' },
  0: { label: 'Neutral · Soft low', freq: [200, 185], path: 'M100,118 C160,120 210,124 250,126' },
};

const CAST_DATA = [
  {
    id: 'grandma',
    name: 'Bobamama',
    letter: 'B',
    alwaysOpen: true,
    lines: [
      "Ji̍p-lâi tsē! Order a cup and we'll tune your tones between customers.",
      'Tone 2 slides down like a sigh — try it in Chapter 1!',
      'Five minutes a day at the stall beats a year of silent listening.',
    ],
  },
  {
    id: 'aming',
    name: 'A-Ming',
    letter: 'A',
    alwaysOpen: true,
    lines: [
      'I grew up hearing Taiwanese at home too. Sandhi arrows helped everything click!',
      'Try the Sandhi Lab to see how General and Northern Taiwanese differ on Tone 5.',
      'Finish Chapter 1 and Auntie Lin will open her snack lane!',
    ],
  },
  {
    id: 'auntie_lin',
    name: 'Auntie Lin',
    letter: 'L',
    unlockKey: 'auntie_lin',
    lockedImg: '../assets/avatars/auntie-lin-locked.svg',
    lockedHint: 'Complete Chapter 1 and master the 2→1 sandhi shift to unlock Auntie Lin.',
    lines: [
      "Welcome to my snack stall! Your 'hó-lim' tone 2→1 shift sounded natural!",
    ],
  },
  {
    id: 'uncle_chen',
    name: 'Uncle Chen',
    letter: 'C',
    unlockKey: 'uncle_chen',
    lockedImg: '../assets/avatars/uncle-chen-locked.svg',
    lockedHint: 'Master 3+ sandhi rules and keep practicing to unlock Uncle Chen.',
    lines: [
      'Scooter delivery ready! Your tone sandhi is getting sharp.',
    ],
  },
];

const sfx = new SfxEngine();
let datasets = null;
let state = null;
let activeView = 'hub';
let activeCastId = 'grandma';
let castLineIdx = {};
let ch1TurnIndex = 0;
let ch1DoneTurns = new Set();
let labAccent = 'general';
let labPhraseIdx = 0;
let toastTimer = null;

function $(id) {
  return document.getElementById(id);
}

function playToneContour(tone, delaySec = 0) {
  if (sfx.isMuted()) return;
  const ctx = sfx._getContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    sfx.unlock();
  }
  const meta = TONE_META[tone] || TONE_META[7];
  const now = ctx.currentTime + delaySec;
  const dur = tone === 4 || tone === 8 ? 0.14 : 0.28;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(meta.freq[0], now);
  osc.frequency.exponentialRampToValueAtTime(meta.freq[1], now + dur);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.11, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.04);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + dur + 0.05);
}

function playSyllableSequence(syllables) {
  if (!Array.isArray(syllables)) return;
  syllables.forEach((s, idx) => {
    const tone =
      typeof s.expectedSurfaceTone === 'number'
        ? s.expectedSurfaceTone
        : typeof s.surfaceTone === 'number'
        ? s.surfaceTone
        : s.citationTone;
    playToneContour(tone, idx * 0.26);
  });
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.profile) {
        return {
          pearls: Number(parsed.pearls) || 0,
          placementAnswers: parsed.placementAnswers || {},
          placementResult: parsed.placementResult || null,
          profile: parsed.profile,
          completedTurns: Array.isArray(parsed.completedTurns) ? parsed.completedTurns : [],
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return {
    pearls: 0,
    placementAnswers: {},
    placementResult: null,
    profile: createLearnerProfile('learner-web'),
    completedTurns: [],
  };
}

function saveState() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        pearls: state.pearls,
        placementAnswers: state.placementAnswers,
        placementResult: state.placementResult,
        profile: state.profile,
        completedTurns: [...ch1DoneTurns],
      })
    );
  } catch {
    // ignore storage errors
  }
}

function showToast(msg) {
  const el = $('unlock-toast');
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 3800);
}

function addPearls(n) {
  state.pearls += n;
  $('pearls-count').textContent = String(state.pearls);
  const hud = $('hud');
  hud.classList.remove('pop');
  void hud.offsetWidth;
  hud.classList.add('pop');
  saveState();
}

const VALID_VIEWS = new Set(['hub', 'placement', 'chapter1', 'lab']);

function setView(viewName, syncHash = true) {
  const safeView = VALID_VIEWS.has(viewName) ? viewName : 'hub';
  activeView = safeView;
  if (syncHash && window.location.hash !== `#${safeView}`) {
    window.history.replaceState(null, '', `#${safeView}`);
  }
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    if (btn.dataset.view === safeView) {
      btn.setAttribute('aria-current', 'page');
    } else {
      btn.removeAttribute('aria-current');
    }
  });
  document.querySelectorAll('[data-view-panel]').forEach((panel) => {
    panel.hidden = panel.dataset.viewPanel !== safeView;
  });
  if (safeView === 'hub') renderHub();
  if (safeView === 'placement') renderPlacement();
  if (safeView === 'chapter1') renderChapter1();
  if (safeView === 'lab') renderLab();
}

function renderTopbar() {
  $('pearls-count').textContent = String(state.pearls);
  const tierName = state.placementResult
    ? `${state.placementResult.tier} · ${getTierDisplayName(state.placementResult.tier)}`
    : 'New Regular';
  $('tier-pill').textContent = tierName;
}

function getTierDisplayName(tierCode) {
  const match = datasets.placementData.tiers.find((t) => t.tier === tierCode);
  return match ? match.displayName : tierCode;
}

/* ==================== HUB VIEW ==================== */
function renderHub() {
  renderTopbar();
  const unlocks = state.profile.unlocks || {};
  const openCount =
    2 + (unlocks.auntie_lin?.unlocked ? 1 : 0) + (unlocks.uncle_chen?.unlocked ? 1 : 0);
  $('unlock-summary').textContent = `${openCount} / 4 open`;

  const grid = $('hub-cast');
  grid.innerHTML = '';
  for (const c of CAST_DATA) {
    const isUnlocked = c.alwaysOpen || Boolean(unlocks[c.unlockKey]?.unlocked);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `cast-card${isUnlocked ? '' : ' locked'}`;
    btn.setAttribute('aria-pressed', activeCastId === c.id ? 'true' : 'false');
    btn.innerHTML = isUnlocked
      ? `<span class="avatar-chip"><img src="../assets/avatars/avatar-frame.svg" alt="" width="40" height="40"><span class="avatar-letter">${c.letter}</span></span>
         <span class="cast-meta"><span class="cast-name">${c.name}</span><span class="cast-status">Open</span></span>`
      : `<span class="avatar-chip"><img src="${c.lockedImg}" alt="" width="40" height="40"></span>
         <span class="cast-meta"><span class="cast-name">${c.name}</span><span class="cast-status">Locked</span></span>`;
    btn.addEventListener('click', () => {
      sfx.unlock();
      activeCastId = c.id;
      if (!isUnlocked) {
        sfx.play('sfx_tap_wood');
        $('hub-speaker').textContent = c.name;
        $('hub-line').textContent = c.lockedHint;
      } else {
        sfx.play('sfx_pearl_pop');
        const idx = castLineIdx[c.id] || 0;
        castLineIdx[c.id] = (idx + 1) % c.lines.length;
        $('hub-speaker').textContent = c.name;
        $('hub-line').textContent = c.lines[idx];
        addPearls(1);
      }
      renderHub();
    });
    grid.appendChild(btn);
  }

  $('stat-tier').textContent = state.placementResult
    ? `${state.placementResult.tier} (${state.placementResult.listeningScore}%)`
    : 'Not taken';
  const totalTurns = datasets.chapter1Data.dialogue.length;
  $('stat-ch1').textContent = `${ch1DoneTurns.size} / ${totalTurns} turns`;
  const due = getDueReviews(state.profile, { limit: 10 });
  $('stat-due').textContent = `${due.length} items`;

  const masteryWrap = $('mastery-list');
  const entries = [
    ...Object.entries(state.profile.toneStats || {})
      .filter(([, v]) => (v.attempts || 0) > 0)
      .map(([k, v]) => ({
        label: `Tone ${k.replace(/^T/, '')}`,
        ema: v.ema,
        attempts: v.attempts,
      })),
    ...Object.entries(state.profile.sandhiStats || {})
      .filter(([, v]) => (v.attempts || 0) > 0)
      .map(([k, v]) => ({
        label: `Sandhi ${k}`,
        ema: v.ema,
        attempts: v.attempts,
      })),
  ];
  if (entries.length === 0) {
    masteryWrap.innerHTML =
      '<p class="muted-note">Speak a few lines in Chapter 1 and Bobamama will start tracking which tones and shifts feel natural.</p>';
  } else {
    masteryWrap.innerHTML = entries
      .slice(0, 6)
      .map((e) => {
        const pct = Math.round((e.ema || 0) * 100);
        return `<div class="mastery-item">
          <div class="mastery-top"><span>${e.label}</span><span>${pct}% (${e.attempts})</span></div>
          <div class="mastery-bar"><div class="mastery-fill" style="width:${pct}%"></div></div>
        </div>`;
      })
      .join('');
  }
}

const GAP_LABELS = {
  high_gap: "You already follow Taiwanese at home — we'll get you speaking right away.",
  mid_gap: "You catch everyday phrases — we'll build steady confidence line by line.",
  beginner_ear: "Starting fresh — we'll take it slow with gentle pitch guides.",
};
const STAGE_LABELS = {
  listen: 'Guided counter warm-up',
  listen_fast_track: 'Fast-track listening',
  notice: 'Tone & sandhi spotting',
  shadow_or_roleplay: 'Jump into conversation',
};
const UNLOCK_NAMES = {
  auntie_lin: 'Auntie Lin',
  uncle_chen: 'Uncle Chen',
};

/* ==================== PLACEMENT VIEW ==================== */
function renderPlacement() {
  const nextItem = getNextPlacementItem(state.placementAnswers, datasets.placementData, {
    includeOptional: false,
  });

  if (!nextItem) {
    if (!state.placementResult) {
      const result = evaluatePlacement(state.placementAnswers, datasets.placementData);
      state.placementResult = result;
      state.profile = createLearnerProfile('learner-web', result);
      applyScaffoldingToggles(result.scaffolding);
      addPearls(5);
      sfx.play('sfx_unlock_chime');
      saveState();
      renderTopbar();
    }
    $('place-card').hidden = true;
    $('place-result').hidden = false;
    $('place-progress-text').textContent = 'Completed';
    $('place-progress-fill').style.width = '100%';

    const r = state.placementResult;
    $('res-tier-code').textContent = r.tier;
    $('res-tier-name').textContent = getTierDisplayName(r.tier);
    const gapCopy = GAP_LABELS[r.gapProfile] || "We've tuned Chapter 1 to match your ear.";
    $('res-summary').textContent = `Ear check: ${r.listeningScore}/100 · ${gapCopy}`;

    $('res-scaffolding').innerHTML = `
      <div class="scaf-item"><span>Starting pace</span><strong>${STAGE_LABELS[r.scaffolding.entryStage] || r.scaffolding.entryStage}</strong></div>
      <div class="scaf-item"><span>Shop audio speed</span><strong>${r.scaffolding.audioSpeed}×</strong></div>
      <div class="scaf-item"><span>Tâi-lô hints</span><strong>${r.scaffolding.showTailoByDefault ? 'Shown by default' : 'Ear first'}</strong></div>
      <div class="scaf-item"><span>Sandhi arrows</span><strong>${r.scaffolding.showSandhiArrows ? 'Shown' : 'Tucked away'}</strong></div>
    `;
    return;
  }

  $('place-card').hidden = false;
  $('place-result').hidden = true;

  const answeredCount = Object.keys(state.placementAnswers).length;
  const totalApprox = 8;
  const pct = Math.min(95, Math.round(((answeredCount + 1) / totalApprox) * 100));
  $('place-progress-text').textContent = `Question ${answeredCount + 1} of ~${totalApprox}`;
  $('place-progress-fill').style.width = `${pct}%`;

  const isAming = nextItem.spriteId && nextItem.spriteId.includes('aming');
  $('place-avatar-letter').textContent = isAming ? 'A' : 'B';
  $('place-step-name').textContent = nextItem.step.replace(/_/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());
  $('place-prompt').textContent = nextItem.promptEn;

  const audioBox = $('place-audio-box');
  if (nextItem.spokenTailo || nextItem.spokenPair) {
    audioBox.hidden = false;
    $('place-tailo').textContent = nextItem.spokenTailo
      ? `“${nextItem.spokenTailo}”`
      : nextItem.spokenPair.join('  vs  ');
    $('place-play-btn').onclick = () => {
      sfx.unlock();
      if (nextItem.id === 'P-T1') {
        playToneContour(2, 0);
      } else if (nextItem.id === 'P-T2') {
        playToneContour(2, 0);
        playToneContour(1, 0.45);
        playToneContour(1, 0.72);
      } else {
        playToneContour(7, 0);
        playToneContour(2, 0.25);
        playToneContour(1, 0.5);
      }
    };
  } else {
    audioBox.hidden = true;
  }

  const optsWrap = $('place-options');
  optsWrap.innerHTML = '';
  for (const opt of nextItem.options || []) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'opt-btn';
    btn.textContent = opt.label;
    btn.addEventListener('click', () => {
      sfx.unlock();
      sfx.play('sfx_tap_wood');
      state.placementAnswers[nextItem.id] = opt.id;
      saveState();
      renderPlacement();
    });
    optsWrap.appendChild(btn);
  }
}

/* ==================== CHAPTER 1 STORY VIEW ==================== */
function applyScaffoldingToggles(scaf) {
  if (!scaf) return;
  $('toggle-tailo').checked = Boolean(scaf.showTailoByDefault);
  $('toggle-sandhi').checked = Boolean(scaf.showSandhiArrows);
  $('toggle-hanzi').checked = Boolean(scaf.showHanziByDefault);
}

function getTargetSyllableForTurn(turn) {
  if (!turn || !Array.isArray(turn.syllables)) return null;
  // Prefer a syllable with an active sandhi shift, otherwise Tone 2 or first non-neutral syllable
  return (
    turn.syllables.find((s) => s.sandhiRule && s.sandhiRule !== 'final' && s.sandhiRule !== 'neutral' && s.sandhiRule !== 'pre-neutral') ||
    turn.syllables.find((s) => s.surfaceTone === 2) ||
    turn.syllables[0]
  );
}

function renderChapter1() {
  const dialogue = datasets.chapter1Data.dialogue;
  const turn = dialogue[ch1TurnIndex];
  const showTailo = $('toggle-tailo').checked;
  const showSandhi = $('toggle-sandhi').checked;
  const showHanzi = $('toggle-hanzi').checked;

  $('ch1-turn-badge').textContent = `Turn ${turn.turn} / ${dialogue.length}`;
  $('ch1-progress-fill').style.width = `${Math.round((turn.turn / dialogue.length) * 100)}%`;

  const letterMap = { grandma: 'B', aming: 'A', learner: 'Y' };
  const roleMap = { grandma: 'Stall owner', aming: 'Regular customer', learner: 'Your turn to speak' };
  $('ch1-avatar-letter').textContent = letterMap[turn.speaker] || 'B';
  $('ch1-speaker-name').textContent = turn.speakerName;
  $('ch1-speaker-role').textContent = roleMap[turn.speaker] || '';

  $('ch1-tailo').textContent = showTailo ? turn.tailo : 'Listen carefully — toggle Tâi-lô to peek';
  $('ch1-hanzi').textContent = turn.hanziRef;
  $('ch1-hanzi').hidden = !showHanzi;
  $('ch1-gloss').textContent = `${turn.englishGloss} · ${turn.mandarinGloss}`;

  $('ch1-hear-btn').onclick = () => {
    sfx.unlock();
    playSyllableSequence(turn.syllables);
  };

  // Syllable breakdown pills verified via sandhi engine
  const sylWrap = $('ch1-syllables');
  sylWrap.innerHTML = '';
  for (const syl of turn.syllables) {
    const computed = getSurfaceTone(syl.citationTone, {
      position: syl.position,
      coda: syl.coda,
    });
    const surface = computed.primary;
    const shifted = surface !== syl.citationTone && syl.citationTone !== 0;
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = `syl-pill${shifted && showSandhi ? ' sandhi' : ''}`;
    pill.title = `Click to hear ${syl.text} (Tone ${surface})`;
    const toneLabel =
      showSandhi && shifted
        ? `T${syl.citationTone}→T${surface}`
        : syl.citationTone === 0
        ? 'Neutral'
        : `T${surface}`;
    pill.innerHTML = `<span class="syl-text">${syl.text}</span><span class="syl-tone">${toneLabel}</span>`;
    pill.addEventListener('click', () => {
      sfx.unlock();
      playToneContour(surface);
    });
    sylWrap.appendChild(pill);
  }

  // Interactive tone drill on learner turns
  const drillEl = $('ch1-drill');
  if (turn.speaker === 'learner') {
    drillEl.hidden = false;
    const target = getTargetSyllableForTurn(turn);
    const expectedTone = target.surfaceTone;
    const sandhiRule = target.sandhiRule && target.sandhiRule !== 'final' ? target.sandhiRule : null;

    $('ch1-target-word').textContent = `${target.text}`;
    $('ch1-target-hint').textContent = sandhiRule
      ? `Alone it's Tone ${target.citationTone} — before another word it shifts. Which pitch do you actually say?`
      : `Tone ${target.citationTone} at the end of a phrase keeps its original pitch. Which contour matches?`;

    const guidePath = $('ch1-guide-path');
    guidePath.setAttribute('d', (TONE_META[expectedTone] || TONE_META[1]).path);
    const tryPath = $('ch1-try-path');
    tryPath.style.opacity = '0';

    const verdict = $('ch1-verdict');
    verdict.setAttribute('data-state', 'idle');
    $('ch1-v-title').textContent = 'Pick the pitch contour Bobamama expects.';
    $('ch1-v-body').textContent = 'Tap any option to hear the contour and get instant feedback.';

    // Build 3-4 distinct tone choices always including expectedTone and citationTone
    const choiceTones = new Set([expectedTone, target.citationTone]);
    for (const fallback of [1, 2, 5, 7, 3]) {
      if (choiceTones.size >= 4) break;
      if (fallback !== 0) choiceTones.add(fallback);
    }
    const choicesWrap = $('ch1-tone-choices');
    choicesWrap.innerHTML = '';
    [...choiceTones].sort((a, b) => a - b).forEach((toneNum) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip';
      btn.setAttribute('aria-pressed', 'false');
      btn.textContent = (TONE_META[toneNum] || TONE_META[7]).label;
      btn.addEventListener('click', () => {
        sfx.unlock();
        choicesWrap.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', c === btn ? 'true' : 'false'));
        playToneContour(toneNum);
        tryPath.setAttribute('d', (TONE_META[toneNum] || TONE_META[7]).path);
        tryPath.style.opacity = '1';

        const isCorrect = toneNum === expectedTone;
        const fb = resolveFeedback(
          {
            expectedTone,
            actualTone: toneNum,
            sandhiRule,
            isCorrect,
          },
          datasets.feedbackTemplates
        );

        verdict.setAttribute('data-state', isCorrect ? 'good' : 'bad');
        $('ch1-v-title').textContent = fb.title;
        $('ch1-v-body').textContent = `${fb.body} (${fb.cue})`;

        sfx.play(isCorrect ? 'sfx_tone_correct' : 'sfx_gentle_nudge');

        const isFinalTurn = ch1TurnIndex === dialogue.length - 1;
        const res = recordAttempt(state.profile, {
          itemId: `${turn.id}_${target.text}`,
          targetType: sandhiRule ? 'sandhi' : 'tone',
          targetKey: sandhiRule || `T${expectedTone}`,
          isCorrect,
          chapterId: 'ch1',
          chapterCompleted: isFinalTurn && isCorrect,
          roleplayAccuracy: isFinalTurn && isCorrect ? 0.85 : undefined,
        });
        state.profile = res.profile;
        if (isCorrect) {
          ch1DoneTurns.add(turn.id);
          addPearls(3);
        }
        if (res.unlockedNow && res.unlockedNow.length > 0) {
          sfx.play('sfx_unlock_chime');
          const prettyNames = res.unlockedNow.map((k) => UNLOCK_NAMES[k] || k).join(', ');
          showToast(`New stall neighbor unlocked: ${prettyNames}!`);
        }
        saveState();
        renderChecklist();
      });
      choicesWrap.appendChild(btn);
    });
  } else {
    drillEl.hidden = true;
    ch1DoneTurns.add(turn.id);
    saveState();
  }

  $('ch1-prev-btn').disabled = ch1TurnIndex === 0;
  $('ch1-next-btn').textContent =
    ch1TurnIndex === dialogue.length - 1 ? 'Finish Chapter 1' : 'Next line';

  renderChecklist();
}

function renderChecklist() {
  const ul = $('ch1-checklist');
  ul.innerHTML = '';
  datasets.chapter1Data.dialogue.forEach((t, i) => {
    const li = document.createElement('li');
    const isDone = ch1DoneTurns.has(t.id);
    const isCurrent = i === ch1TurnIndex;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `check-btn${isCurrent ? ' active' : isDone ? ' done' : ''}`;
    btn.textContent = `${t.turn}. ${t.speakerName}: ${t.englishGloss}`;
    btn.addEventListener('click', () => {
      sfx.unlock();
      sfx.play('sfx_tap_wood');
      ch1TurnIndex = i;
      renderChapter1();
    });
    li.appendChild(btn);
    ul.appendChild(li);
  });
}

/* ==================== SANDHI LAB VIEW ==================== */
const LAB_PHRASES = [
  {
    title: 'Tsia̍h-pá--bē?',
    gloss: 'Have you eaten yet? (Classic greeting + pre-neutral preservation)',
    syllables: [
      { text: 'Tsia̍h', citationTone: 8, coda: 'h' },
      { text: 'pá', citationTone: 2 },
      { text: '--bē', citationTone: 0, neutral: true },
    ],
  },
  {
    title: 'Guá beh tsi̍t pue tsin-tsu ling-tê.',
    gloss: "I'd like one cup of pearl milk tea. (Full sandhi chain)",
    syllables: [
      { text: 'Guá', citationTone: 2 },
      { text: 'beh', citationTone: 4, coda: 'h' },
      { text: 'tsi̍t', citationTone: 8, coda: 't' },
      { text: 'pue', citationTone: 1, position: 'final' },
      { text: 'tsin', citationTone: 1 },
      { text: 'tsu', citationTone: 1 },
      { text: 'ling', citationTone: 1 },
      { text: 'tê', citationTone: 5 },
    ],
  },
  {
    title: 'Ji̍p-lâi tsē!',
    gloss: 'Come in and sit! (Notice Tone 5 lâi: General 5→7 vs Northern 5→3)',
    syllables: [
      { text: 'Ji̍p', citationTone: 8, coda: 'p' },
      { text: 'lâi', citationTone: 5 },
      { text: 'tsē', citationTone: 7 },
    ],
  },
  {
    title: 'A-má ê ling-tê tsin hó-lim!',
    gloss: "Grandma's milk tea is super good!",
    syllables: [
      { text: 'A', citationTone: 1 },
      { text: 'má', citationTone: 2, position: 'final' },
      { text: 'ê', citationTone: 5 },
      { text: 'ling', citationTone: 1 },
      { text: 'tê', citationTone: 5, position: 'final' },
      { text: 'tsin', citationTone: 1 },
      { text: 'hó', citationTone: 2 },
      { text: 'lim', citationTone: 1 },
    ],
  },
];

function renderLab() {
  const picker = $('lab-phrases');
  picker.innerHTML = '';
  LAB_PHRASES.forEach((p, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip';
    btn.setAttribute('aria-pressed', idx === labPhraseIdx ? 'true' : 'false');
    btn.textContent = p.title;
    btn.addEventListener('click', () => {
      sfx.unlock();
      sfx.play('sfx_tap_wood');
      labPhraseIdx = idx;
      renderLab();
    });
    picker.appendChild(btn);
  });

  const phrase = LAB_PHRASES[labPhraseIdx];
  $('lab-phrase-title').textContent = phrase.title;
  $('lab-phrase-gloss').textContent = phrase.gloss;

  const analyzed = analyzePhrase(phrase.syllables, { accent: labAccent });

  $('lab-play-all').onclick = () => {
    sfx.unlock();
    playSyllableSequence(analyzed);
  };

  const grid = $('lab-syllable-cards');
  grid.innerHTML = '';
  analyzed.forEach((item) => {
    const surface = item.expectedSurfaceTone;
    const shifted = surface !== item.citationTone && item.citationTone !== 0;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `lab-card${shifted ? ' shifted' : ''}`;
    card.innerHTML = `
      <span class="lab-syl">${item.text}</span>
      <span class="lab-rule">${shifted ? `T${item.citationTone} → T${surface}` : item.citationTone === 0 ? 'Neutral' : `T${surface} (keeps)`}</span>
      <span class="lab-pos">${item.position} · ${item.ruleKey}</span>
    `;
    card.addEventListener('click', () => {
      sfx.unlock();
      playToneContour(surface);
    });
    grid.appendChild(card);
  });
}

/* ==================== BOOTSTRAP ==================== */
async function init() {
  const [sandhiRules, placementData, chapter1Data, feedbackTemplates] = await Promise.all([
    fetch('./learning/data/sandhi-rules.json').then((r) => r.json()),
    fetch('./learning/data/placement-v1.json').then((r) => r.json()),
    fetch('./learning/data/chapter1-boba-shop.json').then((r) => r.json()),
    fetch('./learning/data/feedback-templates.json').then((r) => r.json()),
  ]);

  datasets = { sandhiRules, placementData, chapter1Data, feedbackTemplates };
  state = loadState();
  ch1DoneTurns = new Set(state.completedTurns || []);

  if (state.placementResult?.scaffolding) {
    applyScaffoldingToggles(state.placementResult.scaffolding);
  }

  // Navigation tabs
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      sfx.unlock();
      sfx.play('sfx_tap_wood');
      setView(btn.dataset.view);
    });
  });

  // Hub actions
  $('btn-start-placement').addEventListener('click', () => {
    sfx.unlock();
    sfx.play('sfx_tap_wood');
    setView('placement');
  });
  $('btn-start-ch1').addEventListener('click', () => {
    sfx.unlock();
    sfx.play('sfx_cup_clink');
    setView('chapter1');
  });
  $('btn-reset-progress').addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY);
    ch1TurnIndex = 0;
    ch1DoneTurns = new Set();
    state = loadState();
    sfx.play('sfx_tap_wood');
    showToast('Progress reset. Welcome back to the stall!');
    renderHub();
  });

  // Placement actions
  $('btn-go-ch1-after-place').addEventListener('click', () => {
    sfx.play('sfx_cup_clink');
    setView('chapter1');
  });
  $('btn-retake-place').addEventListener('click', () => {
    state.placementAnswers = {};
    state.placementResult = null;
    saveState();
    renderPlacement();
  });

  // Chapter 1 controls
  ['toggle-tailo', 'toggle-sandhi', 'toggle-hanzi'].forEach((id) => {
    $(id).addEventListener('change', () => renderChapter1());
  });
  $('ch1-prev-btn').addEventListener('click', () => {
    if (ch1TurnIndex > 0) {
      ch1TurnIndex -= 1;
      sfx.play('sfx_tap_wood');
      renderChapter1();
    }
  });
  $('ch1-next-btn').addEventListener('click', () => {
    const maxIdx = datasets.chapter1Data.dialogue.length - 1;
    if (ch1TurnIndex < maxIdx) {
      ch1TurnIndex += 1;
      sfx.play('sfx_tap_wood');
      renderChapter1();
    } else {
      const unlockCheck = evaluateUnlocks(state.profile);
      state.profile = unlockCheck.profile;
      saveState();
      sfx.play('sfx_unlock_chime');
      showToast('Chapter 1 complete! Check your Tone Notebook at the Shop Hub.');
      setView('hub');
    }
  });

  // Sandhi Lab dialect toggle
  document.querySelectorAll('[data-accent]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sfx.unlock();
      sfx.play('sfx_tap_wood');
      labAccent = btn.dataset.accent;
      document.querySelectorAll('[data-accent]').forEach((b) => {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      renderLab();
    });
  });

  // SFX mute button
  $('sfx-toggle').addEventListener('click', () => {
    const nextMuted = !sfx.isMuted();
    sfx.setMuted(nextMuted);
    $('sfx-toggle').setAttribute('aria-pressed', nextMuted ? 'true' : 'false');
    if (!nextMuted) {
      sfx.unlock();
      sfx.play('sfx_pearl_pop');
    }
  });

  const initialHash = window.location.hash.replace(/^#/, '');
  setView(VALID_VIEWS.has(initialHash) ? initialHash : 'hub', false);
  window.addEventListener('hashchange', () => {
    const h = window.location.hash.replace(/^#/, '');
    if (VALID_VIEWS.has(h) && h !== activeView) {
      setView(h, false);
    }
  });
}

init().catch((err) => {
  console.error('Failed to boot Bobamama App:', err);
});
