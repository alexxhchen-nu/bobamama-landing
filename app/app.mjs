import { getNextPlacementItem, evaluatePlacement } from './learning/engine/placement.mjs';
import { getSurfaceTone, analyzePhrase } from './learning/engine/sandhi.mjs';
import { resolveFeedback } from './learning/engine/feedback.mjs';
import {
  createLearnerProfile,
  recordAttempt,
  getDueReviews,
  evaluateUnlocks,
} from './learning/engine/progress.mjs';
import { buildReviewCards, buildWarmupCards, getReviewPrompt } from './learning/engine/review-mapper.mjs';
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
    id: 'auntie',
    name: 'Auntie Lin',
    letter: 'L',
    unlockKey: 'auntie',
    lockedImg: '../assets/avatars/auntie-lin-locked.svg',
    lockedHint: 'Complete Chapter 1 and master T2, 2→1, and 1→7 shifts to light up Auntie Lin\'s snack stall.',
    lines: [
      'Lâi-tsē--lah! My tofu pudding and stinky tofu stall next door is open for you!',
      "Your 'hó-lim' 2→1 shift sounded natural — ready for 7→3 in tāu-hue?",
    ],
  },
  {
    id: 'driver',
    name: 'Uncle Chen',
    letter: 'C',
    unlockKey: 'driver',
    lockedImg: '../assets/avatars/uncle-chen-locked.svg',
    lockedHint: 'Complete Chapter 2 at Auntie Lin\'s stall (or master 5+ tones across 3 reviews) to unlock Uncle Chen.',
    lines: [
      'Scooter delivery ready! Your tone sandhi is getting super sharp.',
    ],
  },
];

const sfx = new SfxEngine();
let datasets = null;
let state = null;
let activeView = 'hub';
let activeChapterId = 'ch1';
let activeCastId = 'grandma';
let castLineIdx = {};
let chapterTurnIndex = { ch1: 0, ch2: 0, ch3: 0 };
let doneTurnsByChapter = { ch1: new Set(), ch2: new Set(), ch3: new Set() };
let chapterSessionStats = {
  ch1: { attempts: 0, correct: 0, pearls: 0, missedQueue: [] },
  ch2: { attempts: 0, correct: 0, pearls: 0, missedQueue: [] },
  ch3: { attempts: 0, correct: 0, pearls: 0, missedQueue: [] },
};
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

function ensureProfileChapters(profile) {
  const safe = profile && typeof profile === 'object' ? profile : createLearnerProfile('learner-web');
  if (!safe.chapters || typeof safe.chapters !== 'object') {
    safe.chapters = {};
  }
  if (!safe.chapters.ch1) {
    safe.chapters.ch1 = { status: 'not_started', bestRoleplayAccuracy: 0, completedAt: null };
  }
  if (!safe.chapters.ch2) {
    safe.chapters.ch2 = { status: 'not_started', bestRoleplayAccuracy: 0, completedAt: null };
  }
  if (!safe.chapters.ch3) {
    safe.chapters.ch3 = { status: 'not_started', bestRoleplayAccuracy: 0, completedAt: null };
  }
  return safe;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.profile) {
        const migratedByChapter = {
          ch1: Array.isArray(parsed.completedTurnsByChapter?.ch1)
            ? parsed.completedTurnsByChapter.ch1
            : Array.isArray(parsed.completedTurns)
            ? parsed.completedTurns
            : [],
          ch2: Array.isArray(parsed.completedTurnsByChapter?.ch2)
            ? parsed.completedTurnsByChapter.ch2
            : [],
          ch3: Array.isArray(parsed.completedTurnsByChapter?.ch3)
            ? parsed.completedTurnsByChapter.ch3
            : [],
        };
        return {
          pearls: Number(parsed.pearls) || 0,
          placementAnswers: parsed.placementAnswers || {},
          placementResult: parsed.placementResult || null,
          profile: ensureProfileChapters(parsed.profile),
          completedTurnsByChapter: migratedByChapter,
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
    completedTurnsByChapter: { ch1: [], ch2: [], ch3: [] },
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
        completedTurns: [...doneTurnsByChapter.ch1],
        completedTurnsByChapter: {
          ch1: [...doneTurnsByChapter.ch1],
          ch2: [...doneTurnsByChapter.ch2],
          ch3: [...doneTurnsByChapter.ch3],
        },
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

const VALID_VIEWS = new Set(['hub', 'placement', 'chapters', 'chapter1', 'chapter2', 'chapter3', 'review', 'lab']);

function renderChapterSwitcher(currentChapterId) {
  const auntieOpen = Boolean(state.profile.unlocks?.auntie?.unlocked);
  const driverOpen = Boolean(state.profile.unlocks?.driver?.unlocked);
  const labels = {
    ch1: 'Ch 1 · Bobamama',
    ch2: auntieOpen ? 'Ch 2 · Auntie Lin' : '🔒 Ch 2 · Auntie Lin',
    ch3: driverOpen ? 'Ch 3 · Uncle Chen' : '🔒 Ch 3 · Uncle Chen',
  };
  document.querySelectorAll('.chapter-pill[data-chapter-tab]').forEach((btn) => {
    const ch = btn.dataset.chapterTab;
    btn.textContent = labels[ch] || btn.textContent;
    btn.setAttribute('aria-pressed', ch === currentChapterId ? 'true' : 'false');
    const isLocked = (ch === 'ch2' && !auntieOpen) || (ch === 'ch3' && !driverOpen);
    btn.classList.toggle('is-locked', isLocked);
  });
}

function setView(viewName, syncHash = true) {
  let safeView = VALID_VIEWS.has(viewName) ? viewName : 'hub';
  if (safeView === 'chapters') {
    safeView =
      activeChapterId === 'ch3' ? 'chapter3' : activeChapterId === 'ch2' ? 'chapter2' : 'chapter1';
  }
  activeView = safeView;
  if (syncHash && window.location.hash !== `#${safeView}`) {
    window.history.replaceState(null, '', `#${safeView}`);
  }
  const isChapterView = safeView === 'chapter1' || safeView === 'chapter2' || safeView === 'chapter3';
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    const isCurrent =
      btn.dataset.view === safeView || (isChapterView && btn.dataset.view === 'chapters');
    if (isCurrent) {
      btn.setAttribute('aria-current', 'page');
    } else {
      btn.removeAttribute('aria-current');
    }
  });
  document.querySelectorAll('[data-view-panel]').forEach((panel) => {
    const panelName = panel.dataset.viewPanel;
    if (panelName === 'chapter') {
      panel.hidden = !isChapterView;
    } else {
      panel.hidden = panelName !== safeView;
    }
  });
  renderTopbar();
  if (safeView === 'hub') renderHub();
  if (safeView === 'placement') renderPlacement();
  if (safeView === 'chapter1') renderChapter('ch1');
  if (safeView === 'chapter2') renderChapter('ch2');
  if (safeView === 'chapter3') renderChapter('ch3');
  if (safeView === 'review') renderReview();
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
  const auntieOpen = Boolean(unlocks.auntie?.unlocked);
  const driverOpen = Boolean(unlocks.driver?.unlocked);
  const openCount = 2 + (auntieOpen ? 1 : 0) + (driverOpen ? 1 : 0);
  $('unlock-summary').textContent = `${openCount} / 4 open`;

  const placementBtn = $('btn-start-placement');
  const ch1HubBtn = $('btn-start-ch1');
  const ch2HubBtn = $('btn-start-ch2');
  const hubLede = $('hub-lede');

  if (hubLede) {
    if (driverOpen) {
      hubLede.textContent =
        "All 4 neighbors on Bobamama's lane are open — ride along with Uncle Chen in Chapter 3 or keep your tones sharp in Daily Review.";
    } else if (auntieOpen) {
      hubLede.textContent =
        "Auntie Lin's snack lane is lit up! Jump into Chapter 2 next door or warm up your ears with a quick Daily Review.";
    } else {
      hubLede.textContent =
        "Start with a 2-minute ear check, pull up a stool for Chapter 1, or unlock Auntie Lin's snack lane next door.";
    }
  }

  if (ch2HubBtn) {
    if (driverOpen) {
      ch2HubBtn.textContent = 'Play Chapter 3 · Scooter Run';
    } else if (auntieOpen) {
      ch2HubBtn.textContent = 'Play Chapter 2 · Snack Lane';
    } else {
      ch2HubBtn.textContent = 'Chapter 2 (Locked)';
    }
  }

  if (placementBtn && ch1HubBtn && ch2HubBtn) {
    if (state.placementResult) {
      placementBtn.textContent = 'Retake Ear Check';
      placementBtn.classList.add('btn-ghost');
      if (auntieOpen || driverOpen) {
        ch1HubBtn.classList.add('btn-ghost');
        ch2HubBtn.classList.remove('btn-ghost');
      } else {
        ch1HubBtn.classList.remove('btn-ghost');
        ch2HubBtn.classList.add('btn-ghost');
      }
    } else {
      placementBtn.textContent = 'Take Heritage Ear Check';
      placementBtn.classList.remove('btn-ghost');
      ch1HubBtn.classList.add('btn-ghost');
      ch2HubBtn.classList.add('btn-ghost');
    }
  }

  const grid = $('hub-cast');
  grid.innerHTML = '';
  for (const c of CAST_DATA) {
    const isUnlocked = c.alwaysOpen || Boolean(unlocks[c.unlockKey]?.unlocked);
    const isIlluminated = (c.id === 'auntie' || c.id === 'driver') && isUnlocked;
    const statusLabel =
      c.id === 'auntie' && isUnlocked
        ? 'Stall Open'
        : c.id === 'driver' && isUnlocked
        ? 'Scooter Open'
        : 'Open';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `cast-card${isUnlocked ? '' : ' locked'}${isIlluminated ? ' illuminated' : ''}`;
    btn.setAttribute('aria-pressed', activeCastId === c.id ? 'true' : 'false');
    const openAvatarInner =
      c.id === 'grandma'
        ? `<img class="avatar-photo" src="../assets/avatars/bobamama-2x.webp" alt="" width="32" height="32">`
        : `<span class="avatar-letter">${c.letter}</span>`;
    btn.innerHTML = isUnlocked
      ? `<span class="avatar-chip"><img src="../assets/avatars/avatar-frame.svg" alt="" width="40" height="40">${openAvatarInner}</span>
         <span class="cast-meta"><span class="cast-name">${c.name}</span><span class="cast-status">${statusLabel}</span></span>`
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

  const bubbleActions = $('hub-bubble-actions');
  const bubbleCta = $('hub-ch2-cta');
  if (bubbleActions && bubbleCta) {
    if (auntieOpen && activeCastId === 'auntie') {
      bubbleActions.hidden = false;
      bubbleCta.textContent = "Visit Auntie Lin's Snack Lane →";
      bubbleCta.dataset.targetView = 'chapter2';
    } else if (driverOpen && activeCastId === 'driver') {
      bubbleActions.hidden = false;
      bubbleCta.textContent = 'Ride with Uncle Chen (Ch 3) →';
      bubbleCta.dataset.targetView = 'chapter3';
    } else {
      bubbleActions.hidden = true;
    }
  }

  $('stat-tier').textContent = state.placementResult
    ? `${state.placementResult.tier} (${state.placementResult.listeningScore}%)`
    : 'Not taken';
  const ch1Total = datasets.chapter1Data.dialogue.length;
  $('stat-ch1').textContent = `${doneTurnsByChapter.ch1.size} / ${ch1Total} turns`;
  const ch2Total = datasets.chapter2Data.dialogue.length;
  const ch3Total = datasets.chapter3Data.dialogue.length;
  const statCh2Label = $('stat-ch2-label');
  const statCh2 = $('stat-ch2');
  if (statCh2) {
    if (driverOpen) {
      if (statCh2Label) statCh2Label.textContent = 'Chapter 3';
      statCh2.textContent = `${doneTurnsByChapter.ch3.size} / ${ch3Total} turns`;
    } else {
      if (statCh2Label) statCh2Label.textContent = 'Chapter 2';
      statCh2.textContent = auntieOpen ? `${doneTurnsByChapter.ch2.size} / ${ch2Total} turns` : 'Locked';
    }
  }
  const due = getDueReviews(state.profile, { limit: 10 });
  $('stat-due').textContent = `${due.length} ${due.length === 1 ? 'item' : 'items'}`;

  const masteryWrap = $('mastery-list');
  const entries = [
    ...Object.entries(state.profile.toneStats || {})
      .filter(([, v]) => (v.attempts || 0) > 0)
      .map(([k, v]) => ({
        label: `Tone ${k.replace(/^T/, '')}`,
        emaAccuracy: v.emaAccuracy,
        attempts: v.attempts,
      })),
    ...Object.entries(state.profile.sandhiStats || {})
      .filter(([, v]) => (v.attempts || 0) > 0)
      .map(([k, v]) => ({
        label: `Sandhi ${k.replace(/->/g, '→')}`,
        emaAccuracy: v.emaAccuracy,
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
        const pct = Math.round((e.emaAccuracy || 0) * 100);
        const unit = e.attempts === 1 ? 'try' : 'tries';
        return `<div class="mastery-item">
          <div class="mastery-top"><span>${e.label}</span><span>${pct}% (${e.attempts} ${unit})</span></div>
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
  auntie: 'Auntie Lin',
  driver: 'Uncle Chen',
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

/* ==================== SHARED CHAPTER STORY VIEW (Ch1, Ch2 & Ch3) ==================== */
const CHAPTER_META = {
  ch1: {
    dataKey: 'chapter1Data',
    subtitle:
      'Sit at the counter, tap any syllable to hear how its tone shifts in real speech, and answer grandma on your turn.',
    checklistTitle: 'Chapter 1 Checklist',
    finishLabel: 'Finish Chapter 1',
    recapTitle: 'First Cup Served!',
    sceneArt: '../assets/bobamama-shop-hero.jpg',
    sceneAlt:
      "First-person view across Grandma Bobamama's Taipei pearl milk tea counter in crisp morning sunlight",
  },
  ch2: {
    dataKey: 'chapter2Data',
    subtitle:
      "Pull up a stool at Auntie Lin's snack lane, listen for 7→3, 5→7, and crisp checked-tone shifts, and order like a local.",
    checklistTitle: 'Chapter 2 Checklist',
    finishLabel: 'Finish Chapter 2',
    recapTitle: 'Snack Lane Regular!',
    sceneArt: '../assets/ch2-snack-lane.jpg',
    sceneAlt:
      "First-person view at Auntie Lin's sunlit Taipei alley douhua stall as she ladles warm tofu pudding with peanuts and pearls",
  },
  ch3: {
    dataKey: 'chapter3Data',
    subtitle:
      "Ride along with Uncle Chen's afternoon scooter run — combine all 7 tones, checked-tone sandhi, and neutral-tone endings in natural alley banter.",
    checklistTitle: 'Chapter 3 Checklist',
    finishLabel: 'Finish Chapter 3',
    recapTitle: 'Alley Regular!',
    sceneArt: '../assets/ch3-scooter-run.jpg',
    sceneAlt:
      'First-person view in a sunlit Taipei alley as Uncle Chen smiles from his mint-grey scooter handing you two iced pearl milk teas',
  },
};

function applyScaffoldingToggles(scaf) {
  if (!scaf) return;
  $('toggle-tailo').checked = Boolean(scaf.showTailoByDefault);
  $('toggle-sandhi').checked = Boolean(scaf.showSandhiArrows);
  $('toggle-hanzi').checked = Boolean(scaf.showHanziByDefault);
}

function getTargetSyllableForTurn(turn) {
  if (!turn || !Array.isArray(turn.syllables)) return null;
  return (
    turn.syllables.find(
      (s) =>
        s.sandhiRule &&
        s.sandhiRule !== 'final' &&
        s.sandhiRule !== 'neutral' &&
        s.sandhiRule !== 'pre-neutral'
    ) ||
    turn.syllables.find((s) => s.surfaceTone === 2) ||
    turn.syllables[0]
  );
}

function getChapterDataset(chapterId) {
  const meta = CHAPTER_META[chapterId] || CHAPTER_META.ch1;
  return datasets[meta.dataKey];
}

function pulseProgressBar(el) {
  if (!el) return;
  el.classList.remove('pulse');
  void el.offsetWidth;
  el.classList.add('pulse');
}

function formatMasteryStat(stat, minAttempts = 2) {
  if (!stat || (stat.attempts || 0) === 0) {
    return `Not tried yet (0/${minAttempts})`;
  }
  return `${Math.round((stat.emaAccuracy || 0) * 100)}% (${stat.attempts}/${minAttempts})`;
}

function renderLockedGate(chapterId = 'ch2') {
  $('ch-story-layout').hidden = true;
  $('ch-backflow-panel').hidden = true;
  $('ch-recap-panel').hidden = true;
  $('ch-toggles').hidden = true;
  $('ch-locked-panel').hidden = false;

  const lockedImg = $('ch-locked-img');
  const lockedBadge = $('ch-locked-badge');
  const lockedTitle = $('ch-locked-title');
  const lockedLede = $('ch-locked-lede');
  const primaryBtn = $('btn-locked-go-ch1');
  const secondaryBtn = $('btn-locked-go-hub');

  let criteria = [];
  if (chapterId === 'ch3') {
    if (lockedImg) {
      lockedImg.src = '../assets/avatars/uncle-chen-locked.svg';
      lockedImg.alt = 'Uncle Chen locked silhouette';
    }
    if (lockedBadge) lockedBadge.textContent = 'Scooter engine not warmed up yet';
    if (lockedTitle) lockedTitle.textContent = "Unlock Uncle Chen's Scooter Run";
    if (lockedLede) {
      lockedLede.textContent =
        "First unlock Auntie Lin's Snack Lane (Ch 2), then either finish Chapter 2 or master 5+ tones across 3 daily reviews to ride along with Uncle Chen.";
    }

    const auntieOpen = Boolean(state.profile.unlocks?.auntie?.unlocked);
    const ch2 = state.profile.chapters?.ch2 || {};
    const ch2Ok = ch2.status === 'completed' && (ch2.bestRoleplayAccuracy || 0) >= 0.7;
    const allStats = [
      ...Object.values(state.profile.toneStats || {}),
      ...Object.values(state.profile.sandhiStats || {}),
    ];
    const masteredKeys = allStats.filter(
      (s) => (s.attempts || 0) >= 1 && (s.emaAccuracy || 0) >= 0.75
    ).length;
    const reviewSessions = state.profile.reviewSessionsCompleted || 0;
    const masteryPathOk = masteredKeys >= 5 && reviewSessions >= 3;

    criteria = [
      {
        label: "Step 1 · Unlock Auntie Lin's Snack Lane (Ch 2)",
        met: auntieOpen,
        status: auntieOpen ? 'Open' : 'Locked',
      },
      {
        label: 'Then Path A · Complete Chapter 2 (≥70% accuracy)',
        met: ch2Ok,
        status: ch2Ok
          ? 'Done'
          : ch2.status === 'completed'
          ? `${Math.round((ch2.bestRoleplayAccuracy || 0) * 100)}%`
          : 'Not completed',
      },
      {
        label: 'Or Path B · Master ≥5 tones/shifts (≥75%) + ≥3 reviews',
        met: masteryPathOk,
        status: `${masteredKeys}/5 tones · ${reviewSessions}/3 reviews`,
      },
    ];

    if (primaryBtn) {
      primaryBtn.textContent = auntieOpen ? 'Go to Chapter 2' : 'Unlock Ch 2 via Chapter 1';
      primaryBtn.dataset.targetView = auntieOpen ? 'chapter2' : 'chapter1';
    }
    if (secondaryBtn) {
      secondaryBtn.textContent = 'Daily Review';
      secondaryBtn.dataset.targetView = 'review';
    }
  } else {
    if (lockedImg) {
      lockedImg.src = '../assets/avatars/auntie-lin-locked.svg';
      lockedImg.alt = 'Auntie Lin locked silhouette';
    }
    if (lockedBadge) lockedBadge.textContent = 'Stall lantern not lit yet';
    if (lockedTitle) lockedTitle.textContent = "Unlock Auntie Lin's Snack Lane";
    if (lockedLede) {
      lockedLede.textContent =
        "Finish Chapter 1 at Bobamama's counter and build steady tone mastery to light up Auntie Lin's stall next door.";
    }

    const ch1 = state.profile.chapters?.ch1 || {};
    const ch1Ok = ch1.status === 'completed' && (ch1.bestRoleplayAccuracy || 0) >= 0.7;
    const t2 = state.profile.toneStats?.T2 || { attempts: 0, emaAccuracy: 0.5 };
    const s21 = state.profile.sandhiStats?.['2->1'] || { attempts: 0, emaAccuracy: 0.5 };
    const s17 = state.profile.sandhiStats?.['1->7'] || { attempts: 0, emaAccuracy: 0.5 };

    criteria = [
      {
        label: 'Complete Chapter 1 (≥70% accuracy)',
        met: ch1Ok,
        status: ch1Ok
          ? 'Done'
          : ch1.status === 'completed'
          ? `${Math.round((ch1.bestRoleplayAccuracy || 0) * 100)}%`
          : 'In progress',
      },
      {
        label: 'Tone 2 (T2) mastery (≥2 tries, ≥65%)',
        met: t2.attempts >= 2 && t2.emaAccuracy >= 0.65,
        status: formatMasteryStat(t2, 2),
      },
      {
        label: 'Sandhi 2→1 mastery (≥2 tries, ≥65%)',
        met: s21.attempts >= 2 && s21.emaAccuracy >= 0.65,
        status: formatMasteryStat(s21, 2),
      },
      {
        label: 'Sandhi 1→7 mastery (≥2 tries, ≥65%)',
        met: s17.attempts >= 2 && s17.emaAccuracy >= 0.65,
        status: formatMasteryStat(s17, 2),
      },
    ];

    if (primaryBtn) {
      primaryBtn.textContent = 'Practice Chapter 1';
      primaryBtn.dataset.targetView = 'chapter1';
    }
    if (secondaryBtn) {
      secondaryBtn.textContent = 'Back to Shop Hub';
      secondaryBtn.dataset.targetView = 'hub';
    }
  }

  const ul = $('ch2-unlock-criteria');
  ul.innerHTML = criteria
    .map(
      (c) =>
        `<li class="${c.met ? 'met' : ''}"><span>${c.met ? '✓ ' : '○ '}${c.label}</span><strong>${c.status}</strong></li>`
    )
    .join('');
}

function renderBackflowRetry(chapterId) {
  const session = chapterSessionStats[chapterId];
  const item = session.missedQueue[0];
  if (!item) {
    finalizeChapterCompletion(chapterId);
    return;
  }

  $('ch-story-layout').hidden = true;
  $('ch-locked-panel').hidden = true;
  $('ch-recap-panel').hidden = true;
  $('ch-toggles').hidden = true;
  $('ch-backflow-panel').hidden = false;

  const { turn, target } = item;
  const expectedTone = target.surfaceTone;
  const sandhiRule = target.sandhiRule && target.sandhiRule !== 'final' ? target.sandhiRule : null;

  $('bf-title').textContent = `One quick retry (${session.missedQueue.length} left)`;
  $('bf-target-word').textContent = `${target.text} — "${turn.tailo}"`;
  $('bf-target-hint').textContent = sandhiRule
    ? `Alone it's Tone ${target.citationTone}; here it shifts (${sandhiRule}). Which pitch contour matches?`
    : `Final Tone ${target.citationTone} keeps its original pitch.`;

  const verdict = $('bf-verdict');
  verdict.setAttribute('data-state', 'idle');
  $('bf-v-title').textContent = "No pressure — tap the pitch contour you'd say out loud.";
  $('bf-v-body').textContent = 'Catching one shift now makes it stick tomorrow.';
  const contBtn = $('bf-continue-btn');
  contBtn.hidden = true;

  const choiceTones = new Set([expectedTone, target.citationTone]);
  for (const fallback of [1, 2, 3, 5, 7, 8]) {
    if (choiceTones.size >= 4) break;
    if (fallback !== 0) choiceTones.add(fallback);
  }
  const choicesWrap = $('bf-tone-choices');
  choicesWrap.innerHTML = '';
  [...choiceTones]
    .sort((a, b) => a - b)
    .forEach((toneNum) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip';
      btn.setAttribute('aria-pressed', 'false');
      btn.textContent = (TONE_META[toneNum] || TONE_META[7]).label;
      btn.addEventListener('click', () => {
        sfx.unlock();
        choicesWrap.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', c === btn ? 'true' : 'false'));
        playToneContour(toneNum);
        const isCorrect = toneNum === expectedTone;
        const fb = resolveFeedback(
          { expectedTone, actualTone: toneNum, sandhiRule, isCorrect },
          datasets.feedbackTemplates
        );
        verdict.setAttribute('data-state', isCorrect ? 'good' : 'bad');
        $('bf-v-title').textContent = fb.title;
        $('bf-v-body').textContent = `${fb.body} (${fb.cue})`;
        sfx.play(isCorrect ? 'sfx_tone_correct' : 'sfx_gentle_nudge');

        const res = recordAttempt(state.profile, {
          itemId: `${turn.id}_${target.text}`,
          targetType: sandhiRule ? 'sandhi' : 'tone',
          targetKey: sandhiRule || `T${expectedTone}`,
          isCorrect,
          chapterId,
        });
        state.profile = res.profile;
        if (isCorrect) {
          addPearls(2);
          session.pearls += 2;
        }
        saveState();
        contBtn.hidden = false;
        contBtn.textContent = session.missedQueue.length > 1 ? 'Next retry' : 'See chapter recap';
        contBtn.onclick = () => {
          session.missedQueue.shift();
          sfx.play('sfx_tap_wood');
          renderBackflowRetry(chapterId);
        };
      });
      choicesWrap.appendChild(btn);
    });
}

function finalizeChapterCompletion(chapterId) {
  const session = chapterSessionStats[chapterId];
  const accuracy =
    session.attempts > 0 ? Math.max(0.7, Math.min(1, session.correct / session.attempts)) : 0.85;

  const chData = getChapterDataset(chapterId);
  const lastTurn = chData.dialogue[chData.dialogue.length - 1];
  const lastTarget = getTargetSyllableForTurn(lastTurn);
  const lastSandhi =
    lastTarget?.sandhiRule && lastTarget.sandhiRule !== 'final' ? lastTarget.sandhiRule : null;

  const prevUnlocked = new Set(
    Object.entries(state.profile.unlocks || {})
      .filter(([, u]) => u?.unlocked)
      .map(([k]) => k)
  );

  const rec = recordAttempt(state.profile, {
    itemId: `${lastTurn.id}_complete`,
    targetKey: lastSandhi || `T${lastTarget?.surfaceTone || 2}`,
    isCorrect: true,
    chapterId,
    chapterCompleted: true,
    roleplayAccuracy: accuracy,
  });
  state.profile = ensureProfileChapters(rec.profile);

  const unlockCheck = evaluateUnlocks(state.profile);
  state.profile = {
    ...state.profile,
    unlocks: unlockCheck.unlocks,
  };

  const newlyUnlocked = Object.entries(state.profile.unlocks)
    .filter(([k, u]) => u?.unlocked && !prevUnlocked.has(k))
    .map(([k]) => k);

  saveState();
  sfx.play('sfx_unlock_chime');
  renderChapterRecap(chapterId, accuracy, newlyUnlocked);
}

function renderChapterRecap(chapterId, accuracy, newlyUnlocked) {
  const meta = CHAPTER_META[chapterId] || CHAPTER_META.ch1;
  const chData = getChapterDataset(chapterId);
  const session = chapterSessionStats[chapterId];

  $('ch-story-layout').hidden = true;
  $('ch-locked-panel').hidden = true;
  $('ch-backflow-panel').hidden = true;
  $('ch-toggles').hidden = true;
  $('ch-recap-panel').hidden = false;

  $('recap-kicker').textContent = `${chData.titleEn} · Complete`;
  $('recap-title').textContent = meta.recapTitle;
  $('recap-summary').textContent =
    chapterId === 'ch1'
      ? "Nice work at Bobamama's counter! Your tone shifts are already sounding warmer."
      : chapterId === 'ch2'
      ? 'Auntie Lin loved chatting with you! Your 7→3, Tone 5, and checked-tone shifts are coming together.'
      : "You've chatted with everyone on Bobamama's lane! Your tones, sandhi chains, and neutral endings sound like a true alley regular.";

  const pct = Math.round(accuracy * 100);
  $('recap-metrics').innerHTML = `
    <div class="scaf-item"><span>Session accuracy</span><strong>${pct}%</strong></div>
    <div class="scaf-item"><span>Pearls earned</span><strong>+${Math.max(session.pearls, 3)} pearls</strong></div>
    <div class="scaf-item"><span>Lines practiced</span><strong>${doneTurnsByChapter[chapterId].size} / ${chData.dialogue.length}</strong></div>
    <div class="scaf-item"><span>Open neighbors</span><strong>${
      2 + (state.profile.unlocks?.auntie?.unlocked ? 1 : 0) + (state.profile.unlocks?.driver?.unlocked ? 1 : 0)
    } / 4</strong></div>
  `;

  const banner = $('recap-unlock-banner');
  const primaryBtn = $('recap-primary-btn');
  if (newlyUnlocked.length > 0) {
    const names = newlyUnlocked.map((k) => UNLOCK_NAMES[k] || k).join(', ');
    banner.hidden = false;
    $('recap-unlock-title').textContent = `New stall lit up: ${names}!`;
    $('recap-unlock-body').textContent = newlyUnlocked.includes('auntie')
      ? "Auntie Lin's snack lane next door is now open — pull up a stool for Chapter 2!"
      : "Uncle Chen just rolled up on his scooter — hop on for Chapter 3's delivery run!";
    showToast(`New stall neighbor unlocked: ${names}!`);
  } else {
    banner.hidden = true;
  }

  if (chapterId === 'ch1' && state.profile.unlocks?.auntie?.unlocked) {
    primaryBtn.textContent = "Play Chapter 2 · Auntie Lin's Stall →";
    primaryBtn.onclick = () => {
      sfx.play('sfx_cup_clink');
      setView('chapter2');
    };
  } else if (chapterId === 'ch2' && state.profile.unlocks?.driver?.unlocked) {
    primaryBtn.textContent = "Play Chapter 3 · Uncle Chen's Run →";
    primaryBtn.onclick = () => {
      sfx.play('sfx_cup_clink');
      setView('chapter3');
    };
  } else {
    primaryBtn.textContent = 'Back to Shop Hub';
    primaryBtn.onclick = () => {
      sfx.play('sfx_tap_wood');
      setView('hub');
    };
  }

  $('recap-replay-btn').onclick = () => {
    chapterTurnIndex[chapterId] = 0;
    chapterSessionStats[chapterId] = { attempts: 0, correct: 0, pearls: 0, missedQueue: [] };
    sfx.play('sfx_tap_wood');
    renderChapter(chapterId);
  };
}

function renderChapter(chapterId) {
  activeChapterId = chapterId;
  renderChapterSwitcher(chapterId);
  const meta = CHAPTER_META[chapterId] || CHAPTER_META.ch1;
  const chData = getChapterDataset(chapterId);
  $('ch1-title').textContent = chData.titleEn;
  $('ch1-subtitle').textContent = meta.subtitle;
  $('ch-checklist-title').textContent = meta.checklistTitle;
  const asideArt = $('ch-aside-art');
  if (asideArt && meta.sceneArt) {
    asideArt.src = meta.sceneArt;
    asideArt.alt = meta.sceneAlt || chData.titleEn;
  }

  if (chapterId === 'ch2' && !state.profile.unlocks?.auntie?.unlocked) {
    renderLockedGate('ch2');
    return;
  }
  if (chapterId === 'ch3' && !state.profile.unlocks?.driver?.unlocked) {
    renderLockedGate('ch3');
    return;
  }

  $('ch-locked-panel').hidden = true;
  $('ch-backflow-panel').hidden = true;
  $('ch-recap-panel').hidden = true;
  $('ch-toggles').hidden = false;
  $('ch-story-layout').hidden = false;

  const dialogue = chData.dialogue;
  const turnIdx = chapterTurnIndex[chapterId] || 0;
  const turn = dialogue[turnIdx];
  const doneSet = doneTurnsByChapter[chapterId];
  const session = chapterSessionStats[chapterId];

  const showTailo = $('toggle-tailo').checked;
  const showSandhi = $('toggle-sandhi').checked;
  const showHanzi = $('toggle-hanzi').checked;

  $('ch1-turn-badge').textContent = `Turn ${turn.turn} / ${dialogue.length}`;
  const fillEl = $('ch1-progress-fill');
  fillEl.style.width = `${Math.round((turn.turn / dialogue.length) * 100)}%`;
  pulseProgressBar(fillEl);

  const letterMap = { grandma: 'B', auntie: 'L', driver: 'C', aming: 'A', learner: 'Y' };
  const roleMap = {
    grandma: 'Stall owner',
    auntie: 'Snack lane neighbor',
    driver: 'Scooter delivery neighbor',
    aming: 'Regular customer',
    learner: 'Your turn to speak',
  };
  const avatarPhoto = $('ch1-avatar-photo');
  const avatarLetter = $('ch1-avatar-letter');
  const showGrandmaPhoto = turn.speaker === 'grandma';
  if (avatarPhoto) avatarPhoto.hidden = !showGrandmaPhoto;
  if (avatarLetter) {
    avatarLetter.textContent = letterMap[turn.speaker] || 'B';
    avatarLetter.hidden = showGrandmaPhoto;
  }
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

  const sylWrap = $('ch1-syllables');
  sylWrap.innerHTML = '';
  const drillTarget = turn.speaker === 'learner' ? getTargetSyllableForTurn(turn) : null;
  const shouldMaskTarget = Boolean(drillTarget && !doneSet.has(turn.id));
  let maskedPillToneEl = null;
  let maskedRevealLabel = '';

  for (const syl of turn.syllables) {
    const computed = getSurfaceTone(syl.citationTone, {
      position: syl.position,
      coda: syl.coda,
    });
    const surface = computed.primary;
    const shifted = surface !== syl.citationTone && syl.citationTone !== 0;
    const isTargetSyl = shouldMaskTarget && syl === drillTarget;
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = `syl-pill${shifted && showSandhi ? ' sandhi' : ''}`;
    pill.title = isTargetSyl
      ? `Target syllable: ${syl.text} — pick its spoken tone below`
      : `Click to hear ${syl.text} (Tone ${surface})`;
    const revealedLabel =
      showSandhi && shifted
        ? `T${syl.citationTone}→T${surface}`
        : syl.citationTone === 0
        ? 'Neutral'
        : `T${surface}`;
    const displayLabel = isTargetSyl
      ? shifted
        ? `T${syl.citationTone}→?`
        : 'T?'
      : revealedLabel;
    pill.innerHTML = `<span class="syl-text">${syl.text}</span><span class="syl-tone">${displayLabel}</span>`;
    if (isTargetSyl) {
      maskedPillToneEl = pill.querySelector('.syl-tone');
      maskedRevealLabel = revealedLabel;
    }
    pill.addEventListener('click', () => {
      sfx.unlock();
      playToneContour(surface);
    });
    sylWrap.appendChild(pill);
  }

  const drillEl = $('ch1-drill');
  if (turn.speaker === 'learner') {
    drillEl.hidden = false;
    const target = drillTarget;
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
    $('ch1-v-title').textContent =
      chapterId === 'ch3'
        ? 'Pick the pitch contour Uncle Chen expects.'
        : chapterId === 'ch2'
        ? 'Pick the pitch contour Auntie Lin expects.'
        : 'Pick the pitch contour Bobamama expects.';
    $('ch1-v-body').textContent =
      'Match the dashed pitch curve above — tap any option to see & hear the contour (no audio needed).';

    const choiceTones = new Set([expectedTone, target.citationTone]);
    for (const fallback of [1, 2, 3, 5, 7, 8]) {
      if (choiceTones.size >= 4) break;
      if (fallback !== 0) choiceTones.add(fallback);
    }
    const choicesWrap = $('ch1-tone-choices');
    choicesWrap.innerHTML = '';
    [...choiceTones]
      .sort((a, b) => a - b)
      .forEach((toneNum) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chip';
        btn.setAttribute('aria-pressed', 'false');
        btn.textContent = (TONE_META[toneNum] || TONE_META[7]).label;
        btn.addEventListener('click', () => {
          sfx.unlock();
          if (maskedPillToneEl && maskedRevealLabel) {
            maskedPillToneEl.textContent = maskedRevealLabel;
          }
          choicesWrap
            .querySelectorAll('.chip')
            .forEach((c) => c.setAttribute('aria-pressed', c === btn ? 'true' : 'false'));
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

          session.attempts += 1;
          if (isCorrect) {
            session.correct += 1;
          } else if (
            session.missedQueue.length < 2 &&
            !session.missedQueue.some((m) => m.turn.id === turn.id)
          ) {
            session.missedQueue.push({ turn, target });
          }

          const res = recordAttempt(state.profile, {
            itemId: `${turn.id}_${target.text}`,
            targetType: sandhiRule ? 'sandhi' : 'tone',
            targetKey: sandhiRule || `T${expectedTone}`,
            isCorrect,
            chapterId,
          });
          state.profile = ensureProfileChapters(res.profile);
          if (isCorrect) {
            doneSet.add(turn.id);
            addPearls(3);
            session.pearls += 3;
          }
          if (res.unlockedNow && res.unlockedNow.length > 0) {
            sfx.play('sfx_unlock_chime');
            const prettyNames = res.unlockedNow.map((k) => UNLOCK_NAMES[k] || k).join(', ');
            showToast(`New stall neighbor unlocked: ${prettyNames}!`);
          }
          saveState();
          renderChecklist(chapterId);
        });
        choicesWrap.appendChild(btn);
      });
  } else {
    drillEl.hidden = true;
    doneSet.add(turn.id);
    saveState();
  }

  $('ch1-prev-btn').disabled = turnIdx === 0;
  $('ch1-next-btn').textContent = turnIdx === dialogue.length - 1 ? meta.finishLabel : 'Next line';

  renderChecklist(chapterId);
}

function renderChecklist(chapterId = activeChapterId) {
  const chData = getChapterDataset(chapterId);
  const doneSet = doneTurnsByChapter[chapterId];
  const currentIdx = chapterTurnIndex[chapterId] || 0;
  const ul = $('ch1-checklist');
  ul.innerHTML = '';
  chData.dialogue.forEach((t, i) => {
    const li = document.createElement('li');
    const isDone = doneSet.has(t.id);
    const isCurrent = i === currentIdx;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `check-btn${isCurrent ? ' active' : isDone ? ' done' : ''}`;
    btn.textContent = `${t.turn}. ${t.speakerName}: ${t.englishGloss}`;
    btn.addEventListener('click', () => {
      sfx.unlock();
      sfx.play('sfx_tap_wood');
      chapterTurnIndex[chapterId] = i;
      renderChapter(chapterId);
    });
    li.appendChild(btn);
    ul.appendChild(li);
  });
}

/* ==================== DAILY SRS REVIEW VIEW ==================== */
let reviewDeck = [];
let reviewIndex = 0;
let reviewSession = { mode: 'due', correct: 0, attempts: 0, pearls: 0, promoted: 0, newlyUnlocked: [] };

function renderBoxDistribution() {
  const counts = [0, 0, 0, 0, 0];
  for (const item of state.profile.reviewQueue || []) {
    const b = Math.max(1, Math.min(5, Number(item?.box) || 1));
    counts[b - 1] += 1;
  }
  const intervals = ['10m', '1d', '3d', '7d', '21d'];
  $('rev-box-grid').innerHTML = counts
    .map(
      (n, idx) =>
        `<div class="box-pill${n > 0 ? ' has-items' : ''}"><span>Box ${idx + 1} · ${intervals[idx]}</span><strong>${n}</strong></div>`
    )
    .join('');
}

function startReviewSession(cards, mode) {
  reviewDeck = cards;
  reviewIndex = 0;
  reviewSession = { mode, correct: 0, attempts: 0, pearls: 0, promoted: 0, newlyUnlocked: [] };
  renderReviewCard();
}

function renderReview() {
  const sessionsDone = state.profile.reviewSessionsCompleted || 0;
  $('rev-sessions-badge').textContent = `${sessionsDone} session${sessionsDone === 1 ? '' : 's'} done`;

  const due = getDueReviews(state.profile, { limit: 5 });
  if (due.length > 0) {
    const cards = buildReviewCards(due, datasets);
    startReviewSession(cards, 'due');
    return;
  }

  $('rev-drill-panel').hidden = true;
  $('rev-recap-panel').hidden = true;
  $('rev-empty-panel').hidden = false;
  renderBoxDistribution();
}

function renderReviewCard() {
  if (reviewIndex >= reviewDeck.length) {
    renderReviewRecap();
    return;
  }

  $('rev-empty-panel').hidden = true;
  $('rev-recap-panel').hidden = true;
  $('rev-drill-panel').hidden = false;

  const card = reviewDeck[reviewIndex];
  const target = card.targetSyllable;
  const expectedTone = target.surfaceTone;
  const sandhiRule = target.sandhiRule && target.sandhiRule !== 'final' ? target.sandhiRule : null;

  $('rev-mode-badge').textContent =
    card.mode === 'due' ? `Box ${card.box} / 5` : 'Quick Warm-up';
  $('rev-counter-badge').textContent = `${reviewIndex + 1} / ${reviewDeck.length}`;
  const fillEl = $('rev-progress-fill');
  fillEl.style.width = `${Math.round(((reviewIndex + 1) / reviewDeck.length) * 100)}%`;
  pulseProgressBar(fillEl);

  const reviewPrompt = getReviewPrompt(card);
  $('rev-rule-kicker').textContent = reviewPrompt.kicker;
  $('rev-phrase-tailo').textContent = target.text;
  $('rev-context-sentence').textContent = card.tailo;
  $('rev-phrase-gloss').textContent = `${card.englishGloss}${card.mandarinGloss ? ` · ${card.mandarinGloss}` : ''}`;
  $('rev-target-prompt').textContent = reviewPrompt.prompt;

  const guidePath = $('rev-guide-path');
  guidePath.setAttribute('d', (TONE_META[expectedTone] || TONE_META[1]).path);
  guidePath.style.opacity = '0'; // hidden until answered so it cannot spoil the answer
  const tryPath = $('rev-try-path');
  tryPath.style.opacity = '0';

  const verdict = $('rev-verdict');
  verdict.setAttribute('data-state', 'idle');
  $('rev-v-title').textContent = 'Which pitch do you say out loud?';
  $('rev-v-body').textContent = 'Tap a tone contour to check your answer and see the pitch curve compared.';

  const nextBtn = $('rev-next-btn');
  nextBtn.hidden = true;

  $('rev-hear-btn').onclick = () => {
    sfx.unlock();
    playSyllableSequence(card.syllables);
  };

  const choiceTones = new Set([expectedTone, target.citationTone]);
  for (const fallback of [1, 2, 3, 5, 7, 8]) {
    if (choiceTones.size >= 4) break;
    if (fallback !== 0) choiceTones.add(fallback);
  }

  const choicesWrap = $('rev-tone-choices');
  choicesWrap.innerHTML = '';
  let answeredThisCard = false;

  [...choiceTones]
    .sort((a, b) => a - b)
    .forEach((toneNum) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip';
      btn.setAttribute('aria-pressed', 'false');
      btn.textContent = (TONE_META[toneNum] || TONE_META[7]).label;
      btn.addEventListener('click', () => {
        sfx.unlock();
        choicesWrap
          .querySelectorAll('.chip')
          .forEach((c) => c.setAttribute('aria-pressed', c === btn ? 'true' : 'false'));
        playToneContour(toneNum);
        guidePath.style.opacity = '0.85';
        tryPath.setAttribute('d', (TONE_META[toneNum] || TONE_META[7]).path);
        tryPath.style.opacity = '1';
        if (sandhiRule) {
          $('rev-rule-kicker').textContent = `Shift revealed · ${sandhiRule.replace('->', '→')}`;
        }

        const isCorrect = toneNum === expectedTone;
        const fb = resolveFeedback(
          { expectedTone, actualTone: toneNum, sandhiRule, isCorrect },
          datasets.feedbackTemplates
        );
        verdict.setAttribute('data-state', isCorrect ? 'good' : 'bad');
        $('rev-v-title').textContent = fb.title;
        $('rev-v-body').textContent = `${fb.body} (${fb.cue})`;
        sfx.play(isCorrect ? 'sfx_tone_correct' : 'sfx_gentle_nudge');

        if (!answeredThisCard) {
          answeredThisCard = true;
          reviewSession.attempts += 1;
          const isLastCard = reviewIndex === reviewDeck.length - 1;

          const res = recordAttempt(state.profile, {
            itemId: card.itemId,
            targetKey: card.targetKey,
            isCorrect,
            reviewSessionCompleted: isLastCard,
          });
          state.profile = ensureProfileChapters(res.profile);

          if (isCorrect) {
            reviewSession.correct += 1;
            if (card.mode === 'due') reviewSession.promoted += 1;
            addPearls(2);
            reviewSession.pearls += 2;
          }
          if (res.unlockedNow && res.unlockedNow.length > 0) {
            reviewSession.newlyUnlocked.push(...res.unlockedNow);
            sfx.play('sfx_unlock_chime');
            const names = res.unlockedNow.map((k) => UNLOCK_NAMES[k] || k).join(', ');
            showToast(`New stall neighbor unlocked: ${names}!`);
          }
          saveState();
        }

        nextBtn.hidden = false;
        nextBtn.textContent =
          reviewIndex === reviewDeck.length - 1 ? 'Finish review' : 'Next card';
        nextBtn.onclick = () => {
          sfx.play('sfx_tap_wood');
          reviewIndex += 1;
          renderReviewCard();
        };
      });
      choicesWrap.appendChild(btn);
    });
}

function renderReviewRecap() {
  $('rev-empty-panel').hidden = true;
  $('rev-drill-panel').hidden = true;
  $('rev-recap-panel').hidden = false;

  const sessionsDone = state.profile.reviewSessionsCompleted || 0;
  $('rev-sessions-badge').textContent = `${sessionsDone} session${sessionsDone === 1 ? '' : 's'} done`;
  const pct =
    reviewSession.attempts > 0
      ? Math.round((reviewSession.correct / reviewSession.attempts) * 100)
      : 100;

  $('rev-recap-kicker').textContent =
    reviewSession.mode === 'due' ? 'Due review complete' : 'Warm-up complete';
  $('rev-recap-summary').textContent =
    'Your tone memory just got stronger — come back tomorrow when the next pearls bubble up.';

  $('rev-recap-metrics').innerHTML = `
    <div class="scaf-item"><span>Session accuracy</span><strong>${pct}%</strong></div>
    <div class="scaf-item"><span>Pearls earned</span><strong>+${reviewSession.pearls} pearls</strong></div>
    <div class="scaf-item"><span>Boxes promoted</span><strong>${reviewSession.promoted}</strong></div>
    <div class="scaf-item"><span>Review sessions</span><strong>${sessionsDone} total</strong></div>
  `;

  const banner = $('rev-unlock-banner');
  if (reviewSession.newlyUnlocked.length > 0) {
    const names = [...new Set(reviewSession.newlyUnlocked)]
      .map((k) => UNLOCK_NAMES[k] || k)
      .join(', ');
    banner.hidden = false;
    $('rev-unlock-title').textContent = `New stall lit up: ${names}!`;
    $('rev-unlock-body').textContent =
      'Your steady review sessions paid off — visit the Shop Hub to say hi!';
  } else {
    banner.hidden = true;
  }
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
  {
    title: 'Lîm a-î ê ô-á-tsian',
    gloss: "Auntie Lin's oyster omelet (Compare Tone 5 Lîm/ê/ô: General 5→7 vs Northern 5→3)",
    syllables: [
      { text: 'Lîm', citationTone: 5 },
      { text: 'a', citationTone: 1 },
      { text: 'î', citationTone: 5, position: 'final' },
      { text: 'ê', citationTone: 5 },
      { text: 'ô', citationTone: 5 },
      { text: 'á', citationTone: 2 },
      { text: 'tsian', citationTone: 1 },
    ],
  },
  {
    title: 'Tsiok hó-tsia̍h! Tāu-hue kap tshàu-tāu-hū',
    gloss: 'Super delicious! Tofu pudding and stinky tofu (4p→8, 7→3, 3→2)',
    syllables: [
      { text: 'Tsiok', citationTone: 4, coda: 'k' },
      { text: 'hó', citationTone: 2 },
      { text: 'tsia̍h', citationTone: 8, coda: 'h', position: 'final' },
      { text: 'Tāu', citationTone: 7 },
      { text: 'hue', citationTone: 1, position: 'final' },
      { text: 'kap', citationTone: 4, coda: 'p' },
      { text: 'tshàu', citationTone: 3 },
      { text: 'tāu', citationTone: 7 },
      { text: 'hū', citationTone: 7 },
    ],
  },
  {
    title: 'Thinn-khì beh lo̍h-hōo--ah!',
    gloss: "It's about to rain! (1→7, 4h→2, 8h→3, pre-neutral Tone 7)",
    syllables: [
      { text: 'Thinn', citationTone: 1 },
      { text: 'khì', citationTone: 3, position: 'final' },
      { text: 'beh', citationTone: 4, coda: 'h' },
      { text: 'lo̍h', citationTone: 8, coda: 'h' },
      { text: 'hōo', citationTone: 7 },
      { text: '--ah', citationTone: 0, neutral: true },
    ],
  },
  {
    title: 'Lán bîn-á-tsài koh lâi khui-káng!',
    gloss: "Let's chat again tomorrow! (Compare Tone 5 bîn/lâi: General 5→7 vs Northern 5→3)",
    syllables: [
      { text: 'Lán', citationTone: 2 },
      { text: 'bîn', citationTone: 5 },
      { text: 'á', citationTone: 2 },
      { text: 'tsài', citationTone: 3, position: 'final' },
      { text: 'koh', citationTone: 4, coda: 'h' },
      { text: 'lâi', citationTone: 5 },
      { text: 'khui', citationTone: 1 },
      { text: 'káng', citationTone: 2 },
    ],
  },
];

function formatLabPosition(item) {
  if (item.citationTone === 0 || item.ruleKey === 'neutral') return 'Neutral particle';
  if (item.ruleKey === 'pre-neutral') return 'Before neutral · keeps tone';
  if (item.position === 'final' || item.ruleKey === 'final') return 'Phrase-final · keeps tone';
  return `Shifts ${(item.ruleKey || '').replace(/->/g, '→')}`;
}

function renderLab() {
  document.querySelectorAll('[data-accent]').forEach((b) => {
    b.setAttribute('aria-pressed', b.dataset.accent === labAccent ? 'true' : 'false');
  });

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
      <span class="lab-pos">${formatLabPosition(item)}</span>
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
  const [sandhiRules, placementData, chapter1Data, chapter2Data, chapter3Data, feedbackTemplates] =
    await Promise.all([
      fetch('./learning/data/sandhi-rules.json').then((r) => r.json()),
      fetch('./learning/data/placement-v1.json').then((r) => r.json()),
      fetch('./learning/data/chapter1-boba-shop.json').then((r) => r.json()),
      fetch('./learning/data/chapter2-snack-lane.json').then((r) => r.json()),
      fetch('./learning/data/chapter3-scooter-run.json').then((r) => r.json()),
      fetch('./learning/data/feedback-templates.json').then((r) => r.json()),
    ]);

  datasets = {
    sandhiRules,
    placementData,
    chapter1Data,
    chapter2Data,
    chapter3Data,
    feedbackTemplates,
  };
  state = loadState();
  doneTurnsByChapter = {
    ch1: new Set(state.completedTurnsByChapter?.ch1 || []),
    ch2: new Set(state.completedTurnsByChapter?.ch2 || []),
    ch3: new Set(state.completedTurnsByChapter?.ch3 || []),
  };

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

  // In-chapter switcher pills (Ch 1 / Ch 2 / Ch 3)
  document.querySelectorAll('.chapter-pill[data-chapter-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sfx.unlock();
      sfx.play('sfx_tap_wood');
      const ch = btn.dataset.chapterTab;
      const targetView = ch === 'ch3' ? 'chapter3' : ch === 'ch2' ? 'chapter2' : 'chapter1';
      setView(targetView);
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
  $('btn-start-ch2')?.addEventListener('click', () => {
    sfx.unlock();
    sfx.play('sfx_cup_clink');
    const target = state.profile.unlocks?.driver?.unlocked ? 'chapter3' : 'chapter2';
    setView(target);
  });
  $('btn-start-review')?.addEventListener('click', () => {
    sfx.unlock();
    sfx.play('sfx_pearl_pop');
    setView('review');
  });
  $('stat-due-btn')?.addEventListener('click', () => {
    sfx.unlock();
    sfx.play('sfx_pearl_pop');
    setView('review');
  });
  $('btn-start-warmup')?.addEventListener('click', () => {
    sfx.unlock();
    sfx.play('sfx_cup_clink');
    const deck = buildWarmupCards(state.profile, datasets, { limit: 4 });
    startReviewSession(deck, 'warmup');
  });
  $('btn-rev-go-ch1')?.addEventListener('click', () => {
    sfx.unlock();
    sfx.play('sfx_cup_clink');
    setView('chapter1');
  });
  $('rev-recap-hub-btn')?.addEventListener('click', () => {
    sfx.unlock();
    sfx.play('sfx_tap_wood');
    setView('hub');
  });
  $('rev-recap-again-btn')?.addEventListener('click', () => {
    sfx.unlock();
    sfx.play('sfx_cup_clink');
    const deck = buildWarmupCards(state.profile, datasets, { limit: 4 });
    startReviewSession(deck, 'warmup');
  });
  $('hub-ch2-cta')?.addEventListener('click', (e) => {
    sfx.unlock();
    sfx.play('sfx_cup_clink');
    const target = e.currentTarget?.dataset?.targetView || 'chapter2';
    setView(target);
  });
  $('btn-reset-progress').addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY);
    chapterTurnIndex = { ch1: 0, ch2: 0, ch3: 0 };
    doneTurnsByChapter = { ch1: new Set(), ch2: new Set(), ch3: new Set() };
    chapterSessionStats = {
      ch1: { attempts: 0, correct: 0, pearls: 0, missedQueue: [] },
      ch2: { attempts: 0, correct: 0, pearls: 0, missedQueue: [] },
      ch3: { attempts: 0, correct: 0, pearls: 0, missedQueue: [] },
    };
    state = loadState();
    sfx.play('sfx_tap_wood');
    showToast('Progress reset. Welcome back to the stall!');
    renderHub();
  });

  // Locked gate actions
  $('btn-locked-go-ch1')?.addEventListener('click', (e) => {
    sfx.unlock();
    sfx.play('sfx_cup_clink');
    const target = e.currentTarget?.dataset?.targetView || 'chapter1';
    setView(target);
  });
  $('btn-locked-go-hub')?.addEventListener('click', (e) => {
    sfx.unlock();
    sfx.play('sfx_tap_wood');
    const target = e.currentTarget?.dataset?.targetView || 'hub';
    setView(target);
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

  // Shared chapter controls
  ['toggle-tailo', 'toggle-sandhi', 'toggle-hanzi'].forEach((id) => {
    $(id).addEventListener('change', () => renderChapter(activeChapterId));
  });
  $('ch1-prev-btn').addEventListener('click', () => {
    if ((chapterTurnIndex[activeChapterId] || 0) > 0) {
      chapterTurnIndex[activeChapterId] -= 1;
      sfx.play('sfx_tap_wood');
      renderChapter(activeChapterId);
    }
  });
  $('ch1-next-btn').addEventListener('click', () => {
    const chData = getChapterDataset(activeChapterId);
    const maxIdx = chData.dialogue.length - 1;
    if ((chapterTurnIndex[activeChapterId] || 0) < maxIdx) {
      chapterTurnIndex[activeChapterId] += 1;
      sfx.play('sfx_tap_wood');
      renderChapter(activeChapterId);
    } else if (chapterSessionStats[activeChapterId].missedQueue.length > 0) {
      sfx.play('sfx_tap_wood');
      renderBackflowRetry(activeChapterId);
    } else {
      finalizeChapterCompletion(activeChapterId);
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
