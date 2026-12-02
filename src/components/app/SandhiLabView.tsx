import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { analyzePhrase } from '@/lib/learning';
import { cn } from '@/lib/utils';

const LAB_PHRASES = [
  { id: 'tsiah-pa-be', label: 'Tsia̍h-pá--bē?', gloss: 'Have you eaten yet? (Ch 1)', syllables: [
    { text: 'Tsia̍h', citationTone: 8, coda: 'h', isFinal: false },
    { text: 'pá', citationTone: 2, isFinal: true },
    { text: '--bē', citationTone: 7, isNeutral: true, isFinal: true },
  ]},
  { id: 'tsin-tsu-ling-te', label: 'Tsin-tsu ling-tê', gloss: 'Pearl milk tea (Ch 1)', syllables: [
    { text: 'tsin', citationTone: 1, isFinal: false },
    { text: 'tsu', citationTone: 1, isFinal: false },
    { text: 'ling', citationTone: 1, isFinal: false },
    { text: 'tê', citationTone: 5, isFinal: true },
  ]},
  { id: 'tau-hue-thng', label: 'Tāu-hue thng', gloss: 'Tofu pudding soup (Ch 2)', syllables: [
    { text: 'tāu', citationTone: 7, isFinal: false },
    { text: 'hue', citationTone: 1, isFinal: false },
    { text: 'thng', citationTone: 1, isFinal: true },
  ]},
  { id: 'to-sia-a-ma', label: 'To-siā a-má', gloss: 'Thank you, grandma (Ch 3)', syllables: [
    { text: 'to', citationTone: 1, isFinal: false },
    { text: 'siā', citationTone: 7, isFinal: false },
    { text: 'a', citationTone: 1, isFinal: false },
    { text: 'má', citationTone: 2, isFinal: true },
  ]},
  { id: 'khuann-tioh-o-to-bai', label: 'Sio-tsí ôo-tóo-bái', gloss: 'Scooter delivery run (Ch 3)', syllables: [
    { text: 'sio', citationTone: 1, isFinal: false },
    { text: 'tsí', citationTone: 2, isFinal: false },
    { text: 'ôo', citationTone: 5, isFinal: false },
    { text: 'tóo', citationTone: 2, isFinal: false },
    { text: 'bái', citationTone: 2, isFinal: true },
  ]},
];

export function SandhiLabView() {
  const [dialect, setDialect] = useState<'general' | 'northern'>('general');
  const [phraseId, setPhraseId] = useState(LAB_PHRASES[0].id);

  const phrase = LAB_PHRASES.find((p) => p.id === phraseId) ?? LAB_PHRASES[0];
  const analyzed = analyzePhrase(phrase.syllables, { accent: dialect });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl">Tone Sandhi Lab</h1>
          <p className="text-muted-foreground mt-1">
            See exactly how non-final syllables shift around the Taiwanese Hokkien tone circle (1 → 7 → 3 → 2 → 1).
          </p>
        </div>

        <ToggleGroup
          type="single"
          value={dialect}
          onValueChange={(v) => v && setDialect(v as 'general' | 'northern')}
          variant="outline"
          className="bg-card rounded-full p-1 border"
        >
          <ToggleGroupItem value="general" className="rounded-full px-3.5 text-xs">
            General (5 → 7)
          </ToggleGroupItem>
          <ToggleGroupItem value="northern" className="rounded-full px-3.5 text-xs">
            Northern (5 → 3)
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      <ToggleGroup
        type="single"
        value={phraseId}
        onValueChange={(v) => v && setPhraseId(v)}
        className="flex flex-wrap justify-start gap-2"
      >
        {LAB_PHRASES.map((p) => (
          <ToggleGroupItem
            key={p.id}
            value={p.id}
            variant="outline"
            className="rounded-full px-4 py-2 h-auto bg-card data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
          >
            {p.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      <Card className="bg-gradient-to-b from-[#EDF3F0] to-[#E5EEE9] border-[#C8D8D0] shadow-md">
        <CardHeader className="flex-row items-center justify-between gap-3 flex-wrap">
          <div>
            <CardTitle className="text-2xl sm:text-3xl">{phrase.label}</CardTitle>
            <CardDescription className="text-sm mt-1">{phrase.gloss}</CardDescription>
          </div>
          <Badge variant="secondary" className="font-mono">
            {dialect === 'general' ? 'General Taiwan · T5→T7' : 'Northern Accent · T5→T3'}
          </Badge>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {analyzed.map((syl: any, idx: number) => {
              const shifted = syl.surfaceTone !== syl.citationTone && !syl.isNeutral;
              return (
                <Card
                  key={`${syl.text}-${idx}`}
                  className={cn(
                    'shadow-xs transition-colors',
                    shifted ? 'border-primary/45 bg-card' : 'border-border bg-card/85'
                  )}
                >
                  <CardContent className="pt-5 flex flex-col gap-2">
                    <span className="font-serif text-2xl text-foreground">{syl.text}</span>
                    <Badge
                      variant={shifted ? 'secondary' : 'outline'}
                      className="w-fit font-mono text-xs"
                    >
                      {syl.isNeutral
                        ? 'Neutral (--)'
                        : shifted
                          ? `T${syl.citationTone} → T${syl.surfaceTone}`
                          : `T${syl.citationTone} stays`}
                    </Badge>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {syl.isNeutral
                        ? 'Neutral tone drops low and stays unstressed.'
                        : shifted
                          ? `Non-final position shifts citation Tone ${syl.citationTone} to surface Tone ${syl.surfaceTone}.`
                          : 'Final or pre-neutral boundary preserves its original citation tone.'}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
