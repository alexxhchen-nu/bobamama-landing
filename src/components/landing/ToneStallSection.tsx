import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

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
    title: 'Close. That stays high and flat.',
    body: 'A steady high tone sounds like a different word. For a-má (阿嬤), start high and drop cleanly.',
  },
  {
    id: 't2',
    label: 'High falling (Tone 2)',
    pitchPath: 'M 24 20 Q 120 34 216 74',
    correct: true,
    title: 'Spot on. Tone 2 drops from high to low.',
    body: 'That clear falling pitch is how you call a-má (阿嬤).',
  },
  {
    id: 't5',
    label: 'Rising (Tone 5)',
    pitchPath: 'M 24 66 Q 120 56 216 20',
    correct: false,
    title: 'Almost. That rises like a question.',
    body: 'Tone 5 climbs upward, like tê (茶). For a-má, start high and glide down.',
  },
  {
    id: 't7',
    label: 'Mid level (Tone 7)',
    pitchPath: 'M 24 46 L 216 46',
    correct: false,
    title: 'A bit too level in the middle.',
    body: 'Tone 7 stays flat in the middle. Give má a clear downward drop.',
  },
];

export function ToneStallSection({ onCorrect }: { onCorrect: () => void }) {
  const [picked, setPicked] = useState<string>('');
  const [awarded, setAwarded] = useState(false);
  const [popKey, setPopKey] = useState(0);

  const active = CHOICES.find((c) => c.id === picked);

  function handleSelect(choice: ToneChoice) {
    setPicked(choice.id);
    if (choice.correct) {
      setPopKey((k) => k + 1);
      if (!awarded) {
        setAwarded(true);
        onCorrect();
      }
    }
  }

  return (
    <section id="tones" className="py-20 sm:py-28 px-5 sm:px-6 bg-[#FBF2E3]/45">
      <div className="mx-auto max-w-[620px] flex flex-col items-center gap-9 text-center">
        <div className="flex flex-col gap-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#986524]">
            Mini Tone Check · Zero Audio Needed
          </p>
          <h2 className="text-4xl sm:text-5xl text-[#241912]">
            Tones people <em className="italic text-[#5D3D21]">actually</em> understand
          </h2>
          <p className="font-serif text-lg text-[#6E5643] leading-relaxed">
            Taiwanese has seven tones, and they shift when words connect. Try picking the pitch shape for calling grandma right here with sound off.
          </p>
        </div>

        {/* Direct-on-paper pitch sketch */}
        <div className="w-full flex flex-col items-center gap-6 pt-2">
          <div className="flex flex-col items-center gap-1">
            <h3 className="font-serif text-5xl sm:text-6xl font-medium text-[#241912]">a-má</h3>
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
                stroke={active ? (active.correct ? '#986524' : '#8E443D') : '#D99156'}
                strokeWidth="5"
                strokeLinecap="round"
                className="transition-[stroke] duration-200 ease-out"
              />
            </svg>
          </div>

          {/* 4 independent 3D stamp pills with unmistakable right/wrong state colors */}
          <div
            role="group"
            aria-label="Choose the pitch contour for má"
            className="relative flex flex-wrap justify-center gap-3 w-full font-sans"
          >
            {popKey > 0 && (
              <span
                key={popKey}
                aria-hidden="true"
                className="animate-pearl-pop pointer-events-none absolute -top-9 left-1/2 z-20 inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#241912] bg-[#FBF2E3] px-3 py-1 font-mono text-xs font-semibold text-[#241912] shadow-[0_2.5px_0_#986524]"
              >
                <span
                  className="size-3 rounded-full inline-block"
                  style={{ background: 'radial-gradient(circle at 32% 30%, #D99156 0 24%, #241912 32%)' }}
                />
                +1 pearl
              </span>
            )}
            {CHOICES.map((c) => {
              const isSelected = c.id === picked;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSelect(c)}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium cursor-pointer transition-[transform,box-shadow,background-color,border-color,color] duration-150',
                    isSelected
                      ? c.correct
                        ? 'border-[1.5px] border-[#241912] bg-[#986524] text-[#FCF9F2] shadow-[0_3px_0_#241912] -translate-y-0.5'
                        : 'border-[1.5px] border-[#241912] bg-[#8E443D] text-[#FCF9F2] shadow-[0_3px_0_#241912] -translate-y-0.5'
                      : 'btn-stamp'
                  )}
                >
                  {isSelected &&
                    (c.correct ? (
                      <Check className="size-4 shrink-0" strokeWidth={2.5} />
                    ) : (
                      <X className="size-4 shrink-0" strokeWidth={2.5} />
                    ))}
                  <span>{c.label}</span>
                </button>
              );
            })}
          </div>

          {/* High-contrast color-coded feedback box */}
          <div
            key={active ? active.id : 'idle'}
            role="status"
            aria-live="polite"
            className={cn(
              'animate-paper-settle w-full max-w-[500px] rounded-xl px-5 py-4 text-left transition-colors',
              !active
                ? 'border border-dashed border-[#5D3D21]/30 bg-[#FCF9F2]/80 text-center'
                : active.correct
                  ? 'border-2 border-[#986524] bg-[#FBF2E3] shadow-[3px_4px_0_#986524]'
                  : 'border-2 border-[#8E443D] bg-[#FAF0EE] shadow-[3px_4px_0_#8E443D]'
            )}
          >
            {!active ? (
              <>
                <p className="font-serif italic text-base text-[#5D3D21]">
                  Tap any pitch contour above to test your ear.
                </p>
                <p className="font-serif text-sm text-[#6E5643] mt-1">
                  Bobamama shows the pitch curve right away, even with sound muted.
                </p>
              </>
            ) : (
              <div className="flex items-start gap-3.5">
                <span
                  aria-hidden="true"
                  className={cn(
                    'mt-0.5 size-7 rounded-full inline-flex items-center justify-center shrink-0 text-[#FCF9F2]',
                    active.correct ? 'bg-[#986524]' : 'bg-[#8E443D]'
                  )}
                >
                  {active.correct ? <Check className="size-4" strokeWidth={2.5} /> : <X className="size-4" strokeWidth={2.5} />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p
                      className={cn(
                        'font-serif text-lg font-medium leading-snug',
                        active.correct ? 'text-[#241912]' : 'text-[#5C231D]'
                      )}
                    >
                      {active.title}
                    </p>
                    {active.correct && (
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#241912] bg-[#FCF9F2] px-2.5 py-0.5 font-mono text-xs font-medium text-[#241912] shrink-0"
                        title="Pearl earned"
                      >
                        <span
                          aria-hidden="true"
                          className="size-2.5 rounded-full inline-block"
                          style={{ background: 'radial-gradient(circle at 32% 30%, #D99156 0 24%, #241912 32%)' }}
                        />
                        +1
                      </span>
                    )}
                  </div>
                  <p className="font-serif text-sm sm:text-base text-[#5D3D21] mt-1 leading-relaxed">
                    {active.body}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
