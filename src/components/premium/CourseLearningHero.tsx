import { motion } from "framer-motion";
import { BookOpen, Layers, PlayCircle } from "lucide-react";
import { CourseMediaFrame } from "./CourseMediaFrame";
import { CourseCTAButton } from "./CourseCTAButton";

interface CourseLearningHeroProps {
  title: string;
  description: string | null;
  thumbnailUrl: string | null;
  thumbnailAlt: string;
  progressPercent: number;
  lessonCount: number;
  onContinue: () => void;
  continueDisabled?: boolean;
  /** Faixa densa para mobile — prioriza o player abaixo, sem competir visualmente. */
  variant?: "default" | "compact";
}

function statusFor(progress: number) {
  if (progress >= 100) return { label: "Concluído", tone: "complete" as const };
  if (progress > 0) return { label: "Em andamento", tone: "active" as const };
  return { label: "Não iniciado", tone: "idle" as const };
}

function toneClasses(tone: "complete" | "active" | "idle") {
  if (tone === "complete") return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700";
  if (tone === "active") return "border-[color:var(--border-strong)] bg-[var(--surface-tinted)] text-[color:var(--brand-blue)]";
  return "border-[color:var(--border-soft)] bg-[var(--surface-soft)] text-[color:var(--text-secondary)]";
}

export function CourseLearningHero({
  title,
  description,
  thumbnailUrl,
  thumbnailAlt,
  progressPercent,
  lessonCount,
  onContinue,
  continueDisabled,
  variant = "default",
}: CourseLearningHeroProps) {
  const status = statusFor(progressPercent);

  if (variant === "compact") {
    return (
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="overflow-hidden rounded-[var(--radius-card)] border border-[color:var(--card-border)] bg-[var(--surface)] shadow-card lg:hidden"
      >
        <div className="flex flex-col gap-3 p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[color:var(--text-secondary)]">
              Treinamento
            </span>
            <span
              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${toneClasses(status.tone)}`}
            >
              {status.label}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[color:var(--text-tertiary)]">
              <Layers className="h-3 w-3" strokeWidth={1.75} aria-hidden />
              {lessonCount} {lessonCount === 1 ? "aula" : "aulas"}
            </span>
          </div>

          <div className="space-y-1">
            <h1 className="font-heading text-lg font-bold leading-tight tracking-tight text-[color:var(--text-primary)]">
              {title}
            </h1>
            <p className="line-clamp-2 text-xs leading-relaxed text-[color:var(--text-secondary)]">
              {description?.trim() || "Descrição será exibida aqui quando disponível."}
            </p>
          </div>

          <CompactProgress percent={progressPercent} />

          <div className="flex">
            <CourseCTAButton onClick={onContinue} disabled={continueDisabled} />
          </div>
        </div>
      </motion.section>
    );
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="surface-card overflow-hidden rounded-[var(--radius-card)]"
    >
      <div className="grid gap-0 lg:grid-cols-[1fr_minmax(0,420px)]">
        {/* Conteúdo editorial à esquerda */}
        <div className="relative flex min-w-0 flex-col gap-4 p-5 sm:p-7 md:p-8">
          {/* Faixa de metadados — densa, sem ícones em badges repetidos */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] uppercase tracking-[0.16em] text-[color:var(--text-secondary)]">
            <span className="font-semibold text-[color:var(--brand-blue)]">Treinamento</span>
            <span className="text-[color:var(--text-tertiary)]">·</span>
            <span
              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wide ${toneClasses(status.tone)}`}
            >
              {status.label}
            </span>
            <span className="inline-flex items-center gap-1 normal-case tracking-normal text-[12px] text-[color:var(--text-secondary)]">
              <Layers className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
              {lessonCount} {lessonCount === 1 ? "aula" : "aulas"}
            </span>
          </div>

          <div className="space-y-2">
            <h1 className="font-heading text-2xl font-bold leading-[1.1] tracking-tight text-[color:var(--text-primary)] sm:text-3xl md:text-[1.85rem] xl:text-[2rem]">
              {title}
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-[color:var(--text-secondary)] md:text-[15px]">
              {description?.trim() || "Descrição deste treinamento será exibida aqui quando disponível."}
            </p>
          </div>

          <div className="divider-soft" aria-hidden />

          {/* Linha de progresso editorial */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold uppercase tracking-[0.16em] text-[color:var(--text-secondary)]">
                Progresso
              </span>
              <span className="tabular-nums font-semibold text-[color:var(--text-primary)]">
                {Math.max(0, Math.min(100, progressPercent))}%
              </span>
            </div>
            <div className="h-1 overflow-hidden rounded-full bg-[color:var(--canvas-alt)]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-brand-navy via-brand-blue to-brand-purple transition-all duration-700"
                style={{ width: `${Math.max(0, Math.min(100, progressPercent))}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <CourseCTAButton
              onClick={onContinue}
              disabled={continueDisabled}
              label={status.tone === "idle" ? "Iniciar treinamento" : status.tone === "complete" ? "Revisar conteúdo" : "Continuar assistindo"}
            />
            <span className="inline-flex items-center gap-1.5 self-center text-[11px] font-medium text-[color:var(--text-tertiary)]">
              {status.tone === "idle" ? (
                <>
                  <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                  Conteúdo abre logo abaixo
                </>
              ) : (
                <>
                  <PlayCircle className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                  Retoma na última posição
                </>
              )}
            </span>
          </div>
        </div>

        {/* Capa contextual */}
        <div className="relative min-w-0 border-t border-[color:var(--divider)] p-5 sm:p-6 lg:border-l lg:border-t-0">
          <CourseMediaFrame src={thumbnailUrl} alt={thumbnailAlt} />
        </div>
      </div>
    </motion.section>
  );
}

function CompactProgress({ percent }: { percent: number }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.16em] text-[color:var(--text-secondary)]">
        <span>Progresso</span>
        <span className="tabular-nums text-[color:var(--text-primary)]">{Math.max(0, Math.min(100, percent))}%</span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-[color:var(--canvas-alt)]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-brand-navy via-brand-blue to-brand-purple transition-all duration-700"
          style={{ width: `${Math.max(0, Math.min(100, percent))}%` }}
        />
      </div>
    </div>
  );
}
