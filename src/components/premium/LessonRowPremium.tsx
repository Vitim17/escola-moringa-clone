import { ReactNode } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { CirclePlay, FileText, ArrowRight } from "lucide-react";
import { LessonStatusBadge } from "./LessonStatusBadge";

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
  const typeLabel = type === "video" ? "Vídeo" : "PDF · Material";

  return (
    <motion.div
      initial={false}
      whileHover={{ scale: selected ? 1 : 1.008 }}
      transition={{ duration: 0.2 }}
      className={`group rounded-xl border p-3.5 shadow-sm transition-[box-shadow,background-color,border-color] duration-200 ${
        selected
          ? "border-brand-blue/45 bg-gradient-to-r from-brand-blue/[0.09] to-brand-purple/[0.06] shadow-md ring-2 ring-brand-blue/25"
          : "border-border/70 bg-white/90 hover:border-brand-blue/30 hover:bg-white hover:shadow-md"
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <div
            className={`rounded-xl p-2.5 transition-colors ${
              selected ? "bg-brand-blue/20 text-brand-blue" : "bg-brand-blue/10 text-brand-blue group-hover:bg-brand-blue/15"
            }`}
          >
            {type === "video" ? <CirclePlay className="h-4 w-4" aria-hidden /> : <FileText className="h-4 w-4" aria-hidden />}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-brand-blue/80">{typeLabel}</span>
              {lessonProgressPercent !== undefined && lessonProgressPercent > 0 && status !== "completed" ? (
                <span className="text-[10px] font-medium tabular-nums text-muted-foreground">{lessonProgressPercent}%</span>
              ) : null}
            </div>
            <p className="font-semibold leading-snug text-foreground sm:truncate">{title}</p>
            <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-2 sm:ml-0">
            <LessonStatusBadge status={status} />
            {rightSlot}
          </div>
        </div>
        <Button
          type="button"
          variant={selected ? "default" : "secondary"}
          size="sm"
          className={
            selected
              ? "min-h-[44px] w-full shrink-0 bg-gradient-to-r from-brand-blue to-purple-600 font-semibold shadow-md sm:w-auto"
              : "min-h-[44px] w-full shrink-0 font-semibold shadow-sm sm:w-auto"
          }
          onClick={onOpen}
        >
          {actionLabel}
          <ArrowRight className="ml-1.5 h-4 w-4" />
        </Button>
      </div>
    </motion.div>
  );
}
