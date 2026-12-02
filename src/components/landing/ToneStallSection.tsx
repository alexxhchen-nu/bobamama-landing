import { useState } from 'react';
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
    title: 'Close — that stays high and flat.',
    body: 'A steady high tone sounds like a different word. For a-má (阿嬤), start high and drop cleanly.',
  },
  {
    id: 't2',
    label: 'High falling (Tone 2)',
    pitchPath: 'M 24 20 Q 120 34 216 74',
    correct: true,
    title: 'Spot on — Tone 2 high falling.',
    body: 'Warm, crisp, unmistakable a-má (阿嬤). That falling contour is the heart of calling grandma.',
  },
  {
    id: 't5',
    label: 'Rising (Tone 5)',
    pitchPath: 'M 24 66 Q 120 56 216 20',
    correct: false,
    title: 'Almost — that rises like a question.',
    body: 'Tone 5 climbs upward (like tê 茶). Flip the direction for a-má: start bright and glide down.',
  },
  {
    id: 't7',
    label: 'Mid level (Tone 7)',
    pitchPath: 'M 24 46 L 216 46',
    correct: false,
    title: 'Gentle middle — a bit too level.',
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
    <section id="tones" className="py-20 sm:py-28 px-5 sm:px-6 bg-[#FBF2E3]/45">
      <div className="mx-auto max-w-[600px] flex flex-col items-center gap-9 text-center">
        <div className="flex flex-col gap-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#986524]">
            Mini Tone Check · Zero Audio Needed
          </p>
          <h2 className="text-4xl sm:text-5xl text-[#241912]">
            Tones people <em className="italic text-[#5D3D21]">actually</em> understand
          </h2>
          <p className="font-serif text-lg text-[#6E5643] leading-relaxed">
            Taiwanese has seven tones, and they shift when words connect. Pick the pitch shape for calling grandma right here, 100% visually.
          </p>
        </div>

        {/* Direct-on-paper pitch sketch (zero nested cards) */}
        <div className="w-full flex flex-col items-center gap-6 pt-2">
          <div className="flex flex-col items-center gap-1">
            <h3 className="text-5xl sm:text-6xl text-[#241912]">a-má</h3>
            <p className="font-serif italic text-base text-[#6E5643]">
              Grandma · Which pitch contour fits &ldquo;má&rdquo;?
            </p>
          </div>

          <div className="w-full max-w-md py-2">
            <svg viewBox="0 0 240 96" className="w-full h-auto" role="img" aria-label="Pitch contour preview">
              <line x1="24" y1="22" x2="220" y2="22" stroke="rgba(93,61,33,0.18)" strokeDasharray="3 5" />
              <line x1="24" y1="48" x2="220" y2="48" stroke="rgba(93,61,33,0.18)" strokeDasharray="3 5" />
              <line x1="24" y1="74" x2="220" y2="74" stroke="rgba(93,61,33,0.18)" strokeDasharray="3 5" />
              <text x="4" y="25" fontSize="9" fill="#6E5643" fontFamily="monospace">Hi</text>
              <text x="4" y="51" fontSize="9" fill="#6E5643" fontFamily="monospace">Mid</text>
              <text x="4" y="77" fontSize="9" fill="#6E5643" fontFamily="monospace">Lo</text>
              <path
                d={active ? active.pitchPath : 'M 28 48 L 216 48'}
                fill="none"
                stroke={active ? (active.correct ? '#5D3D21' : '#8E443D') : '#D99156'}
                strokeWidth="4.5"
                strokeLinecap="round"
                className="transition-all duration-300 ease-out"
              />
            </svg>
          </div>

          <ToggleGroup
            type="single"
            value={picked}
            onValueChange={handleValueChange}
            className="flex flex-wrap justify-center gap-2.5 w-full font-sans"
          >
            {CHOICES.map((c) => (
              <ToggleGroupItem
                key={c.id}
                value={c.id}
                variant="outline"
                className="btn-stamp rounded-full px-4 py-2 h-auto text-sm font-medium data-[state=on]:bg-[#241912] data-[state=on]:text-[#FCF9F2] data-[state=on]:border-[#241912] data-[state=on]:shadow-[0_2px_0_#986524]"
              >
                {c.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>

          <div
            key={active ? active.id : 'idle'}
            role="status"
            aria-live="polite"
            className="animate-paper-settle min-h-[72px] max-w-[460px] pt-2"
          >
            <p
              className={
                !active
                  ? 'font-serif italic text-base text-[#6E5643]'
                  : active.correct
                    ? 'font-serif text-lg font-medium text-[#5D3D21]'
                    : 'font-serif text-lg font-medium text-[#8E443D]'
              }
            >
              {active ? active.title : 'Tap any pitch contour above to test your ear.'}
            </p>
            <p className="font-serif text-sm sm:text-base text-[#6E5643] mt-1 leading-relaxed">
              {active ? active.body : 'Bobamama shows you the exact pitch shape immediately — even with sound muted.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
