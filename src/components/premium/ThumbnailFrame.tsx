import { useState } from "react";
import { cn } from "@/lib/utils";

interface ThumbnailFrameProps {
  src?: string | null;
  alt: string;
  ratioClassName?: string;
  className?: string;
}

export function ThumbnailFrame({ src, alt, ratioClassName = "aspect-video", className }: ThumbnailFrameProps) {
  const [broken, setBroken] = useState(false);
  const showImg = Boolean(src) && !broken;

  return (
    <div className={cn("relative overflow-hidden rounded-t-[calc(var(--radius-card)-1px)] bg-[linear-gradient(145deg,#eef4ff_0%,#f1f6ff_45%,#e8eef8_100%)]", ratioClassName, className)}>
      {showImg ? (
        <>
          <img
            src={src!}
            alt={alt}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            onError={() => setBroken(true)}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-navy/40 via-brand-navy/5 to-transparent" />
        </>
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 px-4 text-center">
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-navy/55">V.A Academy</span>
          <span className="max-w-[12rem] text-xs font-medium leading-snug text-[color:var(--text-secondary)]">
            {broken ? "Miniatura indisponível" : "Conteúdo corporativo — capa em definição"}
          </span>
        </div>
      )}
    </div>
  );
}
