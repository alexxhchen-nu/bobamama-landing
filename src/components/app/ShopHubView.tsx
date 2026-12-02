import { useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ResponsivePicture } from '@/components/ResponsivePicture';
import { datasets, getDueReviews } from '@/lib/learning';
import type { PersistedAppState } from '@/lib/state';
import { cn } from '@/lib/utils';

interface ShopHubViewProps {
  state: PersistedAppState;
  onNavigateView: (view: 'placement' | 'chapter1' | 'chapter2' | 'chapter3' | 'review' | 'lab') => void;
  onAddPearl: () => void;
  onReset: () => void;
}

const HUB_CAST = [
  {
    id: 'grandma',
    name: 'Bobamama',
    letter: 'B',
    alwaysOpen: true,
    avatarSrc: '/assets/avatars/bobamama-2x.webp',
    lines: [
      'Ji̍p-lâi tsē! Come sit at the counter. Take the quick ear check or jump straight into Chapter 1.',
      'Your tones get sharper every time you say a whole phrase out loud — no rushing.',
    ],
  },
  {
    id: 'learner',
    name: 'A-Ming',
    letter: 'A',
    alwaysOpen: true,
    lines: [
      'I started by just recognizing grandma’s words. Two chapters in, I ordered my own drink!',
      'Try the Sandhi Lab if you ever wonder why a tone suddenly changes mid-phrase.',
    ],
  },
  {
    id: 'auntie',
    name: 'Auntie Lin',
    letter: 'L',
    unlockKey: 'auntie' as const,
    lockedImg: '/assets/avatars/auntie-lin-locked.svg',
    lockedHint: 'Finish Chapter 1 at Bobamama’s stall (75%+ accuracy) to open Auntie Lin’s douhua lane!',
    lines: [
      'Lâi tsia̍h tāu-hue! Pull up a stool — fresh warm tofu pudding with peanuts and pearls.',
    ],
  },
  {
    id: 'driver',
    name: 'Uncle Chen',
    letter: 'C',
    unlockKey: 'driver' as const,
    lockedImg: '/assets/avatars/uncle-chen-locked.svg',
    lockedHint: 'Complete Chapter 2 (or 3 daily SRS reviews) to ride along on Uncle Chen’s morning scooter run!',
    lines: [
      'Two iced boba teas ready to roll! Let’s practice natural alley banter on the scooter run.',
    ],
  },
];

export function ShopHubView({ state, onNavigateView, onAddPearl, onReset }: ShopHubViewProps) {
  const [selectedCast, setSelectedCast] = useState('grandma');
  const [lineIdx, setLineIdx] = useState<Record<string, number>>({});

  const unlocks = state.profile.unlocks || {};
  const auntieOpen = Boolean(unlocks.auntie?.unlocked);
  const driverOpen = Boolean(unlocks.driver?.unlocked);
  const openCount = 2 + (auntieOpen ? 1 : 0) + (driverOpen ? 1 : 0);

  const ch1Done = state.completedTurnsByChapter.ch1.length;
  const ch1Total = datasets.chapter1Data.dialogue.length;
  const ch2Done = state.completedTurnsByChapter.ch2.length;
  const ch2Total = datasets.chapter2Data.dialogue.length;
  const dueItems = getDueReviews(state.profile, { nowIso: new Date().toISOString() });

  const activeMember = HUB_CAST.find((c) => c.id === selectedCast) ?? HUB_CAST[0];
  const activeUnlocked = activeMember.alwaysOpen || Boolean(activeMember.unlockKey && unlocks[activeMember.unlockKey]?.unlocked);
  const bubbleLine = activeUnlocked
    ? activeMember.lines[(lineIdx[activeMember.id] ?? 0) % activeMember.lines.length]
    : activeMember.lockedHint;

  const primaryAction = !state.placementResult
    ? { label: 'Take Heritage Ear Check', view: 'placement' as const }
    : !auntieOpen
      ? { label: ch1Done > 0 ? 'Continue Chapter 1' : 'Play Chapter 1', view: 'chapter1' as const }
      : !driverOpen
        ? { label: 'Play Chapter 2 · Auntie Lin', view: 'chapter2' as const }
        : { label: 'Play Chapter 3 · Uncle Chen', view: 'chapter3' as const };

  const sandhiEntries = Object.entries(state.profile.sandhiStats || {}).slice(0, 4) as [string, { ema?: number; attempts?: number }][];

  return (
    <div className="flex flex-col gap-6">
      <Card className="p-5 sm:p-6 shadow-md">
        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-6 items-center">
          <div className="flex flex-col gap-4 min-w-0">
            <h1 className="text-3xl sm:text-4xl leading-tight">Welcome back to grandma&apos;s stall</h1>
            <p className="text-muted-foreground leading-relaxed">
              Start with a 2-minute ear check, pull up a stool for Chapter 1, or unlock Auntie Lin&apos;s snack lane next door.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <Button className="rounded-full" onClick={() => onNavigateView(primaryAction.view)}>
                {primaryAction.label}
                <ArrowRight data-icon="inline-end" />
              </Button>
              <Button variant="outline" className="rounded-full" onClick={() => onNavigateView('chapter1')}>
                Play Chapter 1
              </Button>
              <Button
                variant="outline"
                className="rounded-full"
                onClick={() => onNavigateView(auntieOpen ? 'chapter2' : 'chapter2')}
              >
                {auntieOpen ? 'Chapter 2 · Open' : 'Chapter 2 (Locked)'}
              </Button>
              <Button variant="outline" className="rounded-full" onClick={() => onNavigateView('review')}>
                Daily Review{dueItems.length > 0 ? ` (${dueItems.length})` : ''}
              </Button>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border bg-muted">
            <ResponsivePicture
              assetId="bobamama-characters"
              alt="First-person view across the sunlit wooden boba counter as Grandma Bobamama hands you a fresh glass of pearl milk tea while the orange tabby cat naps by the window"
              sizes="(max-width: 1024px) 100vw, 560px"
              priority
              className="w-full h-auto block"
            />
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-6">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between gap-3 flex-wrap">
            <CardTitle className="text-2xl">People at the counter</CardTitle>
            <Badge variant="secondary" className="font-mono">
              {openCount} / 4 open
            </Badge>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="group" aria-label="Shop characters">
              {HUB_CAST.map((c) => {
                const isOpen = c.alwaysOpen || Boolean(c.unlockKey && unlocks[c.unlockKey]?.unlocked);
                const isSelected = selectedCast === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedCast(c.id);
                      if (isOpen) {
                        setLineIdx((prev) => ({ ...prev, [c.id]: ((prev[c.id] ?? 0) + 1) % c.lines.length }));
                        onAddPearl();
                      }
                    }}
                    className={cn(
                      'relative flex items-center gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer min-w-0',
                      isOpen
                        ? isSelected
                          ? 'bg-secondary border-primary'
                          : 'bg-background hover:bg-secondary/60 border-border'
                        : 'bg-muted/70 border-border/80'
                    )}
                  >
                    <Avatar className="size-10 shrink-0 border border-border">
                      {isOpen && c.avatarSrc ? (
                        <AvatarImage src={c.avatarSrc} alt={c.name} className="object-cover" />
                      ) : !isOpen && c.lockedImg ? (
                        <AvatarImage src={c.lockedImg} alt="" className="object-cover" />
                      ) : null}
                      <AvatarFallback className="font-serif bg-secondary text-secondary-foreground">
                        {c.letter}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col min-w-0">
                      <span className="font-semibold text-sm text-foreground truncate">{c.name}</span>
                      <span className={cn('text-xs font-medium', isOpen ? 'text-primary' : 'text-muted-foreground')}>
                        {isOpen ? 'Open' : 'Locked'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl border border-l-4 border-l-primary bg-muted/60 p-4 flex flex-col gap-2">
              <strong className="text-sm font-semibold text-foreground">{activeMember.name}</strong>
              <p className="text-sm text-muted-foreground leading-relaxed">{bubbleLine}</p>
              {activeMember.id === 'auntie' && auntieOpen && (
                <div className="pt-1">
                  <Button size="sm" className="rounded-full" onClick={() => onNavigateView('chapter2')}>
                    Visit Auntie Lin&apos;s Snack Lane
                    <ArrowRight data-icon="inline-end" />
                  </Button>
                </div>
              )}
              {activeMember.id === 'driver' && driverOpen && (
                <div className="pt-1">
                  <Button size="sm" className="rounded-full" onClick={() => onNavigateView('chapter3')}>
                    Start Uncle Chen&apos;s Scooter Run
                    <ArrowRight data-icon="inline-end" />
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between gap-3 flex-wrap">
            <CardTitle className="text-2xl">Grandma&apos;s tone notebook</CardTitle>
            <Button variant="ghost" size="sm" onClick={onReset} className="text-muted-foreground">
              <RotateCcw data-icon="inline-start" />
              Start over
            </Button>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="rounded-xl border bg-background p-3">
                <span className="text-xs text-muted-foreground block">Ear check</span>
                <strong className="text-sm font-semibold text-foreground">
                  {state.placementResult ? `${state.placementResult.tierId} · ${state.placementResult.label}` : 'Not taken'}
                </strong>
              </div>
              <div className="rounded-xl border bg-background p-3">
                <span className="text-xs text-muted-foreground block">Chapter 1</span>
                <strong className="text-sm font-semibold text-foreground">
                  {ch1Done} / {ch1Total} turns
                </strong>
              </div>
              <div className="rounded-xl border bg-background p-3">
                <span className="text-xs text-muted-foreground block">Chapter 2</span>
                <strong className="text-sm font-semibold text-foreground">
                  {auntieOpen ? `${ch2Done} / ${ch2Total} turns` : 'Locked'}
                </strong>
              </div>
              <button
                type="button"
                onClick={() => onNavigateView('review')}
                className="rounded-xl border bg-background hover:bg-secondary/60 hover:border-primary/40 p-3 text-left transition-colors cursor-pointer"
              >
                <span className="text-xs text-primary font-medium block">Ready to review →</span>
                <strong className="text-sm font-semibold text-foreground">{dueItems.length} items</strong>
              </button>
            </div>

            {sandhiEntries.length > 0 ? (
              <div className="flex flex-col gap-3">
                {sandhiEntries.map(([rule, stat]) => {
                  const pct = Math.round((stat.ema ?? 0.5) * 100);
                  return (
                    <div key={rule} className="flex flex-col gap-1">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="font-mono text-foreground">{rule}</span>
                        <span className="text-muted-foreground">{pct}%</span>
                      </div>
                      <Progress value={pct} className="h-2" />
                    </div>
                  );
                })}
              </div>
            ) : (
              <CardDescription>
                Speak a few lines in Chapter 1 and Bobamama will start tracking which tones and shifts feel natural.
              </CardDescription>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
