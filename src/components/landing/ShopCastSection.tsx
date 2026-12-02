import { useState } from 'react';
import { Lock } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface CastMember {
  id: 'grandma' | 'learner' | 'auntie' | 'driver';
  name: string;
  role: string;
  open: boolean;
  monogram: string;
  avatarSrc?: string;
  lockedAvatarSrc?: string;
  cardSrc?: string;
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
    cardSrc: '/assets/cards/card_bobamama.webp',
    cardNo: 'NO. 01',
    signature: '阿嬤 (a-má) · Tone 2',
    focus: 'Falling pitch & warm stall greetings',
    statusText: 'Open · Chapter 1',
    lines: [
      "Come sit. Order a drink. We'll fix your tones between customers.",
      "Ji̍p-lâi tsē! Don't worry about getting it perfect — grandma hears what you mean.",
      'Say tsin-tsu ling-tê slowly first, then let the non-final syllables glide.',
    ],
  },
  {
    id: 'learner',
    name: 'A-Ming',
    role: 'Fellow Regular',
    open: true,
    monogram: 'A',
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
    lockedAvatarSrc: '/assets/avatars/auntie-lin-locked.svg',
    cardSrc: '/assets/cards/card_auntie.webp',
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
    lockedAvatarSrc: '/assets/avatars/uncle-chen-locked.svg',
    cardSrc: '/assets/cards/card_uncle.webp',
    cardNo: 'NO. 04',
    signature: '多謝 (to-siā) · All 7 Tones',
    focus: 'Fast alley banter & checked stops',
    statusText: 'Locked · Finish Chapter 2',
    lines: [
      'Clear Auntie Lin’s snack lane (or 3 daily reviews) and hop on my morning scooter run!',
    ],
  },
];

const LOOP_STEPS = [
  {
    num: '01',
    title: 'Enter a story chapter',
    body: 'Each chapter is a scene in the neighborhood: grandma’s counter, snack lane, scooter run. Not a dry vocab list.',
  },
  {
    num: '02',
    title: 'Speak, get corrected',
    body: 'Bobamama listens and shows exactly which tone slipped and how sandhi shifts it in real speech.',
  },
  {
    num: '03',
    title: 'Unlock the alley',
    body: 'Master a chapter to meet Auntie Lin and Uncle Chen, while your Boba Pot schedules quick 2-minute tone reviews.',
  },
];

export function ShopCastSection({ onPearl }: { onPearl: () => void }) {
  const [selectedId, setSelectedId] = useState<CastMember['id']>('grandma');
  const [lineIdx, setLineIdx] = useState<Record<string, number>>({});

  const active = CAST.find((c) => c.id === selectedId) ?? CAST[0];
  const currentLine = active.lines[(lineIdx[active.id] ?? 0) % active.lines.length];

  function handleSelect(member: CastMember) {
    setSelectedId(member.id);
    if (member.open) {
      setLineIdx((prev) => ({ ...prev, [member.id]: ((prev[member.id] ?? 0) + 1) % member.lines.length }));
      onPearl();
    }
  }

  return (
    <section id="shop" className="py-16 md:py-20 px-4 sm:px-6">
      <div className="mx-auto max-w-5xl flex flex-col gap-8">
        <div className="flex flex-col gap-3 max-w-2xl">
          <h2 className="text-3xl sm:text-4xl">The shop is your home screen</h2>
          <p className="text-muted-foreground text-base sm:text-lg">
            Walk into the pearl milk tea stall. Unlock neighbors. Chat in Taiwanese. Open storylines as you go — the world comes first.
          </p>
        </div>

        <div className="flex flex-col gap-5">
          <div className="overflow-hidden rounded-2xl border bg-card shadow-md">
            <img
              src="/assets/bobamama-characters.jpg"
              alt="First-person view across the sunlit boba counter as Grandma Bobamama hands you a fresh glass of pearl milk tea while a tabby cat naps beside the window"
              width={1280}
              height={720}
              loading="lazy"
              className="w-full h-auto block transition-transform duration-500 hover:scale-[1.015]"
            />
          </div>

          <div
            role="group"
            aria-label="People you can meet in the shop"
            className="grid grid-cols-2 lg:grid-cols-4 gap-3"
          >
            {CAST.map((member) => {
              const isSelected = member.id === active.id;
              return (
                <button
                  key={member.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSelect(member)}
                  className={cn(
                    'relative flex items-center gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer min-w-0',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                    member.open
                      ? isSelected
                        ? 'bg-secondary border-primary shadow-sm'
                        : 'bg-card hover:bg-secondary/60 border-border shadow-xs'
                      : isSelected
                        ? 'bg-muted border-primary/50'
                        : 'bg-muted/80 border-border/80'
                  )}
                >
                  <Avatar className="size-10 shrink-0 border border-border">
                    {member.avatarSrc ? (
                      <AvatarImage src={member.avatarSrc} alt={member.name} className="object-cover" />
                    ) : member.lockedAvatarSrc ? (
                      <AvatarImage src={member.lockedAvatarSrc} alt="" className="object-cover" />
                    ) : null}
                    <AvatarFallback className="font-serif bg-secondary text-secondary-foreground">
                      {member.monogram}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col min-w-0">
                    <span className="font-semibold text-sm text-foreground truncate">{member.name}</span>
                    <span className={cn('text-xs font-medium', member.open ? 'text-primary' : 'text-muted-foreground')}>
                      {member.open ? 'Open' : 'Locked'}
                    </span>
                  </div>
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute top-2.5 right-2.5 size-2 rounded-full bg-primary ring-4 ring-primary/15"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[224px_minmax(0,1fr)] gap-5 items-start">
            <Card className="overflow-hidden p-3 gap-3 max-w-[240px] mx-auto md:mx-0 w-full">
              <div className="relative aspect-[2/3] overflow-hidden rounded-lg bg-secondary">
                <Badge className="absolute top-2.5 left-2.5 z-10 bg-oolong text-white font-mono text-[11px] border-0">
                  {active.cardNo}
                </Badge>
                {active.cardSrc ? (
                  <img
                    src={active.cardSrc}
                    alt={`${active.name} character card`}
                    className={cn(
                      'w-full h-full object-cover transition-all duration-300',
                      !active.open && 'grayscale brightness-80 blur-[2px]'
                    )}
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-b from-secondary to-muted">
                    <span className="font-serif text-lg text-secondary-foreground">{active.name}</span>
                    <span className="text-xs text-muted-foreground mt-1">Portrait card simmering</span>
                  </div>
                )}
                {!active.open && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="size-20 rounded-full bg-oolong/90 text-white border-2 border-dashed border-white/60 flex flex-col items-center justify-center -rotate-12 font-mono text-[11px] tracking-widest">
                      <Lock className="size-4 mb-0.5" />
                      SEALED
                    </div>
                  </div>
                )}
              </div>
              <div className="text-center border-t border-dashed pt-2">
                <p className="font-serif text-lg leading-tight text-foreground">{active.name}</p>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mt-0.5">
                  {active.role}
                </p>
              </div>
            </Card>

            <div className="flex flex-col gap-4 min-w-0">
              <Card className="border-l-4 border-l-primary shadow-xs">
                <CardHeader className="pb-2">
                  <CardTitle className="font-sans text-base font-semibold">{active.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed" role="status" aria-live="polite">
                    {currentLine}
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-muted/70 border-dashed shadow-none">
                <CardContent className="pt-5 grid gap-2.5 text-sm">
                  <div className="grid grid-cols-[84px_minmax(0,1fr)] gap-3 items-baseline">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Signature</span>
                    <span className="font-medium text-foreground break-words" lang="zh-Hant">{active.signature}</span>
                  </div>
                  <div className="grid grid-cols-[84px_minmax(0,1fr)] gap-3 items-baseline">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Focus</span>
                    <span className="font-medium text-foreground break-words">{active.focus}</span>
                  </div>
                  <div className="grid grid-cols-[84px_minmax(0,1fr)] gap-3 items-baseline">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</span>
                    <span className="font-medium text-foreground break-words">{active.statusText}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-3 gap-4 list-none p-0 m-0">
          {LOOP_STEPS.map((step) => (
            <li key={step.num}>
              <Card className="h-full shadow-xs">
                <CardHeader className="gap-3">
                  <Badge variant="secondary" className="w-fit font-mono rounded-full px-2.5 py-1">
                    {step.num}
                  </Badge>
                  <CardTitle className="text-xl">{step.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm leading-relaxed">{step.body}</CardDescription>
                </CardContent>
              </Card>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
