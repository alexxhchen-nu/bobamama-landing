import { useEffect, useMemo, useRef, useState } from 'react';
import { Mic, Play, RotateCcw, Square, Turtle, Volume2 } from 'lucide-react';
import {
  MAX_RECORD_MS,
  NORMAL_PLAYBACK_RATE,
  SLOW_PLAYBACK_RATE,
  createAppSpeechPlayer,
  createVoiceRecorder,
  mapRecorderError,
  type SpeechPlayState,
  type VoiceRecording,
} from '@/lib/speech';
import { cn } from '@/lib/utils';

interface VoicePracticeBarProps {
  audioId?: string | null;
  speakerLabel: string;
  isLearnerTurn: boolean;
  muted?: boolean;
  turnKey: string;
}

export function VoicePracticeBar({
  audioId,
  speakerLabel,
  isLearnerTurn,
  muted = false,
  turnKey,
}: VoicePracticeBarProps) {
  const player = useMemo(() => createAppSpeechPlayer(muted), []);
  const [speechState, setSpeechState] = useState<SpeechPlayState>('idle');
  const [activeRate, setActiveRate] = useState<'normal' | 'slow'>('normal');
  const [recording, setRecording] = useState<VoiceRecording | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isPlayingSelf, setIsPlayingSelf] = useState(false);
  const [liveLevel, setLiveLevel] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);

  const recordingRef = useRef<VoiceRecording | null>(null);
  const selfAudioRef = useRef<HTMLAudioElement | null>(null);
  const recorderRef = useRef<ReturnType<typeof createVoiceRecorder> | null>(null);

  const hasNativeAudio = player.hasAudio(audioId);
  const modelButtonLabel = isLearnerTurn ? 'Play Ah-ma' : `Listen to ${speakerLabel}`;

  useEffect(() => {
    player.setMuted(muted);
    if (muted) {
      setSpeechState('idle');
    }
  }, [muted, player]);

  function stopSelfPlayback() {
    if (selfAudioRef.current) {
      try {
        selfAudioRef.current.pause();
        selfAudioRef.current.currentTime = 0;
      } catch {
        // Ignore teardown errors.
      }
      selfAudioRef.current = null;
    }
    setIsPlayingSelf(false);
  }

  function clearRecording() {
    stopSelfPlayback();
    if (recordingRef.current) {
      recorderRef.current?.dispose(recordingRef.current);
      recordingRef.current = null;
    }
    setRecording(null);
  }

  // Initialize local-only recorder once
  useEffect(() => {
    const rec = createVoiceRecorder({
      maxDurationMs: MAX_RECORD_MS,
      onLevel: (level, ms) => {
        setLiveLevel(level);
        setElapsedMs(ms);
      },
      onAutoStop: (nextRec) => {
        if (recordingRef.current) {
          rec.dispose(recordingRef.current);
        }
        recordingRef.current = nextRec;
        setRecording(nextRec);
        setIsRecording(false);
        setLiveLevel(0);
        setElapsedMs(0);
      },
    });
    recorderRef.current = rec;
    return () => {
      player.stop();
      stopSelfPlayback();
      rec.cancel();
      if (recordingRef.current) {
        rec.dispose(recordingRef.current);
        recordingRef.current = null;
      }
    };
  }, [player]);

  // Reset playback and local recording cleanly when moving to another turn
  useEffect(() => {
    player.stop();
    setSpeechState('idle');
    recorderRef.current?.cancel();
    setIsRecording(false);
    setLiveLevel(0);
    setElapsedMs(0);
    setNotice(null);
    clearRecording();
  }, [turnKey, player]);

  async function handlePlayNative(mode: 'normal' | 'slow') {
    if (!hasNativeAudio) return;
    setNotice(null);
    stopSelfPlayback();
    if (isRecording) {
      await handleStopRecording();
    }
    if (speechState === 'playing' && activeRate === mode) {
      player.stop();
      setSpeechState('idle');
      return;
    }
    setActiveRate(mode);
    const result = await player.play(audioId, {
      rate: mode === 'slow' ? SLOW_PLAYBACK_RATE : NORMAL_PLAYBACK_RATE,
      onStateChange: (next) => setSpeechState(next),
    });
    if (!result.ok && result.reason === 'muted') {
      setNotice('Sound is muted in the top bar. Tap the speaker icon to hear Ah-ma.');
    } else if (!result.ok && result.reason === 'playback_error') {
      setNotice('Could not play that clip right now. Try again in a moment.');
    }
  }

  async function handleStartRecording() {
    const rec = recorderRef.current;
    if (!rec) return;
    setNotice(null);
    player.stop();
    setSpeechState('idle');
    stopSelfPlayback();
    clearRecording();

    try {
      await rec.start();
      setIsRecording(true);
      setElapsedMs(0);
      setLiveLevel(0.15);
    } catch (err) {
      setIsRecording(false);
      setNotice(mapRecorderError(err));
    }
  }

  async function handleStopRecording() {
    const rec = recorderRef.current;
    if (!rec) return;
    const result = await rec.stop();
    setIsRecording(false);
    setLiveLevel(0);
    setElapsedMs(0);
    if (result) {
      if (recordingRef.current) {
        rec.dispose(recordingRef.current);
      }
      recordingRef.current = result;
      setRecording(result);
    }
  }

  async function handlePlaySelf() {
    if (!recording) return;
    setNotice(null);
    player.stop();
    setSpeechState('idle');

    if (isPlayingSelf) {
      stopSelfPlayback();
      return;
    }

    try {
      const audio = new Audio(recording.url);
      selfAudioRef.current = audio;
      audio.addEventListener('ended', () => {
        if (selfAudioRef.current === audio) {
          selfAudioRef.current = null;
          setIsPlayingSelf(false);
        }
      });
      audio.addEventListener('error', () => {
        if (selfAudioRef.current === audio) {
          selfAudioRef.current = null;
          setIsPlayingSelf(false);
          setNotice('Could not replay your take. Tap Try again to record a fresh one.');
        }
      });
      setIsPlayingSelf(true);
      await audio.play();
    } catch {
      stopSelfPlayback();
      setNotice('Could not replay your take. Tap Try again to record a fresh one.');
    }
  }

  const secondsElapsed = Math.min(6, Math.max(1, Math.ceil(elapsedMs / 1000)));
  const recordedSeconds = recording ? Math.max(0.4, recording.durationMs / 1000).toFixed(1) : null;

  return (
    <div className="flex flex-col gap-3 font-sans">
      {/* Listen controls for native Taiwanese recording */}
      <div className="flex flex-wrap items-center gap-2.5">
        {hasNativeAudio ? (
          <>
            <button
              type="button"
              onClick={() => handlePlayNative('normal')}
              aria-pressed={speechState === 'playing' && activeRate === 'normal'}
              className={cn(
                'min-h-12 inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium cursor-pointer transition-[transform,box-shadow,background-color,color] duration-150',
                speechState === 'playing' && activeRate === 'normal'
                  ? 'border-[1.5px] border-[#182D24] bg-[#2D7352] text-[#F6F8F7] shadow-[0_2px_0_#182D24]'
                  : 'btn-stamp'
              )}
            >
              <Volume2 className="size-4 shrink-0" strokeWidth={1.85} />
              <span>{speechState === 'playing' && activeRate === 'normal' ? 'Playing...' : modelButtonLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => handlePlayNative('slow')}
              aria-pressed={speechState === 'playing' && activeRate === 'slow'}
              className={cn(
                'min-h-12 inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium cursor-pointer transition-[transform,box-shadow,background-color,color] duration-150',
                speechState === 'playing' && activeRate === 'slow'
                  ? 'border-[1.5px] border-[#182D24] bg-[#182D24] text-[#F6F8F7] shadow-[0_2px_0_#2D7352]'
                  : 'btn-stamp'
              )}
            >
              <Turtle className="size-4 shrink-0" strokeWidth={1.75} />
              <span>Slow</span>
            </button>
          </>
        ) : (
          <span className="inline-flex items-center gap-2 rounded-full border border-dashed border-[#182D24]/25 bg-[#EAF2EE]/70 px-3.5 py-2 text-xs font-medium text-[#4E665B]">
            <Volume2 className="size-3.5 shrink-0 text-[#2D7352]" strokeWidth={1.75} />
            <span>Native Taiwanese voice clip coming soon</span>
          </span>
        )}

        {/* Learner speak-back button sits right alongside Listen on learner turns */}
        {isLearnerTurn && !recording && (
          <button
            type="button"
            onClick={isRecording ? handleStopRecording : handleStartRecording}
            aria-pressed={isRecording}
            className={cn(
              'min-h-12 inline-flex items-center justify-center gap-2 rounded-full px-5 py-2 text-sm font-medium cursor-pointer transition-[transform,box-shadow,background-color,color] duration-150',
              isRecording
                ? 'border-[1.5px] border-[#182D24] bg-[#A63D33] text-[#F6F8F7] shadow-[0_2px_0_#182D24]'
                : 'btn-stamp-dark'
            )}
          >
            {isRecording ? (
              <>
                <Square className="size-3.5 fill-current shrink-0" />
                <span className="tabular-nums">Stop ({secondsElapsed}s / 6s)</span>
              </>
            ) : (
              <>
                <Mic className="size-4 shrink-0" strokeWidth={1.85} />
                <span>Say it back</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Live recording pulse strip */}
      {isLearnerTurn && isRecording && (
        <div
          role="status"
          aria-live="polite"
          className="tile-stage rounded-xl border border-[#182D24]/25 px-4 py-3 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="size-2.5 rounded-full bg-[#A63D33] shrink-0" aria-hidden="true" />
            <span className="text-sm font-medium text-[#182D24]">
              Listening on this device. Speak naturally, then tap Stop.
            </span>
          </div>
          <div className="flex items-end gap-1 h-6 shrink-0" aria-hidden="true">
            {[0.45, 0.75, 1, 0.85, 0.55].map((scale, i) => {
              const heightPct = Math.max(22, Math.min(100, Math.round(liveLevel * scale * 100)));
              return (
                <span
                  key={i}
                  className="w-1.5 rounded-full bg-[#2D7352] transition-[height] duration-75"
                  style={{ height: `${heightPct}%` }}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Side-by-side self playback comparison once user has recorded */}
      {isLearnerTurn && recording && !isRecording && (
        <div className="tile-stage rounded-xl border border-[#182D24]/25 px-4 py-3.5 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#2D7352]">
              Compare your take with Ah-ma
            </span>
            <span className="font-mono text-xs tabular-nums text-[#4E665B]">
              {recordedSeconds}s local take
            </span>
          </div>

          <div className="flex items-end gap-1 h-7" aria-hidden="true">
            {recording.bars.map((bar, i) => (
              <span
                key={i}
                className={cn(
                  'flex-1 rounded-full transition-[background-color] duration-150',
                  isPlayingSelf ? 'bg-[#2D7352]' : 'bg-[#182D24]/30'
                )}
                style={{ height: `${Math.max(18, Math.round(bar * 100))}%` }}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handlePlaySelf}
              aria-pressed={isPlayingSelf}
              className={cn(
                'min-h-12 inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium cursor-pointer transition-[transform,box-shadow,background-color,color] duration-150',
                isPlayingSelf
                  ? 'border-[1.5px] border-[#182D24] bg-[#2D7352] text-[#F6F8F7] shadow-[0_2px_0_#182D24]'
                  : 'btn-stamp-dark'
              )}
            >
              <Play className="size-4 fill-current shrink-0" />
              <span>{isPlayingSelf ? 'Playing yours...' : 'Play yours'}</span>
            </button>

            {hasNativeAudio && (
              <button
                type="button"
                onClick={() => handlePlayNative('normal')}
                aria-pressed={speechState === 'playing'}
                className="btn-stamp min-h-12 inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium cursor-pointer"
              >
                <Volume2 className="size-4 shrink-0" strokeWidth={1.85} />
                <span>Play Ah-ma</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleStartRecording}
              className="btn-stamp min-h-12 inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium cursor-pointer"
            >
              <RotateCcw className="size-4 shrink-0" strokeWidth={1.75} />
              <span>Try again</span>
            </button>
          </div>

          <p className="text-xs text-[#4E665B]">
            Stays in your browser memory and clears automatically when you move on.
          </p>
        </div>
      )}

      {/* Polite permission or playback notice */}
      {notice && (
        <p role="status" aria-live="polite" className="text-sm text-[#4E665B]">
          {notice}
        </p>
      )}
    </div>
  );
}
