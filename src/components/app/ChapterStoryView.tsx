import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Lock, Sparkles } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { ResponsivePicture } from '@/components/ResponsivePicture';
import {
  CHAPTER_META,
  TONE_PITCH_PATHS,
  datasets,
  getChapterDataset,
  resolveFeedback,
  type ChapterId,
} from '@/lib/learning';
import type { PersistedAppState } from '@/lib/state';
import { cn } from '@/lib/utils';

interface ChapterStoryViewProps {
  chapterId: ChapterId;
  state: PersistedAppState;
  onSelectChapter: (id: ChapterId) => void;
  onRecordTurnAttempt: (chapterId: ChapterId, turnId: string, targetSyl: any, pickedTone: number, isCorrect: boolean) => void;
  onCompleteChapter: (chapterId: ChapterId, accuracy: number) => void;
  onGoHub: () => void;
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
  onSelectChapter,
  onRecordTurnAttempt,
  onCompleteChapter,
  onGoHub,
}: ChapterStoryViewProps) {
  const [turnIdx, setTurnIdx] = useState(0);
  const [showTailo, setShowTailo] = useState(true);
  const [showSandhi, setShowSandhi] = useState(true);
  const [showHanzi, setShowHanzi] = useState(false);
  const [pickedTone, setPickedTone] = useState<number | null>(null);
  const [answeredTurns, setAnsweredTurns] = useState<Record<string, boolean>>({});
  const [showRecap, setShowRecap] = useState(false);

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
                ? `Citation Tone ${targetSyl.citationTone} shifts to Tone ${targetSyl.surfaceTone} before the next syllable — spot on.`
                : `Tone ${targetSyl.surfaceTone} holds steady in this position — warm and clear!`,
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
            };
          })()
      : null;

  const pitchInfo = pickedTone ? TONE_PITCH_PATHS[pickedTone] : targetSyl && hasAnsweredCurrent ? TONE_PITCH_PATHS[targetSyl.surfaceTone] : null;
  const letterMap: Record<string, string> = { grandma: 'B', auntie: 'L', driver: 'C', aming: 'A', learner: 'Y' };
  const roleMap: Record<string, string> = {
    grandma: 'Stall owner',
    auntie: 'Snack lane neighbor',
    driver: 'Scooter delivery neighbor',
    aming: 'Regular customer',
    learner: 'Your turn to speak',
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2">
        {(['ch1', 'ch2', 'ch3'] as ChapterId[]).map((id) => {
          const m = CHAPTER_META[id];
          const locked = Boolean(m.unlockKey && !unlocks[m.unlockKey]?.unlocked);
          const active = id === chapterId;
          return (
            <Button
              key={id}
              size="sm"
              variant={active ? 'default' : 'outline'}
              className="rounded-full"
              onClick={() => switchChapter(id)}
            >
              {locked && <Lock data-icon="inline-start" />}
              {m.shortLabel}
            </Button>
          );
        })}
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-3xl sm:text-4xl">{chData.titleEn}</h1>
          <p className="text-muted-foreground mt-1">{meta.subtitle}</p>
        </div>

        {!isLocked && (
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
            <ToggleGroupItem value="tailo" variant="outline" className="rounded-full text-xs px-3 h-8 bg-card">
              Tâi-lô
            </ToggleGroupItem>
            <ToggleGroupItem value="sandhi" variant="outline" className="rounded-full text-xs px-3 h-8 bg-card">
              Sandhi arrows
            </ToggleGroupItem>
            <ToggleGroupItem value="hanzi" variant="outline" className="rounded-full text-xs px-3 h-8 bg-card">
              Hanzi
            </ToggleGroupItem>
          </ToggleGroup>
        )}
      </div>

      {isLocked ? (
        <Card className="max-w-2xl shadow-md">
          <CardHeader>
            <Badge variant="secondary" className="w-fit font-mono gap-1.5">
              <Lock className="size-3" />
              Chapter Locked
            </Badge>
            <CardTitle className="text-2xl mt-2">{meta.lockedTitle}</CardTitle>
            <CardDescription className="text-base">{meta.lockedCopy}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button className="rounded-full" onClick={() => switchChapter(chapterId === 'ch3' && unlocks.auntie?.unlocked ? 'ch2' : 'ch1')}>
              Go to {chapterId === 'ch3' && unlocks.auntie?.unlocked ? 'Chapter 2' : 'Chapter 1'}
            </Button>
            <Button variant="outline" className="rounded-full" onClick={onGoHub}>
              Back to Shop Hub
            </Button>
          </CardContent>
        </Card>
      ) : showRecap ? (
        <Card className="max-w-2xl shadow-md">
          <CardHeader>
            <Badge variant="secondary" className="w-fit font-mono">
              Chapter Complete
            </Badge>
            <CardTitle className="text-3xl mt-1">{meta.recapTitle}</CardTitle>
            <CardDescription className="text-base">
              You finished all {dialogue.length} turns in {chData.titleEn}. Your Boba Pot has queued today&apos;s key sandhi patterns for review.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            {chapterId === 'ch1' && (
              <Button className="rounded-full" onClick={() => switchChapter('ch2')}>
                Continue to Chapter 2 · Auntie Lin
                <ArrowRight data-icon="inline-end" />
              </Button>
            )}
            {chapterId === 'ch2' && (
              <Button className="rounded-full" onClick={() => switchChapter('ch3')}>
                Continue to Chapter 3 · Uncle Chen
                <ArrowRight data-icon="inline-end" />
              </Button>
            )}
            <Button variant="outline" className="rounded-full" onClick={() => goToTurn(0)}>
              Replay chapter
            </Button>
            <Button variant="ghost" className="rounded-full" onClick={onGoHub}>
              Back to Shop Hub
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_0.65fr] gap-6 items-start">
          <div className="flex flex-col gap-4 min-w-0">
            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="font-mono shrink-0">
                Turn {turn.turn} / {dialogue.length}
              </Badge>
              <Progress value={Math.round((turn.turn / dialogue.length) * 100)} className="h-2.5 flex-1" />
            </div>

            <Card className="shadow-md">
              <CardHeader className="gap-3">
                <div className="flex items-center gap-3 flex-wrap">
                  <Avatar className="size-10 border border-border">
                    {turn.speaker === 'grandma' && (
                      <AvatarImage src="/assets/avatars/bobamama-2x.webp" alt="Bobamama" className="object-cover" />
                    )}
                    <AvatarFallback className="font-serif bg-secondary text-secondary-foreground">
                      {letterMap[turn.speaker] || 'B'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-foreground">{turn.speakerName}</p>
                    <p className="text-xs text-muted-foreground">{roleMap[turn.speaker] || ''}</p>
                  </div>
                </div>

                <p className="font-serif text-2xl sm:text-3xl text-foreground leading-snug">
                  {showTailo ? turn.tailo : 'Listen & focus on pitch shape — toggle Tâi-lô to peek'}
                </p>
                {showHanzi && turn.hanziRef && <p className="text-lg text-muted-foreground">{turn.hanziRef}</p>}
                <p className="text-sm text-muted-foreground">{turn.englishGloss}</p>
              </CardHeader>

              <CardContent className="flex flex-wrap gap-2">
                {(turn.syllables || []).map((syl: any, i: number) => {
                  const isTarget = isLearnerTurn && targetSyl && syl === targetSyl;
                  const hideSpoiler = isTarget && !hasAnsweredCurrent && pickedTone === null;
                  const shifted = syl.surfaceTone !== syl.citationTone && syl.sandhiRule !== 'neutral';
                  return (
                    <div
                      key={`${syl.text}-${i}`}
                      className={cn(
                        'inline-flex flex-col items-center rounded-xl border px-3 py-2 min-w-[58px]',
                        isTarget
                          ? 'bg-secondary border-primary ring-2 ring-primary/15'
                          : shifted
                            ? 'bg-secondary/50 border-primary/35'
                            : 'bg-background border-border'
                      )}
                    >
                      <span className="font-semibold text-sm text-foreground">{syl.text}</span>
                      <span className="font-mono text-[11px] text-primary">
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
              </CardContent>
            </Card>

            {isLearnerTurn && targetSyl && (
              <Card className="bg-gradient-to-b from-[#EDF3F0] to-[#E5EEE9] border-[#C8D8D0] shadow-md">
                <CardHeader className="text-center items-center gap-1">
                  <Badge variant="secondary" className="font-mono uppercase tracking-wider">
                    Your Turn · Pick the Surface Tone
                  </Badge>
                  <CardTitle className="text-3xl font-serif">{targetSyl.text}</CardTitle>
                  <CardDescription>
                    Citation Tone {targetSyl.citationTone} — what tone does it sound like inside this phrase?
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <div className="mx-auto w-full max-w-sm rounded-xl border bg-card p-2.5">
                    <svg viewBox="0 0 240 96" className="w-full h-auto" role="img" aria-label="Tone pitch contour">
                      <line x1="20" y1="22" x2="220" y2="22" stroke="rgba(23,35,30,0.10)" strokeDasharray="4 4" />
                      <line x1="20" y1="48" x2="220" y2="48" stroke="rgba(23,35,30,0.10)" strokeDasharray="4 4" />
                      <line x1="20" y1="74" x2="220" y2="74" stroke="rgba(23,35,30,0.10)" strokeDasharray="4 4" />
                      <path
                        d={pitchInfo ? pitchInfo.d : 'M 24 48 L 216 48'}
                        fill="none"
                        stroke={feedback ? (feedback.ok ? '#2D7352' : '#B3392F') : '#86BFA3'}
                        strokeWidth="5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>

                  <div className="flex flex-wrap justify-center gap-2">
                    {TONE_OPTIONS.map((t) => (
                      <Button
                        key={t}
                        size="sm"
                        variant={pickedTone === t ? 'default' : 'outline'}
                        className="rounded-full font-mono bg-card data-[selected=true]:bg-primary"
                        onClick={() => handlePickTone(t)}
                      >
                        Tone {t}
                      </Button>
                    ))}
                  </div>

                  <Alert
                    className={
                      !feedback
                        ? 'bg-card'
                        : feedback.ok
                          ? 'bg-secondary border-primary text-secondary-foreground'
                          : 'bg-[#FDF0F2] border-[#D46A7A] text-[#7A1F18]'
                    }
                  >
                    {feedback?.ok ? <CheckCircle2 className="size-4" /> : <Sparkles className="size-4" />}
                    <AlertTitle>{feedback ? feedback.title : 'Pick the tone Bobamama expects.'}</AlertTitle>
                    <AlertDescription>
                      {feedback ? feedback.body : 'Non-final syllables follow the tone sandhi circle (1→7→3→2→1, 5→7).'}
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            )}

            <div className="flex items-center justify-between gap-3">
              <Button variant="outline" className="rounded-full" disabled={safeIdx === 0} onClick={() => goToTurn(safeIdx - 1)}>
                <ArrowLeft data-icon="inline-start" />
                Previous
              </Button>
              <Button className="rounded-full" onClick={handleNext}>
                {safeIdx === dialogue.length - 1 ? meta.finishLabel : 'Next line'}
                <ArrowRight data-icon="inline-end" />
              </Button>
            </div>
          </div>

          <aside className="min-w-0">
            <Card className="shadow-sm">
              <CardContent className="pt-5 flex flex-col gap-4">
                <div className="overflow-hidden rounded-xl border bg-muted">
                  <ResponsivePicture
                    assetId={meta.sceneAssetId}
                    alt={meta.sceneAlt}
                    sizes="(max-width: 1024px) 100vw, 420px"
                    className="w-full h-auto block"
                  />
                </div>
                <h3 className="text-lg">{meta.checklistTitle}</h3>
                <ul className="flex flex-col gap-1.5 list-none p-0 m-0">
                  {dialogue.map((d: any, idx: number) => {
                    const isActive = idx === safeIdx;
                    const isDone = doneSet.has(d.id) || Boolean(answeredTurns[`${chapterId}:${d.id}`]);
                    return (
                      <li key={d.id}>
                        <button
                          type="button"
                          onClick={() => goToTurn(idx)}
                          className={cn(
                            'w-full text-left text-xs rounded-lg border px-3 py-2 transition-colors cursor-pointer',
                            isActive
                              ? 'bg-primary text-primary-foreground border-primary font-semibold'
                              : isDone
                                ? 'bg-secondary/70 border-primary/30 text-secondary-foreground font-medium'
                                : 'bg-background border-border text-muted-foreground hover:bg-secondary/50'
                          )}
                        >
                          {d.turn}. {d.speakerName}: {d.englishGloss}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </CardContent>
            </Card>
          </aside>
        </div>
      )}
    </div>
  );
}
