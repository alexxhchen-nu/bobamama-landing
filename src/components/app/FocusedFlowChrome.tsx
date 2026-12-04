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
    <header className="sticky top-0 z-40 bg-[#F6F8F7]/94 backdrop-blur-md border-b border-[#182D24]/10">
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
            className="h-2 flex-1 rounded-full bg-[#182D24]/12 overflow-hidden"
          >
            <div
              className="h-full rounded-full transition-[width] duration-300 ease-out"
              style={{
                width: `${clamped}%`,
                minWidth: clamped > 0 ? '8px' : '0px',
                backgroundColor: 'var(--scene-accent, #2D7352)',
              }}
            />
          </div>
          {stepText && (
            <span className="font-mono text-xs tabular-nums text-[#4E665B] shrink-0">{stepText}</span>
          )}
        </div>

        {extra}

        <div className="flex items-center gap-2 shrink-0">
          <span
            className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF2EE] text-[#182D24] border border-[#182D24]/20 font-mono text-xs tabular-nums px-2.5 py-1"
            title="Pearls earned"
          >
            <span
              aria-hidden="true"
              className="size-2 rounded-full inline-block"
              style={{ background: 'radial-gradient(circle at 32% 30%, #C87228 0 24%, #182D24 32%)' }}
            />
            {pearls}
          </span>
          <button
            type="button"
            className="btn-stamp inline-flex items-center justify-center rounded-full size-8 text-[#182D24] cursor-pointer"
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
          ? 'bg-[#EAF2EE]/96 border-[#2D7352]/35'
          : tone === 'warn'
            ? 'bg-[#F6F8F7]/96 border-[#A63D33]/40'
            : 'bg-[#F6F8F7]/94 border-[#182D24]/12'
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
                  tone === 'warn' ? 'text-[#6B211A]' : 'text-[#182D24]'
                )}
              >
                {title}
              </p>
              {body && <p className="font-serif text-sm text-[#4E665B] leading-snug mt-0.5">{body}</p>}
            </>
          ) : (
            <p className="font-serif text-sm text-[#4E665B]">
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
  sceneBg?: string;
}

const COMPANION_CARDS = {
  grandma: {
    name: 'Bobamama',
    role: 'Stall Owner',
    src: '/assets/sprites/spr_bobamama_warm.webp',
    sceneBg: '/assets/scenes/ch1-boba-shop-opening-16x9.webp',
    alt: 'Grandma Bobamama character postcard',
  },
  auntie: {
    name: 'Auntie Lin',
    role: 'Snack Lane',
    src: '/assets/sprites/spr_auntie_open.webp',
    sceneBg: '/assets/scenes/ch2-snack-lane-16x9.webp',
    alt: 'Auntie Lin character postcard',
  },
  driver: {
    name: 'Uncle Chen',
    role: 'Scooter Run',
    src: '/assets/sprites/spr_uncle_open.webp',
    sceneBg: '/assets/scenes/ch3-scooter-run-16x9.webp',
    alt: 'Uncle Chen character postcard',
  },
} as const;

export function resolveNeighborSprite(
  character: 'auntie' | 'driver',
  reactState: 'idle' | 'ok' | 'warn' = 'idle'
): string {
  const prefix = character === 'auntie' ? 'spr_auntie' : 'spr_uncle';
  if (reactState === 'ok') return `/assets/sprites/${prefix}_proud.webp`;
  if (reactState === 'warn') return `/assets/sprites/${prefix}_encourage.webp`;
  return `/assets/sprites/${prefix}_open.webp`;
}

export function CompanionPostcard({
  character,
  statusLabel,
  align = 'center',
  reactState = 'idle',
  emotion = null,
  sceneBg,
}: CompanionPostcardProps) {
  const info = COMPANION_CARDS[character];
  const cardSrc =
    character === 'grandma'
      ? resolveBobamamaEmotionCard(emotion, reactState)
      : resolveNeighborSprite(character, reactState);
  const backdropSrc = sceneBg || info.sceneBg;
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
        <div className="tile-stage relative aspect-[2/3] overflow-hidden outline outline-1 outline-[#182D24]/12 flex flex-col justify-end">
          <img
            src={backdropSrc}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-center scale-[1.04] select-none"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#182D24]/20 via-transparent to-[#F6F8F7]/15 pointer-events-none"
            aria-hidden="true"
          />
          <img
            src={cardSrc}
            alt={info.alt}
            className="relative z-10 min-h-0 flex-1 w-full object-contain object-bottom px-1.5 pt-6 drop-shadow-[0_6px_12px_rgba(24,45,36,0.22)] select-none"
          />
          <div
            className="relative z-10 h-2.5 w-full bg-[#C87228]/30 border-t border-[#182D24]/25 shrink-0"
            aria-hidden="true"
          />
        </div>
        <div className="text-center border-t border-[#182D24]/12 pt-2 flex flex-col items-center gap-0.5">
          <p className="text-xl leading-tight text-[#182D24]" style={{ fontFamily: 'var(--font-display)' }}>
            {info.name}
          </p>
          <p className="font-sans text-xs text-[#4E665B]">
            {info.role}
          </p>
          <p className="font-sans text-xs font-medium text-[#2D7352]">
            {statusLabel}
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
          className="font-sans text-xs font-semibold"
          style={{ color: 'var(--scene-text-accent, #2D7352)' }}
        >
          {eyebrow}
        </p>
        <h1 className="text-4xl sm:text-5xl text-[#182D24]">{title}</h1>
        <p className="font-serif text-lg text-[#4E665B] leading-relaxed max-w-[40ch]">{subtitle}</p>
      </div>

      {/* Dual metric stamp cards */}
      <div className="grid grid-cols-2 gap-4 w-full max-w-md">
        <div className="paper-frame p-5 flex flex-col items-center gap-1 -rotate-[0.8deg]">
          <span className="font-sans text-xs font-medium text-[#4E665B]">
            {leftMetricLabel}
          </span>
          <span className="text-4xl text-[#182D24] tabular-nums" style={{ fontFamily: 'var(--font-display)' }}>
            {leftMetricValue}
          </span>
        </div>
        <div className="paper-frame p-5 flex flex-col items-center gap-1 rotate-[0.8deg]">
          <span className="font-sans text-xs font-medium text-[#4E665B]">
            {rightMetricLabel}
          </span>
          <span
            className="text-4xl tabular-nums"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--scene-accent-deep, #182D24)' }}
          >
            {rightMetricValue}
          </span>
        </div>
      </div>

      {extraNote && (
        <p className="font-sans text-sm text-[#4E665B] max-w-[42ch]">{extraNote}</p>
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
