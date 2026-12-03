import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { analyzePhrase } from '@/lib/learning';
import { cn } from '@/lib/utils';

interface AnalyzedSyllable {
  text: string;
  citationTone: number;
  expectedSurfaceTone: number;
  isNeutral?: boolean;
  position?: string;
}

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
          <h1 className="text-3xl sm:text-4xl text-[#182D24]">Tone Sandhi Lab</h1>
          <p className="text-[#4E665B] mt-1">
            See exactly how non-final syllables shift around the Taiwanese Hokkien tone circle (1 → 7 → 3 → 2 → 1).
          </p>
        </div>

        <ToggleGroup
          type="single"
          value={dialect}
          onValueChange={(v) => v && setDialect(v as 'general' | 'northern')}
          variant="outline"
          className="bg-[#FFFFFF] border-[#182D24]/20 rounded-full p-1 border"
        >
          <ToggleGroupItem
            value="general"
            className="rounded-full px-3.5 text-xs text-[#4E665B] data-[state=on]:bg-[#182D24] data-[state=on]:text-[#F6F8F7]"
          >
            General (5 → 7)
          </ToggleGroupItem>
          <ToggleGroupItem
            value="northern"
            className="rounded-full px-3.5 text-xs text-[#4E665B] data-[state=on]:bg-[#182D24] data-[state=on]:text-[#F6F8F7]"
          >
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
            className="rounded-full px-4 py-2 h-auto bg-[#FFFFFF] border-[#182D24]/20 text-[#182D24] hover:bg-[#EAF2EE] data-[state=on]:bg-[#2D7352] data-[state=on]:text-[#F6F8F7] data-[state=on]:border-[#182D24]"
          >
            {p.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      <section className="tile-stage rounded-2xl border-[1.5px] border-[#182D24] shadow-[4px_5px_0_rgba(24,45,36,0.1)] p-6 sm:p-7 flex flex-col gap-6">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h2 className="text-2xl sm:text-3xl text-[#182D24]">{phrase.label}</h2>
            <p className="text-sm text-[#4E665B] mt-1">{phrase.gloss}</p>
          </div>
          <Badge variant="secondary" className="font-mono tabular-nums bg-[#FFFFFF] text-[#2D7352] border border-[#2D7352]/25">
            {dialect === 'general' ? 'General Taiwan (T5→T7)' : 'Northern Accent (T5→T3)'}
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(analyzed as AnalyzedSyllable[]).map((syl, idx) => {
            const isNeutral = Boolean(syl.isNeutral || syl.position === 'neutral');
            const shifted = syl.expectedSurfaceTone !== syl.citationTone && !isNeutral;
            return (
              <div
                key={`${syl.text}-${idx}`}
                className={cn(
                  'rounded-xl border p-4 flex flex-col gap-2 bg-[#FFFFFF] transition-[border-color]',
                  shifted ? 'border-[1.5px] border-[#2D7352]' : 'border-[#182D24]/18'
                )}
              >
                <span className="font-serif text-2xl text-[#182D24]">{syl.text}</span>
                <Badge
                  variant={shifted ? 'secondary' : 'outline'}
                  className={cn(
                    'w-fit font-mono text-xs tabular-nums',
                    shifted
                      ? 'bg-[#EAF2EE] text-[#2D7352] border-[#2D7352]/25'
                      : 'border-[#182D24]/20 text-[#4E665B]'
                  )}
                >
                  {isNeutral
                    ? 'Neutral (--)'
                    : shifted
                      ? `T${syl.citationTone} → T${syl.expectedSurfaceTone}`
                      : `T${syl.citationTone} stays`}
                </Badge>
                <p className="text-xs text-[#4E665B] leading-relaxed">
                  {isNeutral
                    ? 'Neutral tone drops low and stays unstressed.'
                    : shifted
                      ? `Non-final position shifts citation Tone ${syl.citationTone} to surface Tone ${syl.expectedSurfaceTone}.`
                      : 'Final or pre-neutral boundary preserves its original citation tone.'}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
