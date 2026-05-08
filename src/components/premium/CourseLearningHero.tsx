import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { CourseMediaFrame } from "./CourseMediaFrame";
import { ProgressBarPremium } from "./ProgressBarPremium";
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
}

/** Hero compacto: conteúdo à esquerda, capa 16:9 à direita (empilha no mobile). */
export function CourseLearningHero({
  title,
  description,
  thumbnailUrl,
  thumbnailAlt,
  progressPercent,
  lessonCount,
  onContinue,
  continueDisabled,
}: CourseLearningHeroProps) {
  const progressLabel =
    progressPercent >= 100 ? "Concluído" : progressPercent > 0 ? "Em andamento" : "Não iniciado";

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="overflow-hidden rounded-3xl border border-border/70 bg-white/95 shadow-card ring-1 ring-brand-blue/[0.06]"
    >
      <div className="grid gap-5 p-4 sm:gap-6 sm:p-5 md:gap-8 md:p-7 lg:grid-cols-[1fr_minmax(0,380px)] lg:items-center">
        <div className="flex min-w-0 flex-col gap-3 sm:gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-blue/90">Treinamento</span>
            <Badge variant="outline" className="border-brand-blue/20 font-normal">
              {progressLabel}
            </Badge>
            <Badge variant="secondary" className="font-medium">
              {lessonCount} {lessonCount === 1 ? "aula" : "aulas"}
            </Badge>
          </div>

          <div className="space-y-2">
            <h1 className="font-heading text-xl font-bold leading-tight tracking-tight text-foreground sm:text-2xl md:text-3xl lg:text-[1.75rem] xl:text-4xl">
              {title}
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground md:text-[15px]">
              {description?.trim() || "Descrição deste treinamento será exibida aqui quando disponível."}
            </p>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Progresso geral
            </span>
            <ProgressBarPremium value={progressPercent} />
          </div>

          <div className="pt-1">
            <CourseCTAButton onClick={onContinue} disabled={continueDisabled} />
          </div>
        </div>

        <div className="min-w-0 lg:justify-self-end lg:w-full">
          <CourseMediaFrame src={thumbnailUrl} alt={thumbnailAlt} />
        </div>
      </div>
    </motion.section>
  );
}
