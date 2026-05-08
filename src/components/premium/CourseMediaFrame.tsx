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
    <div className="relative w-full max-h-[280px] overflow-hidden rounded-3xl border border-brand-blue/20 bg-gradient-to-br from-brand-blue/[0.08] via-brand-cyan/[0.05] to-brand-purple/[0.08] shadow-inner ring-1 ring-brand-blue/10 aspect-video">
      {showImg ? (
        <>
          <img
            src={src!}
            alt={alt}
            className="h-full w-full max-h-[280px] object-cover object-center"
            onError={() => setBroken(true)}
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-navy/45 via-brand-navy/5 to-transparent"
            aria-hidden
          />
        </>
      ) : (
        <div className="flex h-full min-h-[160px] w-full flex-col items-center justify-center gap-2 px-6 text-center">
          <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-brand-blue/85">V.A Academy</span>
          <span className="text-sm font-medium text-muted-foreground">
            {broken ? "Capa indisponível" : "Capa do treinamento"}
          </span>
        </div>
      )}
    </div>
  );
}
