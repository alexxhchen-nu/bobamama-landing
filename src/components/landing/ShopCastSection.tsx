import { useState } from 'react';
import { Lock } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ResponsivePicture } from '@/components/ResponsivePicture';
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
  monogram: string;
  avatarSrc?: string;
  pillAvatarSrc?: string;
  lockedAvatarSrc?: string;
  cardSrc?: string;
  cardVariants?: string[];
  isCutout?: boolean;
  cardNo: string;
  signature: string;
  focus: string;
  statusText: string;
  lines: string[];
}

const CAST: CastMember[] = [
  {
    id: 'grandma',
    name: 'Bobamama',
    role: 'Stall Owner',
    open: true,
    monogram: 'B',
    avatarSrc: '/assets/avatars/bobamama-2x.webp',
    pillAvatarSrc: '/assets/sprites/spr_bobamama_warm.webp',
    cardSrc: '/assets/sprites/spr_bobamama_warm.webp',
    cardVariants: [
      '/assets/sprites/spr_bobamama_warm.webp',
      '/assets/sprites/spr_bobamama_listen.webp',
      '/assets/sprites/spr_bobamama_encourage.webp',
      '/assets/sprites/spr_bobamama_proud.webp',
      '/assets/sprites/spr_bobamama_tease.webp',
    ],
    isCutout: true,
    cardNo: 'NO. 01',
    signature: '阿嬤 (a-má) · Tone 2',
    focus: 'Falling pitch & warm stall greetings',
    statusText: 'Open · Chapter 1',
    lines: [
      "Come sit. Order a drink. We'll fix your tones between customers.",
      'Go ahead, try saying tsin-tsu ling-tê — grandma is listening closely.',
      "Take your time. Don't worry about getting it perfect on the first sip.",
      'Hó! Clean tone glide — you sounded just like a Taipei regular!',
      'Ai-io, trying to sneak past Tone 3? Grandma caught that one.',
    ],
  },
  {
    id: 'learner',
    name: 'A-Ming',
    role: 'Fellow Regular',
    open: true,
    monogram: 'A',
    avatarSrc: '/assets/sprites/spr_aming_cheerful.webp',
    cardSrc: '/assets/sprites/spr_aming_cheerful.webp',
    isCutout: true,
    cardNo: 'NO. 02',
    signature: '真好啉 (tsin hó-lim) · Sandhi',
    focus: 'Heritage ear-to-voice warm-ups',
    statusText: 'Open · Chapter 1',
    lines: [
      'I grew up understanding my grandparents, too. Ordering out loud is where everything clicks.',
      'Once you see the sandhi circle once, half the mystery disappears.',
    ],
  },
  {
    id: 'auntie',
    name: 'Auntie Lin',
    role: 'Snack Lane Neighbor',
    open: false,
    monogram: 'L',
    avatarSrc: '/assets/avatars/auntie-lin-2x.webp',
    lockedAvatarSrc: '/assets/avatars/auntie-lin-locked.svg',
    cardSrc: '/assets/cards/cutouts/card_auntie_cutout.webp',
    isCutout: true,
    cardNo: 'NO. 03',
    signature: '豆花 (tāu-hue) · Tone 7 → 3',
    focus: 'Mid-to-low shifts & topping orders',
    statusText: 'Locked · Finish Chapter 1',
    lines: [
      'Finish Chapter 1 at Bobamama’s stall and pull up a stool at my douhua cart next door!',
    ],
  },
  {
    id: 'driver',
    name: 'Uncle Chen',
    role: 'Scooter Delivery',
    open: false,
    monogram: 'C',
    avatarSrc: '/assets/avatars/uncle-chen-2x.webp',
    lockedAvatarSrc: '/assets/avatars/uncle-chen-locked.svg',
    cardSrc: '/assets/cards/cutouts/card_uncle_cutout.webp',
    isCutout: true,
    cardNo: 'NO. 04',
    signature: '多謝 (to-siā) · All 7 Tones',
    focus: 'Fast alley banter & checked stops',
    statusText: 'Locked · Finish Chapter 2',
    lines: [
      'Clear Auntie Lin’s snack lane (or 3 daily reviews) and hop on my morning scooter run!',
    ],
  },
  {
    id: 'yating',
    name: 'Ya-Ting',
    role: 'Corner Florist',
    open: true,
    monogram: 'Y',
    avatarSrc: '/assets/sprites/spr_yating_warm.webp',
    cardSrc: '/assets/sprites/spr_yating_warm.webp',
    isCutout: true,
    cardNo: 'NO. 05',
    signature: '水喔 (suí--ooh) · Everyday Compliments',
    focus: 'Calm Taipei phrasing & polite requests',
    statusText: 'Neighborhood Cast · Preview',
    lines: [
      'Half-sugar, less ice, and a quick chat before the flower shop opens.',
      'Keep your tones unhurried — clear rhythm always beats rushing.',
    ],
  },
  {
    id: 'fruit_auntie',
    name: 'Sister Hsiu-Chin',
    role: 'Fruit Stall Auntie',
    open: true,
    monogram: 'S',
    avatarSrc: '/assets/sprites/spr_fruit_auntie_warm.webp',
    cardSrc: '/assets/sprites/spr_fruit_auntie_warm.webp',
    isCutout: true,
    cardNo: 'NO. 06',
    signature: '釋迦 (sik-khia) · Market Bargaining',
    focus: 'Lively market numbers & fruit names',
    statusText: 'Neighborhood Cast · Preview',
    lines: [
      'Touch this sugar apple — sweet as honey! Practice your numbers and I will throw in an extra.',
      'Morning market Taiwanese is loud, warm, and fast. Jump right in!',
    ],
  },
  {
    id: 'grandpa_te',
    name: 'Grandpa Te',
    role: 'Tea & Mahjong Elder',
    open: true,
    monogram: 'T',
    avatarSrc: '/assets/sprites/spr_grandpa_te_warm.webp',
    cardSrc: '/assets/sprites/spr_grandpa_te_warm.webp',
    isCutout: true,
    cardNo: 'NO. 07',
    signature: '食飽未 (tsia̍h-pá--bē) · Classic Idioms',
    focus: 'Elder cadence & checked-tone endings',
    statusText: 'Neighborhood Cast · Preview',
    lines: [
      'Good Taiwanese is like a good tile — wait for the right beat, then lay it down clean.',
      'Sit and pour a cup. Every grandparent loves hearing you try.',
    ],
  },
  {
    id: 'aong',
    name: 'Boss A-Ong',
    role: 'Lane Veteran',
    open: true,
    monogram: 'O',
    avatarSrc: '/assets/sprites/spr_aong_cheerful.webp',
    cardSrc: '/assets/sprites/spr_aong_cheerful.webp',
    isCutout: true,
    cardNo: 'NO. 08',
    signature: '免客氣 (bián kheh-khì) · Street Slang',
    focus: 'Dry humor & relaxed neighborhood banter',
    statusText: 'Neighborhood Cast · Preview',
    lines: [
      'No need to sound like a textbook. Speak like you belong on this corner.',
      'One cold tea, two phrases a day — you will hold your own at any table.',
    ],
  },
  {
    id: 'ahao',
    name: 'Brother A-Hao',
    role: 'Regular Student',
    open: true,
    monogram: 'H',
    avatarSrc: '/assets/sprites/spr_ahao_cheerful.webp',
    cardSrc: '/assets/sprites/spr_ahao_cheerful.webp',
    isCutout: true,
    cardNo: 'NO. 09',
    signature: '歹勢 (pháinn-sè) · Casual Replies',
    focus: 'Natural youth phrasing & quick comebacks',
    statusText: 'Neighborhood Cast · Preview',
    lines: [
      'I stop by grandma’s stall after class — half for the pearls, half to keep my Taigi sharp.',
      'Say it out loud once and it sticks way faster than staring at flashcards.',
    ],
  },
];

const LOOP_STEPS = [
  {
    num: '01',
    title: 'Step into a chapter',
    body: 'Each chapter is a short neighborhood scene: grandma’s counter, the douhua stall, and the morning scooter run.',
  },
  {
    num: '02',
    title: 'Pick the tone you hear',
    body: 'Bobamama shows which tone slipped and how sandhi shifts it when syllables connect in a phrase.',
  },
  {
    num: '03',
    title: 'Unlock the next neighbor',
    body: 'Finish a chapter to meet Auntie Lin and Uncle Chen, and use the Boba Pot for two-minute reviews.',
  },
];

export function ShopCastSection({ onPearl }: { onPearl: () => void }) {
  const [selectedId, setSelectedId] = useState<CastMember['id']>('grandma');
  const [lineIdx, setLineIdx] = useState<Record<string, number>>({});

  const active = CAST.find((c) => c.id === selectedId) ?? CAST[0];
  const activeStep = lineIdx[active.id] ?? 0;
  const currentLine = active.lines[activeStep % active.lines.length];
  const activeCardSrc = active.cardVariants?.length
    ? active.cardVariants[activeStep % active.cardVariants.length]
    : active.cardSrc;

  function handleSelect(member: CastMember) {
    setSelectedId(member.id);
    if (member.open) {
      setLineIdx((prev) => ({ ...prev, [member.id]: ((prev[member.id] ?? 0) + 1) % member.lines.length }));
      onPearl();
    }
  }

  return (
    <section id="shop" className="py-20 sm:py-28 px-5 sm:px-6 bg-[#FCF9F2]">
      <div className="mx-auto max-w-4xl flex flex-col gap-12">
        <div className="mx-auto max-w-[540px] flex flex-col gap-3 text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#986524]">
            The Neighborhood
          </p>
          <h2 className="text-4xl sm:text-5xl text-[#241912]">
            The shop is your <em className="italic text-[#5D3D21]">home screen</em>
          </h2>
          <p className="font-serif text-lg text-[#6E5643] leading-relaxed">
            Walk into the pearl milk tea stall, meet the neighbors, and practice Taiwanese through everyday counter scenes.
          </p>
        </div>

        <figure className="mx-auto max-w-3xl w-full group">
          <div className="paper-frame p-2 md:rotate-[0.4deg] group-hover:rotate-0">
            <div className="aspect-[16/9] overflow-hidden bg-[#FBF2E3]">
              <ResponsivePicture
                assetId="bobamama-characters"
                alt="First-person view across the sunlit boba counter as Grandma Bobamama hands you a fresh glass of pearl milk tea while a tabby cat naps beside the window"
                sizes="(max-width: 1024px) 100vw, 768px"
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
              />
            </div>
          </div>
        </figure>

        {/* Minimal bookmark-style character selector */}
        <div
          role="group"
          aria-label="People you can meet in the shop"
          className="flex flex-wrap justify-center gap-2.5 font-sans"
        >
          {CAST.map((member) => {
            const isSelected = member.id === active.id;
            const resolvedAvatarSrc =
              member.open && member.avatarSrc
                ? (member.pillAvatarSrc ?? resolveCastAvatarSrc(member.id, true) ?? member.avatarSrc)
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
                  'inline-flex items-center gap-2.5 rounded-full border px-3.5 py-1.5 text-sm transition-all duration-200 cursor-pointer',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#986524] focus-visible:ring-offset-2',
                  isSelected
                    ? 'bg-[#241912] text-[#FCF9F2] border-[#241912] shadow-[0_2px_0_#986524] -translate-y-0.5'
                    : member.open
                      ? 'bg-[#FCF9F2] text-[#241912] border-[#5D3D21]/30 hover:bg-[#FBF2E3] hover:-translate-y-0.5'
                      : 'bg-[#F5ECE0]/70 text-[#6E5643] border-[#5D3D21]/18 hover:bg-[#F5ECE0]'
                )}
              >
                <Avatar
                  className={cn(
                    'size-6 shrink-0 border border-[#5D3D21]/25',
                    isLockedAvatar && 'overflow-visible rounded-none border-0'
                  )}
                >
                  {resolvedAvatarSrc && (
                    <AvatarImage
                      src={resolvedAvatarSrc}
                      alt={member.open ? member.name : ''}
                      className={cn(
                        'object-cover',
                        member.open && 'object-top bg-[#FBF2E3]'
                      )}
                    />
                  )}
                  <AvatarFallback className="font-serif text-xs bg-[#FBF2E3] text-[#5C3719]">
                    {member.monogram}
                  </AvatarFallback>
                </Avatar>
                <span className="font-medium">{member.name}</span>
                {!member.open && <Lock className="size-3 opacity-65" />}
              </button>
            );
          })}
        </div>

        {/* Clean 2-column storybook portrait + direct-on-paper notes (zero nested boxes) */}
        <div className="mx-auto max-w-3xl w-full grid grid-cols-1 md:grid-cols-[230px_minmax(0,1fr)] gap-8 md:gap-12 items-center">
          <div className="paper-frame p-2.5 flex flex-col gap-2.5 max-w-[248px] mx-auto md:mx-0 w-full md:-rotate-[1.2deg] hover:rotate-0">
            <div className="relative aspect-[4/5] overflow-hidden bg-[#FBF2E3]">
              <span className="absolute top-2 left-2 z-10 rounded-full bg-[#241912] text-[#FCF9F2] font-mono text-[10px] px-2 py-0.5 tracking-wider">
                {active.cardNo}
              </span>
              {activeCardSrc ? (
                <img
                  src={activeCardSrc}
                  alt={`${active.name} character card`}
                  className={cn(
                    'w-full h-full transition-all duration-300',
                    active.isCutout
                      ? activeCardSrc.includes('/sprites/')
                        ? 'object-contain object-bottom px-0.5 pt-3'
                        : 'object-contain object-bottom px-3 pt-5'
                      : 'object-cover',
                    !active.open && 'grayscale brightness-80 blur-[2px]'
                  )}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-[#FBF2E3]">
                  <span className="text-2xl text-[#5C3719]" style={{ fontFamily: 'var(--font-display)' }}>
                    {active.name}
                  </span>
                  <span className="font-sans text-xs text-[#6E5643] mt-1">Portrait card simmering</span>
                </div>
              )}
              {!active.open && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="size-20 rounded-full bg-[#241912]/90 text-[#FCF9F2] border-2 border-dashed border-[#D99156]/80 flex flex-col items-center justify-center -rotate-12 font-mono text-[11px] tracking-widest">
                    <Lock className="size-4 mb-0.5" />
                    SEALED
                  </div>
                </div>
              )}
            </div>
            <div className="text-center border-t border-dashed border-[#5D3D21]/25 pt-2">
              <p className="text-xl leading-tight text-[#241912]" style={{ fontFamily: 'var(--font-display)' }}>
                {active.name}
              </p>
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#6E5643] mt-0.5">
                {active.role}
              </p>
            </div>
          </div>

          <div key={`${active.id}-${currentLine}`} className="animate-paper-settle flex flex-col gap-6 min-w-0">
            <blockquote className="border-l-2 border-[#D99156] pl-5 py-1">
              <p className="font-serif italic text-xl sm:text-2xl text-[#241912] leading-[1.55]" role="status" aria-live="polite">
                &ldquo;{currentLine}&rdquo;
              </p>
              <footer className="mt-2 font-mono text-[11px] uppercase tracking-wider text-[#986524]">
                {active.name} · Tap name again for another line
              </footer>
            </blockquote>

            <dl className="grid gap-3 pt-2 border-t border-[#5D3D21]/14 text-sm font-sans">
              <div className="grid grid-cols-[88px_minmax(0,1fr)] gap-3 items-baseline">
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[#6E5643]">Signature</dt>
                <dd className="font-serif text-base text-[#241912] break-words" lang="zh-Hant">{active.signature}</dd>
              </div>
              <div className="grid grid-cols-[88px_minmax(0,1fr)] gap-3 items-baseline">
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[#6E5643]">Focus</dt>
                <dd className="text-[#35261B] break-words">{active.focus}</dd>
              </div>
              <div className="grid grid-cols-[88px_minmax(0,1fr)] gap-3 items-baseline">
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[#6E5643]">Status</dt>
                <dd className="text-[#986524] font-medium break-words">{active.statusText}</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Borderless 3-column chapter rhythm */}
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-10 border-t border-[#5D3D21]/12 list-none p-0 m-0">
          {LOOP_STEPS.map((step) => (
            <li key={step.num} className="flex flex-col gap-2">
              <span className="text-3xl italic text-[#D99156] leading-none" style={{ fontFamily: 'var(--font-display)' }}>
                {step.num}
              </span>
              <h3 className="text-2xl text-[#241912]">{step.title}</h3>
              <p className="font-serif text-[0.98rem] text-[#6E5643] leading-relaxed">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
