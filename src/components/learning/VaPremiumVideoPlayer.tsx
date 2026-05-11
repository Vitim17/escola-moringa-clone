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
const CHROME_HIDE_MS = 4000;

function formatTime(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function useNarrowMobile() {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const apply = () => setNarrow(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);
  return narrow;
}

export interface VaPremiumVideoPlayerProps {
  lessonKey: string;
  src: string;
  initialTimeSeconds?: number;
  initialMaxWatchedSeconds?: number;
  onTick: (currentTime: number, maxWatchedTime: number, durationSeconds: number) => void;
  onPause: (currentTime: number, maxWatchedTime: number, durationSeconds: number) => void;
  onEnded: (currentTime: number, maxWatchedTime: number, durationSeconds: number) => void;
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
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const maxWatchedRef = useRef(0);
  const narrowMobile = useNarrowMobile();
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [fs, setFs] = useState(false);
  /** Mobile: ocultar chrome ao reproduzir; desktop: sempre visível */
  const [chromeVisible, setChromeVisible] = useState(true);

  const maxWatched = maxWatchedRef.current;

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const scheduleHideChrome = useCallback(() => {
    clearHideTimer();
    if (!narrowMobile || !playing) return;
    hideTimerRef.current = setTimeout(() => setChromeVisible(false), CHROME_HIDE_MS);
  }, [narrowMobile, playing, clearHideTimer]);

  const showChrome = useCallback(() => {
    setChromeVisible(true);
    scheduleHideChrome();
  }, [scheduleHideChrome]);

  useEffect(() => {
    if (!narrowMobile) {
      setChromeVisible(true);
      clearHideTimer();
    }
  }, [narrowMobile, clearHideTimer]);

  useEffect(() => {
    if (narrowMobile && playing) {
      scheduleHideChrome();
    } else {
      clearHideTimer();
      if (!narrowMobile) setChromeVisible(true);
    }
    return clearHideTimer;
  }, [narrowMobile, playing, scheduleHideChrome, clearHideTimer]);

  useEffect(() => {
    return () => clearHideTimer();
  }, [clearHideTimer]);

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

  useEffect(() => {
    maxWatchedRef.current = Math.max(0, initialMaxWatchedSeconds);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- snapshot por aula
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
    onTick(start, maxWatchedRef.current, d);
  };

  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v) return;
    const t = v.currentTime;
    maxWatchedRef.current = Math.max(maxWatchedRef.current, t);
    setCurrentTime(t);
    onTick(t, maxWatchedRef.current, duration || v.duration || 0);
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (playing) {
      v.pause();
      setPlaying(false);
      setChromeVisible(true);
      clearHideTimer();
      onPause(v.currentTime, maxWatchedRef.current, duration || v.duration || 0);
    } else {
      void v
        .play()
        .then(() => {
          setPlaying(true);
          if (narrowMobile) scheduleHideChrome();
        })
        .catch(() => setPlaying(false));
    }
  };

  const seekTo = (t: number) => {
    const v = videoRef.current;
    if (!v) return;
    const next = clampSeek(t);
    v.currentTime = next;
    setCurrentTime(next);
    showChrome();
  };

  const skipBack = () => seekTo(Math.max(0, currentTime - 10));
  const skipFwd = () => seekTo(Math.min(maxWatchedRef.current, currentTime + 10));

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !muted;
    setMuted(!muted);
    showChrome();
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
    showChrome();
  };

  const toggleFs = async () => {
    const shell = shellRef.current;
    const v = videoRef.current;
    if (!shell || !v) return;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }
      if (shell.requestFullscreen) {
        await shell.requestFullscreen();
        return;
      }
    } catch {
      /* continuar para fallback */
    }

    const webkit = v as HTMLVideoElement & { webkitEnterFullscreen?: () => void };
    if (typeof webkit.webkitEnterFullscreen === "function") {
      webkit.webkitEnterFullscreen();
    }
  };

  const onVideoSurfaceTap = () => {
    if (!narrowMobile) return;
    if (chromeVisible) {
      setChromeVisible(false);
      clearHideTimer();
    } else {
      showChrome();
    }
  };

  const dur = duration || 1;
  const showChromeUi = !narrowMobile || chromeVisible || !playing;

  return (
    <div
      ref={shellRef}
      className={cn(
        "va-player-shell surface-player relative overflow-hidden rounded-none sm:rounded-[var(--radius-card)]",
        fs && "rounded-none border-0 ring-0"
      )}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="relative aspect-video w-full bg-[#070a26]">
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
            setChromeVisible(true);
            clearHideTimer();
            const v = videoRef.current;
            if (v) onPause(v.currentTime, maxWatchedRef.current, duration || v.duration || 0);
          }}
          onPlay={() => {
            setPlaying(true);
            if (narrowMobile) scheduleHideChrome();
          }}
          onEnded={() => {
            const v = videoRef.current;
            setPlaying(false);
            setChromeVisible(true);
            const t = v?.currentTime ?? 0;
            onEnded(t, maxWatchedRef.current, duration || v?.duration || 0);
          }}
          onContextMenu={(e) => e.preventDefault()}
          onClick={(e) => {
            e.stopPropagation();
            if (narrowMobile) onVideoSurfaceTap();
          }}
        />

        {narrowMobile && !showChromeUi && (
          <button
            type="button"
            aria-label="Mostrar controles do vídeo"
            className="absolute inset-0 z-[5] cursor-default bg-transparent"
            onClick={() => showChrome()}
          />
        )}

        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 z-10 transition-opacity duration-300",
            showChromeUi ? "opacity-100" : "opacity-0"
          )}
        >
          <div className="pointer-events-none absolute bottom-[76px] left-3 right-3 sm:bottom-[88px] sm:left-4 sm:right-4 lg:bottom-[92px]">
            <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-white/22 transition-[width] duration-150"
                style={{ width: `${Math.min(100, (maxWatched / dur) * 100)}%` }}
              />
            </div>
          </div>

          <div className="pointer-events-auto bg-gradient-to-t from-[#06091f] via-[#06091f]/85 to-transparent px-2 pb-safe pt-10 sm:px-3 sm:pb-3 sm:pt-12 md:px-4 md:pt-14">
            <label className="mb-2 block sm:mb-3" onPointerDown={() => narrowMobile && showChrome()}>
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

            <div className="flex flex-nowrap items-center justify-between gap-1 sm:flex-wrap sm:gap-2 md:gap-3">
              <div className="flex min-w-0 flex-nowrap items-center gap-0.5 sm:gap-1.5">
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="h-11 w-11 shrink-0 text-white hover:bg-white/15"
                  onClick={() => {
                    togglePlay();
                    showChrome();
                  }}
                  aria-label={playing ? "Pausar" : "Reproduzir"}
                >
                  {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 fill-current" />}
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="h-11 w-11 shrink-0 text-white hover:bg-white/10 sm:h-9 sm:w-9"
                  onClick={() => {
                    skipBack();
                    showChrome();
                  }}
                  aria-label="Voltar 10 segundos"
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="h-11 w-11 shrink-0 text-white hover:bg-white/10 sm:h-9 sm:w-9"
                  onClick={() => {
                    skipFwd();
                    showChrome();
                  }}
                  aria-label="Avançar até o máximo já assistido"
                >
                  <RotateCw className="h-4 w-4" />
                </Button>
                <span className="min-w-0 max-w-[5.5rem] truncate font-mono text-[10px] tabular-nums text-white/85 sm:max-w-none sm:min-w-[88px] sm:text-xs">
                  {formatTime(currentTime)}
                  <span className="text-white/40"> / </span>
                  {formatTime(duration)}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-1 sm:gap-2">
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="h-11 w-11 shrink-0 text-white hover:bg-white/10 sm:h-9 sm:w-9"
                  onClick={() => {
                    toggleMute();
                    showChrome();
                  }}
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
                  className="hidden h-2 w-16 cursor-pointer touch-manipulation accent-brand-cyan sm:block sm:w-20 md:w-24"
                  aria-label="Volume"
                />
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="h-11 w-11 shrink-0 text-white hover:bg-white/15 sm:h-10 sm:w-10"
                  onClick={() => void toggleFs()}
                  aria-label={fs ? "Sair da tela cheia" : "Tela cheia"}
                >
                  {fs ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
                </Button>
              </div>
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
          height: 6px;
          border-radius: 9999px;
          background: rgba(255,255,255,0.14);
        }
        .va-timeline-range::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 14px;
          height: 14px;
          border-radius: 9999px;
          background: linear-gradient(135deg, #1b6fef, #6738e8);
          border: 2px solid rgba(255,255,255,0.92);
          margin-top: -4px;
          box-shadow: 0 1px 6px rgba(16,20,71,0.55);
        }
        .va-timeline-range::-moz-range-track {
          height: 6px;
          border-radius: 9999px;
          background: rgba(255,255,255,0.14);
        }
        .va-timeline-range::-moz-range-thumb {
          width: 14px;
          height: 14px;
          border-radius: 9999px;
          background: linear-gradient(135deg, #1b6fef, #6738e8);
          border: 2px solid rgba(255,255,255,0.92);
        }
      `}</style>
    </div>
  );
}
