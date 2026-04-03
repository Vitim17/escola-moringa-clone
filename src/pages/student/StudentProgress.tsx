import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  BookOpen,
  Play,
  Target,
  TrendingUp,
  Award,
  Clock,
  CheckCircle2,
  Star,
  Flame,
  Calendar,
  ArrowRight,
} from "lucide-react";
import { SkeletonList } from "@/components/ds";
import { motionConfig } from "@/lib/motionVariants";

interface Stats {
  totalVideos: number;
  totalEbooks: number;
  watchedVideos: number;
  readEbooks: number;
  totalWatchTime: number;
}

interface RecentActivity {
  id: string;
  type: "video" | "ebook";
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
    totalVideos: 0,
    totalEbooks: 0,
    watchedVideos: 0,
    readEbooks: 0,
    totalWatchTime: 0,
  });
  const [loading, setLoading] = useState(true);
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      try {
        const [videosRes, ebooksRes, accessRes] = await Promise.all([
          supabase.from("videos").select("id, title, duration_minutes").eq("is_active", true),
          supabase.from("ebooks").select("id, title").eq("is_active", true),
          supabase
            .from("user_content_access")
            .select("video_id, ebook_id, last_position, completed, granted_at")
            .eq("user_id", user.id)
            .order("granted_at", { ascending: false }),
        ]);

        const videos = videosRes.data || [];
        const ebooks = ebooksRes.data || [];
        const access = accessRes.data || [];

        const watchedVideos = access.filter((a) => a.video_id && a.completed === true);
        const readEbooks = access.filter((a) => a.ebook_id);

        const totalWatchTime = access.reduce((acc, a) => {
          if (a.video_id && a.last_position) return acc + a.last_position;
          return acc;
        }, 0);

        const activity: RecentActivity[] = [];
        access.slice(0, 10).forEach((a) => {
          if (a.video_id) {
            const video = videos.find((v) => v.id === a.video_id);
            if (video) {
              const totalSec = (video.duration_minutes || 0) * 60;
              const progress = totalSec > 0 && a.last_position ? Math.min((a.last_position / totalSec) * 100, 100) : 0;
              activity.push({
                id: a.video_id,
                type: "video",
                title: video.title,
                timestamp: a.granted_at || "",
                completed: a.completed === true,
                progress,
              });
            }
          }
          if (a.ebook_id) {
            const ebook = ebooks.find((e) => e.id === a.ebook_id);
            if (ebook) {
              activity.push({
                id: a.ebook_id,
                type: "ebook",
                title: ebook.title,
                timestamp: a.granted_at || "",
                completed: true,
              });
            }
          }
        });

        setStats({
          totalVideos: videos.length,
          totalEbooks: ebooks.length,
          watchedVideos: watchedVideos.length,
          readEbooks: readEbooks.length,
          totalWatchTime: Math.round(totalWatchTime / 60),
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

  const totalContent = stats.totalVideos + stats.totalEbooks;
  const completedContent = stats.watchedVideos + stats.readEbooks;
  const overallProgress = totalContent > 0 ? Math.round((completedContent / totalContent) * 100) : 0;

  const achievements: Achievement[] = [
    {
      id: "first-video",
      title: "Primeira Aula",
      description: "Assista seu primeiro vídeo",
      icon: Play,
      unlocked: stats.watchedVideos >= 1,
      progress: Math.min(stats.watchedVideos, 1),
      maxProgress: 1,
    },
    {
      id: "video-5",
      title: "Estudante Dedicado",
      description: "Assista 5 vídeos",
      icon: Star,
      unlocked: stats.watchedVideos >= 5,
      progress: Math.min(stats.watchedVideos, 5),
      maxProgress: 5,
    },
    {
      id: "first-ebook",
      title: "Leitor Iniciante",
      description: "Leia seu primeiro Ebook",
      icon: BookOpen,
      unlocked: stats.readEbooks >= 1,
      progress: Math.min(stats.readEbooks, 1),
      maxProgress: 1,
    },
    {
      id: "ebook-5",
      title: "Ávido Leitor",
      description: "Leia 5 Ebooks",
      icon: Award,
      unlocked: stats.readEbooks >= 5,
      progress: Math.min(stats.readEbooks, 5),
      maxProgress: 5,
    },
    {
      id: "half-way",
      title: "Meio Caminho",
      description: "Complete 50% do conteúdo",
      icon: Target,
      unlocked: overallProgress >= 50,
      progress: Math.min(overallProgress, 50),
      maxProgress: 50,
    },
    {
      id: "complete",
      title: "Mestre da Moringa",
      description: "Complete 100% do conteúdo",
      icon: Flame,
      unlocked: overallProgress >= 100,
      progress: overallProgress,
      maxProgress: 100,
    },
  ];

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  const formatWatchTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}min` : `${hours}h`;
  };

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
    overallProgress >= 100
      ? "/dashboard"
      : "/dashboard/videos";

  return (
    <motion.div
      className="space-y-8 max-w-6xl mx-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={transition}
    >
      {/* Hero Progress */}
      <div className="relative rounded-2xl overflow-hidden bg-gradient-hero text-primary-foreground p-8 md:p-10">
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
            icon: Play,
            label: "Vídeos assistidos",
            value: `${stats.watchedVideos}/${stats.totalVideos}`,
            pct: stats.totalVideos > 0 ? (stats.watchedVideos / stats.totalVideos) * 100 : 0,
            hasBar: true,
          },
          {
            icon: BookOpen,
            label: "Ebooks lidos",
            value: `${stats.readEbooks}/${stats.totalEbooks}`,
            pct: stats.totalEbooks > 0 ? (stats.readEbooks / stats.totalEbooks) * 100 : 0,
            hasBar: true,
          },
          {
            icon: Clock,
            label: "Tempo assistido",
            value: formatWatchTime(stats.totalWatchTime),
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
                <div className="p-2.5 rounded-xl bg-primary/10">
                  <s.icon className="h-5 w-5 text-primary" />
                </div>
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
              <div className="p-2 rounded-xl bg-primary/10">
                <Award className="h-5 w-5 text-primary" />
              </div>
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
                    <div className={`p-2 rounded-lg flex-shrink-0 ${a.unlocked ? "bg-primary/10" : "bg-muted"}`}>
                      <a.icon className={`h-5 w-5 ${a.unlocked ? "text-primary" : "text-muted-foreground/50"}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className={`text-sm font-semibold ${a.unlocked ? "text-foreground" : "text-muted-foreground"}`}>
                          {a.title}
                        </p>
                        {a.unlocked && <CheckCircle2 className="h-4 w-4 text-success flex-shrink-0" />}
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
              <div className="p-2 rounded-xl bg-primary/10">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
              <h2 className="font-heading text-lg font-semibold">Atividade Recente</h2>
            </div>

            {recentActivity.length === 0 ? (
              <div className="text-center py-12 px-4 rounded-xl bg-muted/30" role="status" aria-label="Nenhuma atividade ainda">
                <Calendar className="h-12 w-12 text-muted-foreground/40 mx-auto mb-3" aria-hidden />
                <p className="text-sm font-medium text-muted-foreground">Nenhuma atividade ainda</p>
                <p className="text-xs text-muted-foreground mt-1">Comece assistindo vídeos ou lendo Ebooks</p>
                <Button asChild variant="outline" size="sm" className="mt-4 min-h-[40px]">
                  <Link to="/dashboard/videos">Explorar cursos</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                {recentActivity.map((activity, index) => (
                  <Link
                    key={`${activity.type}-${activity.id}-${index}`}
                    to={activity.type === "video" ? `/video/${activity.id}` : `/ebook/${activity.id}`}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors group min-h-[44px] focus-ring"
                  >
                    <div className="p-2 rounded-lg flex-shrink-0 bg-primary/10">
                      {activity.type === "video" ? (
                        <Play className="h-4 w-4 text-primary" />
                      ) : (
                        <BookOpen className="h-4 w-4 text-primary" />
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
