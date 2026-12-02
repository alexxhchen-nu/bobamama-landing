import { useMemo, useState } from 'react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { buildReviewCards, buildWarmupCards, datasets, getDueReviews, getReviewPrompt } from '@/lib/learning';
import type { PersistedAppState } from '@/lib/state';

interface DailyReviewViewProps {
  state: PersistedAppState;
  onRecordReview: (card: any, pickedTone: number, isCorrect: boolean) => void;
  onFinishSession: () => void;
}

const TONE_OPTIONS = [1, 2, 3, 4, 5, 7, 8];

export function DailyReviewView({ state, onRecordReview, onFinishSession }: DailyReviewViewProps) {
  const [deck, setDeck] = useState<any[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  const dueQueue = useMemo(() => getDueReviews(state.profile, { nowIso: new Date().toISOString() }), [state.profile]);
  const sessionsDone = state.profile.reviewSessionsCompleted || 0;

  function startDueSession() {
    const cards = buildReviewCards(dueQueue.slice(0, 6), datasets);
    setDeck(cards);
    setIdx(0);
    setPicked(null);
    setFinished(false);
  }

  function startWarmup() {
    const cards = buildWarmupCards(state.profile, datasets, { limit: 4 });
    setDeck(cards);
    setIdx(0);
    setPicked(null);
    setFinished(false);
  }

  const card = deck && deck[idx] ? deck[idx] : null;
  const promptObj = card ? getReviewPrompt(card) : null;
  const promptCopy = typeof promptObj === 'string' ? promptObj : promptObj?.prompt || '';

  function handlePick(tone: number) {
    if (!card) return;
    setPicked(tone);
    const ok = tone === card.surfaceTone;
    onRecordReview(card, tone, ok);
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

  return (
    <div className="flex flex-col gap-6 max-w-3xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl">Boba Pot Daily Review</h1>
          <p className="text-muted-foreground mt-1">
            Quick 2-minute tone tune-up powered by 5-box Leitner spaced repetition. Works 100% visually with sound muted.
          </p>
        </div>
        <Badge variant="secondary" className="font-mono w-fit">
          {sessionsDone} sessions done
        </Badge>
      </div>

      {finished ? (
        <Card className="shadow-md">
          <CardHeader>
            <Badge variant="secondary" className="w-fit font-mono">
              Pot Simmered
            </Badge>
            <CardTitle className="text-2xl">Review session complete!</CardTitle>
            <CardDescription>
              Every correct card moved up a Leitner box. Complete 3 review sessions to unlock Uncle Chen even before finishing Chapter 2.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button className="rounded-full" onClick={startWarmup}>
              Run another 4-card warm-up
            </Button>
            <Button variant="outline" className="rounded-full" onClick={() => { setDeck(null); setFinished(false); }}>
              Back to Boba Pot overview
            </Button>
          </CardContent>
        </Card>
      ) : !deck ? (
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="text-2xl">
              {dueQueue.length > 0 ? `${dueQueue.length} tones ready for review` : 'Your Boba Pot is all caught up'}
            </CardTitle>
            <CardDescription>
              {dueQueue.length > 0
                ? 'Practice your due cards now to promote them up the 5-box Leitner schedule.'
                : 'No cards are overdue right now — run a 4-item warm-up deck targeting your lowest-EMA sandhi rules.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            {dueQueue.length > 0 && (
              <Button className="rounded-full" onClick={startDueSession}>
                Start Due Review ({Math.min(6, dueQueue.length)})
              </Button>
            )}
            <Button variant={dueQueue.length > 0 ? 'outline' : 'default'} className="rounded-full" onClick={startWarmup}>
              Start 4-Card Warm-up
            </Button>
          </CardContent>
        </Card>
      ) : card ? (
        <Card className="bg-gradient-to-b from-[#EDF3F0] to-[#E5EEE9] border-[#C8D8D0] shadow-md">
          <CardHeader className="gap-3">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <Badge variant="secondary" className="font-mono">
                Card {idx + 1} / {deck.length}
              </Badge>
              <Progress value={Math.round(((idx + 1) / deck.length) * 100)} className="h-2.5 flex-1 min-w-[120px]" />
              <Badge variant="outline" className="font-mono bg-card">
                Box {card.box ?? 1}
              </Badge>
            </div>
            <CardTitle className="text-3xl font-serif text-center pt-2">{card.syllable || card.tailo}</CardTitle>
            <CardDescription className="text-center text-base">{promptCopy}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-wrap justify-center gap-2">
              {TONE_OPTIONS.map((t) => (
                <Button
                  key={t}
                  size="sm"
                  variant={picked === t ? 'default' : 'outline'}
                  className="rounded-full font-mono bg-card"
                  onClick={() => handlePick(t)}
                >
                  Tone {t}
                </Button>
              ))}
            </div>

            {picked !== null && (
              <Alert
                className={
                  picked === card.surfaceTone
                    ? 'bg-secondary border-primary text-secondary-foreground'
                    : 'bg-[#FDF0F2] border-[#D46A7A] text-[#7A1F18]'
                }
              >
                {picked === card.surfaceTone ? <CheckCircle2 className="size-4" /> : <Sparkles className="size-4" />}
                <AlertTitle>
                  {picked === card.surfaceTone ? `Spot on — Tone ${card.surfaceTone}!` : `Close — target is Tone ${card.surfaceTone}`}
                </AlertTitle>
                <AlertDescription>
                  {card.phraseTailo ? `In "${card.phraseTailo}", this syllable surfaces as Tone ${card.surfaceTone}.` : `Expected surface Tone ${card.surfaceTone}.`}
                </AlertDescription>
              </Alert>
            )}

            <div className="flex justify-end">
              <Button className="rounded-full" disabled={picked === null} onClick={handleNext}>
                {idx === deck.length - 1 ? 'Finish Session' : 'Next Card'}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
