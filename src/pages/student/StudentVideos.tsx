import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useStudentContext } from "./StudentLayout";
import { Paywall } from "@/components/Paywall";
import { AdBanner } from "@/components/advertisements/AdBanner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { EmptyState, SkeletonCardGrid } from "@/components/ds";
import { staggerContainer, staggerItem, motionConfig } from "@/lib/motionVariants";
import {
  Play,
  Search,
  Clock,
  ChevronRight,
  Grid3X3,
  List,
  Video,
  CheckCircle2,
} from "lucide-react";

interface VideoItem {
  id: string;
  title: string;
  description: string | null;
  thumbnail: string | null;
  video_url: string;
  duration_minutes: number | null;
  category_id: string | null;
}

interface Category {
  id: string;
  title: string;
}

interface VideoProgress {
  video_id: string;
  last_position: number;
  completed: boolean;
}

export default function StudentVideos() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const { activePlan, planLoading } = useStudentContext();
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [videoProgress, setVideoProgress] = useState<
    Record<string, { position: number; completed: boolean }>
  >({});

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        const [videosRes, categoriesRes, progressRes] = await Promise.all([
          supabase.from("videos").select("*").eq("is_active", true).order("display_order"),
          supabase.from("categories").select("id, title").eq("is_active", true),
          supabase
            .from("user_content_access")
            .select("video_id, last_position, completed")
            .eq("user_id", user.id)
            .not("video_id", "is", null),
        ]);
        if (videosRes.data) setVideos(videosRes.data);
        if (categoriesRes.data) setCategories(categoriesRes.data);
        if (progressRes.data) {
          const progressMap: Record<string, { position: number; completed: boolean }> = {};
          progressRes.data.forEach((item: VideoProgress) => {
            if (item.video_id) {
              progressMap[item.video_id] = {
                position: item.last_position || 0,
                completed: item.completed || false,
              };
            }
          });
          setVideoProgress(progressMap);
        }
      } catch (error) {
        console.error("Error fetching videos:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const filteredVideos = videos.filter((video) => {
    const matchesSearch =
      video.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      video.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || video.category_id === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getCategoryName = (categoryId: string | null) =>
    categoryId ? categories.find((c) => c.id === categoryId)?.title : null;

  const getProgressPercentage = (video: VideoItem): number => {
    const progress = videoProgress[video.id];
    if (!progress || !video.duration_minutes) return 0;
    const totalSeconds = video.duration_minutes * 60;
    return Math.min((progress.position / totalSeconds) * 100, 100);
  };

  const isVideoCompleted = (video: VideoItem): boolean =>
    videoProgress[video.id]?.completed || false;

  const formatDuration = (minutes: number | null) => {
    if (!minutes) return "";
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}min`;
  };

  const formatTimestamp = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }
    return `${minutes}:${secs.toString().padStart(2, "0")}`;
  };

  const getWatchedPosition = (video: VideoItem): number =>
    videoProgress[video.id]?.position || 0;

  const transition = reducedMotion ? { duration: 0.01 } : { duration: motionConfig.duration.normal, ease: motionConfig.easeOut };

  if (loading || planLoading) {
    return (
      <div className="space-y-6">
        <div className="h-12 bg-muted rounded-xl w-64 animate-pulse" />
        <SkeletonCardGrid count={6} />
      </div>
    );
  }

  if (!activePlan) {
    return <Paywall title="Acesse os vídeos do curso" description="Assine um plano para assistir a todos os vídeos e aulas da Escola Moringa." />;
  }

  return (
    <TooltipProvider delayDuration={300}>
      <motion.div
        className="space-y-6"
        initial="initial"
        animate="animate"
        variants={reducedMotion ? undefined : staggerContainer}
      >
        <div className="flex flex-col gap-4">
          <div>
            <h2 className="font-heading text-xl font-bold text-foreground mb-1">Cursos</h2>
            <p className="text-sm text-muted-foreground">
              {filteredVideos.length}{" "}
              {filteredVideos.length === 1 ? "curso disponível" : "cursos disponíveis"}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="relative flex-1 w-full sm:max-w-xs">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
                aria-hidden
              />
              <Input
                placeholder="Buscar cursos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 min-h-[40px]"
                aria-label="Buscar cursos"
              />
            </div>
            <div className="flex border border-border rounded-lg overflow-hidden">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={viewMode === "grid" ? "secondary" : "ghost"}
                    size="icon"
                    className="rounded-none h-10 w-10"
                    onClick={() => setViewMode("grid")}
                    aria-label="Visualização em grade"
                  >
                    <Grid3X3 className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Grade</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={viewMode === "list" ? "secondary" : "ghost"}
                    size="icon"
                    className="rounded-none h-10 w-10"
                    onClick={() => setViewMode("list")}
                    aria-label="Visualização em lista"
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Lista</TooltipContent>
              </Tooltip>
            </div>
          </div>
          {categories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <Button
                variant={selectedCategory === null ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(null)}
                className="rounded-full min-h-[40px]"
              >
                Todos
              </Button>
              {categories.map((category) => (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category.id)}
                  className="rounded-full min-h-[40px]"
                >
                  {category.title}
                </Button>
              ))}
            </div>
          )}
        </div>

        <AdBanner position="top_banner" />

        {filteredVideos.length === 0 ? (
          <EmptyState
            icon={<Video className="h-7 w-7 text-muted-foreground" />}
            title="Nenhum curso encontrado"
            description={
              searchTerm
                ? "Tente buscar com outros termos ou limpe o filtro."
                : "Não há cursos disponíveis no momento."
            }
            primaryAction={
              searchTerm
                ? { label: "Limpar busca", onClick: () => setSearchTerm("") }
                : { label: "Ver livros", to: "/dashboard/ebooks" }
            }
            secondaryAction={
              searchTerm ? undefined : { label: "Ir para comunidade", to: "/dashboard/comunidade" }
            }
          />
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {filteredVideos.map((video) => {
              const progress = getProgressPercentage(video);
              const isCompleted = isVideoCompleted(video);
              const hasProgress = progress > 0 || isCompleted;
              const coverImage = video.thumbnail;
              const watchedPosition = getWatchedPosition(video);
              const categoryName = getCategoryName(video.category_id);
              const remainingMins = video.duration_minutes
                ? Math.max(0, video.duration_minutes - Math.floor(watchedPosition / 60))
                : null;
              return (
                <motion.div
                  key={video.id}
                  variants={reducedMotion ? undefined : staggerItem}
                  transition={transition}
                >
                  <Card
                    className="group cursor-pointer overflow-hidden hover:shadow-card-hover transition-all duration-200 hover:-translate-y-0.5"
                    onClick={() => navigate(`/video/${video.id}`)}
                  >
                    <div className="relative aspect-video bg-muted">
                      {coverImage ? (
                        <img
                          src={coverImage}
                          alt=""
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
                          <Play className="h-16 w-16 text-primary/40" aria-hidden />
                        </div>
                      )}
                      {hasProgress && !isCompleted && (
                        <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-background/50">
                          <div
                            className="h-full bg-accent transition-all duration-500"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      )}
                      {video.duration_minutes && (
                        <span className="absolute bottom-2 right-2 px-2 py-1 rounded-md bg-foreground/90 text-background text-xs font-medium">
                          {formatDuration(video.duration_minutes)}
                        </span>
                      )}
                      {isCompleted ? (
                        <span className="absolute top-2 left-2 px-2 py-1 rounded-md text-xs font-semibold bg-success text-white flex items-center gap-1 border-0">
                          <CheckCircle2 className="h-3 w-3" aria-hidden />
                          Completo
                        </span>
                      ) : watchedPosition > 0 ? (
                        <span className="absolute top-2 left-2 px-2.5 py-1.5 rounded-md text-xs font-semibold bg-foreground/90 text-background flex items-center gap-1.5">
                          <Play className="h-3 w-3" aria-hidden />
                          Continuar de {formatTimestamp(watchedPosition)}
                        </span>
                      ) : null}
                      <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/20 transition-colors flex items-center justify-center">
                        <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                          <Play className="h-6 w-6 text-primary-foreground ml-1" aria-hidden />
                        </div>
                      </div>
                    </div>
                    <CardContent className="p-3 sm:p-4">
                      {categoryName && (
                        <Badge variant="outline" className="mb-2 text-xs">
                          {categoryName}
                        </Badge>
                      )}
                      <h3 className="font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                        {video.title}
                      </h3>
                      {video.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                          {video.description}
                        </p>
                      )}
                      <div className="mt-3 flex items-center justify-between gap-2">
                        {hasProgress && !isCompleted && remainingMins != null && (
                          <span className="text-xs text-muted-foreground">
                            ~{remainingMins} min restantes
                          </span>
                        )}
                        <Button
                          size="sm"
                          variant={isCompleted ? "secondary" : "cta"}
                          className="mt-0 min-h-[36px]"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            navigate(`/video/${video.id}`);
                          }}
                        >
                          {isCompleted ? "Assistir de novo" : hasProgress ? "Continuar" : "Assistir"}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredVideos.map((video) => {
              const progress = getProgressPercentage(video);
              const isCompleted = isVideoCompleted(video);
              const hasProgress = progress > 0 || isCompleted;
              const coverImage = video.thumbnail;
              const watchedPosition = getWatchedPosition(video);
              const categoryName = getCategoryName(video.category_id);
              return (
                <motion.div
                  key={video.id}
                  variants={reducedMotion ? undefined : staggerItem}
                  transition={transition}
                >
                  <Card
                    className="group cursor-pointer hover:shadow-card-hover transition-all"
                    onClick={() => navigate(`/video/${video.id}`)}
                  >
                    <CardContent className="flex min-h-[44px] items-center gap-3 p-3 sm:gap-4 sm:p-4">
                      <div className="relative h-16 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-muted sm:h-20 sm:w-32">
                        {coverImage ? (
                          <img
                            src={coverImage}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Play className="h-8 w-8 text-muted-foreground" aria-hidden />
                          </div>
                        )}
                        {hasProgress && !isCompleted && (
                          <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-background/50">
                            <div
                              className="h-full bg-accent"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        )}
                        {watchedPosition > 0 && !isCompleted && (
                          <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-foreground/90 text-background">
                            {formatTimestamp(watchedPosition)}
                          </span>
                        )}
                        <div className="absolute inset-0 flex items-center justify-center bg-foreground/0 group-hover:bg-foreground/20 transition-colors">
                          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Play className="h-4 w-4 text-primary-foreground ml-0.5" aria-hidden />
                          </div>
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          {categoryName && (
                            <Badge variant="outline" className="text-xs">
                              {categoryName}
                            </Badge>
                          )}
                          {isCompleted ? (
                            <Badge className="bg-success text-white text-xs border-0">
                              <CheckCircle2 className="h-3 w-3 mr-1" aria-hidden />
                              Completo
                            </Badge>
                          ) : watchedPosition > 0 ? (
                            <Badge variant="secondary" className="text-xs">
                              <Play className="h-3 w-3 mr-1" aria-hidden />
                              Continuar
                            </Badge>
                          ) : null}
                        </div>
                        <h3 className="font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                          {video.title}
                        </h3>
                        <div className="flex items-center gap-3 mt-1">
                          {video.duration_minutes && (
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Clock className="h-3 w-3" aria-hidden />
                              {formatDuration(video.duration_minutes)}
                            </span>
                          )}
                          {video.description && (
                            <p className="text-sm text-muted-foreground line-clamp-1 hidden md:block">
                              {video.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <ChevronRight
                        className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0"
                        aria-hidden
                      />
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>
    </TooltipProvider>
  );
}
