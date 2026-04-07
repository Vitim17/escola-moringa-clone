import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Maximize, Minimize, Pause, Play, Volume2, VolumeX } from "lucide-react";

type ModernVideoPlayerProps = {
  src: string;
  title: string;
  autoPlay?: boolean;
  onClose?: () => void;
  onExpand?: () => void;
};

export function ModernVideoPlayer({ src, title, autoPlay = false, onClose, onExpand }: ModernVideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bufferedEnd, setBufferedEnd] = useState(0);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  const progressPercent = useMemo(() => (duration > 0 ? (current / duration) * 100 : 0), [current, duration]);
  const bufferedPercent = useMemo(
    () => (duration > 0 ? (bufferedEnd / duration) * 100 : 0),
    [bufferedEnd, duration]
  );

  const updateBuffered = () => {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    const buffered = v.buffered;
    for (let i = 0; i < buffered.length; i++) {
      if (buffered.start(i) <= v.currentTime && buffered.end(i) >= v.currentTime) {
        setBufferedEnd(buffered.end(i));
        return;
      }
    }
    if (buffered.length > 0) setBufferedEnd(buffered.end(buffered.length - 1));
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play();
      setIsPlaying(true);
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  const seek = (clientX: number, element: HTMLDivElement) => {
    if (!videoRef.current || !duration) return;
    const rect = element.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    videoRef.current.currentTime = pct * duration;
  };

  const handleExpand = async () => {
    // Allow custom behavior when needed, otherwise do smooth native fullscreen in-place.
    if (onExpand) {
      onExpand();
      return;
    }
    const container = containerRef.current;
    if (!container) return;
    if (!document.fullscreenElement) {
      await container.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative aspect-video bg-black" onContextMenu={(e) => e.preventDefault()}>
      <video
        ref={videoRef}
        src={src}
        className="h-full w-full"
        autoPlay={autoPlay}
        controlsList="nodownload"
        onClick={togglePlay}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onLoadedMetadata={() => setDuration(videoRef.current?.duration || 0)}
        onTimeUpdate={() => {
          const t = videoRef.current?.currentTime || 0;
          setCurrent(t);
          updateBuffered();
        }}
        onProgress={updateBuffered}
      />

      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3">
        <div
          className="group relative mb-2 h-1.5 w-full cursor-pointer rounded-full bg-white/20"
          onClick={(e) => seek(e.clientX, e.currentTarget)}
        >
          <div className="absolute inset-y-0 left-0 rounded-full bg-white/30" style={{ width: `${bufferedPercent}%` }} />
          <div className="absolute inset-y-0 left-0 rounded-full bg-emerald-400" style={{ width: `${progressPercent}%` }} />
          <span
            className="absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-white shadow"
            style={{ left: `calc(${progressPercent}% - 6px)` }}
            aria-hidden
          />
        </div>

        <div className="flex items-center gap-1.5 text-white">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-white hover:bg-white/20" onClick={togglePlay}>
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-white hover:bg-white/20"
            onClick={() => {
              const v = videoRef.current;
              if (!v) return;
              const next = !isMuted;
              v.muted = next;
              setIsMuted(next);
            }}
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </Button>
          <span className="truncate text-xs text-white/80">{title}</span>
          <div className="flex-1" />
          <Button variant="ghost" size="icon" className="h-8 w-8 text-white hover:bg-white/20" onClick={handleExpand}>
            {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
          </Button>
          {onClose && (
            <Button variant="ghost" size="sm" className="h-8 text-xs text-white hover:bg-white/20" onClick={onClose}>
              Fechar
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

