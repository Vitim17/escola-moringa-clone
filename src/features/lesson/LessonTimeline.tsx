import * as React from "react";
import { cn } from "@/lib/utils";

export interface ChapterItem {
  startTime: number;
  title: string;
}

export function LessonTimeline({
  durationSeconds,
  currentTime,
  chapters,
  bufferedEnd,
  onSeek,
  className,
}: {
  durationSeconds: number;
  currentTime: number;
  chapters: ChapterItem[];
  bufferedEnd: number;
  onSeek: (seconds: number) => void;
  className?: string;
}) {
  const progressPercent = durationSeconds > 0 ? (currentTime / durationSeconds) * 100 : 0;
  const bufferedPercent = durationSeconds > 0 ? (bufferedEnd / durationSeconds) * 100 : 0;

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const pct = Math.max(0, Math.min(1, x / rect.width));
    const time = pct * durationSeconds;
    onSeek(time);
  };

  return (
    <div className={cn("w-full", className)}>
      <div
        role="slider"
        aria-label="Posição do vídeo"
        aria-valuemin={0}
        aria-valuemax={durationSeconds}
        aria-valuenow={currentTime}
        tabIndex={0}
        className="relative h-2 w-full cursor-pointer rounded-full bg-white/25"
        onClick={handleClick}
        onKeyDown={(e) => {
          const step = 10;
          if (e.key === "ArrowLeft") onSeek(Math.max(0, currentTime - step));
          if (e.key === "ArrowRight") onSeek(Math.min(durationSeconds, currentTime + step));
        }}
      >
        {/* Buffered */}
        <div
          className="absolute inset-y-0 left-0 bg-muted-foreground/20 transition-all"
          style={{ width: `${bufferedPercent}%` }}
        />
        {/* Progress */}
        <div
          className="absolute inset-y-0 left-0 bg-accent transition-all"
          style={{ width: `${progressPercent}%` }}
        />
        {/* Handle */}
        <span
          className="absolute top-1/2 z-20 h-3 w-3 -translate-y-1/2 rounded-full bg-white shadow-[0_0_0_2px_rgba(255,255,255,0.35)]"
          style={{ left: `calc(${progressPercent}% - 6px)` }}
          aria-hidden
        />
        {/* Chapter markers */}
        {chapters.map((ch) => {
          if (ch.startTime <= 0) return null;
          const pct = durationSeconds > 0 ? (ch.startTime / durationSeconds) * 100 : 0;
          return (
            <div
              key={ch.startTime}
              className="absolute top-0 bottom-0 w-0.5 bg-foreground/40 hover:bg-accent z-10"
              style={{ left: `${pct}%` }}
              title={ch.title}
              aria-hidden
            />
          );
        })}
      </div>
    </div>
  );
}
