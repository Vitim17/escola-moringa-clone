import * as React from "react";
import { cn } from "@/lib/utils";
import { Play } from "lucide-react";

export interface ChapterItem {
  startTime: number;
  title: string;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function LessonChapters({
  chapters,
  currentTime,
  onSeek,
  className,
}: {
  chapters: ChapterItem[];
  currentTime: number;
  onSeek: (seconds: number) => void;
  className?: string;
}) {
  if (chapters.length === 0) return null;

  const currentIndex = chapters.findIndex((c, i) => {
    const next = chapters[i + 1];
    return currentTime >= c.startTime && (!next || currentTime < next.startTime);
  });

  return (
    <div className={cn("space-y-1", className)}>
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
        Capítulos
      </p>
      <ul className="space-y-0.5" role="list">
        {chapters.map((ch, i) => {
          const isActive = i === currentIndex;
          return (
            <li key={ch.startTime}>
              <button
                type="button"
                onClick={() => onSeek(ch.startTime)}
                className={cn(
                  "w-full flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors focus-ring min-h-[40px]",
                  isActive
                    ? "bg-accent/15 text-accent-foreground font-medium"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <span className="tabular-nums text-xs w-10 shrink-0">{formatTime(ch.startTime)}</span>
                {isActive && <Play className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden />}
                <span className="truncate">{ch.title}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
