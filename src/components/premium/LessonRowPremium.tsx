import { ReactNode } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2, FileText, MonitorPlay, PlayCircle } from "lucide-react";
import { LessonStatusBadge } from "./LessonStatusBadge";
import { cn } from "@/lib/utils";

interface LessonRowPremiumProps {
  title: string;
  /** Linha secundária: tipo + metadados */
  subtitle: string;
  type: "video" | "material";
  status: "not-started" | "in-progress" | "completed";
  actionLabel: "Assistir" | "Continuar" | "Revisar";
  onOpen: () => void;
  selected?: boolean;
  /** Progresso numérico opcional (0–100) */
  lessonProgressPercent?: number;
  rightSlot?: ReactNode;
}

export function LessonRowPremium({
  title,
  subtitle,
  type,
  status,
  actionLabel,
  onOpen,
  selected = false,
  lessonProgressPercent,
  rightSlot,
}: LessonRowPremiumProps) {
  const typeLabel = type === "video" ? "Vídeo" : "Material PDF";
  const TypeIcon = type === "video" ? MonitorPlay : FileText;
  const StatusIcon =
    status === "completed" ? CheckCircle2 : status === "in-progress" ? PlayCircle : null;

  return (
    <motion.div
      initial={false}
      transition={{ duration: 0.2 }}
      onClick={onOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
      className={cn(
        "group cursor-pointer rounded-[var(--radius-card)] border p-3 sm:p-3.5 transition-colors duration-200 focus-ring",
        selected
          ? "border-[color:var(--brand-blue)]/45 bg-[var(--surface-tinted)] shadow-[inset_3px_0_0_var(--brand-blue)]"
          : "border-[color:var(--card-border)] bg-[var(--surface)] hover:border-[color:var(--border-strong)] hover:bg-[var(--surface-soft)]",
      )}
    >
      <div className="flex items-start gap-3">
        {/* Indicador de tipo — sem bolha repetida; círculo refinado quando ativa */}
        <div
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors",
            selected
              ? "border-[color:var(--brand-blue)]/40 bg-[color:var(--brand-blue)]/12 text-[color:var(--brand-blue)]"
              : status === "completed"
                ? "border-emerald-500/25 bg-emerald-500/8 text-emerald-600"
                : "border-[color:var(--border-soft)] bg-[var(--surface-soft)] text-[color:var(--text-secondary)] group-hover:border-[color:var(--border-strong)]",
          )}
          aria-hidden
        >
          {StatusIcon && status === "completed" ? (
            <StatusIcon className="h-[18px] w-[18px]" strokeWidth={2} />
          ) : (
            <TypeIcon className="h-[18px] w-[18px]" strokeWidth={1.75} />
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[color:var(--text-secondary)]">
              {typeLabel}
            </span>
            <span className="text-[10px] text-[color:var(--text-tertiary)]">·</span>
            <span className="text-[11px] font-medium text-[color:var(--text-secondary)]">{subtitle}</span>
            {lessonProgressPercent !== undefined && lessonProgressPercent > 0 && status !== "completed" ? (
              <span className="rounded-full bg-[color:var(--canvas-alt)] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-[color:var(--text-secondary)]">
                {lessonProgressPercent}%
              </span>
            ) : null}
          </div>
          <p
            className={cn(
              "font-heading text-sm font-semibold leading-snug sm:text-[15px]",
              selected ? "text-[color:var(--brand-navy)]" : "text-[color:var(--text-primary)]",
            )}
          >
            {title}
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <LessonStatusBadge status={status} />
          {rightSlot}
        </div>
      </div>

      {/* Ação contextual — invisível até o hover/seleção para reduzir poluição */}
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[color:var(--divider)] pt-2.5">
        <span className="text-[11px] text-[color:var(--text-tertiary)]">
          {selected ? "Aula em foco" : "Toque para abrir"}
        </span>
        <Button
          type="button"
          variant={selected ? "hero" : "ghost"}
          size="sm"
          className="min-h-[36px] gap-1.5 px-3 text-xs font-semibold"
          onClick={(e) => {
            e.stopPropagation();
            onOpen();
          }}
        >
          {actionLabel}
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </motion.div>
  );
}
