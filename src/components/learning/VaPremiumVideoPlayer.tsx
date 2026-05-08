import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { cn } from "@/lib/utils";

const SEEK_TOLERANCE = 0.75;

function formatTime(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export interface VaPremiumVideoPlayerProps {
  lessonKey: string;
  src: string;
  initialTimeSeconds?: number;
  initialMaxWatchedSeconds?: number;
  onTick: (currentTime: number, maxWatchedTime: number) => void;
  onPause: (currentTime: number, maxWatchedTime: number) => void;
  onEnded: (currentTime: number, maxWatchedTime: number) => void;
}

export function VaPremiumVideoPlayer({
  lessonKey,
  src,
  initialTimeSeconds = 0,
  initialMaxWatchedSeconds = 0,
  onTick,
  onPause,
  onEnded,
}: VaPremiumVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const maxWatchedRef = useRef(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [fs, setFs] = useState(false);

  const maxWatched = maxWatchedRef.current;

  const clampSeek = useCallback(
    (t: number) => {
      const d = duration || videoRef.current?.duration || 0;
      const cap = Math.min(maxWatchedRef.current + SEEK_TOLERANCE, d || Infinity);
      return Math.max(0, Math.min(t, cap));
    },
    [duration]
  );

  const enforceSeekLimits = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.currentTime > maxWatchedRef.current + SEEK_TOLERANCE) {
      v.currentTime = maxWatchedRef.current;
      setCurrentTime(v.currentTime);
    }
  }, []);

  /** Reseta o teto de seek apenas ao trocar de aula — evita regressão quando o pai atualiza o progresso salvo. */
  useEffect(() => {
    maxWatchedRef.current = Math.max(0, initialMaxWatchedSeconds);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- snapshot só na montagem desta aula
  }, [lessonKey]);

  useEffect(() => {
    const onF = () => setFs(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onF);
    return () => document.removeEventListener("fullscreenchange", onF);
  }, []);

  const handleLoadedMetadata = () => {
    const v = videoRef.current;
    if (!v) return;
    const d = v.duration || 0;
    setDuration(d);
    maxWatchedRef.current = Math.min(Math.max(maxWatchedRef.current, initialMaxWatchedSeconds), d || Infinity);
    const start = clampSeek(Math.min(initialTimeSeconds, maxWatchedRef.current));
    v.currentTime = start;
    setCurrentTime(start);
  };

  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v) return;
    const t = v.currentTime;
    maxWatchedRef.current = Math.max(maxWatchedRef.current, t);
    setCurrentTime(t);
    onTick(t, maxWatchedRef.current);
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (playing) {
      v.pause();
      setPlaying(false);
      onPause(v.currentTime, maxWatchedRef.current);
    } else {
      void v.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  };

  const seekTo = (t: number) => {
    const v = videoRef.current;
    if (!v) return;
    const next = clampSeek(t);
    v.currentTime = next;
    setCurrentTime(next);
  };

  const skipBack = () => seekTo(Math.max(0, currentTime - 10));
  const skipFwd = () => seekTo(Math.min(maxWatchedRef.current, currentTime + 10));

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !muted;
    setMuted(!muted);
  };

  const onVolumeInput = (vol: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.volume = vol;
    setVolume(vol);
    if (vol > 0 && muted) {
      v.muted = false;
      setMuted(false);
    }
  };

  const toggleFs = async () => {
    const el = shellRef.current;
    if (!el) return;
    if (!document.fullscreenElement) await el.requestFullscreen().catch(() => {});
    else await document.exitFullscreen().catch(() => {});
  };

  const dur = duration || 1;

  return (
    <div
      ref={shellRef}
      className={cn(
        "relative overflow-hidden rounded-2xl border border-brand-blue/35 bg-gradient-to-b from-slate-950 to-[#070b14] shadow-2xl ring-1 ring-white/10",
        fs && "rounded-none border-0 ring-0"
      )}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="relative aspect-video w-full bg-black">
        <video
          key={`${lessonKey}-${src}`}
          ref={videoRef}
          src={src}
          className="h-full w-full object-contain"
          playsInline
          preload="metadata"
          controls={false}
          controlsList="nodownload noplaybackrate noremoteplayback"
          disablePictureInPicture
          onLoadedMetadata={handleLoadedMetadata}
          onTimeUpdate={handleTimeUpdate}
          onSeeking={enforceSeekLimits}
          onSeeked={enforceSeekLimits}
          onPause={() => {
            setPlaying(false);
            const v = videoRef.current;
            if (v) onPause(v.currentTime, maxWatchedRef.current);
          }}
          onPlay={() => setPlaying(true)}
          onEnded={() => {
            const v = videoRef.current;
            setPlaying(false);
            const t = v?.currentTime ?? 0;
            onEnded(t, maxWatchedRef.current);
          }}
          onContextMenu={(e) => e.preventDefault()}
        />

        {/* Faixa “já assistido” vs total */}
        <div className="pointer-events-none absolute bottom-[92px] left-3 right-3 sm:bottom-[84px] sm:left-4 sm:right-4 md:bottom-[88px]">
          <div className="h-1 w-full overflow-hidden rounded-full bg-white/12">
            <div
              className="h-full rounded-full bg-white/25 transition-[width] duration-150"
              style={{ width: `${Math.min(100, (maxWatched / dur) * 100)}%` }}
            />
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/85 to-transparent px-2 pb-safe pt-14 sm:px-3 sm:pb-3 sm:pt-12 md:px-4 md:pb-4">
          <label className="mb-2 block sm:mb-3">
            <span className="sr-only">Posição na linha do tempo</span>
            <input
              type="range"
              min={0}
              max={dur}
              step={0.25}
              value={Math.min(currentTime, dur)}
              onChange={(e) => seekTo(Number(e.target.value))}
              className="va-timeline-range h-4 w-full cursor-pointer touch-manipulation sm:h-3"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
            <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="h-11 w-11 shrink-0 text-white hover:bg-white/15 hover:text-white"
                onClick={togglePlay}
                aria-label={playing ? "Pausar" : "Reproduzir"}
              >
                {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 fill-current" />}
              </Button>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="h-11 w-11 text-white hover:bg-white/10 sm:h-9 sm:w-9"
                onClick={skipBack}
                aria-label="Voltar 10 segundos"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="h-11 w-11 text-white hover:bg-white/10 sm:h-9 sm:w-9"
                onClick={skipFwd}
                aria-label="Avançar até o máximo já assistido"
              >
                <RotateCw className="h-4 w-4" />
              </Button>
              <span className="min-w-[92px] font-mono text-xs tabular-nums text-slate-200">
                {formatTime(currentTime)}
                <span className="text-slate-500"> / </span>
                {formatTime(duration)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="h-11 w-11 shrink-0 text-white hover:bg-white/10 sm:h-9 sm:w-9"
                  onClick={toggleMute}
                  aria-label={muted ? "Ativar som" : "Silenciar"}
                >
                  {muted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </Button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={muted ? 0 : volume}
                  onChange={(e) => onVolumeInput(Number(e.target.value))}
                  className="h-2 w-16 cursor-pointer touch-manipulation accent-brand-cyan sm:w-24"
                  aria-label="Volume"
                />
              </div>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="h-11 w-11 text-white hover:bg-white/15 sm:h-10 sm:w-10"
                onClick={() => void toggleFs()}
                aria-label={fs ? "Sair da tela cheia" : "Tela cheia"}
              >
                {fs ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .va-timeline-range {
          -webkit-appearance: none;
          appearance: none;
          background: transparent;
          height: 8px;
        }
        .va-timeline-range::-webkit-slider-runnable-track {
          height: 8px;
          border-radius: 9999px;
          background: linear-gradient(90deg, rgba(148,163,184,0.35) 0%, rgba(148,163,184,0.35) 100%);
        }
        .va-timeline-range::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 16px;
          height: 16px;
          border-radius: 9999px;
          background: linear-gradient(135deg, #38bdf8, #6366f1);
          border: 2px solid rgba(255,255,255,0.85);
          margin-top: -4px;
          box-shadow: 0 2px 10px rgba(56,189,248,0.45);
        }
        .va-timeline-range::-moz-range-track {
          height: 8px;
          border-radius: 9999px;
          background: rgba(148,163,184,0.35);
        }
        .va-timeline-range::-moz-range-thumb {
          width: 16px;
          height: 16px;
          border-radius: 9999px;
          background: linear-gradient(135deg, #38bdf8, #6366f1);
          border: 2px solid rgba(255,255,255,0.85);
        }
      `}</style>
    </div>
  );
}
