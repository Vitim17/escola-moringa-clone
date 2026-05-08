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
    <div className={cn("relative overflow-hidden rounded-t-2xl bg-slate-100", ratioClassName, className)}>
      {showImg ? (
        <>
          <img
            src={src!}
            alt={alt}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            onError={() => setBroken(true)}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-navy/35 via-transparent to-transparent" />
        </>
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-gradient-to-br from-brand-blue/12 via-brand-cyan/8 to-brand-purple/12 px-4 text-center">
          <span className="text-xs font-semibold uppercase tracking-wide text-brand-blue/80">V.A Academy</span>
          <span className="text-xs font-medium text-muted-foreground">{broken ? "Imagem indisponível" : "Sem thumbnail"}</span>
        </div>
      )}
    </div>
  );
}
