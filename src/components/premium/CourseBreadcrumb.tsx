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
      className="flex flex-wrap items-center gap-2 rounded-[var(--radius-card)] border border-[color:var(--card-border)] bg-[var(--surface)] px-3 py-2.5 shadow-sm sm:gap-3 sm:px-4 sm:py-3"
    >
      <Link
        to="/escola/cursos"
        className="inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-[var(--radius-button)] px-2.5 py-1.5 text-sm font-semibold text-[color:var(--text-secondary)] transition-colors hover:bg-[var(--surface-soft)] hover:text-[color:var(--text-primary)] focus-ring sm:px-3"
      >
        <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
        Voltar
      </Link>

      <span className="hidden h-5 w-px shrink-0 bg-[color:var(--divider)] md:block" aria-hidden />

      <p className="min-w-0 flex-1 truncate font-semibold tracking-tight text-[color:var(--text-primary)] md:hidden">
        {courseTitle}
      </p>

      <ol className="hidden min-w-0 flex-1 flex-wrap items-center gap-1.5 text-sm md:flex">
        <li>
          <Link
            to="/escola/cursos"
            className="font-medium text-[color:var(--text-secondary)] transition-colors hover:text-[color:var(--text-primary)]"
          >
            Treinamentos
          </Link>
        </li>
        <li aria-hidden>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[color:var(--text-tertiary)]" />
        </li>
        <li className="min-w-0 max-w-[min(100vw-10rem,360px)] truncate font-semibold tracking-tight text-[color:var(--text-primary)]">
          {courseTitle}
        </li>
      </ol>
    </nav>
  );
}
