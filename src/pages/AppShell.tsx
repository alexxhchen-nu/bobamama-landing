import { useCallback, useEffect, useMemo, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { toast } from 'sonner';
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
    const doc = document as Document & { startViewTransition?: (cb: () => void) => void };
    if (typeof doc.startViewTransition === 'function') {
      doc.startViewTransition(commit);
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
    toast.success(`Ear check complete — ${result.tierId} (${result.label})!`);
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
      const nextProfile = recordAttempt(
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
      const nextProfile: any = recordAttempt(
        prev.profile,
        {
          chapterId,
          chapterCompleted: true,
          roleplayAccuracy: accuracy,
        },
        nowIso
      );
      const { unlocks } = evaluateUnlocks(nextProfile);
      return {
        ...prev,
        pearls: prev.pearls + 5,
        profile: { ...nextProfile, unlocks },
      };
    });
    toast.success(`Chapter complete! +5 pearls`);
  }

  function handleRecordReview(card: any, _pickedTone: number, isCorrect: boolean) {
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      pearls: prev.pearls + (isCorrect ? 1 : 0),
      profile: recordAttempt(
        prev.profile,
        {
          itemId: card.itemId || `rev:${card.syllable}`,
          targetKey: card.sandhiRule || `T${card.surfaceTone}`,
          isCorrect,
        },
        nowIso
      ),
    }));
  }

  function handleFinishReviewSession() {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const updated: any = recordAttempt(prev.profile, { reviewSessionCompleted: true }, nowIso);
      const { unlocks } = evaluateUnlocks(updated);
      return { ...prev, pearls: prev.pearls + 3, profile: { ...updated, unlocks } };
    });
    toast.success('Daily review complete! +3 pearls');
  }

  function handleReset() {
    const fresh = createInitialState();
    setState(fresh);
    toast('Progress reset to a fresh counter seat.');
  }

  const isFocusedFlow = tab === 'placement' || tab === 'chapters' || tab === 'review';
  const sceneThemeClass = resolveSceneTheme(tab, activeChapter);

  return (
    <div className={cn('min-h-screen flex flex-col text-[#241912]', sceneThemeClass)}>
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
        <header className="sticky top-0 z-40 bg-[#FCF9F2]/94 backdrop-blur-md text-[#241912] border-b border-[#5D3D21]/14">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 py-2.5 flex flex-wrap items-center gap-3">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="flex items-center gap-2 text-2xl text-[#241912] shrink-0"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <span className="inline-flex items-center justify-center size-8 rounded-full border border-[#241912]/80 bg-[#FBF2E3] shadow-[0_1.5px_0_#241912] transition-transform duration-200 hover:-rotate-6">
                <img src="/favicon.svg" alt="" width={18} height={18} className="size-4.5" />
              </span>
              <span>Bobamama</span>
            </a>

            <Tabs
              value={tab}
              onValueChange={(v) => switchTab(v as AppTab)}
              className="order-3 md:order-2 w-full md:w-auto overflow-x-auto md:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden font-sans"
            >
              <TabsList className="bg-transparent p-0 gap-1.5 h-auto">
                <TabsTrigger value="hub" className="rounded-full px-3.5 py-1.5 text-sm text-[#6E5643] border border-transparent hover:bg-[#FBF2E3] data-[state=active]:bg-[#241912] data-[state=active]:text-[#FCF9F2] data-[state=active]:border-[#241912] data-[state=active]:shadow-[0_1.5px_0_#986524]">
                  Shop Hub
                </TabsTrigger>
                <TabsTrigger value="placement" className="rounded-full px-3.5 py-1.5 text-sm text-[#6E5643] border border-transparent hover:bg-[#FBF2E3] data-[state=active]:bg-[#241912] data-[state=active]:text-[#FCF9F2] data-[state=active]:border-[#241912] data-[state=active]:shadow-[0_1.5px_0_#986524]">
                  Placement
                </TabsTrigger>
                <TabsTrigger value="chapters" className="rounded-full px-3.5 py-1.5 text-sm text-[#6E5643] border border-transparent hover:bg-[#FBF2E3] data-[state=active]:bg-[#241912] data-[state=active]:text-[#FCF9F2] data-[state=active]:border-[#241912] data-[state=active]:shadow-[0_1.5px_0_#986524]">
                  Chapters
                </TabsTrigger>
                <TabsTrigger value="review" className="rounded-full px-3.5 py-1.5 text-sm text-[#6E5643] border border-transparent hover:bg-[#FBF2E3] data-[state=active]:bg-[#241912] data-[state=active]:text-[#FCF9F2] data-[state=active]:border-[#241912] data-[state=active]:shadow-[0_1.5px_0_#986524]">
                  Review
                </TabsTrigger>
                <TabsTrigger value="lab" className="rounded-full px-3.5 py-1.5 text-sm text-[#6E5643] border border-transparent hover:bg-[#FBF2E3] data-[state=active]:bg-[#241912] data-[state=active]:text-[#FCF9F2] data-[state=active]:border-[#241912] data-[state=active]:shadow-[0_1.5px_0_#986524]">
                  Sandhi Lab
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="ml-auto order-2 md:order-3 flex items-center gap-2">
              <Badge className="hidden lg:inline-flex rounded-full bg-[#FBF2E3] text-[#5C3719] border-[#5D3D21]/25 font-medium">
                {state.placementResult ? `${state.placementResult.tierId} · ${state.placementResult.label}` : 'New Regular'}
              </Badge>
              <Badge variant="secondary" className="rounded-full bg-[#FBF2E3] text-[#241912] border border-[#5D3D21]/25 font-mono px-3 py-1 gap-1.5">
                <span
                  aria-hidden="true"
                  className="size-2.5 rounded-full inline-block"
                  style={{ background: 'radial-gradient(circle at 32% 30%, #D99156 0 24%, #3B2616 32%)' }}
                />
                {state.pearls}
              </Badge>
              <button
                type="button"
                className="btn-stamp inline-flex items-center justify-center rounded-full size-8 cursor-pointer"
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
