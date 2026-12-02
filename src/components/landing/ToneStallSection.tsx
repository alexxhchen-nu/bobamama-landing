import { useState } from 'react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
    <section id="tones" className="py-16 md:py-20 px-4 sm:px-6 border-t">
      <div className="mx-auto max-w-4xl flex flex-col gap-8">
        <div className="flex flex-col gap-3 max-w-2xl">
          <h2 className="text-3xl sm:text-4xl">Tones people actually understand</h2>
          <p className="text-muted-foreground text-base sm:text-lg">
            Taiwanese has seven tones — and they shift when words connect. Try picking the pitch shape for calling grandma right here, 100% visually.
          </p>
        </div>

        <Card className="bg-gradient-to-b from-[#EDF3F0] to-[#E5EEE9] border-[#C8D8D0] shadow-md">
          <CardHeader className="text-center items-center gap-2">
            <Badge variant="secondary" className="font-mono uppercase tracking-wider">
              Mini Tone Check · Zero Audio Needed
            </Badge>
            <CardTitle className="text-3xl sm:text-4xl font-serif">a-má</CardTitle>
            <p className="text-sm text-muted-foreground">Grandma · Which pitch contour fits the second syllable “má”?</p>
          </CardHeader>

          <CardContent className="flex flex-col gap-5">
            <div className="mx-auto w-full max-w-md rounded-xl border bg-card p-3">
              <svg viewBox="0 0 240 96" className="w-full h-auto" role="img" aria-label="Pitch contour preview">
                <line x1="20" y1="22" x2="220" y2="22" stroke="rgba(23,35,30,0.10)" strokeDasharray="4 4" />
                <line x1="20" y1="48" x2="220" y2="48" stroke="rgba(23,35,30,0.10)" strokeDasharray="4 4" />
                <line x1="20" y1="74" x2="220" y2="74" stroke="rgba(23,35,30,0.10)" strokeDasharray="4 4" />
                <text x="6" y="26" fontSize="9" fill="#51635B" fontFamily="monospace">Hi</text>
                <text x="6" y="52" fontSize="9" fill="#51635B" fontFamily="monospace">Mid</text>
                <text x="6" y="78" fontSize="9" fill="#51635B" fontFamily="monospace">Lo</text>
                <path
                  d={active ? active.pitchPath : 'M 24 48 L 216 48'}
                  fill="none"
                  stroke={active ? (active.correct ? '#2D7352' : '#B3392F') : '#86BFA3'}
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
                  className="rounded-full px-4 py-2 h-auto bg-card data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:border-primary"
                >
                  {c.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>

            <Alert
              className={
                !active
                  ? 'bg-card'
                  : active.correct
                    ? 'bg-secondary border-primary text-secondary-foreground'
                    : 'bg-[#FDF0F2] border-[#D46A7A] text-[#7A1F18]'
              }
            >
              {active?.correct ? <CheckCircle2 className="size-4" /> : <Sparkles className="size-4" />}
              <AlertTitle>{active ? active.title : 'Tap any pitch contour above to test your ear.'}</AlertTitle>
              <AlertDescription>
                {active ? active.body : 'Bobamama shows you the exact pitch shape immediately — even with sound muted.'}
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
