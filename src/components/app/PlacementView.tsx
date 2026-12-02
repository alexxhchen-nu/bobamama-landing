import { useEffect, useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { CompanionPostcard, FocusedActionFooter, SessionCompleteCard } from '@/components/app/FocusedFlowChrome';
import { datasets, getNextPlacementItem, evaluatePlacement } from '@/lib/learning';
import type { PersistedAppState } from '@/lib/state';
import type { FlowProgress } from '@/pages/AppShell';
import { cn } from '@/lib/utils';

interface PlacementViewProps {
  state: PersistedAppState;
  onCompletePlacement: (answers: Record<string, string>, result: any) => void;
  onStartChapter1: () => void;
  onGoHub: () => void;
  onProgressChange?: (p: FlowProgress) => void;
}

export function PlacementView({
  state,
  onCompletePlacement,
  onStartChapter1,
  onGoHub,
  onProgressChange,
}: PlacementViewProps) {
  const [answers, setAnswers] = useState<Record<string, string>>(state.placementAnswers || {});
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
  const [result, setResult] = useState<any | null>(state.placementResult || null);

  const nextItem: any = result ? null : getNextPlacementItem(answers, datasets.placementData);
  const answeredCount = Object.keys(answers).length;
  const totalItems = datasets.placementData.items.filter((it: any) => it.required !== false || it.skipRuleId).length;
  const pct = result ? 100 : Math.round((answeredCount / Math.max(1, totalItems)) * 100);

  useEffect(() => {
    onProgressChange?.({
      percent: pct,
      stepText: result ? 'Done' : `${Math.min(answeredCount + 1, totalItems)}/${totalItems}`,
    });
  }, [pct, result, answeredCount, totalItems, onProgressChange]);

  function handleContinue() {
    if (!nextItem || !selectedOpt) return;
    const updated = { ...answers, [nextItem.id]: selectedOpt };
    setAnswers(updated);
    setSelectedOpt(null);
    const upcoming = getNextPlacementItem(updated, datasets.placementData);
    if (!upcoming) {
      const scored = evaluatePlacement(updated, datasets.placementData);
      const normalized = {
        ...scored,
        tierId: scored.tier,
        label: scored.tierName,
        score: scored.listeningScore,
        maxScore: 100,
      };
      setResult(normalized);
      onCompletePlacement(updated, normalized);
    }
  }

  function handleRetake() {
    setAnswers({});
    setSelectedOpt(null);
    setResult(null);
  }

  if (result) {
    return (
      <div className="flex-1 flex flex-col justify-center px-5 sm:px-6 py-6">
        <SessionCompleteCard
          eyebrow="Heritage Ear Check Complete"
          title={`${result.tierId} · ${result.label}`}
          subtitle={result.description || 'Your Chapter 1 scaffolding has been gently tuned to what your ear already knows.'}
          leftMetricLabel="Pearls Earned"
          leftMetricValue="+3"
          rightMetricLabel="Ear Score"
          rightMetricValue={`${result.score} / ${result.maxScore}`}
          extraNote={`Scaffolding set: Tâi-lô ${result.scaffolding?.showTailoByDefault ? 'on' : 'toggleable'} · Sandhi arrows ${result.scaffolding?.showSandhiArrows ? 'on' : 'on demand'} · Hanzi ${result.scaffolding?.showHanziByDefault ? 'on' : 'off'}.`}
          primaryLabel="Start Chapter 1"
          onPrimary={onStartChapter1}
          secondaryLabel="Retake check"
          onSecondary={handleRetake}
        />
      </div>
    );
  }

  if (!nextItem) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <button type="button" onClick={onGoHub} className="btn-stamp rounded-full px-5 py-2 font-sans text-sm">
          Back to counter
        </button>
      </div>
    );
  }

  const remaining = Math.max(1, totalItems - answeredCount);

  return (
    <div className="flex-1 flex flex-col">
      <div className="flex-1 mx-auto max-w-[920px] w-full px-5 sm:px-6 py-8 sm:py-12 grid grid-cols-1 lg:grid-cols-[232px_minmax(0,1fr)] gap-10 lg:gap-12 items-center">
        <CompanionPostcard
          character="grandma"
          statusLabel={selectedOpt ? 'Listening' : 'Ear Check'}
          align="center"
          reactState={selectedOpt ? 'ok' : 'idle'}
        />

        <div className="flex flex-col justify-center gap-7 min-w-0">
          {/* Speaker bubble (compact avatar on mobile, clean quote on desktop) */}
          <div className="flex items-start gap-3.5">
            <Avatar className="size-11 shrink-0 border border-[#241912]/40 lg:hidden">
              <AvatarImage src="/assets/avatars/bobamama-2x.webp" alt="Bobamama" className="object-cover" />
              <AvatarFallback className="font-serif bg-[#F9F1DB] text-[#2775B6]">B</AvatarFallback>
            </Avatar>
            <div className="border-l-2 border-[#2775B6] pl-4 py-0.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#2775B6] tabular-nums">
                Bobamama · {remaining === 1 ? 'Last quick check' : `${remaining} quick checks left`}
              </p>
              <p className="font-serif italic text-base text-[#6E5643] mt-0.5">
                &ldquo;No trick questions — just tell me what sounds familiar to your ear.&rdquo;
              </p>
            </div>
          </div>

          {/* Single focused question */}
          <div key={nextItem.id} className="animate-paper-settle flex flex-col gap-5">
            <h1 className="text-3xl sm:text-[2.45rem] leading-[1.14] text-[#241912]">{nextItem.promptEn}</h1>

            {(nextItem.spokenTailo || nextItem.tailoPrompt) && (
              <div className="rounded-xl border border-dashed border-[#2775B6]/45 bg-[#F9F1DB]/85 px-5 py-4 font-serif text-2xl sm:text-[1.75rem] tracking-[-0.01em] text-[#241912]">
                {nextItem.spokenTailo || nextItem.tailoPrompt}
              </div>
            )}

            {Array.isArray(nextItem.spokenPair) && nextItem.spokenPair.length > 0 && (
              <div className="flex flex-wrap gap-3">
                {nextItem.spokenPair.map((phrase: string, idx: number) => (
                  <div
                    key={phrase}
                    className="rounded-xl border border-dashed border-[#2775B6]/45 bg-[#F9F1DB]/85 px-4 py-3 font-serif text-xl sm:text-2xl text-[#241912]"
                  >
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#2775B6] mr-2">
                      {idx === 0 ? 'A' : 'B'}
                    </span>
                    {phrase}
                  </div>
                ))}
              </div>
            )}

            <div className="grid gap-3 pt-1 font-sans">
              {(nextItem.options || []).map((opt: any, i: number) => {
                const active = selectedOpt === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedOpt(opt.id)}
                    className={cn(
                      'w-full rounded-xl border px-5 py-3.5 text-left flex items-center gap-3.5 transition-[transform,box-shadow,background-color,border-color] duration-150 active:scale-[0.985] cursor-pointer',
                      active
                        ? 'bg-[#241912] text-[#FCF9F2] border-[#241912] shadow-[0_2px_0_#2775B6] -translate-y-0.5'
                        : 'bg-white text-[#241912] border-[#5D3D21]/25 hover:bg-[#F9F1DB]/75 hover:border-[#2775B6]'
                    )}
                  >
                    <span
                      className={cn(
                        'font-mono text-xs tabular-nums size-6 rounded-full inline-flex items-center justify-center shrink-0 border',
                        active ? 'border-[#FCF9F2]/40 text-[#FCF9F2]' : 'border-[#5D3D21]/25 text-[#6E5643]'
                      )}
                    >
                      {i + 1}
                    </span>
                    <span className="font-serif text-base sm:text-lg leading-snug">{opt.label || opt.textEn}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <FocusedActionFooter
        tone={selectedOpt ? 'ok' : 'neutral'}
        title={selectedOpt ? 'Choice locked in.' : undefined}
        body={selectedOpt ? 'Continue to tune your Chapter 1 starting hints.' : undefined}
        primaryLabel={answeredCount + 1 >= totalItems ? 'See my level' : 'Continue'}
        primaryDisabled={!selectedOpt}
        onPrimary={handleContinue}
      />
    </div>
  );
}
