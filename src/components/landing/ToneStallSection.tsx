import { useEffect, useMemo, useState } from 'react';
import { Check, Volume2, X } from 'lucide-react';
import { createAppSpeechPlayer, type SpeechPlayState } from '@/lib/speech';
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
  const [audioState, setAudioState] = useState<SpeechPlayState>('idle');

  const speechPlayer = useMemo(() => createAppSpeechPlayer(false), []);
  const hasAmaVoice = speechPlayer.hasAudio('aud_ch1_voc_ama');

  useEffect(() => {
    return () => {
      speechPlayer.stop();
    };
  }, [speechPlayer]);

  async function handlePlayAma() {
    if (!hasAmaVoice) return;
    if (audioState === 'playing') {
      speechPlayer.stop();
      setAudioState('idle');
      return;
    }
    await speechPlayer.play('aud_ch1_voc_ama', {
      onStateChange: (next) => setAudioState(next),
    });
  }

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
    <section id="tones" className="py-18 sm:py-24 px-5 sm:px-6 bg-[#EAF2EE]/70 border-t border-[#182D24]/10">
      <div className="mx-auto max-w-4xl flex flex-col gap-10">
        <div className="mx-auto max-w-[560px] text-center flex flex-col items-center gap-3">
          <h2 className="text-4xl sm:text-5xl text-[#182D24] leading-[1.08]">
            Tones people actually understand
          </h2>
          <p className="font-serif text-lg text-[#4E665B] leading-relaxed">
            Taiwanese has seven tones, and they shift when words connect. Pick the pitch shape for calling grandma right here with sound off.
          </p>
        </div>

        <div className="bg-[#FFFFFF] rounded-2xl border-[1.5px] border-[#182D24] shadow-[4px_5px_0_rgba(24,45,36,0.1)] p-6 sm:p-8 flex flex-col gap-7">
          <div className="grid grid-cols-1 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] gap-6 items-center">
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="font-serif text-5xl sm:text-6xl font-medium text-[#182D24]">a-má</h3>
                {hasAmaVoice && (
                  <button
                    type="button"
                    onClick={handlePlayAma}
                    aria-pressed={audioState === 'playing'}
                    className={cn(
                      'min-h-12 inline-flex items-center gap-2 rounded-full px-4 py-2 font-sans text-sm font-medium cursor-pointer transition-[transform,box-shadow,background-color,color] duration-150',
                      audioState === 'playing'
                        ? 'border-[1.5px] border-[#182D24] bg-[#2D7352] text-[#F6F8F7] shadow-[0_2px_0_#182D24]'
                        : 'btn-stamp'
                    )}
                  >
                    <Volume2 className="size-4 shrink-0" strokeWidth={1.85} />
                    <span>{audioState === 'playing' ? 'Playing...' : 'Hear a-má'}</span>
                  </button>
                )}
              </div>
              <p className="font-serif text-base text-[#4E665B]">
                Which pitch contour fits &ldquo;má&rdquo; when calling grandma?
              </p>
            </div>

            <div className="w-full rounded-xl bg-[#F6F8F7] border border-[#182D24]/12 px-4 py-3">
              <svg viewBox="0 0 240 96" className="w-full h-auto" role="img" aria-label="Pitch contour preview">
                <line x1="24" y1="22" x2="220" y2="22" stroke="rgba(24,45,36,0.16)" strokeDasharray="3 5" />
                <line x1="24" y1="48" x2="220" y2="48" stroke="rgba(24,45,36,0.16)" strokeDasharray="3 5" />
                <line x1="24" y1="74" x2="220" y2="74" stroke="rgba(24,45,36,0.16)" strokeDasharray="3 5" />
                <text x="4" y="25" fontSize="9" fill="#4E665B" fontFamily="monospace">Hi</text>
                <text x="4" y="51" fontSize="9" fill="#4E665B" fontFamily="monospace">Mid</text>
                <text x="4" y="77" fontSize="9" fill="#4E665B" fontFamily="monospace">Lo</text>
                <path
                  d={active ? active.pitchPath : 'M 28 48 L 216 48'}
                  fill="none"
                  stroke={active ? (active.correct ? '#2D7352' : '#A63D33') : '#C87228'}
                  strokeWidth="5"
                  strokeLinecap="round"
                  className="transition-[stroke] duration-200 ease-out"
                />
              </svg>
            </div>
          </div>

          <div
            role="group"
            aria-label="Choose the pitch contour for má"
            className="relative flex flex-wrap gap-2.5 w-full font-sans"
          >
            {popKey > 0 && (
              <span
                key={popKey}
                aria-hidden="true"
                className="animate-pearl-pop pointer-events-none absolute -top-9 left-16 z-20 inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#182D24] bg-[#EAF2EE] px-3 py-1 font-mono text-xs font-semibold text-[#182D24] shadow-[0_2.5px_0_#2D7352] tabular-nums"
              >
                <span
                  className="size-2.5 rounded-full inline-block"
                  style={{ background: 'radial-gradient(circle at 32% 30%, #C87228 0 24%, #182D24 32%)' }}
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
                    'inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium cursor-pointer transition-[transform,box-shadow,background-color,border-color,color] duration-150 active:scale-[0.98]',
                    isSelected
                      ? c.correct
                        ? 'border-[1.5px] border-[#182D24] bg-[#2D7352] text-[#F6F8F7] shadow-[0_3px_0_#182D24] -translate-y-0.5'
                        : 'border-[1.5px] border-[#182D24] bg-[#A63D33] text-[#F6F8F7] shadow-[0_3px_0_#182D24] -translate-y-0.5'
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

          <div
            key={active ? active.id : 'idle'}
            role="status"
            aria-live="polite"
            className={cn(
              'animate-paper-settle w-full rounded-xl px-5 py-4 text-left transition-[background-color,border-color]',
              !active
                ? 'border border-dashed border-[#182D24]/25 bg-[#F6F8F7]'
                : active.correct
                  ? 'border-[1.5px] border-[#2D7352] bg-[#EAF2EE]'
                  : 'border-[1.5px] border-[#A63D33] bg-[#FDF2F0]'
            )}
          >
            {!active ? (
              <>
                <p className="font-serif text-base text-[#182D24]">
                  Tap any pitch contour above to test your ear.
                </p>
                <p className="font-sans text-sm text-[#4E665B] mt-1">
                  Bobamama shows the pitch curve right away, even with sound muted.
                </p>
              </>
            ) : (
              <div className="flex items-start gap-3.5">
                <span
                  aria-hidden="true"
                  className={cn(
                    'mt-0.5 size-7 rounded-full inline-flex items-center justify-center shrink-0 text-[#F6F8F7]',
                    active.correct ? 'bg-[#2D7352]' : 'bg-[#A63D33]'
                  )}
                >
                  {active.correct ? <Check className="size-4" strokeWidth={2.5} /> : <X className="size-4" strokeWidth={2.5} />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p
                      className={cn(
                        'font-serif text-lg font-medium leading-snug',
                        active.correct ? 'text-[#182D24]' : 'text-[#6B211A]'
                      )}
                    >
                      {active.title}
                    </p>
                    {active.correct && (
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#182D24] bg-[#FFFFFF] px-2.5 py-0.5 font-mono text-xs font-medium text-[#182D24] shrink-0 tabular-nums"
                        title="Pearl earned"
                      >
                        <span
                          aria-hidden="true"
                          className="size-2.5 rounded-full inline-block"
                          style={{ background: 'radial-gradient(circle at 32% 30%, #C87228 0 24%, #182D24 32%)' }}
                        />
                        +1
                      </span>
                    )}
                  </div>
                  <p className="font-serif text-sm sm:text-base text-[#4E665B] mt-1 leading-relaxed">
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
