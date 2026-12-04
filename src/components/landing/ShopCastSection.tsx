import { useState } from 'react';
import { Lock, MessageCircle } from 'lucide-react';
import { resolveCastAvatarSrc } from '@/lib/cast-avatars.mjs';
import { cn } from '@/lib/utils';

interface CastMember {
  id:
    | 'grandma'
    | 'learner'
    | 'auntie'
    | 'driver'
    | 'yating'
    | 'fruit_auntie'
    | 'grandpa_te'
    | 'aong'
    | 'ahao';
  name: string;
  role: string;
  open: boolean;
  avatarSrc?: string;
  stripSpriteSrc?: string;
  lockedAvatarSrc?: string;
  cardSrc?: string;
  cardVariants?: string[];
  sceneSrc: string;
  sceneAlt: string;
  phrase: string;
  focus: string;
  statusText: string;
  lines: string[];
}

const CAST: CastMember[] = [
  {
    id: 'grandma',
    name: 'Bobamama',
    role: 'Stall owner',
    open: true,
    avatarSrc: '/assets/avatars/bobamama-2x.webp',
    stripSpriteSrc: '/assets/sprites/spr_bobamama_warm.webp',
    cardSrc: '/assets/sprites/spr_bobamama_warm.webp',
    sceneSrc: '/assets/scenes/ch1-boba-shop-opening-16x9.webp',
    sceneAlt: 'Bobamama pearl milk tea counter with celadon tiles',
    cardVariants: [
      '/assets/sprites/spr_bobamama_warm.webp',
      '/assets/sprites/spr_bobamama_listen.webp',
      '/assets/sprites/spr_bobamama_encourage.webp',
      '/assets/sprites/spr_bobamama_proud.webp',
      '/assets/sprites/spr_bobamama_tease.webp',
    ],
    phrase: '阿嬤 a-má (Tone 2)',
    focus: 'Falling pitch and warm stall greetings in Chapter 1.',
    statusText: 'Open in Chapter 1',
    lines: [
      "Come sit. Order a drink. We'll fix your tones between customers.",
      'Go ahead, try saying tsin-tsu ling-tê. Grandma is listening closely.',
      "Take your time. Nobody nails the glide on the first sip.",
      'Clean tone drop! You sounded just like a Taipei regular.',
      'Trying to sneak past Tone 3? Grandma caught that one.',
    ],
  },
  {
    id: 'learner',
    name: 'A-Ming',
    role: 'Fellow regular',
    open: true,
    avatarSrc: '/assets/sprites/spr_aming_cheerful.webp',
    stripSpriteSrc: '/assets/sprites/spr_aming_cheerful.webp',
    cardSrc: '/assets/sprites/spr_aming_cheerful.webp',
    sceneSrc: '/assets/scenes/vintage-tea-drygoods-16x9.webp',
    sceneAlt: 'Old neighborhood tea and dry-goods counter',
    phrase: '真好啉 tsin hó-lim',
    focus: 'Heritage ear-to-voice warm-ups and sandhi shifts.',
    statusText: 'Open in Chapter 1',
    lines: [
      'I grew up understanding my grandparents too. Ordering out loud is where it clicks.',
      'Once you hear the sandhi circle once, half the mystery disappears.',
    ],
  },
  {
    id: 'auntie',
    name: 'Auntie Lin',
    role: 'Douhua cart',
    open: true,
    avatarSrc: '/assets/avatars/auntie-lin-2x.webp',
    stripSpriteSrc: '/assets/sprites/spr_auntie_open.webp',
    lockedAvatarSrc: '/assets/avatars/auntie-lin-locked.svg',
    cardSrc: '/assets/sprites/spr_auntie_open.webp',
    sceneSrc: '/assets/scenes/ch2-snack-lane-16x9.webp',
    sceneAlt: 'Morning snack lane with a douhua cart under a striped awning',
    phrase: '豆花 tāu-hue (Tone 7 to 3)',
    focus: 'Mid-to-low shifts and snack lane topping orders.',
    statusText: 'Unlocks in Chapter 2',
    lines: [
      "Finish Chapter 1 at Bobamama's stall and pull up a stool at my douhua cart next door.",
      'Tāu-hue shifts cleanly from Tone 7 to Tone 3 before the next syllable.',
    ],
  },
  {
    id: 'driver',
    name: 'Uncle Chen',
    role: 'Scooter delivery',
    open: true,
    avatarSrc: '/assets/avatars/uncle-chen-2x.webp',
    stripSpriteSrc: '/assets/sprites/spr_uncle_open.webp',
    lockedAvatarSrc: '/assets/avatars/uncle-chen-locked.svg',
    cardSrc: '/assets/sprites/spr_uncle_open.webp',
    sceneSrc: '/assets/scenes/ch3-scooter-run-16x9.webp',
    sceneAlt: 'Sunlit alley corner with a parked mint-grey scooter',
    phrase: '多謝 to-siā',
    focus: 'Fast alley banter and checked-tone stops.',
    statusText: 'Unlocks in Chapter 3',
    lines: [
      "Clear Auntie Lin's snack lane and hop on my morning scooter run.",
      'Two iced milk teas to go, and every checked tone crisp and short.',
    ],
  },
  {
    id: 'yating',
    name: 'Ya-Ting',
    role: 'Corner florist',
    open: true,
    avatarSrc: '/assets/sprites/spr_yating_warm.webp',
    stripSpriteSrc: '/assets/sprites/spr_yating_warm.webp',
    cardSrc: '/assets/sprites/spr_yating_warm.webp',
    sceneSrc: '/assets/scenes/daan-corner-florist-16x9.webp',
    sceneAlt: "Da'an corner flower shop doorway with buckets of jasmine and roses",
    phrase: '水喔 suí--ooh',
    focus: 'Unhurried Taipei phrasing and polite everyday requests.',
    statusText: 'Upcoming neighbor',
    lines: [
      'Half-sugar, less ice, and a quick chat before the flower shop opens.',
      'Keep your tones unhurried. Clear rhythm beats rushing.',
    ],
  },
  {
    id: 'fruit_auntie',
    name: 'Hsiu-Chin',
    role: 'Fruit stall',
    open: true,
    avatarSrc: '/assets/sprites/spr_fruit_auntie_warm.webp',
    stripSpriteSrc: '/assets/sprites/spr_fruit_auntie_warm.webp',
    cardSrc: '/assets/sprites/spr_fruit_auntie_warm.webp',
    sceneSrc: '/assets/scenes/fruit-market-stall-16x9.webp',
    sceneAlt: 'Morning market fruit stall with wax apples, mangoes, and bananas',
    phrase: '釋迦 sik-khia',
    focus: 'Morning market numbers, weights, and fruit names.',
    statusText: 'Upcoming neighbor',
    lines: [
      'Touch this sugar apple, sweet as honey. Practice your numbers and I will throw in an extra.',
      'Morning market Taiwanese is loud, warm, and fast. Jump right in.',
    ],
  },
  {
    id: 'grandpa_te',
    name: 'Grandpa Te',
    role: 'Tea and mahjong',
    open: true,
    avatarSrc: '/assets/sprites/spr_grandpa_te_warm.webp',
    stripSpriteSrc: '/assets/sprites/spr_grandpa_te_warm.webp',
    cardSrc: '/assets/sprites/spr_grandpa_te_warm.webp',
    sceneSrc: '/assets/scenes/banyan-chess-corner-16x9.webp',
    sceneAlt: 'Banyan shade street corner with a chess table and aluminum kettle',
    phrase: '食飽未 tsia̍h-pá--bē',
    focus: 'Elder cadence, classic greetings, and checked endings.',
    statusText: 'Upcoming neighbor',
    lines: [
      'Good Taiwanese is like a good tile. Wait for the right beat, then lay it down clean.',
      'Sit and pour a cup. Every grandparent loves hearing you try.',
    ],
  },
  {
    id: 'aong',
    name: 'Boss A-Ong',
    role: 'Lane veteran',
    open: true,
    avatarSrc: '/assets/sprites/spr_aong_cheerful.webp',
    stripSpriteSrc: '/assets/sprites/spr_aong_cheerful.webp',
    cardSrc: '/assets/sprites/spr_aong_cheerful.webp',
    sceneSrc: '/assets/scenes/alley-bbq-twilight-16x9.webp',
    sceneAlt: 'Twilight alley corner with a charcoal grill and string lights',
    phrase: '免客氣 bián kheh-khì',
    focus: 'Dry humor and relaxed corner-table banter.',
    statusText: 'Upcoming neighbor',
    lines: [
      'No need to sound like a textbook. Speak like you belong on this corner.',
      'One cold tea, two phrases a day. You will hold your own at any table.',
    ],
  },
  {
    id: 'ahao',
    name: 'A-Hao',
    role: 'After-class regular',
    open: true,
    avatarSrc: '/assets/sprites/spr_ahao_cheerful.webp',
    stripSpriteSrc: '/assets/sprites/spr_ahao_cheerful.webp',
    cardSrc: '/assets/sprites/spr_ahao_cheerful.webp',
    sceneSrc: '/assets/scenes/night-market-lamb-stall-16x9.webp',
    sceneAlt: 'Warm night-market food stall under a corrugated roof',
    phrase: '歹勢 pháinn-sè',
    focus: 'Casual youth phrasing and quick everyday replies.',
    statusText: 'Upcoming neighbor',
    lines: [
      "I stop by grandma's stall after class, half for the pearls and half to keep my Taigi sharp.",
      'Say it out loud once and it sticks faster than staring at flashcards.',
    ],
  },
];

const LOOP_STEPS = [
  {
    num: '1',
    title: 'Step into a chapter',
    body: "Start at grandma's counter, then walk down the alley to the douhua cart and the morning scooter run.",
  },
  {
    num: '2',
    title: 'Hear where tones shift',
    body: 'Bobamama shows which tone slipped and how sandhi changes it when syllables connect.',
  },
  {
    num: '3',
    title: 'Unlock the next neighbor',
    body: 'Finish a chapter to meet Auntie Lin and Uncle Chen, and use the Boba Pot for two-minute reviews.',
  },
];

export function ShopCastSection({ onPearl }: { onPearl?: () => void }) {
  const [selectedId, setSelectedId] = useState<CastMember['id']>('grandma');
  const [lineIdx, setLineIdx] = useState<Record<string, number>>({});

  const active = CAST.find((c) => c.id === selectedId) ?? CAST[0];
  const activeStep = lineIdx[active.id] ?? 0;
  const currentLine = active.lines[activeStep % active.lines.length];
  const activeCardSrc = active.cardVariants?.length
    ? active.cardVariants[activeStep % active.cardVariants.length]
    : active.cardSrc;

  function handleSelect(member: CastMember) {
    if (member.id === selectedId && member.open) {
      setLineIdx((prev) => ({ ...prev, [member.id]: ((prev[member.id] ?? 0) + 1) % member.lines.length }));
      return;
    }
    setSelectedId(member.id);
    void onPearl;
  }

  function handleNextLine() {
    if (!active.open) return;
    setLineIdx((prev) => ({ ...prev, [active.id]: ((prev[active.id] ?? 0) + 1) % active.lines.length }));
  }

  return (
    <section id="shop" className="pt-12 pb-16 sm:pt-14 sm:pb-20 px-5 sm:px-6 bg-[#F6F8F7] border-t border-[#182D24]/10">
      <div className="mx-auto max-w-6xl flex flex-col gap-8 sm:gap-10">
        <div className="mx-auto max-w-[580px] text-center flex flex-col items-center gap-3">
          <h2 className="text-4xl sm:text-5xl text-[#182D24] leading-[1.06]">
            Meet the regulars on grandma&apos;s corner
          </h2>
          <p className="font-serif text-lg text-[#4E665B] leading-relaxed">
            Pick anyone along the lane to bring them up to the counter. Tap Bobamama again to see her react as you practice.
          </p>
        </div>

        {/* Signature Move: Taipei Celadon-Tile Counter Stage */}
        <div className="tile-stage rounded-2xl border-[1.5px] border-[#182D24] shadow-[5px_6px_0_rgba(24,45,36,0.12)] overflow-hidden">
          <div className="relative grid grid-cols-1 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.25fr)] gap-6 md:gap-10 items-stretch px-6 sm:px-10">
            <img
              key={active.sceneSrc}
              src={active.sceneSrc}
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#F6F8F7]/15 via-[#F6F8F7]/45 to-[#F6F8F7]/78 pointer-events-none"
              aria-hidden="true"
            />
            {/* Active character standing directly on the counter ledge */}
            <div className="relative z-10 flex items-end justify-center pt-6 sm:pt-8 h-[280px] sm:h-[324px]">
              {activeCardSrc && (
                <img
                  key={activeCardSrc}
                  src={activeCardSrc}
                  alt={`${active.name} at the counter`}
                  className={cn(
                    'h-full max-w-full object-contain object-bottom select-none transition-[transform,opacity] duration-200 drop-shadow-[0_6px_14px_rgba(24,45,36,0.24)]',
                    !active.open && 'grayscale brightness-80 blur-[2px] opacity-85'
                  )}
                />
              )}
              {!active.open && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#182D24] text-[#F6F8F7] px-4 py-2 font-sans text-xs font-medium shadow-[0_3px_0_#2D7352]">
                    <Lock className="size-3.5" />
                    {active.statusText}
                  </span>
                </div>
              )}
            </div>

            {/* Clean porcelain conversation card, vertically centered inside the tile stage */}
            <div className="relative z-10 flex items-center py-6 sm:py-8">
              <div
                key={`${active.id}-${currentLine}`}
                className="w-full animate-paper-settle bg-[#FFFFFF] rounded-xl border-[1.5px] border-[#182D24] p-6 sm:p-7 shadow-[3px_4px_0_rgba(45,115,82,0.2)] flex flex-col gap-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-baseline gap-2.5">
                    <h3 className="text-3xl text-[#182D24] leading-none">{active.name}</h3>
                    <span className="font-sans text-sm text-[#4E665B]">{active.role}</span>
                  </div>
                  <span
                    lang="zh-Hant"
                    className="inline-flex items-center rounded-md bg-[#EAF2EE] border border-[#2D7352]/25 px-2.5 py-1 font-serif text-sm text-[#182D24]"
                  >
                    {active.phrase}
                  </span>
                </div>

                <p className="font-serif text-xl sm:text-[1.4rem] text-[#182D24] leading-[1.5]" role="status" aria-live="polite">
                  &ldquo;{currentLine}&rdquo;
                </p>

                <p className="font-sans text-sm text-[#4E665B] leading-relaxed">
                  {active.focus}
                </p>

                {active.open && active.lines.length > 1 && (
                  <div className="pt-1 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={handleNextLine}
                      className="btn-stamp inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-sans text-xs font-medium cursor-pointer"
                    >
                      <MessageCircle className="size-3.5 text-[#2D7352]" />
                      <span>
                        {active.id === 'grandma' ? 'Next expression and line' : 'Another line'}
                      </span>
                    </button>
                    <span className="font-sans text-xs text-[#4E665B] tabular-nums">
                      {(activeStep % active.lines.length) + 1} / {active.lines.length}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Warm cedar counter ledge separating stage from walkable neighbor row */}
          <div className="h-3 bg-[#C87228]/25 border-t border-b border-[#182D24]/20" aria-hidden="true" />

          {/* Walkable Horizontal Taipei Street-Corner Cast Strip (replaces 9 tiny SaaS pills) */}
          <div
            role="group"
            aria-label="People you can meet in the shop"
            className="bg-[#FFFFFF] p-3 sm:p-4 grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2"
          >
            {CAST.map((member) => {
              const isSelected = member.id === active.id;
              const resolvedAvatarSrc =
                member.open && member.avatarSrc
                  ? (member.stripSpriteSrc ?? resolveCastAvatarSrc(member.id, true) ?? member.avatarSrc)
                  : !member.open && member.lockedAvatarSrc
                    ? (resolveCastAvatarSrc(member.id, false) ?? member.lockedAvatarSrc)
                    : null;
              const isLockedAvatar = Boolean(!member.open && member.lockedAvatarSrc);
              return (
                <button
                  key={member.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSelect(member)}
                  className={cn(
                    'group flex flex-col items-center justify-end rounded-lg border px-1.5 pt-2 pb-2 transition-[transform,background-color,border-color,box-shadow,opacity] duration-150 cursor-pointer font-sans active:scale-[0.97]',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D7352] focus-visible:ring-offset-1',
                    isSelected
                      ? 'bg-[#EAF2EE] border-[#182D24] shadow-[0_3px_0_#2D7352] -translate-y-0.5'
                      : member.open
                        ? 'bg-[#F6F8F7] border-[#182D24]/14 hover:border-[#182D24]/50 hover:bg-[#EAF2EE]/60'
                        : 'bg-[#F6F8F7]/65 border-[#182D24]/10 opacity-80 hover:opacity-100'
                  )}
                >
                  <div
                    className={cn(
                      'w-full h-16 flex items-end justify-center overflow-hidden',
                      isLockedAvatar && 'overflow-visible rounded-none items-center'
                    )}
                  >
                    {resolvedAvatarSrc && (
                      <img
                        src={resolvedAvatarSrc}
                        alt={member.open ? member.name : ''}
                        className={cn(
                          isLockedAvatar
                            ? 'size-12 object-contain'
                            : 'h-full w-full object-contain object-bottom transition-transform duration-200 group-hover:scale-[1.05]'
                        )}
                      />
                    )}
                  </div>
                  <span className="mt-1.5 text-xs font-medium text-[#182D24] leading-tight truncate max-w-full inline-flex items-center gap-1">
                    {member.name}
                    {!member.open && <Lock className="size-2.5 text-[#4E665B] shrink-0" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Clean 3-step sequence (genuine sequence, plain numbers, zero AI boilerplate cards) */}
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6 border-t border-[#182D24]/12 list-none p-0 m-0">
          {LOOP_STEPS.map((step) => (
            <li key={step.num} className="flex flex-col gap-2">
              <span className="font-sans text-xs font-semibold text-[#2D7352]">
                Step {step.num}
              </span>
              <h3 className="text-2xl text-[#182D24]">{step.title}</h3>
              <p className="font-serif text-[0.98rem] text-[#4E665B] leading-relaxed">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
