import { useEffect, useMemo, useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { CompanionPostcard, FocusedActionFooter, SessionCompleteCard } from '@/components/app/FocusedFlowChrome';
import { buildReviewCards, buildWarmupCards, datasets, getDueReviews, getReviewPrompt } from '@/lib/learning';
import type { PersistedAppState } from '@/lib/state';
import type { FlowProgress } from '@/pages/AppShell';
import { cn } from '@/lib/utils';

interface DailyReviewViewProps {
  state: PersistedAppState;
  onRecordReview: (card: any, pickedTone: number, isCorrect: boolean) => void;
  onFinishSession: () => void;
  onGoHub: () => void;
  onProgressChange?: (p: FlowProgress) => void;
}

const TONE_OPTIONS = [1, 2, 3, 4, 5, 7, 8];

export function DailyReviewView({
  state,
  onRecordReview,
  onFinishSession,
  onGoHub,
  onProgressChange,
}: DailyReviewViewProps) {
  const [deck, setDeck] = useState<any[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [hits, setHits] = useState(0);
  const [finished, setFinished] = useState(false);

  const dueQueue = useMemo(() => getDueReviews(state.profile, { nowIso: new Date().toISOString() }), [state.profile]);
  const sessionsDone = state.profile.reviewSessionsCompleted || 0;

  useEffect(() => {
    if (finished) {
      onProgressChange?.({ percent: 100, stepText: 'Done' });
    } else if (deck && deck.length > 0) {
      onProgressChange?.({
        percent: Math.round(((idx + (picked !== null ? 1 : 0)) / deck.length) * 100),
        stepText: `${idx + 1}/${deck.length}`,
      });
    } else {
      onProgressChange?.({ percent: 0, stepText: 'Boba Pot' });
    }
  }, [deck, idx, picked, finished, onProgressChange]);

  function startDueSession() {
    const cards = buildReviewCards(dueQueue.slice(0, 6), datasets);
    setDeck(cards);
    setIdx(0);
    setPicked(null);
    setHits(0);
    setFinished(false);
  }

  function startWarmup() {
    const cards = buildWarmupCards(state.profile, datasets, { limit: 4 });
    setDeck(cards);
    setIdx(0);
    setPicked(null);
    setHits(0);
    setFinished(false);
  }

  const card = deck && deck[idx] ? deck[idx] : null;
  const promptObj = card ? getReviewPrompt(card) : null;
  const promptCopy = typeof promptObj === 'string' ? promptObj : promptObj?.prompt || '';
  const targetSyl = card?.targetSyllable ?? null;
  const surfaceTone = targetSyl?.surfaceTone ?? card?.surfaceTone;
  const targetText = targetSyl?.text || card?.syllable || card?.tailo || '';
  const phraseTailo = card?.tailo || card?.phraseTailo || '';

  function handlePick(tone: number) {
    if (!card) return;
    const firstTry = picked === null;
    setPicked(tone);
    const ok = tone === surfaceTone;
    if (firstTry && ok) setHits((h) => h + 1);
    onRecordReview(
      {
        ...card,
        surfaceTone,
        syllable: targetText,
        phraseTailo,
        sandhiRule: card.sandhiRule ?? card.targetKey ?? targetSyl?.sandhiRule,
      },
      tone,
      ok
    );
  }

  function handleNext() {
    if (!deck) return;
    if (idx < deck.length - 1) {
      setIdx(idx + 1);
      setPicked(null);
    } else {
      onFinishSession();
      setFinished(true);
    }
  }

  if (finished) {
    const total = deck?.length || 4;
    const acc = Math.round((hits / Math.max(1, total)) * 100);
    const sessionsUntilChen = Math.max(0, 3 - (sessionsDone + 1));
    return (
      <div className="flex-1 flex flex-col justify-center px-5 sm:px-6 py-6">
        <SessionCompleteCard
          eyebrow="Dihua Boba Pot, simmered"
          title="Daily review complete"
          subtitle="Every clean tone moved up a review box so it stays natural when you speak aloud."
          leftMetricLabel="Pearls Earned"
          leftMetricValue={`+${3 + hits}`}
          rightMetricLabel="Tone Accuracy"
          rightMetricValue={`${acc}%`}
          extraNote={
            sessionsUntilChen > 0
              ? `${sessionsUntilChen} more daily review session${sessionsUntilChen > 1 ? 's' : ''} to unlock Uncle Chen’s scooter run early.`
              : 'Uncle Chen’s morning scooter run is ready whenever you are.'
          }
          primaryLabel="Back to counter"
          onPrimary={onGoHub}
          secondaryLabel="Run 4-card warm-up"
          onSecondary={startWarmup}
        />
      </div>
    );
  }

  if (!deck) {
    return (
      <div className="flex-1 mx-auto max-w-xl w-full px-5 sm:px-6 py-10 sm:py-16 flex flex-col justify-center gap-7 text-center items-center">
        <p className="font-sans text-xs font-semibold text-[#2D7352] tabular-nums">
          Boba Pot daily review ({sessionsDone} sessions done)
        </p>
        <h1 className="text-4xl sm:text-5xl text-[#182D24]">
          {dueQueue.length > 0 ? `${dueQueue.length} tones ready to simmer` : 'Your Boba Pot is all caught up'}
        </h1>
        <p className="font-serif text-lg text-[#4E665B] leading-relaxed max-w-[42ch]">
          {dueQueue.length > 0
            ? 'Run a quiet 2-minute tone check to keep your sandhi shifts fresh. Everything works visually with sound muted.'
            : 'No tones are overdue right now. Run a quick 4-card warm-up on the shifts you are still practicing.'}
        </p>

        <div className="flex flex-wrap justify-center gap-3 pt-2 font-sans">
          {dueQueue.length > 0 && (
            <button type="button" onClick={startDueSession} className="btn-stamp-dark rounded-full px-6 py-2.5 text-sm font-medium cursor-pointer">
              Start Due Review ({Math.min(6, dueQueue.length)})
            </button>
          )}
          <button
            type="button"
            onClick={startWarmup}
            className={cn(
              'rounded-full px-6 py-2.5 text-sm font-medium cursor-pointer',
              dueQueue.length > 0 ? 'btn-stamp' : 'btn-stamp-dark'
            )}
          >
            Start 4-Card Warm-up
          </button>
        </div>
      </div>
    );
  }

  if (!card) return null;

  const isCorrect = picked !== null && picked === surfaceTone;

  return (
    <div className="flex-1 flex flex-col">
      <div className="flex-1 mx-auto max-w-[920px] w-full px-5 sm:px-6 py-8 sm:py-12 grid grid-cols-1 lg:grid-cols-[232px_minmax(0,1fr)] gap-10 lg:gap-12 items-center">
        <CompanionPostcard
          character="grandma"
          statusLabel={picked === null ? 'Boba Pot' : isCorrect ? 'Spot on!' : 'Try again'}
          align="center"
          reactState={picked === null ? 'idle' : isCorrect ? 'ok' : 'warn'}
          emotion={picked === null ? 'listen' : isCorrect ? 'proud' : 'encourage'}
        />

        <div className="flex flex-col justify-center gap-7 min-w-0">
          <div className="flex items-start gap-3.5">
            <Avatar className="size-11 shrink-0 border border-[#182D24]/30 lg:hidden">
              <AvatarImage src="/assets/avatars/bobamama-2x.webp" alt="Bobamama" className="object-cover" />
              <AvatarFallback className="font-serif bg-[#EAF2EE] text-[#2D7352]">B</AvatarFallback>
            </Avatar>
            <div className="border-l-2 border-[#C87228] pl-4 py-0.5">
              <p className="font-sans text-xs font-semibold text-[#2D7352] tabular-nums">
                Boba Pot, Box {card.box ?? 1}, card {idx + 1} of {deck.length}
              </p>
              <p className="font-serif text-base text-[#4E665B] mt-0.5">
                &ldquo;Keeping {deck.length} tricky tones warm for today&apos;s counter chat.&rdquo;
              </p>
            </div>
          </div>

          <div key={`${idx}-${targetText}-${phraseTailo}`} className="animate-paper-settle flex flex-col items-start gap-6">
            <div className="tile-stage rounded-xl border border-[#182D24]/18 px-5 py-4 w-full flex flex-col items-start gap-2">
              {((phraseTailo && phraseTailo !== targetText) || card.englishGloss) && (
                <p className="font-serif text-sm text-[#4E665B]">
                  {phraseTailo && phraseTailo !== targetText
                    ? card.englishGloss
                      ? `${phraseTailo} (${card.englishGloss})`
                      : phraseTailo
                    : card.englishGloss}
                </p>
              )}
              <h1 className="font-serif text-4xl sm:text-5xl font-medium tracking-tight text-[#182D24]">{targetText}</h1>
              <p className="font-serif text-lg text-[#4E665B] max-w-[44ch] leading-relaxed">{promptCopy}</p>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-1 font-sans">
              {TONE_OPTIONS.map((t) => {
                const selected = picked === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => handlePick(t)}
                    className={cn(
                      'btn-stamp rounded-full px-4 py-2 font-mono text-sm tabular-nums cursor-pointer',
                      selected && 'bg-[#182D24]! text-[#F6F8F7]! border-[#182D24]! shadow-[0_2px_0_#C87228]!'
                    )}
                  >
                    Tone {t}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <FocusedActionFooter
        tone={picked === null ? 'neutral' : isCorrect ? 'ok' : 'warn'}
        title={
          picked === null
            ? undefined
            : isCorrect
              ? `Spot on. Tone ${surfaceTone}.`
              : `Close. Target is Tone ${surfaceTone}.`
        }
        body={
          picked === null
            ? undefined
            : phraseTailo
              ? `In "${phraseTailo}", "${targetText}" surfaces as Tone ${surfaceTone}.`
              : `Expected surface Tone ${surfaceTone}.`
        }
        primaryLabel={idx === deck.length - 1 ? 'Finish session' : 'Next card'}
        primaryDisabled={picked === null}
        onPrimary={handleNext}
      />
    </div>
  );
}
