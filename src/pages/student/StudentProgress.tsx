import { useMemo } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { useUserLearningStats } from "@/hooks/useUserLearningStats";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  BookOpenCheck,
  CirclePlay,
  Gauge,
  TrendingUp,
  Award,
  Clock3,
  CheckCircle2,
  Star,
  Medal,
  ArrowRight,
  MonitorPlay,
} from "lucide-react";
import { SkeletonList } from "@/components/ds";
import { motionConfig } from "@/lib/motionVariants";

interface Stats {
  totalLessons: number;
  completedLessons: number;
  totalMaterials: number;
  completedMaterials: number;
  totalCourses: number;
  completedCourses: number;
  totalContent: number;
  completedContent: number;
  overallProgress: number;
}

interface RecentActivity {
  id: string;
  courseId?: string | null;
  type: "video" | "material";
  title: string;
  timestamp: string;
  completed: boolean;
  progress?: number;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  unlocked: boolean;
  progress: number;
  maxProgress: number;
}

export default function StudentProgress() {
  const { user } = useAuth();
  const { data: learningStats, isLoading: loading } = useUserLearningStats(user?.id);

  const stats: Stats = {
    totalLessons: learningStats?.totalLessons ?? 0,
    completedLessons: learningStats?.completedLessons ?? 0,
    totalMaterials: learningStats?.totalMaterials ?? 0,
    completedMaterials: learningStats?.completedMaterials ?? 0,
    totalCourses: learningStats?.totalCourses ?? 0,
    completedCourses: learningStats?.completedCourses ?? 0,
    totalContent: learningStats?.totalContent ?? 0,
    completedContent: learningStats?.completedContent ?? 0,
    overallProgress: learningStats?.overallProgress ?? 0,
  };

  const totalContent = stats.totalContent;
  const completedContent = stats.completedContent;
  const overallProgress = stats.overallProgress;

  const achievements: Achievement[] = [
    {
      id: "first-video",
      title: "Primeira Aula",
      description: "Assista seu primeiro vídeo",
      icon: CirclePlay,
      unlocked: stats.completedLessons >= 1,
      progress: Math.min(stats.completedLessons, 1),
      maxProgress: 1,
    },
    {
      id: "video-5",
      title: "Estudante Dedicado",
      description: "Assista 5 vídeos",
      icon: Star,
      unlocked: stats.completedLessons >= 5,
      progress: Math.min(stats.completedLessons, 5),
      maxProgress: 5,
    },
    {
      id: "first-ebook",
      title: "Leitor Iniciante",
      description: "Leia seu primeiro livro",
      icon: BookOpenCheck,
      unlocked: stats.completedCourses >= 1,
      progress: Math.min(stats.completedCourses, 1),
      maxProgress: 1,
    },
    {
      id: "ebook-5",
      title: "Ávido Leitor",
      description: "Conclua 2 cursos",
      icon: Award,
      unlocked: stats.completedCourses >= 2,
      progress: Math.min(stats.completedCourses, 2),
      maxProgress: 2,
    },
    {
      id: "half-way",
      title: "Meio Caminho",
      description: "Complete 50% do conteúdo",
      icon: Gauge,
      unlocked: overallProgress >= 50,
      progress: Math.min(overallProgress, 50),
      maxProgress: 50,
    },
    {
      id: "complete",
      title: "Especialista Corporativo",
      description: "Complete 100% dos treinamentos",
      icon: Medal,
      unlocked: overallProgress >= 100,
      progress: overallProgress,
      maxProgress: 100,
    },
  ];

  const achievementIcons = useMemo<Record<string, React.ElementType>>(
    () => ({
      primeira_aula: CirclePlay,
      estudante_dedicado: Star,
      leitor_iniciante: BookOpenCheck,
      avido_leitor: Award,
      primeiro_curso: Gauge,
      progresso_total: Medal,
    }),
    []
  );

  const persistedAchievements: Achievement[] = useMemo(
    () =>
      (learningStats?.achievements ?? []).map((achievement) => ({
        id: achievement.key,
        title: achievement.title,
        description: achievement.description,
        icon: achievementIcons[achievement.key] ?? Award,
        unlocked: achievement.unlocked,
        progress: achievement.progress,
        maxProgress: achievement.maxProgress,
      })),
    [achievementIcons, learningStats?.achievements]
  );
  const displayedAchievements = persistedAchievements.length ? persistedAchievements : achievements;
  const unlockedCount = displayedAchievements.filter((a) => a.unlocked).length;

  const recentActivity: RecentActivity[] = useMemo(
    () =>
      (learningStats?.recentActivity ?? []).slice(0, 6).map((activity) => ({
        id: activity.lesson_id ?? activity.course_id ?? activity.id,
        courseId: activity.course_id,
        type: activity.activity_type.includes("material") ? "material" : "video",
        title: activity.description,
        timestamp: activity.created_at,
        completed: true,
      })),
    [learningStats?.recentActivity]
  );

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
  };

  const reducedMotion = useReducedMotion();
  const transition = reducedMotion ? { duration: 0.01 } : { duration: motionConfig.duration.normal, ease: motionConfig.easeOut };

  if (loading) {
    return (
      <div className="space-y-8 max-w-6xl mx-auto">
        <div className="h-44 bg-muted rounded-2xl animate-pulse" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-muted rounded-xl animate-pulse" />
          ))}
        </div>
        <div className="grid lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3"><SkeletonList count={4} /></div>
          <div className="lg:col-span-2"><SkeletonList count={3} /></div>
        </div>
      </div>
    );
  }

  const nextStepHref =
    overallProgress >= 100 ? "/escola" : "/escola/cursos";

  return (
    <motion.div
      className="premium-noise--barely mx-auto max-w-6xl space-y-7 md:space-y-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={transition}
    >
      {/* Hero Progress */}
      <div className="surface-player relative overflow-hidden rounded-[var(--radius-card)] p-7 text-primary-foreground md:p-9">
        <div className="absolute -top-24 -right-16 h-64 w-64 rounded-full bg-white/[0.03]" aria-hidden />
        <div className="absolute -bottom-20 -left-12 h-52 w-52 rounded-full bg-white/[0.025]" aria-hidden />

        <div className="relative flex flex-col gap-8 md:flex-row md:items-center">
          <div className="flex-1 space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/55">Meu progresso</p>
            <h1 className="font-heading text-2xl font-bold leading-tight md:text-[1.85rem]">
              {overallProgress >= 100
                ? "Parabéns! Tudo concluído!"
                : overallProgress >= 50
                ? "Mais da metade!"
                : "Continue assim!"}
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-white/82 md:text-[0.95rem]">
              Você completou <strong className="font-semibold text-white">{completedContent}</strong> de{" "}
              <strong className="font-semibold text-white">{totalContent}</strong> conteúdos disponíveis na plataforma.
            </p>

            <div className="pt-2">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="text-white/58">Progresso geral</span>
                <span className="text-lg font-bold tabular-nums">{overallProgress}%</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-white/12">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-white/90 via-white to-white/75 transition-all duration-1000 ease-out"
                  style={{ width: `${overallProgress}%` }}
                />
              </div>
            </div>

            <div className="pt-2">
              <Button asChild variant="cta" size="lg" className="min-h-[44px]">
                <Link to={nextStepHref}>
                  {overallProgress >= 100 ? "Voltar ao início" : "Próximo passo"}
                  <ArrowRight className="h-4 w-4 ml-1" aria-hidden />
                </Link>
              </Button>
            </div>
          </div>

          <div className="flex-shrink-0 hidden md:block">
            <div className="relative w-40 h-40">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
                <circle cx="80" cy="80" r="68" fill="none" stroke="currentColor" strokeWidth="12" className="text-white/10" />
                <circle
                  cx="80"
                  cy="80"
                  r="68"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="12"
                  strokeDasharray={`${overallProgress * 4.27} 427`}
                  strokeLinecap="round"
                  className="text-white/90 transition-all duration-1000 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center flex-col">
                <span className="text-4xl font-bold">{overallProgress}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          {
            icon: MonitorPlay,
            label: "Aulas concluídas",
            value: `${stats.completedLessons}/${stats.totalLessons}`,
            pct: stats.totalLessons > 0 ? (stats.completedLessons / stats.totalLessons) * 100 : 0,
            hasBar: true,
          },
          {
            icon: BookOpenCheck,
            label: "Materiais lidos",
            value: `${stats.completedMaterials}/${stats.totalMaterials}`,
            pct: stats.totalMaterials > 0 ? (stats.completedMaterials / stats.totalMaterials) * 100 : 0,
            hasBar: true,
          },
          {
            icon: BookOpenCheck,
            label: "Cursos concluídos",
            value: `${stats.completedCourses}/${stats.totalCourses}`,
            pct: stats.totalCourses > 0 ? (stats.completedCourses / stats.totalCourses) * 100 : 0,
            hasBar: true,
          },
          {
            icon: Clock3,
            label: "Cursos disponíveis",
            value: stats.totalCourses,
            pct: 0,
            hasBar: false,
          },
          {
            icon: Award,
            label: "Conquistas",
            value: `${unlockedCount}/${displayedAchievements.length}`,
            pct: displayedAchievements.length > 0 ? (unlockedCount / displayedAchievements.length) * 100 : 0,
            hasBar: true,
          },
        ].map((s, i) => (
          <Card
            key={i}
            className={
              i === 2
                ? "border-[color:var(--card-border)] bg-brand-tinted/40 shadow-card"
                : "border-[color:var(--card-border)] shadow-card"
            }
          >
            <CardContent className="space-y-3 p-4 sm:p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[color:var(--card-border)] bg-white/80 text-brand-navy">
                  <s.icon className="h-4 w-4" strokeWidth={2} />
                </div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[color:var(--text-secondary)]">{s.label}</p>
              </div>
              <p className="text-xl font-bold tabular-nums text-[color:var(--text-main)] sm:text-2xl">{s.value}</p>
              {s.hasBar && (
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-200/90">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-navy via-brand-blue to-brand-purple transition-all duration-700"
                    style={{ width: `${s.pct}%` }}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Conquistas */}
        <Card className="border-[color:var(--card-border)] shadow-card lg:col-span-3">
          <CardContent className="p-5 sm:p-6">
            <div className="mb-5 flex items-center gap-3 border-b border-[color:var(--card-border)]/80 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-md border border-[color:var(--card-border)] bg-brand-tinted/60 text-brand-navy">
                <Award className="h-5 w-5" strokeWidth={2} />
              </div>
              <div>
                <h2 className="font-heading text-base font-semibold text-[color:var(--text-main)] sm:text-lg">Conquistas</h2>
                <p className="text-xs text-[color:var(--text-secondary)]">Marcos do percurso corporativo</p>
              </div>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-3">
              {displayedAchievements.map((a) => {
                const pct = a.maxProgress > 0 ? (a.progress / a.maxProgress) * 100 : 0;
                const Icon = a.icon;
                return (
                  <motion.div
                    key={a.id}
                    initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...transition, delay: 0.02 }}
                    className={`group relative flex items-start gap-3 rounded-xl border p-3.5 transition-colors sm:p-4 ${
                      a.unlocked
                        ? "border-brand-blue/20 bg-white shadow-sm"
                        : "border-[color:var(--card-border)]/90 bg-brand-tinted/25 hover:bg-brand-tinted/45"
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md border ${
                        a.unlocked
                          ? "border-brand-blue/15 bg-brand-blue/[0.08] text-brand-navy"
                          : "border-[color:var(--card-border)] bg-white/80 text-[color:var(--text-tertiary)]"
                      }`}
                    >
                      <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p
                          className={`text-sm font-semibold ${a.unlocked ? "text-[color:var(--text-main)]" : "text-[color:var(--text-secondary)]"}`}
                        >
                          {a.title}
                        </p>
                        {a.unlocked && <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-blue" />}
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-[color:var(--text-secondary)]">{a.description}</p>
                      {!a.unlocked && (
                        <div className="mt-2.5 space-y-1">
                          <div className="h-1.5 overflow-hidden rounded-full bg-slate-200/90">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-brand-navy/70 to-brand-blue/80 transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <p className="text-[11px] tabular-nums text-[color:var(--text-tertiary)]">
                            {a.progress}/{a.maxProgress}
                          </p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Atividade Recente */}
        <Card className="border-[color:var(--card-border)] bg-brand-tinted/20 shadow-card lg:col-span-2">
          <CardContent className="p-5 sm:p-6">
            <div className="mb-5 flex items-center gap-3 border-b border-[color:var(--card-border)]/80 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-md border border-[color:var(--card-border)] bg-white/90 text-brand-navy">
                <TrendingUp className="h-5 w-5" strokeWidth={2} />
              </div>
              <div>
                <h2 className="font-heading text-base font-semibold text-[color:var(--text-main)] sm:text-lg">Atividade recente</h2>
                <p className="text-xs text-[color:var(--text-secondary)]">Últimas interações registradas</p>
              </div>
            </div>

            {recentActivity.length === 0 ? (
              <div
                className="rounded-xl border border-[color:var(--card-border)] bg-white/80 px-4 py-8 sm:px-5"
                role="status"
                aria-label="Nenhuma atividade ainda"
              >
                <div className="mx-auto max-w-sm">
                  <p className="text-sm font-semibold text-[color:var(--text-main)]">Nenhum registro recente</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[color:var(--text-secondary)]">
                    Ao concluir ou retomar aulas, o histórico aparece aqui com data e tipo de conteúdo.
                  </p>
                  <ul className="mt-4 space-y-2 border-t border-[color:var(--card-border)]/70 pt-4 text-left text-xs text-[color:var(--text-secondary)]">
                    <li className="flex gap-2">
                      <span className="font-semibold text-brand-navy">1.</span>
                      Escolha um curso em Treinamentos e abra a próxima aula.
                    </li>
                    <li className="flex gap-2">
                      <span className="font-semibold text-brand-navy">2.</span>
                      Marque como concluída ao finalizar para alimentar o progresso.
                    </li>
                  </ul>
                  <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                    <Button asChild variant="cta" size="sm" className="min-h-[40px] w-full sm:w-auto">
                      <Link to="/escola/cursos">Ir aos treinamentos</Link>
                    </Button>
                    <Button asChild variant="outline" size="sm" className="min-h-[40px] w-full sm:w-auto">
                      <Link to="/escola">Voltar ao início</Link>
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {recentActivity.map((activity, index) => (
                  <Link
                    key={`${activity.type}-${activity.id}-${index}`}
                    to={activity.courseId && activity.id === activity.courseId ? `/escola/curso/${activity.courseId}` : `/escola/aula/${activity.id}`}
                    className="group flex min-h-[44px] items-center gap-3 rounded-lg border border-transparent p-2.5 transition-colors hover:border-[color:var(--card-border)] hover:bg-white/90 focus-ring"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[color:var(--card-border)] bg-white text-brand-navy">
                      {activity.type === "video" ? (
                        <MonitorPlay className="h-4 w-4" strokeWidth={2} />
                      ) : (
                        <BookOpenCheck className="h-4 w-4" strokeWidth={2} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">
                        {activity.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">{formatDate(activity.timestamp)}</p>
                    </div>
                    {activity.completed ? (
                      <CheckCircle2 className="h-4 w-4 text-success flex-shrink-0" />
                    ) : (
                      <ArrowRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-primary transition-colors flex-shrink-0" />
                    )}
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}
