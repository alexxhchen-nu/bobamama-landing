import { useState } from 'react';
import { ArrowRight, Compass, Coffee, Lock, MessageCircle, RotateCcw, Sparkles } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { resolveCastAvatarSrc } from '@/lib/cast-avatars.mjs';
import { datasets, getDueReviews } from '@/lib/learning';
import type { PersistedAppState } from '@/lib/state';
import { cn } from '@/lib/utils';

export interface ShopHubViewProps {
  state: PersistedAppState;
  onNavigateView: (view: 'placement' | 'chapter1' | 'chapter2' | 'chapter3' | 'review' | 'lab') => void;
  onAddPearl: () => void;
  onReset: () => void;
}

interface HubCastMember {
  id: 'grandma' | 'learner' | 'auntie' | 'driver';
  name: string;
  role: string;
  letter: string;
  alwaysOpen?: boolean;
  unlockKey?: 'auntie' | 'driver';
  avatarSrc: string;
  spriteSrc: string;
  sceneSrc: string;
  lockedImg?: string;
  lockedHint?: string;
  lines: string[];
}

const HUB_CAST: HubCastMember[] = [
  {
    id: 'grandma',
    name: 'Bobamama',
    role: 'Stall owner',
    letter: 'B',
    alwaysOpen: true,
    avatarSrc: '/assets/avatars/bobamama-2x.webp',
    spriteSrc: '/assets/sprites/spr_bobamama_warm.webp',
    sceneSrc: '/assets/scenes/ch1-boba-shop-opening-16x9.webp',
    lines: [
      'Ji̍p-lâi tsē! Pull up a stool. Take the quick ear check or jump right into ordering at my counter.',
      'Your tones get sharper every time you say a whole phrase out loud, no rushing.',
    ],
  },
  {
    id: 'learner',
    name: 'A-Ming',
    role: 'Fellow regular',
    letter: 'A',
    alwaysOpen: true,
    avatarSrc: '/assets/avatars/aming-2x.webp',
    spriteSrc: '/assets/sprites/spr_aming_cheerful.webp',
    sceneSrc: '/assets/scenes/vintage-tea-drygoods-16x9.webp',
    lines: [
      'I started by just recognizing grandma’s words. Two chapters in, I ordered my own drink!',
      'Peek into the Sandhi Lab whenever a tone shifts mid-phrase.',
    ],
  },
  {
    id: 'auntie',
    name: 'Auntie Lin',
    role: 'Douhua cart',
    letter: 'L',
    unlockKey: 'auntie',
    avatarSrc: '/assets/avatars/auntie-lin-2x.webp',
    spriteSrc: '/assets/sprites/spr_auntie_open.webp',
    sceneSrc: '/assets/scenes/ch2-snack-lane-16x9.webp',
    lockedImg: '/assets/avatars/auntie-lin-locked.svg',
    lockedHint: 'Finish Chapter 1 at Bobamama’s stall to open Auntie Lin’s warm douhua cart next door.',
    lines: [
      'Lâi tsia̍h tāu-hue! Pull up a stool, fresh warm tofu pudding with peanuts and pearls.',
    ],
  },
  {
    id: 'driver',
    name: 'Uncle Chen',
    role: 'Scooter delivery',
    letter: 'C',
    unlockKey: 'driver',
    avatarSrc: '/assets/avatars/uncle-chen-2x.webp',
    spriteSrc: '/assets/sprites/spr_uncle_open.webp',
    sceneSrc: '/assets/scenes/ch3-scooter-run-16x9.webp',
    lockedImg: '/assets/avatars/uncle-chen-locked.svg',
    lockedHint: 'Finish Chapter 2 (or 3 daily Boba Pot reviews) to hop on Uncle Chen’s morning scooter run.',
    lines: [
      'Two iced boba teas ready to roll! Let’s practice quick Taipei alley banter.',
    ],
  },
];

export function ShopHubView({ state, onNavigateView, onAddPearl, onReset }: ShopHubViewProps) {
  const [selectedCast, setSelectedCast] = useState<HubCastMember['id']>('grandma');
  const [lineIdx, setLineIdx] = useState<Record<string, number>>({});
  void onAddPearl;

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
  const activeLineIndex = lineIdx[activeMember.id] ?? 0;
  const bubbleLine = activeUnlocked
    ? activeMember.lines[activeLineIndex % activeMember.lines.length]
    : activeMember.lockedHint;

  const ch1Left = Math.max(0, ch1Total - ch1Done);
  const ch2Left = Math.max(0, ch2Total - ch2Done);

  const nextJourney = !auntieOpen
    ? {
        eyebrow: 'Chapter 1: Ah-ma’s Counter',
        title: ch1Done > 0 ? 'Continue ordering with Bobamama' : 'Pull up a stool at Chapter 1',
        note: ch1Left > 0 ? `${ch1Left} more turns to open Auntie Lin’s douhua cart down the lane.` : 'Ready to wrap up Chapter 1 and unlock Auntie Lin!',
        cta: ch1Done > 0 ? 'Continue Chapter 1' : 'Start Chapter 1',
        view: 'chapter1' as const,
        pct: Math.round((ch1Done / ch1Total) * 100),
      }
    : !driverOpen
      ? {
          eyebrow: 'Chapter 2: Dihua Snack Lane',
          title: 'Visit Auntie Lin’s douhua stall',
          note: ch2Left > 0 ? `${ch2Left} more turns to ride along on Uncle Chen’s morning scooter run.` : 'Ready to unlock Uncle Chen’s scooter run!',
          cta: ch2Done > 0 ? 'Continue Chapter 2' : 'Start Chapter 2',
          view: 'chapter2' as const,
          pct: Math.round((ch2Done / ch2Total) * 100),
        }
      : {
          eyebrow: 'Chapter 3: Dadaocheng Alley Run',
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
          <span className="inline-flex w-fit items-center rounded-full bg-[#EAF2EE] border border-[#2D7352]/25 px-3 py-1 font-sans text-xs font-semibold text-[#2D7352]">
            Taipei Morning, Shop Counter
          </span>
          <h1 className="text-4xl sm:text-5xl leading-[1.06] text-[#182D24]">
            Practice Taiwanese at grandma&apos;s stall
          </h1>
          <p className="font-serif text-lg text-[#4E665B] leading-relaxed">
            {state.placementResult
              ? `Tuned to ${state.placementResult.tierId} (${state.placementResult.label}). Pick up right where you left off.`
              : 'Pick how you want to start today: jump straight into ordering, or take a 2-minute ear check first.'}
          </p>
        </div>

        <figure className="group">
          <div className="paper-frame p-2 rounded-xl md:rotate-[0.6deg] group-hover:rotate-0">
            <div className="relative aspect-[16/10] rounded-lg overflow-hidden bg-[#EAF2EE]">
              <img
                src="/assets/scenes/ch1-boba-shop-opening-16x9.webp"
                alt="Grandma Bobamama's sunlit Taipei pearl milk tea counter"
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] select-none"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#182D24]/20 via-transparent to-transparent pointer-events-none"
                aria-hidden="true"
              />
              <img
                src="/assets/sprites/spr_bobamama_warm.webp"
                alt="Grandma Bobamama smiling behind her pearl milk tea counter"
                className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[88%] w-auto object-contain object-bottom drop-shadow-[0_6px_14px_rgba(24,45,36,0.24)] select-none pointer-events-none"
              />
            </div>
          </div>
        </figure>
      </section>

      {/* Starter fork for newcomers, OR focused Next-Stop card */}
      {!state.placementResult ? (
        <section aria-label="Choose your starting point" className="flex flex-col gap-4">
          <p className="font-sans text-sm font-medium text-[#4E665B]">
            Where would you like to begin?
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => onNavigateView('chapter1')}
              className="option-3d group rounded-xl p-6 text-left flex flex-col gap-3 cursor-pointer"
            >
              <span className="inline-flex items-center justify-center size-10 rounded-full border border-[#182D24]/40 bg-[#EAF2EE] text-[#2D7352]">
                <Coffee className="size-5" strokeWidth={1.6} />
              </span>
              <h2 className="text-2xl text-[#182D24]">Start at Grandma&apos;s counter</h2>
              <p className="font-serif text-[0.98rem] text-[#4E665B] leading-relaxed">
                Jump straight into Chapter 1 and order your first pearl milk tea with visual tone guidance.
              </p>
              <span className="mt-auto pt-2 inline-flex items-center gap-1.5 font-sans text-sm font-medium text-[#2D7352] group-hover:translate-x-0.5 transition-transform">
                Play Chapter 1 <ArrowRight className="size-4" strokeWidth={1.75} />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateView('placement')}
              className="option-3d group rounded-xl p-6 text-left flex flex-col gap-3 cursor-pointer"
            >
              <span className="inline-flex items-center justify-center size-10 rounded-full border border-[#182D24]/40 bg-[#EAF2EE] text-[#C87228]">
                <Compass className="size-5" strokeWidth={1.6} />
              </span>
              <h2 className="text-2xl text-[#182D24]">Find my starting level</h2>
              <p className="font-serif text-[0.98rem] text-[#4E665B] leading-relaxed">
                Answer 4 quick heritage ear questions so Bobamama tunes Tâi-lô and sandhi hints to your ear.
              </p>
              <span className="mt-auto pt-2 inline-flex items-center gap-1.5 font-sans text-sm font-medium text-[#182D24] group-hover:translate-x-0.5 transition-transform">
                2-minute Ear Check <ArrowRight className="size-4" strokeWidth={1.75} />
              </span>
            </button>
          </div>
        </section>
      ) : (
        <section className="paper-sheet rounded-xl p-6 sm:p-7 flex flex-col gap-4 bg-[#FFFFFF]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <p className="font-sans text-xs font-semibold text-[#2D7352]">
                {nextJourney.eyebrow}
              </p>
              <h2 className="text-3xl text-[#182D24]">{nextJourney.title}</h2>
              <p className="font-serif text-base text-[#4E665B]">{nextJourney.note}</p>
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
          <div className="h-2 w-full rounded-full bg-[#182D24]/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#2D7352] transition-[width] duration-300"
              style={{ width: `${Math.max(8, nextJourney.pct)}%` }}
            />
          </div>
        </section>
      )}

      {/* Alley Chapters Strip (3 Taipei themed chapters) */}
      <section className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-3xl text-[#182D24]">Down the Taipei alley</h2>
          <span className="font-mono text-xs tabular-nums text-[#4E665B]">3 story chapters</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              id: 'chapter1' as const,
              num: 'Ch. 01',
              title: 'Grandma’s Counter',
              sub: 'Ordering boba & Tone 2',
              sceneSrc: '/assets/scenes/ch1-boba-shop-opening-16x9.webp',
              sceneAlt: 'Sunlit Taipei pearl milk tea shop counter',
              done: ch1Done,
              total: ch1Total,
              open: true,
              accent: '#2D7352',
            },
            {
              id: 'chapter2' as const,
              num: 'Ch. 02',
              title: 'Auntie Lin’s Douhua',
              sub: 'Dihua snack lane sandhi',
              sceneSrc: '/assets/scenes/ch2-snack-lane-16x9.webp',
              sceneAlt: 'Taipei morning snack lane with douhua cart under striped awning',
              done: ch2Done,
              total: ch2Total,
              open: auntieOpen,
              accent: '#C87228',
            },
            {
              id: 'chapter3' as const,
              num: 'Ch. 03',
              title: 'Uncle Chen’s Scooter',
              sub: 'Dadaocheng alley banter',
              sceneSrc: '/assets/scenes/ch3-scooter-run-16x9.webp',
              sceneAlt: 'Sunlit Taipei morning alley with parked mint-grey scooter',
              done: ch3Done,
              total: ch3Total,
              open: driverOpen,
              accent: '#2D7352',
            },
          ].map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => onNavigateView(ch.id)}
              className={cn(
                'rounded-xl p-4 text-left flex flex-col gap-2.5 cursor-pointer overflow-hidden',
                ch.open
                  ? 'option-3d'
                  : 'border border-[#182D24]/14 bg-[#EAF2EE]/75 text-[#4E665B] hover:border-[#182D24]/40 transition-colors'
              )}
            >
              <div className="relative aspect-[16/9] w-full rounded-lg overflow-hidden border border-[#182D24]/15 bg-[#EAF2EE]">
                <img
                  src={ch.sceneSrc}
                  alt={ch.sceneAlt}
                  loading="lazy"
                  className={cn(
                    'w-full h-full object-cover select-none',
                    !ch.open && 'grayscale-[45%] opacity-75'
                  )}
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-mono text-xs font-medium tabular-nums text-[#2D7352]">
                  <span
                    className="size-2 rounded-full shrink-0"
                    style={{ backgroundColor: ch.open ? ch.accent : '#4E665B' }}
                    aria-hidden="true"
                  />
                  <span className={ch.open ? 'text-[#2D7352]' : 'text-[#4E665B]'}>{ch.num}</span>
                </span>
                {!ch.open && <Lock className="size-3.5 text-[#4E665B]" strokeWidth={1.75} />}
              </div>
              <h3 className="text-2xl text-[#182D24]">{ch.title}</h3>
              <p className="font-serif text-sm text-[#4E665B]">{ch.sub}</p>
              <div className="mt-auto pt-2 flex items-center justify-between font-mono text-xs tabular-nums text-[#4E665B]">
                <span>{ch.open ? `${ch.done}/${ch.total} turns` : 'Locked'}</span>
                <span className={ch.open ? 'font-medium text-[#2D7352]' : 'text-[#4E665B]'}>
                  {ch.open ? 'Open →' : 'Preview'}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Taipei Celadon-Tile Counter Stage (Cast) + Quick Practice Links */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.35fr_0.65fr] gap-8 pt-6 border-t border-[#182D24]/12 items-start">
        <div className="tile-stage rounded-2xl border-[1.5px] border-[#182D24] shadow-[4px_5px_0_rgba(24,45,36,0.1)] overflow-hidden">
          <div className="relative grid grid-cols-1 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.25fr)] gap-5 px-6 sm:px-8">
            <img
              key={activeMember.sceneSrc}
              src={activeMember.sceneSrc}
              alt=""
              aria-hidden="true"
              className={cn(
                'absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none',
                !activeUnlocked && 'grayscale-[55%] opacity-45'
              )}
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#F6F8F7]/20 via-[#F6F8F7]/45 to-[#F6F8F7]/75 pointer-events-none"
              aria-hidden="true"
            />
            <div
              className={cn(
                'relative z-10 h-[220px] sm:h-[260px] flex justify-center pt-4',
                activeUnlocked ? 'items-end' : 'items-center pb-4'
              )}
            >
              {activeUnlocked ? (
                <img
                  key={activeMember.spriteSrc}
                  src={activeMember.spriteSrc}
                  alt={`${activeMember.name} at the counter`}
                  className="h-full w-auto object-contain object-bottom drop-shadow-[0_6px_14px_rgba(24,45,36,0.24)] select-none"
                />
              ) : (
                <div className="flex flex-col items-center justify-center gap-3">
                  {activeMember.lockedImg && (
                    <img
                      src={activeMember.lockedImg}
                      alt=""
                      className="size-28 sm:size-36 object-contain select-none"
                    />
                  )}
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#182D24] text-[#F6F8F7] px-3 py-1 font-sans text-xs font-medium shadow-[0_2px_0_#2D7352]">
                    <Lock className="size-3" strokeWidth={1.75} />
                    Locked neighbor
                  </span>
                </div>
              )}
            </div>

            <div className="relative z-10 flex items-center py-5 sm:py-7">
              <div
                key={`${activeMember.id}-${bubbleLine}`}
                className="w-full animate-paper-settle bg-[#FFFFFF] rounded-xl border-[1.5px] border-[#182D24] p-5 shadow-[3px_4px_0_rgba(45,115,82,0.18)] flex flex-col gap-3"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-2xl text-[#182D24] leading-none">{activeMember.name}</h3>
                  <span className="font-sans text-xs font-medium text-[#4E665B]">
                    {activeMember.role}
                  </span>
                </div>

                <p className="font-serif text-lg text-[#182D24] leading-relaxed" role="status" aria-live="polite">
                  &ldquo;{bubbleLine}&rdquo;
                </p>

                {activeUnlocked && activeMember.lines.length > 1 && (
                  <div className="pt-1 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setLineIdx((prev) => ({
                          ...prev,
                          [activeMember.id]: ((prev[activeMember.id] ?? 0) + 1) % activeMember.lines.length,
                        }))
                      }
                      className="btn-stamp inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 font-sans text-xs font-medium cursor-pointer"
                    >
                      <MessageCircle className="size-3.5 text-[#2D7352]" strokeWidth={1.75} />
                      <span>Another line</span>
                    </button>
                    <span className="font-mono text-xs tabular-nums text-[#4E665B]">
                      {(activeLineIndex % activeMember.lines.length) + 1} / {activeMember.lines.length}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="h-3 bg-[#C87228]/25 border-t border-b border-[#182D24]/20" aria-hidden="true" />

          <div
            role="group"
            aria-label="Shop neighbors"
            className="bg-[#FFFFFF] p-3 grid grid-cols-2 sm:grid-cols-4 gap-2"
          >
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
                  aria-pressed={selected}
                  onClick={() => {
                    setSelectedCast(member.id);
                    if (unlocked) {
                      setLineIdx((prev) => ({ ...prev, [member.id]: ((prev[member.id] ?? 0) + 1) % member.lines.length }));
                    }
                  }}
                  className={cn(
                    'inline-flex items-center justify-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-[transform,background-color,border-color,color,box-shadow] duration-150 cursor-pointer font-sans',
                    selected
                      ? 'bg-[#182D24] text-[#F6F8F7] border-[#182D24] shadow-[0_2px_0_#2D7352]'
                      : 'bg-[#FFFFFF] text-[#182D24] border-[#182D24]/20 hover:bg-[#EAF2EE]'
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
                    <AvatarFallback className="font-serif text-[10px] bg-[#EAF2EE] text-[#182D24]">
                      {member.letter}
                    </AvatarFallback>
                  </Avatar>
                  <span className="truncate">{member.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-3 font-sans">
          <button
            type="button"
            onClick={() => onNavigateView('review')}
            className="btn-stamp w-full flex items-center justify-between rounded-xl px-4 py-3 text-left cursor-pointer"
          >
            <div>
              <span className="text-sm font-medium block text-[#182D24]">Boba Pot Daily Review</span>
              <span className="font-serif text-xs text-[#4E665B]">
                {dueItems.length > 0 ? `${dueItems.length} tones simmering for review` : 'Run a quick 4-card warm-up'}
              </span>
            </div>
            <Sparkles className="size-4 text-[#C87228] shrink-0" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={() => onNavigateView('lab')}
            className="btn-stamp w-full flex items-center justify-between rounded-xl px-4 py-3 text-left cursor-pointer"
          >
            <div>
              <span className="text-sm font-medium block text-[#182D24]">Sandhi Circle Lab</span>
              <span className="font-serif text-xs text-[#4E665B]">Explore how tones shift mid-phrase</span>
            </div>
            <ArrowRight className="size-4 text-[#2D7352] shrink-0" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={onReset}
            className="self-start inline-flex items-center gap-1.5 text-xs text-[#4E665B] hover:text-[#182D24] pt-1 cursor-pointer"
          >
            <RotateCcw className="size-3.5" strokeWidth={1.75} />
            Reset demo progress
          </button>
        </div>
      </section>
    </div>
  );
}
