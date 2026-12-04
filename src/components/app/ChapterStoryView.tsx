import { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import {
  CompanionPostcard,
  FocusedActionFooter,
  SessionCompleteCard,
  resolveNeighborSprite,
} from '@/components/app/FocusedFlowChrome';
import { resolveBobamamaEmotionCard } from '@/lib/bobamama-emotions';
import { VoicePracticeBar } from '@/components/app/VoicePracticeBar';
import { resolveCastAvatarSrc, resolveSpeakerAvatarSrc } from '@/lib/cast-avatars.mjs';
import {
  CHAPTER_META,
  TONE_PITCH_PATHS,
  datasets,
  getChapterDataset,
  resolveFeedback,
  type ChapterId,
} from '@/lib/learning';
import type { PersistedAppState } from '@/lib/state';
import type { FlowProgress } from '@/pages/AppShell';
import { cn } from '@/lib/utils';

interface ChapterStoryViewProps {
  chapterId: ChapterId;
  state: PersistedAppState;
  muted?: boolean;
  onSelectChapter: (id: ChapterId) => void;
  onRecordTurnAttempt: (chapterId: ChapterId, turnId: string, targetSyl: any, pickedTone: number, isCorrect: boolean) => void;
  onCompleteChapter: (chapterId: ChapterId, accuracy: number) => void;
  onGoHub: () => void;
  onProgressChange?: (p: FlowProgress) => void;
}

const TONE_OPTIONS = [1, 2, 3, 4, 5, 7, 8];

function getTargetSyllable(turn: any) {
  if (!turn || !Array.isArray(turn.syllables)) return null;
  return (
    turn.syllables.find(
      (s: any) =>
        s.sandhiRule &&
        s.sandhiRule !== 'final' &&
        s.sandhiRule !== 'neutral' &&
        s.sandhiRule !== 'pre-neutral'
    ) ||
    turn.syllables.find((s: any) => s.surfaceTone === 2) ||
    turn.syllables[0] ||
    null
  );
}

export function ChapterStoryView({
  chapterId,
  state,
  muted = false,
  onSelectChapter,
  onRecordTurnAttempt,
  onCompleteChapter,
  onGoHub,
  onProgressChange,
}: ChapterStoryViewProps) {
  const [turnIdx, setTurnIdx] = useState(0);
  const [showTailo, setShowTailo] = useState(true);
  const [showSandhi, setShowSandhi] = useState(true);
  const [showHanzi, setShowHanzi] = useState(false);
  const [pickedTone, setPickedTone] = useState<number | null>(null);
  const [answeredTurns, setAnsweredTurns] = useState<Record<string, boolean>>({});
  const [showRecap, setShowRecap] = useState(false);
  const [finalAccuracy, setFinalAccuracy] = useState(100);

  const meta = CHAPTER_META[chapterId];
  const chData = getChapterDataset(chapterId);
  const unlocks = state.profile.unlocks || {};
  const isLocked = Boolean(meta.unlockKey && !unlocks[meta.unlockKey]?.unlocked);

  const dialogue = chData.dialogue;
  const safeIdx = Math.min(turnIdx, dialogue.length - 1);
  const turn = dialogue[safeIdx];
  const isLearnerTurn = turn.speaker === 'learner';
  const targetSyl = isLearnerTurn ? getTargetSyllable(turn) : null;
  const turnKey = `${chapterId}:${turn.id}`;
  const hasAnsweredCurrent = Boolean(answeredTurns[turnKey]);
  const doneSet = new Set(state.completedTurnsByChapter[chapterId] || []);

  useEffect(() => {
    if (isLocked) {
      onProgressChange?.({ percent: 0, stepText: 'Locked' });
    } else if (showRecap) {
      onProgressChange?.({ percent: 100, stepText: 'Done' });
    } else {
      onProgressChange?.({
        percent: Math.round(((safeIdx + 1) / dialogue.length) * 100),
        stepText: `${safeIdx + 1}/${dialogue.length}`,
      });
    }
  }, [isLocked, showRecap, safeIdx, dialogue.length, onProgressChange]);

  function switchChapter(next: ChapterId) {
    setTurnIdx(0);
    setPickedTone(null);
    setShowRecap(false);
    onSelectChapter(next);
  }

  function goToTurn(idx: number) {
    setTurnIdx(Math.max(0, Math.min(dialogue.length - 1, idx)));
    setPickedTone(null);
    setShowRecap(false);
  }

  function handlePickTone(tone: number) {
    if (!targetSyl) return;
    setPickedTone(tone);
    const isCorrect = tone === targetSyl.surfaceTone;
    setAnsweredTurns((prev) => ({ ...prev, [turnKey]: isCorrect || prev[turnKey] }));
    onRecordTurnAttempt(chapterId, turn.id, targetSyl, tone, isCorrect);
  }

  function handleNext() {
    if (safeIdx < dialogue.length - 1) {
      goToTurn(safeIdx + 1);
    } else {
      const learnerTurns = dialogue.filter((d: any) => d.speaker === 'learner');
      const correctCount = learnerTurns.filter((d: any) => answeredTurns[`${chapterId}:${d.id}`] || doneSet.has(d.id)).length;
      const accuracy = learnerTurns.length > 0 ? Math.max(0.75, correctCount / learnerTurns.length) : 1;
      setFinalAccuracy(Math.round(accuracy * 100));
      onCompleteChapter(chapterId, accuracy);
      setShowRecap(true);
    }
  }

  const feedback =
    pickedTone !== null && targetSyl
      ? pickedTone === targetSyl.surfaceTone
        ? {
            ok: true,
            title: `Clean Tone ${targetSyl.surfaceTone}!`,
            body:
              targetSyl.citationTone !== targetSyl.surfaceTone
                ? `Citation Tone ${targetSyl.citationTone} shifts to Tone ${targetSyl.surfaceTone} before the next syllable.`
                : `Tone ${targetSyl.surfaceTone} holds steady in this position — warm and clear.`,
          }
        : (() => {
            const fb = resolveFeedback(
              {
                expectedTone: targetSyl.surfaceTone,
                actualTone: pickedTone,
                sandhiRule: targetSyl.sandhiRule,
                isCorrect: false,
              },
              datasets.feedbackTemplates
            );
            return {
              ok: false,
              title: fb?.title || `Try Tone ${targetSyl.surfaceTone} instead`,
              body: fb?.body || `You picked Tone ${pickedTone}; this syllable lands on Tone ${targetSyl.surfaceTone}.`,
              spriteId: fb?.spriteId || 'spr_bobamama_encourage',
            };
          })()
      : null;

  const pitchInfo = pickedTone ? TONE_PITCH_PATHS[pickedTone] : targetSyl && hasAnsweredCurrent ? TONE_PITCH_PATHS[targetSyl.surfaceTone] : null;
  const letterMap: Record<string, string> = { grandma: 'B', auntie: 'L', driver: 'C', aming: 'A', learner: 'Y' };
  const roleMap: Record<string, string> = {
    grandma: 'Stall owner',
    auntie: 'Snack lane neighbor',
    driver: 'Scooter delivery',
    aming: 'Regular customer',
    learner: 'Your turn to reply',
  };

  const turnsRemaining = Math.max(0, dialogue.length - 1 - safeIdx);
  const lifeHint =
    chapterId === 'ch1'
      ? turnsRemaining > 0
        ? `${turnsRemaining} more line${turnsRemaining > 1 ? 's' : ''} to open Auntie Lin’s douhua stall.`
        : 'Last line — finish up to unlock Auntie Lin!'
      : chapterId === 'ch2'
        ? turnsRemaining > 0
          ? `${turnsRemaining} more line${turnsRemaining > 1 ? 's' : ''} to unlock Uncle Chen’s scooter run.`
          : 'Last line — Uncle Chen is revving up!'
        : turnsRemaining > 0
          ? `${turnsRemaining} more alley banter turn${turnsRemaining > 1 ? 's' : ''} on the scooter run.`
          : 'Final alley reply!';

  if (isLocked) {
    const lockedAvatarSrc = meta.unlockKey ? resolveCastAvatarSrc(meta.unlockKey, false) : null;
    return (
      <div className="flex-1 mx-auto max-w-xl w-full px-5 sm:px-6 py-12 flex flex-col justify-center items-center text-center gap-6">
        {lockedAvatarSrc && (
          <img
            src={lockedAvatarSrc}
            alt={
              meta.unlockKey === 'auntie'
                ? 'Auntie Lin locked character silhouette'
                : 'Uncle Chen locked character silhouette'
            }
            className="size-24 object-contain select-none"
          />
        )}
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#182D24]/20 bg-[#EAF2EE] px-3 py-1 font-sans text-xs font-medium text-[#182D24]">
          <Lock className="size-3.5" strokeWidth={1.75} />
          Chapter locked
        </span>
        <h1 className="text-4xl text-[#182D24]">{meta.lockedTitle}</h1>
        <p className="font-serif text-lg text-[#4E665B] leading-relaxed">{meta.lockedCopy}</p>
        <div className="flex flex-wrap justify-center gap-3 pt-2 font-sans">
          <button
            type="button"
            className="btn-stamp-dark rounded-full px-6 py-2.5 text-sm font-medium cursor-pointer"
            onClick={() => switchChapter(chapterId === 'ch3' && unlocks.auntie?.unlocked ? 'ch2' : 'ch1')}
          >
            Go to {chapterId === 'ch3' && unlocks.auntie?.unlocked ? 'Chapter 2' : 'Chapter 1'}
          </button>
          <button type="button" className="btn-stamp rounded-full px-5 py-2.5 text-sm font-medium cursor-pointer" onClick={onGoHub}>
            Back to counter
          </button>
        </div>
      </div>
    );
  }

  if (showRecap) {
    const nextCh = chapterId === 'ch1' ? 'ch2' : chapterId === 'ch2' ? 'ch3' : null;
    return (
      <div className="flex-1 flex flex-col justify-center px-5 sm:px-6 py-6">
        <SessionCompleteCard
          eyebrow={`${meta.shortLabel} Complete`}
          title={meta.recapTitle}
          subtitle={`You finished all ${dialogue.length} turns in ${chData.titleEn}. Today's sandhi patterns are now simmering in your Boba Pot.`}
          leftMetricLabel="Pearls Earned"
          leftMetricValue="+5"
          rightMetricLabel="Tone Accuracy"
          rightMetricValue={`${finalAccuracy}%`}
          primaryLabel={nextCh ? `Continue to ${CHAPTER_META[nextCh].shortLabel}` : 'Back to counter'}
          onPrimary={() => (nextCh ? switchChapter(nextCh) : onGoHub())}
          secondaryLabel="Replay chapter"
          onSecondary={() => goToTurn(0)}
        />
      </div>
    );
  }

  const companionCharacter = chapterId === 'ch2' ? 'auntie' : chapterId === 'ch3' ? 'driver' : 'grandma';
  const speakerAvatarSrc = resolveSpeakerAvatarSrc(turn.speaker, unlocks);
  const isSpeakerLockedSvg = Boolean(speakerAvatarSrc?.endsWith('-locked.svg'));
  const speakerAvatarAlt =
    turn.speaker === 'grandma'
      ? 'Bobamama'
      : turn.speaker === 'auntie'
        ? unlocks.auntie?.unlocked
          ? turn.speakerName || 'Auntie Lin'
          : ''
        : turn.speaker === 'driver'
          ? unlocks.driver?.unlocked
            ? turn.speakerName || 'Uncle Chen'
            : ''
          : '';

  const companionEmotion = feedback
    ? feedback.ok
      ? 'proud'
      : ('spriteId' in feedback && feedback.spriteId) || 'encourage'
    : isLearnerTurn
      ? 'listen'
      : 'warm';

  const amingSprite = feedback
    ? feedback.ok
      ? '/assets/sprites/spr_aming_celebrate.webp'
      : '/assets/sprites/spr_aming_shy.webp'
    : '/assets/sprites/spr_aming_curious.webp';
  const amingAlt = feedback
    ? feedback.ok
      ? 'A-Ming cheering with a fist pump'
      : 'A-Ming rubbing his neck sheepishly'
    : 'A-Ming jotting a note in his pocket notebook';

  return (
    <div className="flex-1 flex flex-col">
      <div className="flex-1 mx-auto max-w-[920px] w-full px-5 sm:px-6 py-6 sm:py-9 grid grid-cols-1 lg:grid-cols-[232px_minmax(0,1fr)] gap-10 lg:gap-12 items-start">
        <CompanionPostcard
          character={companionCharacter}
          statusLabel={feedback ? (feedback.ok ? 'Spot on!' : 'Listen again') : `Turn ${turn.turn}/${dialogue.length}`}
          align="start"
          reactState={!feedback ? 'idle' : feedback.ok ? 'ok' : 'warn'}
          emotion={companionCharacter === 'grandma' ? companionEmotion : null}
          sceneBg={meta.sceneArt}
        />

        <div className="flex flex-col gap-7 min-w-0">
        {/* Quiet chapter & scaffolding bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#182D24]/12 font-sans">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['ch1', 'ch2', 'ch3'] as ChapterId[]).map((id) => {
              const m = CHAPTER_META[id];
              const locked = Boolean(m.unlockKey && !unlocks[m.unlockKey]?.unlocked);
              const active = id === chapterId;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => switchChapter(id)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-[background-color,border-color,color] cursor-pointer border',
                    active
                      ? 'bg-[#182D24] text-[#F6F8F7] border-[#182D24]'
                      : 'bg-[#FFFFFF] text-[#4E665B] border-[#182D24]/20 hover:bg-[#EAF2EE] hover:text-[#182D24]'
                  )}
                >
                  {locked && <Lock className="size-3" strokeWidth={1.75} />}
                  {m.shortLabel}
                </button>
              );
            })}
          </div>

          <ToggleGroup
            type="multiple"
            value={[
              ...(showTailo ? ['tailo'] : []),
              ...(showSandhi ? ['sandhi'] : []),
              ...(showHanzi ? ['hanzi'] : []),
            ]}
            onValueChange={(vals) => {
              setShowTailo(vals.includes('tailo'));
              setShowSandhi(vals.includes('sandhi'));
              setShowHanzi(vals.includes('hanzi'));
            }}
            className="flex flex-wrap gap-1.5"
          >
            <ToggleGroupItem value="tailo" variant="outline" className="rounded-full text-xs px-2.5 h-7 bg-[#FFFFFF] border-[#182D24]/20 text-[#182D24] data-[state=on]:bg-[#EAF2EE] data-[state=on]:border-[#2D7352] data-[state=on]:text-[#182D24]">
              Tâi-lô
            </ToggleGroupItem>
            <ToggleGroupItem value="sandhi" variant="outline" className="rounded-full text-xs px-2.5 h-7 bg-[#FFFFFF] border-[#182D24]/20 text-[#182D24] data-[state=on]:bg-[#EAF2EE] data-[state=on]:border-[#2D7352] data-[state=on]:text-[#182D24]">
              Sandhi
            </ToggleGroupItem>
            <ToggleGroupItem value="hanzi" variant="outline" className="rounded-full text-xs px-2.5 h-7 bg-[#FFFFFF] border-[#182D24]/20 text-[#182D24] data-[state=on]:bg-[#EAF2EE] data-[state=on]:border-[#2D7352] data-[state=on]:text-[#182D24]">
              Hanzi
            </ToggleGroupItem>
          </ToggleGroup>
        </div>

        {/* Compact framed scene banner + living progress whisper */}
        <div className="grid grid-cols-1 sm:grid-cols-[208px_minmax(0,1fr)] gap-5 items-center">
          <div className="paper-frame p-1.5 sm:-rotate-[1deg] hover:rotate-0 max-w-[260px] sm:max-w-[208px]">
            <div className="relative aspect-[16/10] overflow-hidden bg-[#EAF2EE]">
              <img
                src={meta.sceneArt}
                alt={meta.sceneAlt}
                className="w-full h-full object-cover select-none"
              />
              <img
                src={
                  companionCharacter === 'grandma'
                    ? resolveBobamamaEmotionCard(
                        companionEmotion,
                        !feedback ? 'idle' : feedback.ok ? 'ok' : 'warn'
                      )
                    : resolveNeighborSprite(
                        companionCharacter,
                        !feedback ? 'idle' : feedback.ok ? 'ok' : 'warn'
                      )
                }
                alt=""
                aria-hidden="true"
                className="lg:hidden absolute bottom-0 left-1/2 -translate-x-1/2 h-[88%] w-auto object-contain object-bottom drop-shadow-[0_4px_10px_rgba(24,45,36,0.25)] select-none pointer-events-none"
              />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <p className="font-sans text-xs font-semibold tabular-nums" style={{ color: 'var(--scene-text-accent, #2D7352)' }}>
              {chData.titleEn}, turn {turn.turn} of {dialogue.length}
            </p>
            <p className="font-serif text-base text-[#4E665B]">{lifeHint}</p>
          </div>
        </div>

        {/* Focused single turn */}
        <div key={turnKey} className="animate-paper-settle flex flex-col gap-6">
          <div className="flex items-start gap-3.5">
            <Avatar
              className={cn(
                'size-11 shrink-0 border border-[#182D24]/30',
                isSpeakerLockedSvg && 'overflow-visible rounded-none border-0'
              )}
            >
              {speakerAvatarSrc && (
                <AvatarImage
                  src={speakerAvatarSrc}
                  alt={speakerAvatarAlt}
                  className="object-cover"
                />
              )}
              <AvatarFallback className="font-serif bg-[#EAF2EE] text-[#2D7352]">
                {letterMap[turn.speaker] || 'B'}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-1.5 min-w-0 flex-1 border-l-2 pl-4 py-0.5" style={{ borderColor: 'var(--scene-accent, #2D7352)' }}>
              <p className="font-sans text-xs flex flex-wrap items-center gap-x-2">
                <span className="font-semibold text-[#182D24]">{turn.speakerName}</span>
                {roleMap[turn.speaker] && <span className="text-[#4E665B]">{roleMap[turn.speaker]}</span>}
              </p>
              <p className="font-serif text-2xl sm:text-[1.85rem] font-medium leading-[1.28] text-[#182D24]">
                {showTailo ? turn.tailo : 'Listen & focus on pitch shape — toggle Tâi-lô to peek'}
              </p>
              {showHanzi && turn.hanziRef && (
                <p className="font-serif text-lg text-[#2D7352]" lang="zh-Hant">{turn.hanziRef}</p>
              )}
              <p className="font-serif text-base text-[#4E665B]">{turn.englishGloss}</p>
            </div>
          </div>

          <VoicePracticeBar
            audioId={turn.audioId}
            speakerLabel={turn.speakerName || 'Ah-ma'}
            isLearnerTurn={isLearnerTurn}
            muted={muted}
            turnKey={turnKey}
          />

          {/* Syllable tiles directly on porcelain ground */}
          <div className="flex flex-wrap gap-2">
            {(turn.syllables || []).map((syl: any, i: number) => {
              const isTarget = isLearnerTurn && targetSyl && syl === targetSyl;
              const hideSpoiler = isTarget && !hasAnsweredCurrent && pickedTone === null;
              const shifted = syl.surfaceTone !== syl.citationTone && syl.sandhiRule !== 'neutral';
              return (
                <div
                  key={`${syl.text}-${i}`}
                  className={cn(
                    'inline-flex flex-col items-center rounded-xl border px-3.5 py-2 min-w-[60px] transition-colors',
                    isTarget
                      ? 'bg-[#EAF2EE] border-[#182D24] shadow-[0_2px_0_#2D7352]'
                      : shifted
                        ? 'bg-[#FFFFFF] border-[#2D7352]/40'
                        : 'bg-[#FFFFFF]/80 border-[#182D24]/16'
                  )}
                >
                  <span className="font-serif text-base font-medium text-[#182D24]">{syl.text}</span>
                  <span className="font-mono text-[11px] tabular-nums" style={{ color: isTarget ? 'var(--scene-text-accent, #2D7352)' : '#4E665B' }}>
                    {hideSpoiler
                      ? `T${syl.citationTone}→?`
                      : syl.sandhiRule === 'neutral'
                        ? 'Neutral'
                        : showSandhi && shifted
                          ? `T${syl.citationTone}→T${syl.surfaceTone}`
                          : `T${syl.surfaceTone}`}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Learner tone selection (zero nested cards) */}
          {isLearnerTurn && targetSyl && (
            <div className="pt-4 border-t border-dashed border-[#182D24]/20 flex flex-col items-center text-center gap-5">
              <div className="flex items-center gap-3.5 text-left">
                <div className="tile-stage shrink-0 size-[72px] rounded-xl border border-[#182D24]/20 overflow-hidden flex items-end justify-center">
                  <img
                    key={amingSprite}
                    src={amingSprite}
                    alt={amingAlt}
                    className="animate-paper-settle h-full w-auto object-contain object-bottom select-none"
                  />
                </div>
                <div>
                  <p className="font-sans text-xs font-semibold" style={{ color: 'var(--scene-text-accent, #2D7352)' }}>
                    Your turn, pick the surface tone for &ldquo;{targetSyl.text}&rdquo;
                  </p>
                  <p className="font-serif text-base text-[#4E665B] mt-1">
                    Citation Tone {targetSyl.citationTone} — what tone does it land on inside this phrase?
                  </p>
                </div>
              </div>

              <div className="w-full max-w-sm tile-stage rounded-xl border border-[#182D24]/15 px-4 py-3">
                <svg viewBox="0 0 240 96" className="w-full h-auto" role="img" aria-label="Tone pitch contour">
                  <line x1="24" y1="22" x2="220" y2="22" stroke="rgba(24,45,36,0.16)" strokeDasharray="3 5" />
                  <line x1="24" y1="48" x2="220" y2="48" stroke="rgba(24,45,36,0.16)" strokeDasharray="3 5" />
                  <line x1="24" y1="74" x2="220" y2="74" stroke="rgba(24,45,36,0.16)" strokeDasharray="3 5" />
                  <text x="4" y="25" fontSize="9" fill="#4E665B" fontFamily="monospace">Hi</text>
                  <text x="4" y="51" fontSize="9" fill="#4E665B" fontFamily="monospace">Mid</text>
                  <text x="4" y="77" fontSize="9" fill="#4E665B" fontFamily="monospace">Lo</text>
                  <path
                    d={pitchInfo ? pitchInfo.d : 'M 28 48 L 216 48'}
                    fill="none"
                    stroke={feedback ? (feedback.ok ? '#2D7352' : '#A63D33') : 'var(--scene-accent, #C87228)'}
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    className="transition-[stroke] duration-200 ease-out"
                  />
                </svg>
              </div>

              <div className="flex flex-wrap justify-center gap-2 font-sans">
                {TONE_OPTIONS.map((t) => {
                  const selected = pickedTone === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => handlePickTone(t)}
                      className={cn(
                        'btn-stamp rounded-full px-4 py-1.5 font-mono text-sm tabular-nums cursor-pointer',
                        selected && 'bg-[#182D24]! text-[#F6F8F7]! border-[#182D24]! shadow-[0_2px_0_#2D7352]!'
                      )}
                    >
                      Tone {t}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
      </div>

      <FocusedActionFooter
        tone={!feedback ? 'neutral' : feedback.ok ? 'ok' : 'warn'}
        title={
          feedback
            ? feedback.title
            : isLearnerTurn
              ? 'Pick the surface tone above to answer.'
              : 'Read along, then continue to the next line.'
        }
        body={
          feedback
            ? feedback.body
            : isLearnerTurn
              ? 'Non-final syllables follow the tone sandhi circle (1→7→3→2→1, 5→7).'
              : undefined
        }
        secondaryLabel={safeIdx > 0 ? 'Previous' : undefined}
        onSecondary={safeIdx > 0 ? () => goToTurn(safeIdx - 1) : undefined}
        primaryLabel={safeIdx === dialogue.length - 1 ? meta.finishLabel : 'Continue'}
        onPrimary={handleNext}
      />
    </div>
  );
}
