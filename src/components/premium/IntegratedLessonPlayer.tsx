import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2, PlayCircle } from "lucide-react";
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
  onStartFirst: () => void;
  onToggleComplete: () => void;
  onVideoTick: (currentTime: number, maxWatchedTime: number) => void;
  onVideoPauseSave: (currentTime: number, maxWatchedTime: number) => void;
  onVideoEnded: (currentTime: number, maxWatchedTime: number) => void;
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
    <div className="flex min-h-[280px] flex-col items-center justify-center gap-6 rounded-3xl border border-brand-blue/25 bg-gradient-to-br from-slate-950 via-slate-900 to-[#0f172a] px-8 py-12 text-center shadow-2xl shadow-brand-blue/15 ring-1 ring-white/10">
      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <PlayCircle className="h-12 w-12 text-brand-cyan/90" aria-hidden />
      </div>
      <div className="space-y-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">Área de aprendizado</p>
        <h3 className="font-heading text-xl font-semibold text-white md:text-2xl">Selecione uma aula para começar</h3>
        <p className="max-w-sm text-sm text-slate-400">
          Escolha uma aula na lista deste treinamento (ao lado no desktop, abaixo no celular). O conteúdo abre aqui, sem mudar de página.
        </p>
      </div>
      <Button
        type="button"
        onClick={onStart}
        disabled={disabled}
        className="w-full max-w-sm bg-gradient-to-r from-brand-blue to-purple-600 text-white shadow-lg shadow-brand-blue/30 transition-all hover:-translate-y-0.5 disabled:opacity-45 sm:w-auto"
      >
        <PlayCircle className="mr-2 h-4 w-4" />
        Iniciar primeira aula
      </Button>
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
  onStartFirst,
  onToggleComplete,
  onVideoTick,
  onVideoPauseSave,
  onVideoEnded,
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
            "overflow-hidden border border-brand-blue/30 bg-gradient-to-br from-slate-950 via-slate-900 to-[#0c1222] shadow-2xl shadow-slate-950/50 ring-1 ring-brand-blue/20",
            consumptionMobile ? "rounded-none border-x-0 sm:rounded-3xl sm:border-x" : "rounded-3xl"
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
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                    {lesson.lesson_type === "video" ? "Vídeo" : "Material"}
                  </p>
                  <span
                    className={cn(
                      "rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                      lesson.lesson_type === "video"
                        ? "border-brand-cyan/35 bg-brand-cyan/10 text-brand-cyan"
                        : "border-purple-400/35 bg-purple-500/10 text-purple-200"
                    )}
                  >
                    {lesson.lesson_type === "video" ? "HD protegido" : "PDF"}
                  </span>
                </div>
                <h3 className="font-heading text-lg font-semibold leading-snug text-white md:text-xl">{lesson.title}</h3>
                <p className="text-xs text-slate-400">
                  Progresso nesta aula: <span className="font-medium text-brand-cyan/90">{progressPercent}%</span>
                  {isCompleted ? (
                    <span className="ml-2 rounded-md bg-brand-cyan/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-cyan">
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
                        ? "border-0 bg-brand-cyan/90 text-slate-950 hover:bg-brand-cyan"
                        : "border-white/25 bg-white/5 text-white hover:bg-white/10",
                      completeDisabled && "cursor-not-allowed opacity-45 hover:bg-white/5"
                    )}
                    onClick={onToggleComplete}
                    disabled={completeDisabled}
                  >
                    {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
                    {isCompleted ? "Concluída" : "Marcar concluída"}
                  </Button>
                  {completeBlocked ? (
                    <p className="text-center text-[11px] leading-snug text-slate-500 md:max-w-[220px] md:text-right">{hint}</p>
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
                  onReachedLastPage={onPdfReachedLastPage}
                />
              ) : (
                <div className="rounded-xl border border-white/10 bg-white/5 p-6 text-center text-sm text-slate-300">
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
                      ? "border-0 bg-brand-cyan/90 text-slate-950 hover:bg-brand-cyan"
                      : "border-white/25 bg-white/5 text-white hover:bg-white/10",
                    completeDisabled && "cursor-not-allowed opacity-45 hover:bg-white/5"
                  )}
                  onClick={onToggleComplete}
                  disabled={completeDisabled}
                >
                  {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
                  {isCompleted ? "Concluída" : "Marcar concluída"}
                </Button>
                {completeBlocked ? (
                  <p className="text-center text-[11px] leading-snug text-slate-500">{hint}</p>
                ) : null}
              </div>
            ) : null}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
