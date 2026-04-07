import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { AdBanner } from "@/components/advertisements/AdBanner";
import { PdfThumbnail } from "@/components/PdfThumbnail";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState, StatCard, SectionHeader, SkeletonDashboard } from "@/components/ds";
import { fadeUp, staggerContainer, staggerItem, motionConfig } from "@/lib/motionVariants";
import {
  BookOpen,
  Play,
  Clock,
  Target,
  CheckCircle2,
  Sparkles,
  Eye,
  Calendar,
  ShoppingCart,
  Lock,
} from "lucide-react";

interface Video {
  id: string;
  title: string;
  thumbnail: string | null;
  duration_minutes: number | null;
}

interface Ebook {
  id: string;
  title: string;
  cover_image: string | null;
  file_url: string;
}

interface Stats {
  totalVideos: number;
  totalEbooks: number;
  watchedVideos: number;
  readEbooks: number;
  streak: number;
}

interface VideoProgress {
  video_id: string;
  last_position: number;
  completed: boolean;
}

const mockAulas = [
  { dia: 14, mes: "MAR", titulo: "Cultivo Sustentável" },
  { dia: 17, mes: "MAR", titulo: "Nutrição Vegetal" },
  { dia: 20, mes: "MAR", titulo: "Manejo de Solo" },
  { dia: 24, mes: "MAR", titulo: "Irrigação Inteligente" },
  { dia: 28, mes: "MAR", titulo: "Colheita e Pós-colheita" },
  { dia: 2, mes: "ABR", titulo: "Processamento da Moringa" },
];

const professionalCaktoLinks: Record<string, string> = {
  "8a2b73d3-cdc0-45d2-9742-d99ac229f8b0": "https://pay.cakto.com.br/365iswb_834500",
  "ec7388f9-a9d9-47db-83dc-eb8abb4adad6": "https://pay.cakto.com.br/ok6nyq5_834509",
  "96d70a0c-48e0-4a88-ac34-1b4767fa2357": "https://pay.cakto.com.br/sn7kzxj_834514",
};

export default function StudentHome() {
  const { user } = useAuth();
  const reducedMotion = useReducedMotion();
  const [stats, setStats] = useState<Stats>({
    totalVideos: 0,
    totalEbooks: 0,
    watchedVideos: 0,
    readEbooks: 0,
    streak: 0,
  });
  const [recentVideos, setRecentVideos] = useState<Video[]>([]);
  const [recentEbooks, setRecentEbooks] = useState<Ebook[]>([]);
  const [videoProgress, setVideoProgress] = useState<Record<string, { position: number; completed: boolean }>>({});
  const [purchasedProfessionalVideoIds, setPurchasedProfessionalVideoIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  const formatTimestamp = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }
    return `${minutes}:${secs.toString().padStart(2, "0")}`;
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        const [videosRes, ebooksRes, accessRes, loginDaysRes, purchasesRes] = await Promise.all([
          supabase.from("videos").select("*").eq("is_active", true).order("created_at", { ascending: false }).limit(4),
          supabase.from("ebooks").select("*").eq("is_active", true).order("created_at", { ascending: false }).limit(4),
          supabase.from("user_content_access").select("video_id, ebook_id, last_position, completed").eq("user_id", user.id),
          supabase.from("user_login_days").select("login_date").eq("user_id", user.id).order("login_date", { ascending: false }),
          supabase.from("professional_purchases" as any).select("video_id").eq("user_id", user.id).eq("status", "paid"),
        ]);
        const [totalVideosRes, totalEbooksRes] = await Promise.all([
          supabase.from("videos").select("id", { count: "exact", head: true }).eq("is_active", true),
          supabase.from("ebooks").select("id", { count: "exact", head: true }).eq("is_active", true),
        ]);

        if (videosRes.data) setRecentVideos(videosRes.data);
        if (ebooksRes.data) setRecentEbooks(ebooksRes.data);
        if (accessRes.data) {
          const progressMap: Record<string, { position: number; completed: boolean }> = {};
          accessRes.data.forEach((item: VideoProgress) => {
            if (item.video_id) {
              progressMap[item.video_id] = {
                position: item.last_position || 0,
                completed: item.completed || false,
              };
            }
          });
          setVideoProgress(progressMap);
        }
        setPurchasedProfessionalVideoIds(
          new Set((purchasesRes.data ?? []).map((p: { video_id: string }) => p.video_id))
        );
        const watchedVideos = accessRes.data?.filter((a) => a.video_id && a.completed).length || 0;
        const readEbooks = accessRes.data?.filter((a) => a.ebook_id && a.completed).length || 0;
        const loginDates = new Set((loginDaysRes.data || []).map((r) => r.login_date));
        let streak = 0;
        const checkDate = new Date();
        for (let i = 0; i < 365; i++) {
          const d = `${checkDate.getFullYear()}-${String(checkDate.getMonth() + 1).padStart(2, "0")}-${String(checkDate.getDate()).padStart(2, "0")}`;
          if (loginDates.has(d)) {
            streak++;
            checkDate.setDate(checkDate.getDate() - 1);
          } else break;
        }
        setStats({
          totalVideos: totalVideosRes.count || 0,
          totalEbooks: totalEbooksRes.count || 0,
          watchedVideos,
          readEbooks,
          streak,
        });
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const overallProgress =
    stats.totalVideos + stats.totalEbooks > 0
      ? Math.round(((stats.watchedVideos + stats.readEbooks) / (stats.totalVideos + stats.totalEbooks)) * 100)
      : 0;
  const videoProgressPercent = stats.totalVideos > 0 ? Math.round((stats.watchedVideos / stats.totalVideos) * 100) : 0;
  const ebookProgressPercent = stats.totalEbooks > 0 ? Math.round((stats.readEbooks / stats.totalEbooks) * 100) : 0;
  const getVideoInfo = (videoId: string) => videoProgress[videoId] || { position: 0, completed: false };

  const transition = reducedMotion ? { duration: 0.01 } : { duration: motionConfig.duration.normal, ease: motionConfig.easeOut };

  if (loading) {
    return <SkeletonDashboard />;
  }

  const firstName = user?.user_metadata?.full_name?.split(" ")[0] || "Aluno";
  const hasAnyContent = stats.totalVideos > 0 || stats.totalEbooks > 0;
  const firstInProgressVideo = recentVideos.find((v) => {
    const payLink = professionalCaktoLinks[v.id];
    const isLocked = Boolean(payLink && !purchasedProfessionalVideoIds.has(v.id));
    if (isLocked) return false;
    const info = getVideoInfo(v.id);
    return info.position > 0 && !info.completed;
  });

  return (
    <motion.div
      className="space-y-6"
      initial="initial"
      animate="animate"
      variants={reducedMotion ? undefined : staggerContainer}
    >
      {/* Hero: Painel de ação premium */}
      <motion.div variants={reducedMotion ? undefined : fadeUp} transition={transition}>
        <Card className="bg-gradient-hero text-primary-foreground border-0 overflow-hidden relative rounded-2xl shadow-lg">
          <div
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }}
          />
          <CardContent className="relative p-4 sm:p-6 md:p-10">
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="h-4 w-4 text-accent" aria-hidden />
              <span className="text-sm font-medium text-primary-foreground/90">Olá, {firstName}!</span>
            </div>
            <h1 className="mb-2 font-heading text-xl font-bold leading-tight sm:text-2xl md:text-4xl">
              Sua Jornada de Aprendizado Premium
            </h1>
            <p className="text-primary-foreground/80 text-sm md:text-base max-w-2xl mb-6">
              O conhecimento é a chave para o futuro. Continue a cultivar o sucesso na Moringa.
            </p>

            {/* CTAs principais — ÂMBAR = ação (Retomar/Continuar) */}
            <div className="flex flex-wrap gap-3 mb-6">
              {firstInProgressVideo ? (
                <Button asChild variant="cta" size="lg" className="shadow-lg min-h-[44px]">
                  <Link to={`/video/${firstInProgressVideo.id}`}>
                    <Play className="h-5 w-5" aria-hidden />
                    Continuar de onde parei
                  </Link>
                </Button>
              ) : (
                <Button asChild variant="cta" size="lg" className="shadow-lg min-h-[44px]">
                  <Link to="/dashboard/videos">
                    <Play className="h-5 w-5" aria-hidden />
                    Explorar cursos
                  </Link>
                </Button>
              )}
              <Button asChild variant="outline" size="lg" className="border-primary-foreground/40 text-primary-foreground hover:bg-primary-foreground/10 min-h-[44px]">
                <Link to={firstInProgressVideo ? "/dashboard/videos" : "/dashboard/ebooks"}>
                  {firstInProgressVideo ? "Explorar cursos" : "Ver livros"}
                </Link>
              </Button>
            </div>

            {/* StatCards no hero */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3" role="group" aria-label="Resumo do seu progresso">
              <StatCard
                icon={<Play className="h-5 w-5" aria-hidden />}
                label="Vídeos assistidos"
                value={hasAnyContent ? `${stats.watchedVideos}/${stats.totalVideos}` : "—"}
                progressPercent={hasAnyContent ? videoProgressPercent : null}
                progressBarClassName="bg-primary-foreground/80"
                inverted
                className="backdrop-blur-sm"
              />
              <StatCard
                icon={<BookOpen className="h-5 w-5" aria-hidden />}
                label="Livros lidos"
                value={hasAnyContent ? `${stats.readEbooks}/${stats.totalEbooks}` : "—"}
                progressPercent={hasAnyContent ? ebookProgressPercent : null}
                progressBarClassName="bg-primary-foreground/80"
                inverted
                className="backdrop-blur-sm"
              />
              <StatCard
                icon={<Target className="h-5 w-5" aria-hidden />}
                label="Progresso total"
                value={hasAnyContent ? `${overallProgress}%` : "0%"}
                progressPercent={overallProgress}
                progressBarClassName="bg-primary-foreground/80"
                inverted
                className="backdrop-blur-sm"
              />
              <StatCard
                icon={<CheckCircle2 className="h-5 w-5" aria-hidden />}
                label="Conteúdos completos"
                value={stats.watchedVideos + stats.readEbooks}
                inverted
                className="backdrop-blur-sm"
              />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <AdBanner position="top_banner" />

      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Continuar Assistindo */}
          <motion.section variants={reducedMotion ? undefined : staggerItem} transition={transition}>
            <Card className="rounded-xl">
              <CardContent className="p-4 sm:p-6">
                <SectionHeader
                  icon={<Play className="h-5 w-5" />}
                  title="Continuar Assistindo"
                  actionHref="/dashboard/videos"
                  actionLabel="Ver todos"
                />
                {recentVideos.length === 0 ? (
                  <EmptyState
                    icon={<Play className="h-7 w-7 text-muted-foreground" />}
                    title="Nenhum vídeo disponível"
                    description="Quando houver cursos publicados, você poderá continuar de onde parou aqui."
                    primaryAction={{ label: "Explorar cursos", to: "/dashboard/videos" }}
                    secondaryAction={{ label: "Ir para comunidade", to: "/dashboard/comunidade" }}
                    className="mt-4"
                  />
                ) : (
                  <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2 snap-x scrollbar-thin sm:gap-4">
                    {recentVideos.map((video) => {
                      const info = getVideoInfo(video.id);
                      const hasProgress = info.position > 0;
                      const coverImage = video.thumbnail;
                      const payLink = professionalCaktoLinks[video.id];
                      const isLocked = Boolean(payLink && !purchasedProfessionalVideoIds.has(video.id));
                      const progressPercent =
                        video.duration_minutes && info.position > 0
                          ? Math.min((info.position / (video.duration_minutes * 60)) * 100, 100)
                          : 0;
                      if (isLocked) {
                        return (
                          <div
                            key={video.id}
                            className="group min-h-[44px] w-44 flex-shrink-0 snap-start rounded-xl sm:w-56"
                            aria-label={`Curso bloqueado: ${video.title}`}
                          >
                            <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-muted">
                              {coverImage ? (
                                <img
                                  src={coverImage}
                                  alt=""
                                  loading="lazy"
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
                                  <Play className="h-8 w-8 text-muted-foreground/50" aria-hidden />
                                </div>
                              )}
                              <div className="absolute inset-0 bg-black/45 flex items-center justify-center">
                                <div className="px-2 py-1 rounded-md text-xs font-semibold bg-black/70 text-white flex items-center gap-1">
                                  <Lock className="h-3 w-3" aria-hidden />
                                  Bloqueado
                                </div>
                              </div>
                            </div>
                            <p className="mt-2 text-sm font-medium text-foreground truncate">{video.title}</p>
                            <Button asChild size="sm" variant="outline" className="mt-2 h-8 w-full text-xs border-amber-500/40 text-amber-700 hover:bg-amber-500/10">
                              <a href={`${payLink}?email=${encodeURIComponent(user?.email ?? "")}`} target="_blank" rel="noopener noreferrer">
                                <ShoppingCart className="h-3 w-3" aria-hidden />
                                Comprar
                              </a>
                            </Button>
                          </div>
                        );
                      }
                      return (
                        <Link
                          key={video.id}
                          to={`/video/${video.id}`}
                          className="group min-h-[44px] w-44 flex-shrink-0 snap-start rounded-xl focus-ring sm:w-56"
                          aria-label={`Assistir: ${video.title}`}
                        >
                          <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-muted">
                            {coverImage ? (
                              <img
                                src={coverImage}
                                alt=""
                                loading="lazy"
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
                                <Play className="h-8 w-8 text-muted-foreground/50" aria-hidden />
                              </div>
                            )}
                            {hasProgress && !info.completed && (
                              <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-black/30">
                                <div className="h-full bg-accent transition-all" style={{ width: `${progressPercent}%` }} />
                              </div>
                            )}
                            {hasProgress && !info.completed && (
                              <span className="absolute bottom-2 left-2 px-2 py-1 rounded-md text-xs font-medium bg-black/80 text-white">
                                {formatTimestamp(info.position)}
                              </span>
                            )}
                            {info.completed && (
                              <span className="absolute top-2 right-2 px-2 py-1 rounded-md text-xs font-medium bg-success text-white flex items-center gap-1">
                                <CheckCircle2 className="h-3 w-3" aria-hidden /> Visto
                              </span>
                            )}
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                              <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                                <Play className="h-6 w-6 text-primary-foreground ml-0.5" aria-hidden />
                              </div>
                            </div>
                          </div>
                          <p className="mt-2 text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">
                            {video.title}
                          </p>
                          {hasProgress && !info.completed ? (
                            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                              <Play className="h-3 w-3" aria-hidden /> Retomar
                            </p>
                          ) : info.completed ? (
                            <p className="text-xs text-success mt-1">Concluído</p>
                          ) : video.duration_minutes ? (
                            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                              <Clock className="h-3 w-3" aria-hidden /> {video.duration_minutes} min
                            </p>
                          ) : null}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.section>

          {/* Aulas Próximas — timeline imersiva */}
          <motion.section variants={reducedMotion ? undefined : staggerItem} transition={transition}>
            <Card className="rounded-xl">
              <CardContent className="p-4 sm:p-6">
                <SectionHeader icon={<Calendar className="h-5 w-5" />} title="Aulas Próximas" />
                <div className="relative mt-4 pl-6 border-l-2 border-primary/20 space-y-0">
                  {mockAulas.map((aula, idx) => (
                    <div
                      key={idx}
                      className="relative flex items-start gap-4 pb-5 last:pb-0 group"
                    >
                      <span className="absolute -left-[29px] top-0.5 w-4 h-4 rounded-full bg-primary/20 group-hover:bg-accent border-2 border-background" aria-hidden />
                      <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary/10 flex flex-col items-center justify-center mt-0.5">
                        <span className="text-lg font-bold leading-none text-primary">{aula.dia}</span>
                        <span className="text-[10px] font-semibold text-primary/70 uppercase">{aula.mes}</span>
                      </div>
                      <p className="text-sm font-medium text-foreground leading-snug pt-2">{aula.titulo}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.section>
        </div>

        <div className="space-y-6">
          {/* Recursos Recomendados */}
          <motion.section variants={reducedMotion ? undefined : staggerItem} transition={transition}>
            <Card className="rounded-xl">
              <CardContent className="p-4 sm:p-6">
                <SectionHeader
                  icon={<BookOpen className="h-5 w-5" />}
                  title="Recursos Recomendados"
                  actionHref="/dashboard/ebooks"
                  actionLabel="Ver todos"
                />
                {recentEbooks.length === 0 ? (
                  <EmptyState
                    icon={<BookOpen className="h-7 w-7 text-muted-foreground" />}
                    title="Nenhum livro ainda"
                    description="Explore a biblioteca de livros quando estiverem disponíveis."
                    primaryAction={{ label: "Ver cursos", to: "/dashboard/videos" }}
                    secondaryAction={{ label: "Ir para comunidade", to: "/dashboard/comunidade" }}
                    className="mt-4"
                  />
                ) : (
                  <div className="space-y-2 mt-4">
                    {recentEbooks.map((ebook) => (
                      <Link
                        key={ebook.id}
                        to={`/ebook/${ebook.id}`}
                        className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors group focus-ring min-h-[44px]"
                        aria-label={`Abrir livro: ${ebook.title}`}
                      >
                        <div className="w-10 h-13 rounded-lg bg-primary/10 overflow-hidden flex-shrink-0 flex items-center justify-center">
                          {ebook.cover_image ? (
                            <img src={ebook.cover_image} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <PdfThumbnail
                              pdfUrl={ebook.file_url}
                              alt={ebook.title}
                              className="w-full h-full object-cover"
                              fallbackClassName="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5"
                            />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">
                            {ebook.title}
                          </p>
                          <p className="text-xs text-muted-foreground">PDF</p>
                        </div>
                        <Eye className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" aria-hidden />
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.section>
        </div>
      </div>

      <AdBanner position="between_content" />
    </motion.div>
  );
}
