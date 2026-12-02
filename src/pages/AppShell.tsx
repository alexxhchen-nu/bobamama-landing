import { useEffect, useMemo, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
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

type AppTab = 'hub' | 'placement' | 'chapters' | 'review' | 'lab';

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

export function AppShell({ onNavigate }: { onNavigate: (path: string) => void }) {
  const initial = parseHashState();
  const [tab, setTab] = useState<AppTab>(initial.tab);
  const [activeChapter, setActiveChapter] = useState<ChapterId>(initial.chapter);
  const [state, setState] = useState<PersistedAppState>(() => loadPersistedState());
  const [muted, setMuted] = useState(false);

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

  function handleNavigateView(view: 'placement' | 'chapter1' | 'chapter2' | 'chapter3' | 'review' | 'lab') {
    if (view === 'chapter1' || view === 'chapter2' || view === 'chapter3') {
      setActiveChapter(view === 'chapter2' ? 'ch2' : view === 'chapter3' ? 'ch3' : 'ch1');
      setTab('chapters');
    } else {
      setTab(view);
    }
  }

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
    pickedTone: number,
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

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 bg-gradient-to-b from-oolong-light to-oolong text-white border-b border-white/10 shadow-md">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-2.5 flex flex-wrap items-center gap-3">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="flex items-center gap-2 font-serif text-xl font-medium text-white shrink-0"
          >
            <img src="/favicon.svg" alt="" width={24} height={24} className="size-6" />
            <span>Bobamama</span>
          </a>

          <Tabs
            value={tab}
            onValueChange={(v) => setTab(v as AppTab)}
            className="order-3 md:order-2 w-full md:w-auto overflow-x-auto md:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <TabsList className="bg-transparent p-0 gap-1 h-auto">
              <TabsTrigger value="hub" className="rounded-full px-3.5 py-1.5 text-sm text-white/80 data-[state=active]:bg-white data-[state=active]:text-oolong">
                Shop Hub
              </TabsTrigger>
              <TabsTrigger value="placement" className="rounded-full px-3.5 py-1.5 text-sm text-white/80 data-[state=active]:bg-white data-[state=active]:text-oolong">
                Placement
              </TabsTrigger>
              <TabsTrigger value="chapters" className="rounded-full px-3.5 py-1.5 text-sm text-white/80 data-[state=active]:bg-white data-[state=active]:text-oolong">
                Chapters
              </TabsTrigger>
              <TabsTrigger value="review" className="rounded-full px-3.5 py-1.5 text-sm text-white/80 data-[state=active]:bg-white data-[state=active]:text-oolong">
                Review
              </TabsTrigger>
              <TabsTrigger value="lab" className="rounded-full px-3.5 py-1.5 text-sm text-white/80 data-[state=active]:bg-white data-[state=active]:text-oolong">
                Sandhi Lab
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="ml-auto order-2 md:order-3 flex items-center gap-2">
            <Badge className="hidden lg:inline-flex rounded-full bg-white/15 text-white border-white/20 font-medium">
              {state.placementResult ? `${state.placementResult.tierId} · ${state.placementResult.label}` : 'New Regular'}
            </Badge>
            <Badge variant="secondary" className="rounded-full bg-white text-oolong font-mono px-3 py-1 gap-1.5">
              <span
                aria-hidden="true"
                className="size-2.5 rounded-full inline-block"
                style={{ background: 'radial-gradient(circle at 32% 30%, #68A385 0 18%, #1E352B 22%)' }}
              />
              {state.pearls}
            </Badge>
            <Button
              size="icon"
              variant="secondary"
              className="rounded-full size-8 bg-white text-oolong hover:bg-white/90"
              aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
              onClick={toggleMute}
            >
              {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 py-6 sm:py-8">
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
            onStartChapter1={() => {
              setActiveChapter('ch1');
              setTab('chapters');
            }}
          />
        )}
        {tab === 'chapters' && (
          <ChapterStoryView
            chapterId={activeChapter}
            state={state}
            onSelectChapter={setActiveChapter}
            onRecordTurnAttempt={handleRecordTurnAttempt}
            onCompleteChapter={handleCompleteChapter}
            onGoHub={() => setTab('hub')}
          />
        )}
        {tab === 'review' && (
          <DailyReviewView
            state={state}
            onRecordReview={handleRecordReview}
            onFinishSession={handleFinishReviewSession}
          />
        )}
        {tab === 'lab' && <SandhiLabView />}
      </main>
    </div>
  );
}
