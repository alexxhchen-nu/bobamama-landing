import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Volume2, VolumeX } from 'lucide-react';
import { cn } from '@/lib/utils';
import { resolveBobamamaEmotionCard, type BobamamaEmotion } from '@/lib/bobamama-emotions';

interface FocusedTopBarProps {
  backLabel?: string;
  onBack: () => void;
  progress: number;
  stepText?: string;
  pearls: number;
  muted: boolean;
  onToggleMute: () => void;
  extra?: ReactNode;
}

export function FocusedTopBar({
  backLabel = 'Counter',
  onBack,
  progress,
  stepText,
  pearls,
  muted,
  onToggleMute,
  extra,
}: FocusedTopBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));
  return (
    <header className="sticky top-0 z-40 bg-[#FCF9F2]/94 backdrop-blur-md border-b border-[#5D3D21]/14">
      <div className="mx-auto max-w-[920px] px-5 sm:px-6 h-14 flex items-center gap-3 sm:gap-4 font-sans">
        <button
          type="button"
          onClick={onBack}
          className="nav-pill-3d inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 -ml-3 text-sm font-medium cursor-pointer shrink-0"
        >
          <ArrowLeft className="size-4" strokeWidth={1.75} />
          <span className="hidden sm:inline">{backLabel}</span>
        </button>

        <div className="flex-1 flex items-center gap-3 min-w-0">
          <div
            role="progressbar"
            aria-valuenow={clamped}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2 flex-1 rounded-full bg-[#5D3D21]/14 overflow-hidden"
          >
            <div
              className="h-full rounded-full transition-[width] duration-300 ease-out"
              style={{
                width: `${clamped}%`,
                minWidth: clamped > 0 ? '8px' : '0px',
                backgroundColor: 'var(--scene-accent, #D99156)',
              }}
            />
          </div>
          {stepText && (
            <span className="font-mono text-xs tabular-nums text-[#6E5643] shrink-0">{stepText}</span>
          )}
        </div>

        {extra}

        <div className="flex items-center gap-2 shrink-0">
          <span
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FBF2E3] text-[#241912] border border-[#5D3D21]/25 font-mono text-xs tabular-nums px-2.5 py-1"
            title="Pearls earned"
          >
            <span
              aria-hidden="true"
              className="size-2 rounded-full inline-block"
              style={{ background: 'radial-gradient(circle at 32% 30%, #D99156 0 24%, #3B2616 32%)' }}
            />
            {pearls}
          </span>
          <button
            type="button"
            className="btn-stamp inline-flex items-center justify-center rounded-full size-8 cursor-pointer"
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            onClick={onToggleMute}
          >
            {muted ? <VolumeX className="size-4" strokeWidth={1.75} /> : <Volume2 className="size-4" strokeWidth={1.75} />}
          </button>
        </div>
      </div>
    </header>
  );
}

interface FocusedActionFooterProps {
  tone?: 'neutral' | 'ok' | 'warn';
  title?: string;
  body?: string;
  primaryLabel: string;
  primaryDisabled?: boolean;
  onPrimary: () => void;
  secondaryLabel?: string;
  secondaryDisabled?: boolean;
  onSecondary?: () => void;
}

export function FocusedActionFooter({
  tone = 'neutral',
  title,
  body,
  primaryLabel,
  primaryDisabled = false,
  onPrimary,
  secondaryLabel,
  secondaryDisabled = false,
  onSecondary,
}: FocusedActionFooterProps) {
  return (
    <div
      className={cn(
        'sticky bottom-0 z-30 border-t transition-colors duration-200 backdrop-blur-md',
        tone === 'ok'
          ? 'bg-[#FBF2E3]/96 border-[#986524]/35'
          : tone === 'warn'
            ? 'bg-[#FAF0EE]/96 border-[#8E443D]/35'
            : 'bg-[#FCF9F2]/94 border-[#5D3D21]/14'
      )}
    >
      <div className="mx-auto max-w-[920px] px-5 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          key={`${tone}-${title || ''}`}
          role="status"
          aria-live="polite"
          className="animate-paper-settle min-w-0 flex-1"
        >
          {title ? (
            <>
              <p
                className={cn(
                  'font-serif text-base font-medium leading-snug',
                  tone === 'warn' ? 'text-[#8E443D]' : 'text-[#241912]'
                )}
              >
                {title}
              </p>
              {body && <p className="font-serif text-sm text-[#6E5643] leading-snug mt-0.5">{body}</p>}
            </>
          ) : (
            <p className="font-serif italic text-sm text-[#6E5643]">
              Take your time. Grandma hears what you mean.
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 shrink-0 font-sans">
          {secondaryLabel && onSecondary && (
            <button
              type="button"
              disabled={secondaryDisabled}
              onClick={onSecondary}
              className="btn-stamp rounded-full px-4 py-2 text-sm font-medium cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {secondaryLabel}
            </button>
          )}
          <button
            type="button"
            disabled={primaryDisabled}
            onClick={onPrimary}
            className="btn-stamp-dark inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-sm font-medium cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span>{primaryLabel}</span>
            <ArrowRight className="size-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </div>
  );
}

export interface CompanionPostcardProps {
  character: 'grandma' | 'auntie' | 'driver';
  statusLabel: string;
  align?: 'center' | 'start';
  reactState?: 'idle' | 'ok' | 'warn';
  emotion?: BobamamaEmotion | string | null;
}

const COMPANION_CARDS = {
  grandma: {
    name: 'Bobamama',
    role: 'Stall Owner',
    src: '/assets/sprites/spr_bobamama_warm.webp',
    alt: 'Grandma Bobamama character postcard',
  },
  auntie: {
    name: 'Auntie Lin',
    role: 'Snack Lane',
    src: '/assets/cards/cutouts/card_auntie_cutout.webp',
    alt: 'Auntie Lin character postcard',
  },
  driver: {
    name: 'Uncle Chen',
    role: 'Scooter Run',
    src: '/assets/cards/cutouts/card_uncle_cutout.webp',
    alt: 'Uncle Chen character postcard',
  },
} as const;

export function CompanionPostcard({
  character,
  statusLabel,
  align = 'center',
  reactState = 'idle',
  emotion = null,
}: CompanionPostcardProps) {
  const info = COMPANION_CARDS[character];
  const cardSrc =
    character === 'grandma' ? resolveBobamamaEmotionCard(emotion, reactState) : info.src;
  return (
    <aside
      className={cn(
        'hidden lg:flex flex-col items-start',
        align === 'start' ? 'sticky top-24 self-start' : 'self-center'
      )}
    >
      <div
        className={cn(
          'paper-frame p-2.5 w-[224px] flex flex-col gap-2.5 transition-[transform,box-shadow] duration-300 ease-out',
          reactState === 'ok'
            ? 'rotate-0 -translate-y-1.5'
            : reactState === 'warn'
              ? 'rotate-[0.8deg]'
              : '-rotate-[1.2deg] hover:rotate-0'
        )}
      >
        <div className="relative aspect-[2/3] overflow-hidden bg-[#FBF2E3] outline outline-1 outline-[#241912]/10">
          <img src={cardSrc} alt={info.alt} className="w-full h-full object-contain object-bottom px-2 pt-4" />
        </div>
        <div className="text-center border-t border-dashed border-[#5D3D21]/25 pt-2">
          <p className="text-xl leading-tight text-[#241912]" style={{ fontFamily: 'var(--font-display)' }}>
            {info.name}
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#6E5643] mt-0.5">
            {info.role} · {statusLabel}
          </p>
        </div>
      </div>
    </aside>
  );
}

interface SessionCompleteCardProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  leftMetricLabel: string;
  leftMetricValue: string;
  rightMetricLabel: string;
  rightMetricValue: string;
  primaryLabel: string;
  onPrimary: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  extraNote?: string;
}

export function SessionCompleteCard({
  eyebrow,
  title,
  subtitle,
  leftMetricLabel,
  leftMetricValue,
  rightMetricLabel,
  rightMetricValue,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
  extraNote,
}: SessionCompleteCardProps) {
  return (
    <div className="animate-paper-settle mx-auto max-w-xl py-8 sm:py-12 flex flex-col items-center text-center gap-7">
      <div className="flex flex-col items-center gap-2.5">
        <p
          className="font-mono text-[11px] uppercase tracking-[0.2em]"
          style={{ color: 'var(--scene-accent, #986524)' }}
        >
          {eyebrow}
        </p>
        <h1 className="text-4xl sm:text-5xl text-[#241912]">{title}</h1>
        <p className="font-serif text-lg text-[#6E5643] leading-relaxed max-w-[40ch]">{subtitle}</p>
      </div>

      {/* Duolingo-inspired dual metric stamp cards */}
      <div className="grid grid-cols-2 gap-4 w-full max-w-md">
        <div className="paper-frame p-5 flex flex-col items-center gap-1 -rotate-[0.8deg]">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6E5643]">
            {leftMetricLabel}
          </span>
          <span className="text-4xl text-[#241912]" style={{ fontFamily: 'var(--font-display)' }}>
            {leftMetricValue}
          </span>
        </div>
        <div className="paper-frame p-5 flex flex-col items-center gap-1 rotate-[0.8deg]">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6E5643]">
            {rightMetricLabel}
          </span>
          <span
            className="text-4xl"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--scene-accent-deep, #5D3D21)' }}
          >
            {rightMetricValue}
          </span>
        </div>
      </div>

      {extraNote && (
        <p className="font-serif italic text-sm text-[#6E5643] max-w-[42ch]">{extraNote}</p>
      )}

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2 font-sans">
        {secondaryLabel && onSecondary && (
          <button
            type="button"
            onClick={onSecondary}
            className="btn-stamp rounded-full px-5 py-2.5 text-sm font-medium cursor-pointer"
          >
            {secondaryLabel}
          </button>
        )}
        <button
          type="button"
          onClick={onPrimary}
          className="btn-stamp-dark inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-medium cursor-pointer"
        >
          <span>{primaryLabel}</span>
          <ArrowRight className="size-4" strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
}
