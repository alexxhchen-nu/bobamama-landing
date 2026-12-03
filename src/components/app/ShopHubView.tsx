import { useState } from 'react';
import { ArrowRight, Compass, Coffee, Lock, RotateCcw, Sparkles } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ResponsivePicture } from '@/components/ResponsivePicture';
import { resolveCastAvatarSrc } from '@/lib/cast-avatars.mjs';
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
      'Ji̍p-lâi tsē! Pull up a stool. Take the quick ear check or jump right into ordering at my counter.',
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
      'Peek into the Sandhi Lab whenever a tone shifts mid-phrase.',
    ],
  },
  {
    id: 'auntie',
    name: 'Auntie Lin',
    letter: 'L',
    unlockKey: 'auntie' as const,
    avatarSrc: '/assets/avatars/auntie-lin-2x.webp',
    lockedImg: '/assets/avatars/auntie-lin-locked.svg',
    lockedHint: 'Finish Chapter 1 at Bobamama’s stall to open Auntie Lin’s warm douhua cart next door.',
    lines: [
      'Lâi tsia̍h tāu-hue! Pull up a stool — fresh warm tofu pudding with peanuts and pearls.',
    ],
  },
  {
    id: 'driver',
    name: 'Uncle Chen',
    letter: 'C',
    unlockKey: 'driver' as const,
    avatarSrc: '/assets/avatars/uncle-chen-2x.webp',
    lockedImg: '/assets/avatars/uncle-chen-locked.svg',
    lockedHint: 'Finish Chapter 2 (or 3 daily Boba Pot reviews) to hop on Uncle Chen’s morning scooter run.',
    lines: [
      'Two iced boba teas ready to roll! Let’s practice quick Taipei alley banter.',
    ],
  },
];

export function ShopHubView({ state, onNavigateView, onAddPearl, onReset }: ShopHubViewProps) {
  const [selectedCast, setSelectedCast] = useState('grandma');
  const [lineIdx, setLineIdx] = useState<Record<string, number>>({});

  const unlocks = state.profile.unlocks || {};
  const auntieOpen = Boolean(unlocks.auntie?.unlocked);
  const driverOpen = Boolean(unlocks.driver?.unlocked);

  const ch1Done = state.completedTurnsByChapter.ch1.length;
  const ch1Total = datasets.chapter1Data.dialogue.length;
  const ch2Done = state.completedTurnsByChapter.ch2.length;
  const ch2Total = datasets.chapter2Data.dialogue.length;
  const ch3Done = state.completedTurnsByChapter.ch3.length;
  const ch3Total = datasets.chapter3Data.dialogue.length;
  const dueItems = getDueReviews(state.profile, { nowIso: new Date().toISOString() });

  const activeMember = HUB_CAST.find((c) => c.id === selectedCast) ?? HUB_CAST[0];
  const activeUnlocked = activeMember.alwaysOpen || Boolean(activeMember.unlockKey && unlocks[activeMember.unlockKey]?.unlocked);
  const bubbleLine = activeUnlocked
    ? activeMember.lines[(lineIdx[activeMember.id] ?? 0) % activeMember.lines.length]
    : activeMember.lockedHint;

  const ch1Left = Math.max(0, ch1Total - ch1Done);
  const ch2Left = Math.max(0, ch2Total - ch2Done);

  const nextJourney = !auntieOpen
    ? {
        eyebrow: 'Chapter 1 · Ah-ma’s Counter',
        title: ch1Done > 0 ? 'Continue ordering with Bobamama' : 'Pull up a stool at Chapter 1',
        note: ch1Left > 0 ? `${ch1Left} more turns to open Auntie Lin’s douhua cart down the lane.` : 'Ready to wrap up Chapter 1 and unlock Auntie Lin!',
        cta: ch1Done > 0 ? 'Continue Chapter 1' : 'Start Chapter 1',
        view: 'chapter1' as const,
        pct: Math.round((ch1Done / ch1Total) * 100),
      }
    : !driverOpen
      ? {
          eyebrow: 'Chapter 2 · Dihua Snack Lane',
          title: 'Visit Auntie Lin’s douhua stall',
          note: ch2Left > 0 ? `${ch2Left} more turns to ride along on Uncle Chen’s morning scooter run.` : 'Ready to unlock Uncle Chen’s scooter run!',
          cta: ch2Done > 0 ? 'Continue Chapter 2' : 'Start Chapter 2',
          view: 'chapter2' as const,
          pct: Math.round((ch2Done / ch2Total) * 100),
        }
      : {
          eyebrow: 'Chapter 3 · Dadaocheng Alley Run',
          title: 'Ride with Uncle Chen',
          note: `${ch3Done} of ${ch3Total} alley banter turns practiced so far.`,
          cta: ch3Done > 0 ? 'Continue Chapter 3' : 'Start Chapter 3',
          view: 'chapter3' as const,
          pct: Math.round((ch3Done / ch3Total) * 100),
        };

  return (
    <div className="flex flex-col gap-12 pb-8">
      {/* Opening greeting + framed counter scene */}
      <section className="grid grid-cols-1 md:grid-cols-[1.05fr_0.95fr] gap-8 items-center">
        <div className="flex flex-col gap-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#986524]">
            Taipei Morning · Shop Counter
          </p>
          <h1 className="text-4xl sm:text-5xl leading-[1.06] text-[#241912]">
            Welcome back to <em className="italic text-[#5D3D21]">grandma&apos;s</em> stall
          </h1>
          <p className="font-serif text-lg text-[#6E5643] leading-relaxed">
            {state.placementResult
              ? `Tuned to ${state.placementResult.tierId} (${state.placementResult.label}). Pick up right where you left off.`
              : 'Pick how you want to start today: jump straight into ordering, or take a 2-minute ear check first.'}
          </p>
        </div>

        <figure className="group">
          <div className="paper-frame p-2 md:rotate-[0.6deg] group-hover:rotate-0">
            <div className="aspect-[16/10] overflow-hidden bg-[#FBF2E3]">
              <ResponsivePicture
                assetId="bobamama-characters"
                alt="Grandma Bobamama handing you a glass of pearl milk tea at the morning counter"
                sizes="(max-width: 768px) 100vw, 420px"
                priority
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </div>
          </div>
        </figure>
      </section>

      {/* Duolingo-inspired 2-way starter fork for newcomers, OR focused Next-Stop card */}
      {!state.placementResult ? (
        <section aria-label="Choose your starting point" className="flex flex-col gap-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#6E5643]">
            Where would you like to begin?
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => onNavigateView('chapter1')}
              className="option-3d group rounded-xl p-6 text-left flex flex-col gap-3 cursor-pointer"
            >
              <span className="inline-flex items-center justify-center size-10 rounded-full border border-[#241912]/70 bg-[#FBF2E3] text-[#5D3D21]">
                <Coffee className="size-5" strokeWidth={1.6} />
              </span>
              <h2 className="text-2xl text-[#241912]">Start at Grandma&apos;s counter</h2>
              <p className="font-serif text-[0.98rem] text-[#6E5643] leading-relaxed">
                Jump straight into Chapter 1 and order your first pearl milk tea with visual tone guidance.
              </p>
              <span className="mt-auto pt-2 inline-flex items-center gap-1.5 font-sans text-sm font-medium text-[#5D3D21] group-hover:translate-x-0.5 transition-transform">
                Play Chapter 1 <ArrowRight className="size-4" strokeWidth={1.75} />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateView('placement')}
              className="option-3d group rounded-xl p-6 text-left flex flex-col gap-3 cursor-pointer"
            >
              <span className="inline-flex items-center justify-center size-10 rounded-full border border-[#2775B6]/70 bg-[#F9F1DB] text-[#2775B6]">
                <Compass className="size-5" strokeWidth={1.6} />
              </span>
              <h2 className="text-2xl text-[#241912]">Find my starting level</h2>
              <p className="font-serif text-[0.98rem] text-[#6E5643] leading-relaxed">
                Answer 4 quick heritage ear questions so Bobamama tunes Tâi-lô and sandhi hints to your ear.
              </p>
              <span className="mt-auto pt-2 inline-flex items-center gap-1.5 font-sans text-sm font-medium text-[#2775B6] group-hover:translate-x-0.5 transition-transform">
                2-minute Ear Check <ArrowRight className="size-4" strokeWidth={1.75} />
              </span>
            </button>
          </div>
        </section>
      ) : (
        <section className="paper-sheet rounded-xl p-6 sm:p-7 flex flex-col gap-4 bg-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#986524]">
                {nextJourney.eyebrow}
              </p>
              <h2 className="text-3xl text-[#241912]">{nextJourney.title}</h2>
              <p className="font-serif text-base text-[#6E5643]">{nextJourney.note}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateView(nextJourney.view)}
              className="btn-stamp-dark inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 font-sans text-sm font-medium shrink-0 cursor-pointer"
            >
              <span>{nextJourney.cta}</span>
              <ArrowRight className="size-4" strokeWidth={1.75} />
            </button>
          </div>
          <div className="h-2 w-full rounded-full bg-[#5D3D21]/12 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#D99156] transition-all duration-300"
              style={{ width: `${Math.max(8, nextJourney.pct)}%` }}
            />
          </div>
        </section>
      )}

      {/* Alley Chapters Strip (3 Taipei themed chapters) */}
      <section className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-3xl text-[#241912]">Down the Taipei alley</h2>
          <span className="font-mono text-xs text-[#6E5643]">3 story chapters</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              id: 'chapter1' as const,
              num: 'Ch. 01',
              title: 'Grandma’s Counter',
              sub: 'Ordering boba & Tone 2',
              done: ch1Done,
              total: ch1Total,
              open: true,
              accent: '#D99156',
            },
            {
              id: 'chapter2' as const,
              num: 'Ch. 02',
              title: 'Auntie Lin’s Douhua',
              sub: 'Dihua snack lane sandhi',
              done: ch2Done,
              total: ch2Total,
              open: auntieOpen,
              accent: '#CD6227',
            },
            {
              id: 'chapter3' as const,
              num: 'Ch. 03',
              title: 'Uncle Chen’s Scooter',
              sub: 'Dadaocheng alley banter',
              done: ch3Done,
              total: ch3Total,
              open: driverOpen,
              accent: '#2775B6',
            },
          ].map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => onNavigateView(ch.id)}
              className={cn(
                'rounded-xl p-5 text-left flex flex-col gap-2.5 cursor-pointer',
                ch.open
                  ? 'option-3d'
                  : 'border border-[#5D3D21]/20 bg-[#F5ECE0]/75 text-[#6E5643] hover:border-[#241912]/40 transition-colors'
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-wider" style={{ color: ch.open ? ch.accent : '#6E5643' }}>
                  {ch.num}
                </span>
                {!ch.open && <Lock className="size-3.5 opacity-70" strokeWidth={1.75} />}
              </div>
              <h3 className="text-2xl text-[#241912]">{ch.title}</h3>
              <p className="font-serif text-sm text-[#6E5643]">{ch.sub}</p>
              <div className="mt-auto pt-2 flex items-center justify-between font-mono text-[11px] text-[#6E5643]">
                <span>{ch.open ? `${ch.done}/${ch.total} turns` : 'Locked'}</span>
                <span style={{ color: ch.open ? ch.accent : undefined }}>{ch.open ? 'Open →' : 'Preview'}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Quiet Neighbor Chat + Quick Practice Links */}
      <section className="grid grid-cols-1 md:grid-cols-[1.25fr_0.75fr] gap-8 pt-6 border-t border-[#5D3D21]/14 items-start">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2 font-sans">
            {HUB_CAST.map((member) => {
              const unlocked = member.alwaysOpen || Boolean(member.unlockKey && unlocks[member.unlockKey]?.unlocked);
              const selected = member.id === selectedCast;
              const resolvedAvatarSrc =
                resolveCastAvatarSrc(member.id, unlocked) ??
                (unlocked ? member.avatarSrc : member.lockedImg) ??
                null;
              const isLockedSvg = Boolean(!unlocked && resolvedAvatarSrc?.endsWith('-locked.svg'));
              return (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => {
                    setSelectedCast(member.id);
                    if (unlocked) {
                      setLineIdx((prev) => ({ ...prev, [member.id]: ((prev[member.id] ?? 0) + 1) % member.lines.length }));
                      onAddPearl();
                    }
                  }}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition-all cursor-pointer',
                    selected
                      ? 'bg-[#241912] text-[#FCF9F2] border-[#241912]'
                      : 'bg-white text-[#241912] border-[#5D3D21]/25 hover:bg-[#FBF2E3]'
                  )}
                >
                  <Avatar className={cn('size-5', isLockedSvg && 'overflow-visible rounded-none')}>
                    {resolvedAvatarSrc && (
                      <AvatarImage
                        src={resolvedAvatarSrc}
                        alt={unlocked ? member.name : ''}
                        className="object-cover"
                      />
                    )}
                    <AvatarFallback className="font-serif text-[10px] bg-[#FBF2E3] text-[#5C3719]">
                      {member.letter}
                    </AvatarFallback>
                  </Avatar>
                  <span>{member.name}</span>
                </button>
              );
            })}
          </div>

          <blockquote
            key={`${activeMember.id}-${bubbleLine}`}
            className="animate-paper-settle border-l-2 border-[#D99156] pl-4 py-1"
          >
            <p className="font-serif italic text-lg text-[#241912] leading-relaxed">
              &ldquo;{bubbleLine}&rdquo;
            </p>
            <footer className="mt-1 font-mono text-[11px] uppercase tracking-wider text-[#986524]">
              {activeMember.name}
            </footer>
          </blockquote>
        </div>

        <div className="flex flex-col gap-3 font-sans">
          <button
            type="button"
            onClick={() => onNavigateView('review')}
            className="btn-stamp w-full flex items-center justify-between rounded-xl px-4 py-3 text-left cursor-pointer"
          >
            <div>
              <span className="text-sm font-medium block text-[#241912]">Boba Pot Daily Review</span>
              <span className="font-serif text-xs text-[#6E5643]">
                {dueItems.length > 0 ? `${dueItems.length} tones simmering for review` : 'Run a quick 4-card warm-up'}
              </span>
            </div>
            <Sparkles className="size-4 text-[#CD6227] shrink-0" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={() => onNavigateView('lab')}
            className="btn-stamp w-full flex items-center justify-between rounded-xl px-4 py-3 text-left cursor-pointer"
          >
            <div>
              <span className="text-sm font-medium block text-[#241912]">Sandhi Circle Lab</span>
              <span className="font-serif text-xs text-[#6E5643]">Explore how tones shift mid-phrase</span>
            </div>
            <ArrowRight className="size-4 text-[#2775B6] shrink-0" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={onReset}
            className="self-start inline-flex items-center gap-1.5 text-xs text-[#6E5643] hover:text-[#241912] pt-1 cursor-pointer"
          >
            <RotateCcw className="size-3.5" strokeWidth={1.75} />
            Reset demo progress
          </button>
        </div>
      </section>
    </div>
  );
}
