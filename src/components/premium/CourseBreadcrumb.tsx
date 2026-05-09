import { Link } from "react-router-dom";
import { ArrowLeft, ChevronRight } from "lucide-react";

interface CourseBreadcrumbProps {
  courseTitle: string;
}

/** Treinamentos > curso + Voltar integrado na mesma faixa (sem botão solto). */
export function CourseBreadcrumb({ courseTitle }: CourseBreadcrumbProps) {
  return (
    <nav
      aria-label="Navegação do curso"
      className="flex flex-wrap items-center gap-2 rounded-2xl border border-brand-blue/15 bg-white/90 px-3 py-2.5 shadow-sm shadow-slate-900/[0.04] backdrop-blur-md sm:gap-3 sm:px-4 sm:py-3"
    >
      <Link
        to="/escola/cursos"
        className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl px-2.5 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-brand-blue/8 hover:text-brand-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/30 sm:px-3"
      >
        <ArrowLeft className="h-4 w-4 shrink-0 text-brand-blue" aria-hidden />
        Voltar
      </Link>

      <span className="hidden h-5 w-px shrink-0 bg-border/80 md:block" aria-hidden />

      <p className="min-w-0 flex-1 truncate font-semibold tracking-tight text-foreground md:hidden">{courseTitle}</p>

      <ol className="hidden min-w-0 flex-1 flex-wrap items-center gap-1.5 text-sm md:flex">
        <li>
          <Link
            to="/escola/cursos"
            className="font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Treinamentos
          </Link>
        </li>
        <li aria-hidden>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60" />
        </li>
        <li className="min-w-0 max-w-[min(100vw-10rem,360px)] truncate font-semibold tracking-tight text-foreground">
          {courseTitle}
        </li>
      </ol>
    </nav>
  );
}
