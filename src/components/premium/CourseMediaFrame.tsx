import { useState } from "react";

interface CourseMediaFrameProps {
  src?: string | null;
  alt: string;
}

/** Capa 16:9 fixa — não deixa imagem vertical dominar o layout. */
export function CourseMediaFrame({ src, alt }: CourseMediaFrameProps) {
  const [broken, setBroken] = useState(false);
  const showImg = Boolean(src) && !broken;

  return (
    <div className="relative w-full max-h-[280px] aspect-video overflow-hidden rounded-[calc(var(--radius-card)+2px)] border border-[color:var(--card-border)] bg-[var(--surface-tinted)] shadow-inner-soft">
      {showImg ? (
        <>
          <img
            src={src!}
            alt={alt}
            className="h-full w-full max-h-[280px] object-cover object-center"
            onError={() => setBroken(true)}
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0e36]/55 via-[#0a0e36]/10 to-transparent"
            aria-hidden
          />
          <div className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/12 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/95 backdrop-blur-sm">
            V.A Academy
          </div>
        </>
      ) : (
        <div className="flex h-full min-h-[160px] w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[var(--surface-tinted)] via-[var(--canvas-soft)] to-[var(--canvas-alt)] px-6 text-center">
          <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[color:var(--brand-blue)]">V.A Academy</span>
          <span className="text-sm font-medium text-[color:var(--text-secondary)]">
            {broken ? "Capa indisponível" : "Capa do treinamento"}
          </span>
        </div>
      )}
    </div>
  );
}
