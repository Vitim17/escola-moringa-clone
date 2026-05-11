import { ReactNode, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

interface ModuleAccordionPremiumProps {
  index: number;
  title: string;
  description?: string | null;
  lessonCount: number;
  progressPercent: number;
  children: ReactNode;
  defaultOpen?: boolean;
}

export function ModuleAccordionPremium({
  index,
  title,
  description,
  lessonCount,
  progressPercent,
  children,
  defaultOpen = false,
}: ModuleAccordionPremiumProps) {
  const [open, setOpen] = useState(defaultOpen);
  const indexLabel = index.toString().padStart(2, "0");

  return (
    <div className="surface-card overflow-hidden rounded-[var(--radius-card)]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-start justify-between gap-3 p-4 text-left transition-colors hover:bg-[var(--surface-soft)] sm:p-4"
        aria-expanded={open}
      >
        <div className="flex min-w-0 flex-1 items-start gap-3">
          {/* "Numerador" tipográfico, sem badge — visual editorial */}
          <span className="mt-0.5 font-mono text-[11px] font-semibold tabular-nums text-[color:var(--text-tertiary)]">
            {indexLabel}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[color:var(--text-secondary)]">
              Módulo {indexLabel}
            </p>
            <h4 className="mt-0.5 truncate font-heading text-[15px] font-semibold tracking-tight text-[color:var(--text-primary)]">
              {title}
            </h4>
            {description ? (
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[color:var(--text-secondary)] max-sm:line-clamp-1">
                {description}
              </p>
            ) : null}
            <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-[color:var(--text-secondary)]">
              <span className="tabular-nums">
                {lessonCount} {lessonCount === 1 ? "aula" : "aulas"}
              </span>
              <span className="text-[color:var(--text-tertiary)]">·</span>
              <span className="tabular-nums font-semibold text-[color:var(--text-primary)]">
                {Math.max(0, Math.min(100, progressPercent))}%
              </span>
            </div>
          </div>
        </div>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.25 }} className="shrink-0">
          <ChevronDown className="h-4 w-4 text-[color:var(--text-secondary)]" aria-hidden />
        </motion.div>
      </button>

      {/* Barra fina contínua substitui o ProgressBarPremium genérico */}
      <div className="h-[2px] w-full bg-[color:var(--canvas-alt)]">
        <div
          className="h-full bg-gradient-to-r from-brand-navy via-brand-blue to-brand-purple transition-all duration-700"
          style={{ width: `${Math.max(0, Math.min(100, progressPercent))}%` }}
        />
      </div>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="border-t border-[color:var(--divider)] bg-[var(--surface-soft)]"
          >
            <div className="space-y-2 p-3 sm:space-y-2.5 sm:p-4">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
