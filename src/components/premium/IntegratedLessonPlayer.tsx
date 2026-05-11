import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Compass, Loader2, PlayCircle, Sparkles } from "lucide-react";
import { VaPremiumPdfViewer, VaPremiumVideoPlayer } from "@/components/learning";
import { cn } from "@/lib/utils";

interface PlayerLesson {
  id: string;
  title: string;
  lesson_type: "video" | "material";
  video_url?: string | null;
  material_url?: string | null;
}

export interface IntegratedLessonPlayerProps {
  lesson: PlayerLesson | null;
  /** Quando não há aulas no curso, desativa o CTA do estado vazio */
  hasLessons?: boolean;
  saving: boolean;
  isCompleted: boolean;
  progressPercent: number;
  /** Libera o botão “Marcar concluída” (vídeo terminou ou PDF na última página). */
  completionEligible: boolean;
  initialVideoTimeSeconds?: number;
  initialMaxWatchedSeconds?: number;
  initialPdfPage?: number;
  onStartFirst: () => void;
  onToggleComplete: () => void;
  onVideoTick: (currentTime: number, maxWatchedTime: number, durationSeconds: number) => void;
  onVideoPauseSave: (currentTime: number, maxWatchedTime: number, durationSeconds: number) => void;
  onVideoEnded: (currentTime: number, maxWatchedTime: number, durationSeconds: number) => void;
  onPdfPageChange: (currentPage: number, totalPages: number) => void;
  onPdfReachedLastPage: () => void;
}

function useLessonConsumptionLayout() {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const apply = () => setNarrow(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);
  return narrow;
}

function EmptyPlayerPanel({ onStart, disabled }: { onStart: () => void; disabled?: boolean }) {
  return (
    <div className="surface-player relative overflow-hidden rounded-[var(--radius-card)] px-6 py-10 sm:px-10 sm:py-14">
      {/* Trilhos sutis — referência à identidade sem virar "tech genérico" */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.5) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          maskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
        }}
        aria-hidden
      />
      <div className="relative grid gap-6 sm:gap-8 md:grid-cols-[1fr_auto] md:items-center">
        <div className="space-y-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/75 backdrop-blur-sm">
            <Sparkles className="h-3 w-3" strokeWidth={2} />
            Área de aprendizado
          </span>
          <h3 className="font-heading text-2xl font-bold leading-tight text-white sm:text-[1.75rem]">
            Selecione uma aula para começar
          </h3>
          <p className="max-w-md text-sm leading-relaxed text-white/65">
            O conteúdo abre aqui mesmo, sem mudar de página. No desktop a lista fica ao lado; no celular, logo abaixo.
          </p>

          {/* Mini lista de ações — não centralizar tudo */}
          <ul className="mt-3 grid max-w-md gap-2 text-[12px] text-white/70 sm:grid-cols-2">
            <li className="flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-2">
              <Compass className="h-3.5 w-3.5 text-[color:var(--brand-cyan)]" strokeWidth={1.75} aria-hidden />
              Lista de módulos à direita
            </li>
            <li className="flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-2">
              <PlayCircle className="h-3.5 w-3.5 text-[color:var(--brand-cyan)]" strokeWidth={1.75} aria-hidden />
              Vídeo + PDF integrados
            </li>
          </ul>
        </div>

        <div className="flex flex-col gap-2">
          <Button
            type="button"
            variant="hero"
            onClick={onStart}
            disabled={disabled}
            className="min-h-[44px] w-full md:w-auto"
          >
            <PlayCircle className="mr-2 h-4 w-4" />
            Iniciar primeira aula
          </Button>
          <span className="text-[11px] text-white/45">Sua próxima retomada ficará salva.</span>
        </div>
      </div>
    </div>
  );
}

export function IntegratedLessonPlayer({
  lesson,
  hasLessons = true,
  saving,
  isCompleted,
  progressPercent,
  completionEligible,
  initialVideoTimeSeconds = 0,
  initialMaxWatchedSeconds = 0,
  initialPdfPage = 1,
  onStartFirst,
  onToggleComplete,
  onVideoTick,
  onVideoPauseSave,
  onVideoEnded,
  onPdfPageChange,
  onPdfReachedLastPage,
}: IntegratedLessonPlayerProps) {
  const consumptionMobile = useLessonConsumptionLayout();
  const completeBlocked = !isCompleted && !completionEligible;
  const completeDisabled = saving || completeBlocked;

  const hint =
    lesson?.lesson_type === "video"
      ? "Assista ao conteúdo completo para liberar a conclusão."
      : "Percorra o material até a última página para liberar a conclusão.";

  return (
    <AnimatePresence mode="wait">
      {!lesson ? (
        <motion.div
          key="empty"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
        >
          <EmptyPlayerPanel onStart={onStartFirst} disabled={!hasLessons} />
        </motion.div>
      ) : (
        <motion.div
          key={lesson.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            "surface-player overflow-hidden",
            consumptionMobile ? "rounded-none border-x-0 sm:rounded-[var(--radius-card)] sm:border-x" : "rounded-[var(--radius-card)]"
          )}
        >
          <div className="space-y-4 p-4 text-slate-100 sm:p-5 md:p-6">
            <div
              className={cn(
                "flex flex-col gap-3",
                !consumptionMobile && "md:flex-row md:items-start md:justify-between md:gap-4"
              )}
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-white/55">
                  <span className="font-semibold text-white/80">
                    {lesson.lesson_type === "video" ? "Vídeo" : "Material PDF"}
                  </span>
                  <span className="text-white/30">·</span>
                  <span
                    className={cn(
                      "rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wide",
                      lesson.lesson_type === "video"
                        ? "border-[color:var(--brand-cyan)]/35 bg-[color:var(--brand-cyan)]/10 text-[color:var(--brand-cyan)]"
                        : "border-[color:var(--brand-purple)]/40 bg-[color:var(--brand-purple)]/12 text-[#c8b9ff]"
                    )}
                  >
                    {lesson.lesson_type === "video" ? "HD protegido" : "Leitura protegida"}
                  </span>
                </div>
                <h3 className="font-heading text-lg font-bold leading-snug text-white md:text-[1.35rem]">
                  {lesson.title}
                </h3>
                <p className="flex flex-wrap items-center gap-2 text-xs text-white/55">
                  <span>
                    Progresso nesta aula:{" "}
                    <span className="font-semibold text-white/85 tabular-nums">{progressPercent}%</span>
                  </span>
                  {isCompleted ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/12 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-200">
                      <CheckCircle2 className="h-3 w-3" strokeWidth={2.25} />
                      Concluída
                    </span>
                  ) : null}
                </p>
              </div>

              {!consumptionMobile ? (
                <div className="flex w-full flex-col gap-2 md:w-auto md:items-end">
                  <Button
                    type="button"
                    variant={isCompleted ? "default" : "outline"}
                    className={cn(
                      "w-full md:w-auto",
                      isCompleted
                        ? "border-emerald-400/40 bg-emerald-500/85 text-slate-950 hover:bg-emerald-500"
                        : "border-white/20 bg-white/[0.05] text-white hover:bg-white/10",
                      completeDisabled && "cursor-not-allowed opacity-45 hover:bg-white/[0.05]"
                    )}
                    onClick={onToggleComplete}
                    disabled={completeDisabled}
                  >
                    {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
                    {isCompleted ? "Concluída" : "Marcar concluída"}
                  </Button>
                  {completeBlocked ? (
                    <p className="text-center text-[11px] leading-snug text-white/45 md:max-w-[220px] md:text-right">
                      {hint}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>

            <div className={cn(consumptionMobile && "-mx-4 overflow-hidden sm:mx-0 sm:rounded-xl")}>
              {lesson.lesson_type === "video" && lesson.video_url ? (
                <VaPremiumVideoPlayer
                  lessonKey={lesson.id}
                  src={lesson.video_url}
                  initialTimeSeconds={initialVideoTimeSeconds}
                  initialMaxWatchedSeconds={initialMaxWatchedSeconds}
                  onTick={onVideoTick}
                  onPause={onVideoPauseSave}
                  onEnded={onVideoEnded}
                />
              ) : lesson.lesson_type === "material" && lesson.material_url ? (
                <VaPremiumPdfViewer
                  lessonKey={lesson.id}
                  url={lesson.material_url}
                  title={lesson.title}
                  initialPage={initialPdfPage}
                  onPageChange={onPdfPageChange}
                  onReachedLastPage={onPdfReachedLastPage}
                />
              ) : (
                <div className="rounded-[var(--radius-card)] border border-white/10 bg-white/[0.04] p-6 text-center text-sm text-white/65">
                  Conteúdo indisponível para esta aula. Verifique com o administrador.
                </div>
              )}
            </div>

            {consumptionMobile ? (
              <div className="flex flex-col gap-2 pt-1">
                <Button
                  type="button"
                  variant={isCompleted ? "default" : "outline"}
                  className={cn(
                    "min-h-[48px] w-full sm:max-w-md",
                    isCompleted
                      ? "border-emerald-400/40 bg-emerald-500/85 text-slate-950 hover:bg-emerald-500"
                      : "border-white/20 bg-white/[0.05] text-white hover:bg-white/10",
                    completeDisabled && "cursor-not-allowed opacity-45 hover:bg-white/[0.05]"
                  )}
                  onClick={onToggleComplete}
                  disabled={completeDisabled}
                >
                  {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
                  {isCompleted ? "Concluída" : "Marcar concluída"}
                </Button>
                {completeBlocked ? (
                  <p className="text-center text-[11px] leading-snug text-white/45">{hint}</p>
                ) : null}
              </div>
            ) : null}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
