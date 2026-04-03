import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { AdBanner } from "@/components/advertisements/AdBanner";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { BookOpen, Play, ChevronRight, Search, Loader2, FileText } from "lucide-react";
import { Input } from "@/components/ui/input";

interface Module {
  id: string;
  title: string;
  description: string | null;
  cover_image: string | null;
}

interface Category {
  id: string;
  module_id: string;
  title: string;
  description: string | null;
}

interface Ebook {
  id: string;
  title: string;
  description: string | null;
  cover_image: string | null;
  category_id: string | null;
}

interface Video {
  id: string;
  title: string;
  description: string | null;
  thumbnail: string | null;
  video_url: string;
  duration_minutes: number | null;
  category_id: string | null;
}

interface VideoProgress {
  video_id: string;
  last_position: number;
}

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [modules, setModules] = useState<Module[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [ebooks, setEbooks] = useState<Ebook[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [videoProgress, setVideoProgress] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedModule, setSelectedModule] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    const fetchContent = async () => {
      if (!user) return;

      try {
        const [modulesRes, categoriesRes, ebooksRes, videosRes, progressRes] = await Promise.all([
          supabase.from("modules").select("*").eq("is_active", true).order("display_order"),
          supabase.from("categories").select("*").eq("is_active", true).order("display_order"),
          supabase.from("ebooks").select("*").eq("is_active", true).order("display_order"),
          supabase.from("videos").select("*").eq("is_active", true).order("display_order"),
          supabase
            .from("user_content_access")
            .select("video_id, last_position")
            .eq("user_id", user.id)
            .not("video_id", "is", null),
        ]);

        if (modulesRes.data) setModules(modulesRes.data);
        if (categoriesRes.data) setCategories(categoriesRes.data);
        if (ebooksRes.data) setEbooks(ebooksRes.data);
        if (videosRes.data) setVideos(videosRes.data);
        
        // Mapear progresso dos vídeos
        if (progressRes.data) {
          const progressMap: Record<string, number> = {};
          progressRes.data.forEach((item: VideoProgress) => {
            if (item.video_id && item.last_position) {
              progressMap[item.video_id] = item.last_position;
            }
          });
          setVideoProgress(progressMap);
        }
      } catch (error) {
        console.error("Error fetching content:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, [user]);

  const filteredEbooks = ebooks.filter((ebook) =>
    ebook.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredVideos = videos.filter((video) =>
    video.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getModuleContent = (moduleId: string) => {
    const moduleCategories = categories.filter((c) => c.module_id === moduleId);
    const categoryIds = moduleCategories.map((c) => c.id);
    return {
      ebooks: ebooks.filter((e) => e.category_id && categoryIds.includes(e.category_id)),
      videos: videos.filter((v) => v.category_id && categoryIds.includes(v.category_id)),
    };
  };

  // Função para obter thumbnail baseada no progresso (YouTube)
  const getVideoThumbnail = (video: Video): string => {
    const progress = videoProgress[video.id];
    
    // Se não houver progresso ou thumbnail customizada, usar a thumbnail padrão
    if (!progress || !video.video_url.includes("youtube")) {
      return video.thumbnail || "";
    }

    // Para YouTube, tentar usar thumbnail com timestamp
    // Nota: YouTube não suporta thumbnails com timestamp diretamente, então usaremos a thumbnail padrão
    // com uma barra de progresso visual sobreposta
    return video.thumbnail || "";
  };

  // Calcular porcentagem de progresso
  const getProgressPercentage = (video: Video): number => {
    const progress = videoProgress[video.id];
    if (!progress || !video.duration_minutes) return 0;
    const totalSeconds = video.duration_minutes * 60;
    return Math.min((progress / totalSeconds) * 100, 100);
  };

  if (authLoading || loading) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  const hasAnyContent = modules.length > 0 || filteredEbooks.length > 0 || filteredVideos.length > 0;

  return (
    <Layout>
      <div className="container py-8">
        {/* Top Banner Ad */}
        <AdBanner position="top_banner" className="mb-8" />

        {/* Header */}
        <div className="mb-8">
          <h1 className="font-heading text-3xl font-bold text-foreground mb-2">
            Meus Cursos
          </h1>
          <p className="text-muted-foreground">
            Bem-vindo, {user?.user_metadata?.full_name || "Aluno"}! Continue seus estudos.
          </p>
        </div>

        {/* Search */}
        <div className="relative max-w-md mb-8">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar conteúdo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-8">
            {!hasAnyContent ? (
              <div className="text-center py-12 bg-card rounded-2xl border border-border">
                <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-heading font-semibold text-lg mb-2">
                  Nenhum conteúdo disponível ainda
                </h3>
                <p className="text-muted-foreground">
                  Em breve teremos novos conteúdos para você estudar.
                </p>
              </div>
            ) : (
              <>
                {/* Ebooks/PDFs Section */}
                {filteredEbooks.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <FileText className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h2 className="font-heading text-2xl font-bold text-foreground">
                          Ebooks (PDFs)
                        </h2>
                        <p className="text-sm text-muted-foreground">
                          {filteredEbooks.length} {filteredEbooks.length === 1 ? "ebook disponível" : "ebooks disponíveis"}
                        </p>
                      </div>
                    </div>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredEbooks.map((ebook) => (
                        <div
                          key={ebook.id}
                          className="group flex flex-col p-4 rounded-xl bg-card border border-border hover:border-primary/30 hover:shadow-md transition-all cursor-pointer"
                          onClick={() => navigate(`/ebook/${ebook.id}`)}
                        >
                          {ebook.cover_image && (
                            <img
                              src={ebook.cover_image}
                              alt={ebook.title}
                              className="w-full h-40 object-cover rounded-lg mb-3"
                            />
                          )}
                          <div className="flex-1">
                            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors mb-2">
                              {ebook.title}
                            </h3>
                            {ebook.description && (
                              <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                                {ebook.description}
                              </p>
                            )}
                            <Button variant="link" size="sm" className="px-0 mt-auto">
                              Ler agora <ChevronRight className="h-4 w-4 ml-1" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Ad between content */}
                {filteredEbooks.length > 0 && filteredVideos.length > 0 && (
                  <AdBanner position="between_content" />
                )}

                {/* Videos Section */}
                {filteredVideos.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Play className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h2 className="font-heading text-2xl font-bold text-foreground">
                          Vídeos
                        </h2>
                        <p className="text-sm text-muted-foreground">
                          {filteredVideos.length} {filteredVideos.length === 1 ? "vídeo disponível" : "vídeos disponíveis"}
                        </p>
                      </div>
                    </div>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredVideos.map((video) => {
                        const progress = getProgressPercentage(video);
                        const hasProgress = progress > 0;
                        const thumbnail = getVideoThumbnail(video);

                        return (
                          <div
                            key={video.id}
                            className="group rounded-xl bg-card border border-border hover:border-primary/30 hover:shadow-md transition-all overflow-hidden cursor-pointer"
                            onClick={() => navigate(`/video/${video.id}`)}
                          >
                            <div className="relative aspect-video bg-muted">
                              {thumbnail ? (
                                <img
                                  src={thumbnail}
                                  alt={video.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <Play className="h-12 w-12 text-muted-foreground" />
                                </div>
                              )}
                              {/* Barra de progresso sobreposta */}
                              {hasProgress && (
                                <div className="absolute bottom-0 left-0 right-0 h-1 bg-background/50">
                                  <div
                                    className="h-full bg-primary transition-all"
                                    style={{ width: `${progress}%` }}
                                  />
                                </div>
                              )}
                              <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/10 transition-colors flex items-center justify-center">
                                <div className="w-12 h-12 rounded-full bg-primary/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                  <Play className="h-5 w-5 text-primary-foreground ml-1" />
                                </div>
                              </div>
                              {video.duration_minutes && (
                                <span className="absolute bottom-2 right-2 px-2 py-1 rounded bg-foreground/80 text-background text-xs">
                                  {video.duration_minutes} min
                                </span>
                              )}
                              {hasProgress && (
                                <span className="absolute top-2 left-2 px-2 py-1 rounded bg-primary/90 text-primary-foreground text-xs font-semibold">
                                  {Math.round(progress)}%
                                </span>
                              )}
                            </div>
                            <div className="p-4">
                              <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors mb-2">
                                {video.title}
                              </h3>
                              {video.description && (
                                <p className="text-sm text-muted-foreground line-clamp-2">
                                  {video.description}
                                </p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Modules Section (if exists) */}
                {modules.length > 0 && (
                  <>
                    {(filteredEbooks.length > 0 || filteredVideos.length > 0) && (
                      <AdBanner position="between_content" />
                    )}
                    <div className="space-y-4">
                      <h2 className="font-heading text-2xl font-bold text-foreground">
                        Módulos Disponíveis
                      </h2>
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {modules.map((module) => {
                          const content = getModuleContent(module.id);
                          return (
                            <button
                              key={module.id}
                              onClick={() => setSelectedModule(selectedModule === module.id ? null : module.id)}
                              className={`text-left p-4 rounded-xl border transition-all duration-200 ${
                                selectedModule === module.id
                                  ? "border-primary bg-primary/5 shadow-md"
                                  : "border-border bg-card hover:border-primary/30"
                              }`}
                            >
                              {module.cover_image && (
                                <img
                                  src={module.cover_image}
                                  alt={module.title}
                                  className="w-full h-32 object-cover rounded-lg mb-3"
                                />
                              )}
                              <h3 className="font-heading font-semibold text-foreground mb-1">
                                {module.title}
                              </h3>
                              <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                                {module.description}
                              </p>
                              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <BookOpen className="h-3 w-3" />
                                  {content.ebooks.length} ebooks
                                </span>
                                <span className="flex items-center gap-1">
                                  <Play className="h-3 w-3" />
                                  {content.videos.length} vídeos
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Selected Module Content */}
                    {selectedModule && (
                      <div className="space-y-6 animate-fade-in mt-8">
                        {/* Ebooks */}
                        {getModuleContent(selectedModule).ebooks.length > 0 && (
                          <div>
                            <h3 className="font-heading text-lg font-semibold mb-4 flex items-center gap-2">
                              <BookOpen className="h-5 w-5 text-primary" />
                              Ebooks do Módulo
                            </h3>
                            <div className="grid sm:grid-cols-2 gap-4">
                              {getModuleContent(selectedModule).ebooks.map((ebook) => (
                                <div
                                  key={ebook.id}
                                  className="group flex gap-4 p-4 rounded-xl bg-card border border-border hover:border-primary/30 hover:shadow-md transition-all cursor-pointer"
                                  onClick={() => navigate(`/ebook/${ebook.id}`)}
                                >
                                  {ebook.cover_image && (
                                    <img
                                      src={ebook.cover_image}
                                      alt={ebook.title}
                                      className="w-20 h-28 object-cover rounded-lg"
                                    />
                                  )}
                                  <div className="flex-1">
                                    <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                                      {ebook.title}
                                    </h4>
                                    <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                                      {ebook.description}
                                    </p>
                                    <Button variant="link" size="sm" className="px-0 mt-2">
                                      Ler agora <ChevronRight className="h-4 w-4 ml-1" />
                                    </Button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Videos */}
                        {getModuleContent(selectedModule).videos.length > 0 && (
                          <div>
                            <h3 className="font-heading text-lg font-semibold mb-4 flex items-center gap-2">
                              <Play className="h-5 w-5 text-primary" />
                              Vídeos do Módulo
                            </h3>
                            <div className="grid sm:grid-cols-2 gap-4">
                              {getModuleContent(selectedModule).videos.map((video) => {
                                const progress = getProgressPercentage(video);
                                const hasProgress = progress > 0;
                                const thumbnail = getVideoThumbnail(video);

                                return (
                                  <div
                                    key={video.id}
                                    className="group rounded-xl bg-card border border-border hover:border-primary/30 hover:shadow-md transition-all overflow-hidden cursor-pointer"
                                    onClick={() => navigate(`/video/${video.id}`)}
                                  >
                                    <div className="relative aspect-video bg-muted">
                                      {thumbnail ? (
                                        <img
                                          src={thumbnail}
                                          alt={video.title}
                                          className="w-full h-full object-cover"
                                        />
                                      ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                          <Play className="h-12 w-12 text-muted-foreground" />
                                        </div>
                                      )}
                                      {hasProgress && (
                                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-background/50">
                                          <div
                                            className="h-full bg-primary transition-all"
                                            style={{ width: `${progress}%` }}
                                          />
                                        </div>
                                      )}
                                      <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/10 transition-colors flex items-center justify-center">
                                        <div className="w-12 h-12 rounded-full bg-primary/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                          <Play className="h-5 w-5 text-primary-foreground ml-1" />
                                        </div>
                                      </div>
                                      {video.duration_minutes && (
                                        <span className="absolute bottom-2 right-2 px-2 py-1 rounded bg-foreground/80 text-background text-xs">
                                          {video.duration_minutes} min
                                        </span>
                                      )}
                                      {hasProgress && (
                                        <span className="absolute top-2 left-2 px-2 py-1 rounded bg-primary/90 text-primary-foreground text-xs font-semibold">
                                          {Math.round(progress)}%
                                        </span>
                                      )}
                                    </div>
                                    <div className="p-4">
                                      <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                                        {video.title}
                                      </h4>
                                      <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                                        {video.description}
                                      </p>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <AdBanner position="sidebar" />
            <AdBanner position="promo" />
          </div>
        </div>
      </div>
    </Layout>
  );
}
