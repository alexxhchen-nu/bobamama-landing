import { useState } from 'react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

interface ToneChoice {
  id: string;
  label: string;
  pitchPath: string;
  correct: boolean;
  title: string;
  body: string;
}

const CHOICES: ToneChoice[] = [
  {
    id: 't1',
    label: 'High flat (Tone 1)',
    pitchPath: 'M 24 22 L 216 22',
    correct: false,
    title: 'Close — that stays high and flat!',
    body: 'A steady high tone sounds like a different word. For a-má (阿嬤), start high and drop cleanly.',
  },
  {
    id: 't2',
    label: 'High falling (Tone 2)',
    pitchPath: 'M 24 20 Q 120 34 216 74',
    correct: true,
    title: 'Spot on — Tone 2 high falling!',
    body: 'Warm, crisp, unmistakable a-má (阿嬤). That falling contour is the heart of calling grandma.',
  },
  {
    id: 't5',
    label: 'Rising (Tone 5)',
    pitchPath: 'M 24 66 Q 120 56 216 20',
    correct: false,
    title: 'Almost — that rises like a question!',
    body: 'Tone 5 climbs upward (like tê 茶). Flip the direction for a-má: start bright and glide down.',
  },
  {
    id: 't7',
    label: 'Mid level (Tone 7)',
    pitchPath: 'M 24 46 L 216 46',
    correct: false,
    title: 'Gentle middle — a bit too level!',
    body: 'Tone 7 sits evenly in the middle. Give má a clear downward drop from high to low.',
  },
];

export function ToneStallSection({ onCorrect }: { onCorrect: () => void }) {
  const [picked, setPicked] = useState<string>('');
  const [awarded, setAwarded] = useState(false);

  const active = CHOICES.find((c) => c.id === picked);

  function handleValueChange(val: string) {
    if (!val) return;
    setPicked(val);
    const hit = CHOICES.find((c) => c.id === val);
    if (hit?.correct && !awarded) {
      setAwarded(true);
      onCorrect();
    }
  }

  return (
    <section id="tones" className="py-20 sm:py-24 px-5 sm:px-6 border-t border-[#5D3D21]/14 bg-[#FCF9F2]">
      <div className="mx-auto max-w-3xl flex flex-col gap-10">
        <div className="mx-auto max-w-[540px] flex flex-col gap-3 text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#986524]">
            Mini Tone Check · Zero Audio Needed
          </p>
          <h2 className="text-3xl sm:text-4xl text-[#241912]">Tones people actually understand</h2>
          <p className="font-serif text-base sm:text-lg text-[#6E5643] leading-relaxed">
            Taiwanese has seven tones, and they shift when words connect. Try picking the pitch shape for calling grandma right here, 100% visually.
          </p>
        </div>

        <div className="paper-sheet rounded-xl p-6 sm:p-8 flex flex-col gap-6 bg-[#FFFFFF]">
          <div className="text-center flex flex-col items-center gap-1.5">
            <h3 className="text-4xl sm:text-5xl font-serif text-[#241912]">a-má</h3>
            <p className="text-sm text-[#6E5643]">
              Grandma · Which pitch contour fits the second syllable &ldquo;má&rdquo;?
            </p>
          </div>

          <div className="mx-auto w-full max-w-md rounded-lg border border-[#5D3D21]/20 bg-[#FCF9F2] p-4">
            <svg viewBox="0 0 240 96" className="w-full h-auto" role="img" aria-label="Pitch contour preview">
              <line x1="20" y1="22" x2="220" y2="22" stroke="rgba(93,61,33,0.16)" strokeDasharray="4 4" />
              <line x1="20" y1="48" x2="220" y2="48" stroke="rgba(93,61,33,0.16)" strokeDasharray="4 4" />
              <line x1="20" y1="74" x2="220" y2="74" stroke="rgba(93,61,33,0.16)" strokeDasharray="4 4" />
              <text x="6" y="26" fontSize="9" fill="#6E5643" fontFamily="monospace">Hi</text>
              <text x="6" y="52" fontSize="9" fill="#6E5643" fontFamily="monospace">Mid</text>
              <text x="6" y="78" fontSize="9" fill="#6E5643" fontFamily="monospace">Lo</text>
              <path
                d={active ? active.pitchPath : 'M 24 48 L 216 48'}
                fill="none"
                stroke={active ? (active.correct ? '#5D3D21' : '#8E443D') : '#D99156'}
                strokeWidth="5"
                strokeLinecap="round"
                className="transition-all duration-300"
              />
            </svg>
          </div>

          <ToggleGroup
            type="single"
            value={picked}
            onValueChange={handleValueChange}
            className="flex flex-wrap justify-center gap-2.5 w-full"
          >
            {CHOICES.map((c) => (
              <ToggleGroupItem
                key={c.id}
                value={c.id}
                variant="outline"
                className="rounded-full px-4 py-2 h-auto border-[#241912]/70 bg-[#FCF9F2] text-[#241912] shadow-[0_1.5px_0_#241912] hover:bg-[#FBF2E3] data-[state=on]:bg-[#241912] data-[state=on]:text-[#FCF9F2] data-[state=on]:border-[#241912]"
              >
                {c.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>

          <Alert
            className={
              !active
                ? 'bg-[#FCF9F2] border-[#5D3D21]/20 text-[#241912]'
                : active.correct
                  ? 'bg-[#FBF2E3] border-[#986524] text-[#241912]'
                  : 'bg-[#FAF0EE] border-[#8E443D] text-[#5C231D]'
            }
          >
            {active?.correct ? <CheckCircle2 className="size-4 text-[#986524]" /> : <Sparkles className="size-4 text-[#D99156]" />}
            <AlertTitle>{active ? active.title : 'Tap any pitch contour above to test your ear.'}</AlertTitle>
            <AlertDescription>
              {active ? active.body : 'Bobamama shows you the exact pitch shape immediately — even with sound muted.'}
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </section>
  );
}
