import { useCallback, useEffect, useMemo, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FocusedTopBar } from '@/components/app/FocusedFlowChrome';
import { ShopHubView } from '@/components/app/ShopHubView';
import { PlacementView } from '@/components/app/PlacementView';
import { ChapterStoryView } from '@/components/app/ChapterStoryView';
import { DailyReviewView } from '@/components/app/DailyReviewView';
import { SandhiLabView } from '@/components/app/SandhiLabView';
import {
  createSfxEngine,
  evaluateUnlocks,
  recordAttempt,
  type ChapterId,
} from '@/lib/learning';
import { createInitialState, loadPersistedState, savePersistedState, type PersistedAppState } from '@/lib/state';
import { cn } from '@/lib/utils';

type AppTab = 'hub' | 'placement' | 'chapters' | 'review' | 'lab';

export interface FlowProgress {
  percent: number;
  stepText?: string;
}

function parseHashState(): { tab: AppTab; chapter: ChapterId } {
  const hash = window.location.hash.replace(/^#/, '');
  if (hash === 'placement') return { tab: 'placement', chapter: 'ch1' };
  if (hash === 'chapter2') return { tab: 'chapters', chapter: 'ch2' };
  if (hash === 'chapter3') return { tab: 'chapters', chapter: 'ch3' };
  if (hash === 'chapter1' || hash === 'chapters') return { tab: 'chapters', chapter: 'ch1' };
  if (hash === 'review') return { tab: 'review', chapter: 'ch1' };
  if (hash === 'lab') return { tab: 'lab', chapter: 'ch1' };
  return { tab: 'hub', chapter: 'ch1' };
}

function resolveSceneTheme(tab: AppTab, chapter: ChapterId): string {
  if (tab === 'review' || (tab === 'chapters' && chapter === 'ch2')) {
    return 'theme-dihua-brick';
  }
  if (tab === 'placement' || tab === 'lab' || (tab === 'chapters' && chapter === 'ch3')) {
    return 'theme-dadaocheng-porcelain';
  }
  return 'theme-paper-boba';
}

export function AppShell({ onNavigate }: { onNavigate: (path: string) => void }) {
  const initial = parseHashState();
  const [tab, setTab] = useState<AppTab>(initial.tab);
  const [activeChapter, setActiveChapter] = useState<ChapterId>(initial.chapter);
  const [state, setState] = useState<PersistedAppState>(() => loadPersistedState());
  const [muted, setMuted] = useState(false);
  const [flowProgress, setFlowProgress] = useState<FlowProgress>({ percent: 0 });

  const sfx = useMemo(() => createSfxEngine({ muted: false }), []);

  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  useEffect(() => {
    const hashTarget =
      tab === 'chapters' ? (activeChapter === 'ch2' ? '#chapter2' : activeChapter === 'ch3' ? '#chapter3' : '#chapter1') : `#${tab}`;
    if (window.location.hash !== hashTarget) {
      window.history.replaceState(null, '', `${window.location.pathname}${hashTarget}`);
    }
  }, [tab, activeChapter]);

  function toggleMute() {
    const next = !muted;
    setMuted(next);
    sfx.setMuted(next);
  }

  function switchTab(nextTab: AppTab, nextChapter?: ChapterId) {
    const commit = () => {
      if (nextChapter) setActiveChapter(nextChapter);
      setTab(nextTab);
      setFlowProgress({ percent: 0 });
    };
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { finished?: Promise<unknown>; ready?: Promise<unknown> } | void;
    };
    if (typeof doc.startViewTransition === 'function') {
      try {
        const vt = doc.startViewTransition(commit);
        vt?.finished?.catch(() => {});
        vt?.ready?.catch(() => {});
      } catch {
        commit();
      }
    } else {
      commit();
    }
  }

  function handleNavigateView(view: 'placement' | 'chapter1' | 'chapter2' | 'chapter3' | 'review' | 'lab') {
    if (view === 'chapter1' || view === 'chapter2' || view === 'chapter3') {
      switchTab('chapters', view === 'chapter2' ? 'ch2' : view === 'chapter3' ? 'ch3' : 'ch1');
    } else {
      switchTab(view);
    }
  }

  const handleProgress = useCallback((next: FlowProgress) => {
    setFlowProgress((prev) =>
      prev.percent === next.percent && prev.stepText === next.stepText ? prev : next
    );
  }, []);

  function handleCompletePlacement(answers: Record<string, string>, result: any) {
    setState((prev) => ({
      ...prev,
      pearls: prev.pearls + 3,
      placementAnswers: answers,
      placementResult: result,
      profile: { ...prev.profile, placement: result },
    }));
  }

  function handleRecordTurnAttempt(
    chapterId: ChapterId,
    turnId: string,
    targetSyl: any,
    _pickedTone: number,
    isCorrect: boolean
  ) {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const { profile: nextProfile } = recordAttempt(
        prev.profile,
        {
          itemId: `${chapterId}:${turnId}`,
          targetKey: targetSyl.sandhiRule && targetSyl.sandhiRule !== 'final' ? targetSyl.sandhiRule : `T${targetSyl.surfaceTone}`,
          isCorrect,
          chapterId,
        },
        nowIso
      );
      const prevList = prev.completedTurnsByChapter[chapterId] || [];
      const nextList = prevList.includes(turnId) ? prevList : [...prevList, turnId];
      return {
        ...prev,
        pearls: prev.pearls + (isCorrect ? 1 : 0),
        profile: nextProfile,
        completedTurnsByChapter: {
          ...prev.completedTurnsByChapter,
          [chapterId]: nextList,
        },
      };
    });
  }

  function handleCompleteChapter(chapterId: ChapterId, accuracy: number) {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const { profile: nextProfile } = recordAttempt(
        prev.profile,
        {
          chapterId,
          chapterCompleted: true,
          roleplayAccuracy: accuracy,
        },
        nowIso
      );
      const { unlocks } = evaluateUnlocks(nextProfile, nowIso) as {
        unlocks: Record<string, { unlocked: boolean; reason: string; unlockedAt: string | null }>;
      };
      const finalUnlocks =
        chapterId === 'ch1' && accuracy >= 0.7 && !unlocks.auntie?.unlocked
          ? {
              ...unlocks,
              auntie: { unlocked: true, reason: 'ch1_completed', unlockedAt: nowIso },
            }
          : unlocks;
      return {
        ...prev,
        pearls: prev.pearls + 5,
        profile: { ...nextProfile, unlocks: finalUnlocks },
      };
    });
  }

  function handleRecordReview(card: any, _pickedTone: number, isCorrect: boolean) {
    const nowIso = new Date().toISOString();
    const targetSyl = card.targetSyllable ?? card;
    const targetSurfaceTone = targetSyl?.surfaceTone ?? card.surfaceTone;
    const targetSandhiRule = targetSyl?.sandhiRule ?? card.sandhiRule;
    const targetText = targetSyl?.text ?? card.syllable ?? card.tailo;
    setState((prev) => {
      const { profile: nextProfile } = recordAttempt(
        prev.profile,
        {
          itemId: card.itemId || `rev:${targetText}`,
          targetKey:
            card.targetKey ||
            (targetSandhiRule && targetSandhiRule !== 'final' ? targetSandhiRule : `T${targetSurfaceTone}`),
          isCorrect,
        },
        nowIso
      );
      return {
        ...prev,
        pearls: prev.pearls + (isCorrect ? 1 : 0),
        profile: nextProfile,
      };
    });
  }

  function handleFinishReviewSession() {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const { profile: nextProfile } = recordAttempt(prev.profile, { reviewSessionCompleted: true }, nowIso);
      const { unlocks } = evaluateUnlocks(nextProfile, nowIso) as {
        unlocks: Record<string, { unlocked: boolean; reason: string; unlockedAt: string | null }>;
      };
      return { ...prev, pearls: prev.pearls + 3, profile: { ...nextProfile, unlocks } };
    });
  }

  function handleReset() {
    const fresh = createInitialState();
    setState(fresh);
  }

  const isFocusedFlow = tab === 'placement' || tab === 'chapters' || tab === 'review';
  const sceneThemeClass = resolveSceneTheme(tab, activeChapter);

  return (
    <div className={cn('min-h-screen flex flex-col text-[#182D24]', sceneThemeClass)}>
      {isFocusedFlow ? (
        <FocusedTopBar
          backLabel="Counter"
          onBack={() => switchTab('hub')}
          progress={flowProgress.percent}
          stepText={flowProgress.stepText}
          pearls={state.pearls}
          muted={muted}
          onToggleMute={toggleMute}
        />
      ) : (
        <header className="sticky top-0 z-40 bg-[#F6F8F7]/92 backdrop-blur-md text-[#182D24] border-b border-[#182D24]/10">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 py-2.5 flex flex-wrap items-center gap-3">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="flex items-center gap-2 text-2xl text-[#182D24] shrink-0"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <span className="inline-flex items-center justify-center size-8 rounded-full border border-[#182D24] bg-[#EAF2EE] shadow-[0_1.5px_0_#182D24] transition-transform duration-200 hover:-rotate-6">
                <img src="/favicon.svg" alt="" width={18} height={18} className="size-4.5" />
              </span>
              <span>Bobamama</span>
            </a>

            <Tabs
              value={tab}
              onValueChange={(v) => switchTab(v as AppTab)}
              className="order-3 md:order-2 w-full md:w-auto overflow-visible font-sans"
            >
              <TabsList className="bg-transparent p-0 gap-1.5 h-auto! group-data-[orientation=horizontal]/tabs:h-auto flex-wrap justify-start w-full md:w-auto md:flex-nowrap">
                <TabsTrigger value="hub" className="nav-pill-3d flex-none rounded-full px-3 py-1 text-xs sm:px-3.5 sm:py-1.5 sm:text-sm font-medium data-[state=active]:bg-[#182D24] data-[state=active]:text-[#F6F8F7]! data-[state=active]:border-[#182D24] data-[state=active]:shadow-[0_2.5px_0_#2D7352]">
                  Shop Hub
                </TabsTrigger>
                <TabsTrigger value="placement" className="nav-pill-3d flex-none rounded-full px-3 py-1 text-xs sm:px-3.5 sm:py-1.5 sm:text-sm font-medium data-[state=active]:bg-[#182D24] data-[state=active]:text-[#F6F8F7]! data-[state=active]:border-[#182D24] data-[state=active]:shadow-[0_2.5px_0_#2D7352]">
                  Placement
                </TabsTrigger>
                <TabsTrigger value="chapters" className="nav-pill-3d flex-none rounded-full px-3 py-1 text-xs sm:px-3.5 sm:py-1.5 sm:text-sm font-medium data-[state=active]:bg-[#182D24] data-[state=active]:text-[#F6F8F7]! data-[state=active]:border-[#182D24] data-[state=active]:shadow-[0_2.5px_0_#2D7352]">
                  Chapters
                </TabsTrigger>
                <TabsTrigger value="review" className="nav-pill-3d flex-none rounded-full px-3 py-1 text-xs sm:px-3.5 sm:py-1.5 sm:text-sm font-medium data-[state=active]:bg-[#182D24] data-[state=active]:text-[#F6F8F7]! data-[state=active]:border-[#182D24] data-[state=active]:shadow-[0_2.5px_0_#2D7352]">
                  Review
                </TabsTrigger>
                <TabsTrigger value="lab" className="nav-pill-3d flex-none rounded-full px-3 py-1 text-xs sm:px-3.5 sm:py-1.5 sm:text-sm font-medium data-[state=active]:bg-[#182D24] data-[state=active]:text-[#F6F8F7]! data-[state=active]:border-[#182D24] data-[state=active]:shadow-[0_2.5px_0_#2D7352]">
                  Sandhi Lab
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="ml-auto order-2 md:order-3 flex items-center gap-2">
              <Badge className="hidden lg:inline-flex rounded-full bg-[#EAF2EE] text-[#2D7352] border border-[#2D7352]/25 font-sans text-xs font-medium">
                {state.placementResult ? `${state.placementResult.tierId} (${state.placementResult.label})` : 'New regular'}
              </Badge>
              <Badge variant="secondary" className="rounded-full bg-[#EAF2EE] text-[#182D24] border border-[#182D24]/20 font-mono tabular-nums px-3 py-1 gap-1.5">
                <span
                  aria-hidden="true"
                  className="size-2.5 rounded-full inline-block"
                  style={{ background: 'radial-gradient(circle at 32% 30%, #C87228 0 24%, #182D24 32%)' }}
                />
                {state.pearls}
              </Badge>
              <button
                type="button"
                className="btn-stamp inline-flex items-center justify-center rounded-full size-8 text-[#182D24] cursor-pointer"
                aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
                onClick={toggleMute}
              >
                {muted ? <VolumeX className="size-4" strokeWidth={1.75} /> : <Volume2 className="size-4" strokeWidth={1.75} />}
              </button>
            </div>
          </div>
        </header>
      )}

      <main className={cn('flex-1 flex flex-col w-full', !isFocusedFlow && 'mx-auto max-w-4xl px-4 sm:px-6 py-8 sm:py-10')}>
        <div key={`${tab}-${activeChapter}`} className="animate-paper-settle flex-1 flex flex-col">
          {tab === 'hub' && (
            <ShopHubView
              state={state}
              onNavigateView={handleNavigateView}
              onAddPearl={() => setState((prev) => ({ ...prev, pearls: prev.pearls + 1 }))}
              onReset={handleReset}
            />
          )}
          {tab === 'placement' && (
            <PlacementView
              state={state}
              onCompletePlacement={handleCompletePlacement}
              onStartChapter1={() => switchTab('chapters', 'ch1')}
              onGoHub={() => switchTab('hub')}
              onProgressChange={handleProgress}
            />
          )}
          {tab === 'chapters' && (
            <ChapterStoryView
              chapterId={activeChapter}
              state={state}
              muted={muted}
              onSelectChapter={(ch) => switchTab('chapters', ch)}
              onRecordTurnAttempt={handleRecordTurnAttempt}
              onCompleteChapter={handleCompleteChapter}
              onGoHub={() => switchTab('hub')}
              onProgressChange={handleProgress}
            />
          )}
          {tab === 'review' && (
            <DailyReviewView
              state={state}
              onRecordReview={handleRecordReview}
              onFinishSession={handleFinishReviewSession}
              onGoHub={() => switchTab('hub')}
              onProgressChange={handleProgress}
            />
          )}
          {tab === 'lab' && <SandhiLabView />}
        </div>
      </main>
    </div>
  );
}
