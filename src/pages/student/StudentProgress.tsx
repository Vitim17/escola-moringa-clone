import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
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
import { IconBadge, SkeletonList } from "@/components/ds";
import { motionConfig } from "@/lib/motionVariants";

interface Stats {
  totalLessons: number;
  completedLessons: number;
  totalCourses: number;
  completedCourses: number;
}

interface RecentActivity {
  id: string;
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
  const [stats, setStats] = useState<Stats>({
    totalLessons: 0,
    completedLessons: 0,
    totalCourses: 0,
    completedCourses: 0,
  });
  const [loading, setLoading] = useState(true);
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      try {
        const { data: enrollments } = await supabase
          .from("enrollments")
          .select("course_id")
          .eq("user_id", user.id)
          .eq("status", "active");
        const courseIds = (enrollments ?? []).map((e) => e.course_id);
        if (courseIds.length === 0) {
          setStats({
            totalLessons: 0,
            completedLessons: 0,
            totalCourses: 0,
            completedCourses: 0,
          });
          setRecentActivity([]);
          setLoading(false);
          return;
        }

        const [moduleRes, lessonRes] = await Promise.all([
          supabase.from("modules").select("id, course_id").in("course_id", courseIds).eq("is_active", true),
          supabase.from("lessons").select("id, module_id, title, lesson_type, duration_seconds").eq("is_active", true),
        ]);
        const modules = moduleRes.data ?? [];
        const moduleIds = modules.map((m) => m.id);
        const lessons = (lessonRes.data ?? []).filter((l) => moduleIds.includes(l.module_id));

        const { data: progressRes } = await supabase
            .from("lesson_progress")
            .select("lesson_id, progress_percent, completed, updated_at")
            .eq("user_id", user.id)
            .in("lesson_id", lessons.map((l) => l.id))
            .order("updated_at", { ascending: false });

        const activity: RecentActivity[] = [];
        const progressRows = progressRes ?? [];
        progressRows.slice(0, 8).forEach((row) => {
          const lesson = lessons.find((l) => l.id === row.lesson_id);
          if (lesson) {
            activity.push({
              id: lesson.id,
              type: lesson.lesson_type as "video" | "material",
              title: lesson.title,
              timestamp: row.updated_at || "",
              completed: row.completed === true,
              progress: row.progress_percent ?? 0,
            });
          }
        });

        const completedLessons = progressRows.filter((p) => p.completed).length;
        const totalLessons = lessons.length;
        const courseDoneMap = new Map<string, boolean>();
        courseIds.forEach((id) => courseDoneMap.set(id, true));
        for (const courseId of courseIds) {
          const cModuleIds = modules.filter((m) => m.course_id === courseId).map((m) => m.id);
          const cLessons = lessons.filter((l) => cModuleIds.includes(l.module_id));
          const allDone = cLessons.length > 0 && cLessons.every((l) => progressRows.some((p) => p.lesson_id === l.id && p.completed));
          courseDoneMap.set(courseId, allDone);
        }
        const completedCourses = [...courseDoneMap.values()].filter(Boolean).length;

        setStats({
          totalLessons,
          completedLessons,
          totalCourses: courseIds.length,
          completedCourses,
        });

        setRecentActivity(activity.slice(0, 6));
      } catch (error) {
        console.error("Error fetching progress:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const totalContent = stats.totalLessons;
  const completedContent = stats.completedLessons;
  const overallProgress = totalContent > 0 ? Math.round((completedContent / totalContent) * 100) : 0;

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

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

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
      className="space-y-8 max-w-6xl mx-auto premium-noise"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={transition}
    >
      {/* Hero Progress */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-hero text-primary-foreground p-8 md:p-10 border border-white/15">
        <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-white/5" />
        <div className="absolute -bottom-16 -left-16 w-56 h-56 rounded-full bg-white/5" />

        <div className="relative flex flex-col md:flex-row md:items-center gap-8">
          <div className="flex-1 space-y-3">
            <p className="text-sm font-medium text-primary-foreground/60 uppercase tracking-wider">Meu Progresso</p>
            <h1 className="font-heading text-3xl md:text-4xl font-bold">
              {overallProgress >= 100
                ? "Parabéns! Tudo concluído!"
                : overallProgress >= 50
                ? "Mais da metade!"
                : "Continue assim!"}
            </h1>
            <p className="text-primary-foreground/80 text-base max-w-md">
              Você completou <strong>{completedContent}</strong> de <strong>{totalContent}</strong> conteúdos disponíveis na plataforma.
            </p>

            <div className="pt-2">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-primary-foreground/60">Progresso geral</span>
                <span className="font-bold text-lg">{overallProgress}%</span>
              </div>
              <div className="h-3 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-accent transition-all duration-1000 ease-out"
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
                  className="text-accent transition-all duration-1000 ease-out"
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
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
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
            label: "Cursos concluídos",
            value: `${stats.completedCourses}/${stats.totalCourses}`,
            pct: stats.totalCourses > 0 ? (stats.completedCourses / stats.totalCourses) * 100 : 0,
            hasBar: true,
          },
          {
            icon: Clock3,
            label: "Cursos matriculados",
            value: stats.totalCourses,
            pct: 0,
            hasBar: false,
          },
          {
            icon: Award,
            label: "Conquistas",
            value: `${unlockedCount}/${achievements.length}`,
            pct: (unlockedCount / achievements.length) * 100,
            hasBar: true,
          },
        ].map((s, i) => (
          <Card key={i} className="border border-border shadow-card">
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center gap-3">
                <IconBadge icon={s.icon} variant={i % 2 === 0 ? "blue" : "purple"} size="md" interactive />
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{s.label}</p>
              </div>
              <p className="text-2xl font-bold text-foreground">{s.value}</p>
              {s.hasBar && (
                <div className="h-1.5 rounded-full bg-border overflow-hidden">
                  <div className="h-full rounded-full bg-primary transition-all duration-700" style={{ width: `${s.pct}%` }} />
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Conquistas */}
        <Card className="lg:col-span-3 border border-border shadow-card">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <IconBadge icon={Award} variant="gradient" size="md" />
              <h2 className="font-heading text-lg font-semibold">Conquistas</h2>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              {achievements.map((a) => {
                const pct = a.maxProgress > 0 ? (a.progress / a.maxProgress) * 100 : 0;
                return (
                  <motion.div
                    key={a.id}
                    initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...transition, delay: 0.02 }}
                    className={`group relative flex items-start gap-3 p-4 rounded-xl transition-all ${
                      a.unlocked
                        ? "bg-primary/5 ring-1 ring-primary/20"
                        : "bg-muted/40 hover:bg-muted/60"
                    }`}
                  >
                    <IconBadge
                      icon={a.icon}
                      variant={a.unlocked ? "cyan" : "soft"}
                      size="md"
                      className={!a.unlocked ? "opacity-75" : undefined}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className={`text-sm font-semibold ${a.unlocked ? "text-foreground" : "text-muted-foreground"}`}>
                          {a.title}
                        </p>
                        {a.unlocked && <CheckCircle2 className="h-4 w-4 text-brand-blue flex-shrink-0" />}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{a.description}</p>
                      {!a.unlocked && (
                        <div className="mt-2.5 space-y-1">
                          <div className="h-1.5 rounded-full bg-border overflow-hidden">
                            <div className="h-full rounded-full bg-primary/50 transition-all duration-500" style={{ width: `${pct}%` }} />
                          </div>
                          <p className="text-[11px] text-muted-foreground">{a.progress}/{a.maxProgress}</p>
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
        <Card className="lg:col-span-2 border border-border shadow-card">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <IconBadge icon={TrendingUp} variant="gradient" size="md" />
              <h2 className="font-heading text-lg font-semibold">Atividade Recente</h2>
            </div>

            {recentActivity.length === 0 ? (
              <div className="text-center py-12 px-4 rounded-xl bg-muted/30" role="status" aria-label="Nenhuma atividade ainda">
                <IconBadge icon={TrendingUp} variant="purple" size="xl" className="mx-auto mb-3" />
                <p className="text-sm font-medium text-muted-foreground">Nenhuma atividade ainda</p>
                <p className="text-xs text-muted-foreground mt-1">Comece assistindo vídeos ou lendo materiais</p>
                <Button asChild variant="outline" size="sm" className="mt-4 min-h-[40px]">
                  <Link to="/escola/cursos">Explorar treinamentos</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                {recentActivity.map((activity, index) => (
                  <Link
                    key={`${activity.type}-${activity.id}-${index}`}
                    to={
                      activity.type === "video"
                        ? `/escola/aula/${activity.id}`
                        : `/escola/aula/${activity.id}`
                    }
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors group min-h-[44px] focus-ring"
                  >
                    <IconBadge
                      icon={activity.type === "video" ? MonitorPlay : BookOpenCheck}
                      variant={activity.type === "video" ? "cyan" : "purple"}
                      size="sm"
                    />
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
