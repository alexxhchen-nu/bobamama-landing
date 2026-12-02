import { useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { datasets, getNextPlacementItem, evaluatePlacement } from '@/lib/learning';
import type { PersistedAppState } from '@/lib/state';

interface PlacementViewProps {
  state: PersistedAppState;
  onCompletePlacement: (answers: Record<string, string>, result: any) => void;
  onStartChapter1: () => void;
}

export function PlacementView({ state, onCompletePlacement, onStartChapter1 }: PlacementViewProps) {
  const [answers, setAnswers] = useState<Record<string, string>>(state.placementAnswers || {});
  const [result, setResult] = useState<any | null>(state.placementResult || null);

  const nextItem: any = result ? null : getNextPlacementItem(datasets.placementData, answers);
  const answeredCount = Object.keys(answers).length;
  const totalItems = datasets.placementData.items.length;
  const pct = Math.min(100, Math.round((answeredCount / totalItems) * 100));

  function handleAnswer(itemId: string, optionId: string) {
    const updated = { ...answers, [itemId]: optionId };
    setAnswers(updated);
    const upcoming = getNextPlacementItem(datasets.placementData, updated);
    if (!upcoming) {
      const scored = evaluatePlacement(datasets.placementData, updated);
      setResult(scored);
      onCompletePlacement(updated, scored);
    }
  }

  function handleRetake() {
    setAnswers({});
    setResult(null);
  }

  return (
    <div className="flex flex-col gap-6 max-w-3xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl">Heritage Ear Check</h1>
          <p className="text-muted-foreground mt-1">
            Quick 2-minute check so Bobamama tunes your Tâi-lô, sandhi arrows, and Hanzi scaffolding.
          </p>
        </div>
        <div className="min-w-[180px] flex flex-col gap-1.5">
          <span className="font-mono text-xs text-muted-foreground">
            {result ? 'Completed' : `Question ${Math.min(answeredCount + 1, totalItems)} / ${totalItems}`}
          </span>
          <Progress value={result ? 100 : pct} className="h-2.5" />
        </div>
      </div>

      {result ? (
        <Card className="shadow-md">
          <CardHeader className="flex-row items-center gap-4 flex-wrap">
            <div className="size-16 rounded-full bg-primary text-primary-foreground font-mono text-xl font-semibold flex items-center justify-center shrink-0">
              {result.tierId}
            </div>
            <div className="flex flex-col gap-1 min-w-0">
              <Badge variant="secondary" className="w-fit font-mono">
                Heritage Tier Assigned
              </Badge>
              <CardTitle className="text-2xl">{result.label}</CardTitle>
              <CardDescription>{result.description || 'Chapter 1 scaffolding has been tuned to your ear.'}</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border bg-background p-3">
                <span className="text-xs text-muted-foreground block">Score</span>
                <strong className="text-base font-semibold">
                  {result.score} / {result.maxScore}
                </strong>
              </div>
              <div className="rounded-xl border bg-background p-3">
                <span className="text-xs text-muted-foreground block">Tâi-lô</span>
                <strong className="text-base font-semibold">
                  {result.scaffolding?.showTailoByDefault ? 'Shown' : 'Toggleable'}
                </strong>
              </div>
              <div className="rounded-xl border bg-background p-3">
                <span className="text-xs text-muted-foreground block">Sandhi arrows</span>
                <strong className="text-base font-semibold">
                  {result.scaffolding?.showSandhiArrows ? 'On' : 'On demand'}
                </strong>
              </div>
              <div className="rounded-xl border bg-background p-3">
                <span className="text-xs text-muted-foreground block">Hanzi</span>
                <strong className="text-base font-semibold">
                  {result.scaffolding?.showHanziByDefault ? 'Shown' : 'Off (zero-Hanzi)'}
                </strong>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button className="rounded-full" onClick={onStartChapter1}>
                Start Chapter 1
                <ArrowRight data-icon="inline-end" />
              </Button>
              <Button variant="outline" className="rounded-full" onClick={handleRetake}>
                <RotateCcw data-icon="inline-start" />
                Retake check
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : nextItem ? (
        <Card className="bg-gradient-to-b from-[#EDF3F0] to-[#E5EEE9] border-[#C8D8D0] shadow-md">
          <CardContent className="pt-6">
            <Card className="shadow-xs">
              <CardHeader className="gap-4">
                <div className="flex items-center gap-3">
                  <Avatar className="size-10 border border-border">
                    <AvatarImage src="/assets/avatars/bobamama-2x.webp" alt="Bobamama" className="object-cover" />
                    <AvatarFallback className="font-serif bg-secondary text-secondary-foreground">B</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold text-sm">Bobamama</p>
                    <p className="text-xs text-muted-foreground">Zero-Hanzi visual ear check</p>
                  </div>
                  <Badge variant="secondary" className="ml-auto font-mono">
                    {nextItem.id}
                  </Badge>
                </div>
                <CardTitle className="text-xl sm:text-2xl leading-snug">{nextItem.promptEn}</CardTitle>
                {nextItem.tailoPrompt && (
                  <div className="rounded-xl border border-dashed border-primary/35 bg-muted/60 px-4 py-3 font-serif text-lg text-foreground">
                    {nextItem.tailoPrompt}
                  </div>
                )}
              </CardHeader>
              <CardContent className="grid gap-2.5">
                {nextItem.options.map((opt: any) => (
                  <Button
                    key={opt.id}
                    variant="outline"
                    className="h-auto py-3.5 px-4 justify-start text-left whitespace-normal font-medium hover:bg-secondary hover:border-primary"
                    onClick={() => handleAnswer(nextItem.id, opt.id)}
                  >
                    <CheckCircle2 className="size-4 text-primary shrink-0 mr-2 opacity-60" />
                    <span>{opt.label || opt.textEn}</span>
                  </Button>
                ))}
              </CardContent>
            </Card>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
