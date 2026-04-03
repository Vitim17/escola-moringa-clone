import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useStudentContext } from "./StudentLayout";
import { Paywall } from "@/components/Paywall";
import { AdBanner } from "@/components/advertisements/AdBanner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { 
  FolderOpen, 
  BookOpen, 
  Play, 
  ChevronRight,
  Clock,
  CheckCircle2,
  Layers,
  X,
  Maximize,
} from "lucide-react";

interface Module {
  id: string;
  title: string;
  description: string | null;
  cover_image: string | null;
}

interface Category {
  id: string;
  module_id: string | null;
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
  duration_minutes: number | null;
  category_id: string | null;
  video_url: string;
}

interface UserProgress {
  videoIds: string[];
  ebookIds: string[];
  videoPositions: Record<string, number>;
}

export default function StudentModules() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { activePlan, planLoading } = useStudentContext();
  const [modules, setModules] = useState<Module[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [ebooks, setEbooks] = useState<Ebook[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [userProgress, setUserProgress] = useState<UserProgress>({
    videoIds: [],
    ebookIds: [],
    videoPositions: {},
  });
  const [loading, setLoading] = useState(true);
  const [expandedModule, setExpandedModule] = useState<string | null>(null);
  const [activeVideo, setActiveVideo] = useState<Video | null>(null);
  const playerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      try {
        const [modulesRes, categoriesRes, ebooksRes, videosRes, progressRes] = await Promise.all([
          supabase.from("modules").select("*").eq("is_active", true).neq("title", "Cursos Profissionalizantes").order("display_order"),
          supabase.from("categories").select("*").eq("is_active", true).order("display_order"),
          supabase.from("ebooks").select("*").eq("is_active", true).order("display_order"),
          supabase.from("videos").select("*").eq("is_active", true).order("display_order"),
          supabase.from("user_content_access").select("video_id, ebook_id, last_position").eq("user_id", user.id),
        ]);

        if (modulesRes.data) setModules(modulesRes.data);
        if (categoriesRes.data) setCategories(categoriesRes.data);
        if (ebooksRes.data) setEbooks(ebooksRes.data);
        if (videosRes.data) setVideos(videosRes.data);
        
        if (progressRes.data) {
          const videoIds = progressRes.data.filter(p => p.video_id).map(p => p.video_id!);
          const ebookIds = progressRes.data.filter(p => p.ebook_id).map(p => p.ebook_id!);
          const videoPositions: Record<string, number> = {};
          progressRes.data.forEach(p => {
            if (p.video_id && p.last_position) {
              videoPositions[p.video_id] = p.last_position;
            }
          });
          setUserProgress({ videoIds, ebookIds, videoPositions });
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const getModuleContent = (moduleId: string) => {
    const moduleCategories = categories.filter(c => c.module_id === moduleId);
    const categoryIds = moduleCategories.map(c => c.id);
    return {
      categories: moduleCategories,
      ebooks: ebooks.filter(e => e.category_id && categoryIds.includes(e.category_id)),
      videos: videos.filter(v => v.category_id && categoryIds.includes(v.category_id)),
    };
  };

  const getModuleProgress = (moduleId: string) => {
    const content = getModuleContent(moduleId);
    const totalItems = content.ebooks.length + content.videos.length;
    if (totalItems === 0) return 0;
    
    const completedEbooks = content.ebooks.filter(e => userProgress.ebookIds.includes(e.id)).length;
    const completedVideos = content.videos.filter(v => {
      const position = userProgress.videoPositions[v.id];
      const duration = v.duration_minutes ? v.duration_minutes * 60 : 0;
      return position && duration && (position / duration) >= 0.9;
    }).length;
    
    return Math.round(((completedEbooks + completedVideos) / totalItems) * 100);
  };

  const getVideoProgress = (video: Video): number => {
    const position = userProgress.videoPositions[video.id];
    if (!position || !video.duration_minutes) return 0;
    return Math.min((position / (video.duration_minutes * 60)) * 100, 100);
  };

  const getCategoryContent = (categoryId: string) => {
    return {
      ebooks: ebooks.filter(e => e.category_id === categoryId),
      videos: videos.filter(v => v.category_id === categoryId),
    };
  };

  if (loading || planLoading) {
    return (
      <div className="space-y-6">
        <div className="h-12 bg-muted rounded-xl w-64 animate-pulse" />
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-32 bg-muted rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!activePlan) {
    return <Paywall title="Acesse os cursos completos" description="Assine um plano para ter acesso a todos os módulos, vídeos e livros eletrônicos da Escola Moringa." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="font-heading text-xl font-bold text-foreground mb-1">
          Cursos
        </h2>
        <p className="text-sm text-muted-foreground">
          {modules.length} {modules.length === 1 ? "curso disponível" : "cursos disponíveis"}
        </p>
      </div>

      {/* Ad Banner */}
      <AdBanner position="top_banner" />

      {/* Inline Video Player */}
      {activeVideo && (
        <Card ref={playerRef} className="overflow-hidden animate-fade-in">
          <CardContent className="p-0">
            <div className="relative">
              <div className="aspect-video bg-black">
                <video
                  key={activeVideo.id}
                  src={activeVideo.video_url}
                  className="w-full h-full"
                  controls
                  autoPlay
                  controlsList="nodownload"
                  onContextMenu={(e) => e.preventDefault()}
                />
              </div>
              <div className="absolute top-2 right-2 flex gap-1">
                <Button
                  variant="secondary"
                  size="icon"
                  className="h-8 w-8 bg-black/60 hover:bg-black/80 text-white border-0"
                  onClick={(e) => { e.stopPropagation(); navigate(`/video/${activeVideo.id}`); }}
                  title="Abrir player completo"
                >
                  <Maximize className="h-4 w-4" />
                </Button>
                <Button
                  variant="secondary"
                  size="icon"
                  className="h-8 w-8 bg-black/60 hover:bg-black/80 text-white border-0"
                  onClick={(e) => { e.stopPropagation(); setActiveVideo(null); }}
                  title="Fechar player"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="p-4 flex items-center gap-3">
              <Play className="h-5 w-5 text-primary flex-shrink-0" />
              <div className="min-w-0">
                <p className="font-heading font-semibold text-foreground truncate">{activeVideo.title}</p>
                {activeVideo.duration_minutes && (
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {activeVideo.duration_minutes} min
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Modules */}
      {modules.length === 0 ? (
        <Card className="p-12 text-center">
          <Layers className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-heading font-semibold text-lg mb-2">Nenhum curso disponível</h3>
          <p className="text-muted-foreground">
            Em breve teremos cursos organizados para você.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {modules.map((module) => {
            const content = getModuleContent(module.id);
            const progress = getModuleProgress(module.id);
            const totalContent = content.ebooks.length + content.videos.length;
            const isExpanded = expandedModule === module.id;
            
            return (
              <Card key={module.id} className="overflow-hidden">
                <div
                  className="cursor-pointer"
                  onClick={() => setExpandedModule(isExpanded ? null : module.id)}
                >
                  <CardContent className="p-0">
                    <div className="flex items-stretch">
                      {/* Module Cover */}
                      {module.cover_image && (
                        <div className="w-32 md:w-48 flex-shrink-0 hidden sm:block">
                          <img
                            src={module.cover_image}
                            alt={module.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      
                      {/* Module Info */}
                      <div className="flex-1 p-4 md:p-6">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant="outline" className="text-xs">
                                {totalContent} {totalContent === 1 ? "conteúdo" : "conteúdos"}
                              </Badge>
                              {progress === 100 && (
                                <Badge className="bg-green-500 text-white text-xs">
                                  <CheckCircle2 className="h-3 w-3 mr-1" />
                                  Completo
                                </Badge>
                              )}
                            </div>
                            
                            <h3 className="font-heading font-bold text-lg text-foreground mb-1">
                              {module.title}
                            </h3>
                            
                            {module.description && (
                              <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                                {module.description}
                              </p>
                            )}
                            
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <BookOpen className="h-3.5 w-3.5" />
                                {content.ebooks.length} livros
                              </span>
                              <span className="flex items-center gap-1">
                                <Play className="h-3.5 w-3.5" />
                                {content.videos.length} vídeos
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex flex-col items-end gap-2">
                            <div className="text-right">
                              <span className="text-2xl font-bold text-primary">{progress}%</span>
                              <p className="text-xs text-muted-foreground">concluído</p>
                            </div>
                            <ChevronRight className={`h-5 w-5 text-muted-foreground transition-transform ${isExpanded ? "rotate-90" : ""}`} />
                          </div>
                        </div>
                        
                        <Progress value={progress} className="h-2 mt-4" />
                      </div>
                    </div>
                  </CardContent>
                </div>
                
                {/* Expanded Content */}
                {isExpanded && (
                  <div className="border-t border-border bg-muted/30 p-4 md:p-6 space-y-4 animate-fade-in">
                    {content.categories.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        Este módulo ainda não possui categorias ou conteúdos.
                      </p>
                    ) : (
                      <Accordion type="single" collapsible className="space-y-2">
                        {content.categories.map((category) => {
                          const categoryContent = getCategoryContent(category.id);
                          const hasCategoryContent = categoryContent.ebooks.length > 0 || categoryContent.videos.length > 0;
                          
                          if (!hasCategoryContent) return null;
                          
                          return (
                            <AccordionItem 
                              key={category.id} 
                              value={category.id}
                              className="bg-card rounded-lg border border-border px-4"
                            >
                              <AccordionTrigger className="hover:no-underline py-3">
                                <div className="flex items-center gap-3">
                                  <FolderOpen className="h-4 w-4 text-primary" />
                                  <span className="font-medium">{category.title}</span>
                                  <Badge variant="secondary" className="text-xs">
                                    {categoryContent.ebooks.length + categoryContent.videos.length}
                                  </Badge>
                                </div>
                              </AccordionTrigger>
                              <AccordionContent className="pb-4">
                                <div className="space-y-2 pt-2">
                                  {/* Ebooks */}
                                  {categoryContent.ebooks.map((ebook) => (
                                    <div
                                      key={ebook.id}
                                      onClick={() => navigate(`/ebook/${ebook.id}`)}
                                      className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted cursor-pointer transition-colors group"
                                    >
                                      <div className="w-10 h-12 rounded bg-primary/10 flex items-center justify-center flex-shrink-0">
                                        <BookOpen className="h-5 w-5 text-primary" />
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <p className="font-medium text-sm truncate group-hover:text-primary transition-colors">
                                          {ebook.title}
                                        </p>
                                        <p className="text-xs text-muted-foreground">Livro (PDF)</p>
                                      </div>
                                      {userProgress.ebookIds.includes(ebook.id) && (
                                        <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
                                      )}
                                    </div>
                                  ))}
                                  
                                  {/* Videos */}
                                  {categoryContent.videos.map((video) => {
                                    const videoProgress = getVideoProgress(video);
                                    const isCompleted = videoProgress >= 90;
                                    const isPlaying = activeVideo?.id === video.id;
                                    
                                    return (
                                      <div
                                        key={video.id}
                                        onClick={() => {
                                          setActiveVideo(video);
                                          setTimeout(() => playerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 100);
                                        }}
                                        className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors group ${
                                          isPlaying ? "bg-primary/10 ring-1 ring-primary" : "bg-muted/50 hover:bg-muted"
                                        }`}
                                      >
                                        <div className="w-16 h-10 rounded bg-blue-500/10 flex items-center justify-center flex-shrink-0 relative overflow-hidden">
                                          {video.thumbnail ? (
                                            <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover" />
                                          ) : (
                                            <Play className="h-5 w-5 text-blue-500" />
                                          )}
                                          {videoProgress > 0 && (
                                            <div className="absolute bottom-0 left-0 right-0 h-1 bg-background/50">
                                              <div className="h-full bg-primary" style={{ width: `${videoProgress}%` }} />
                                            </div>
                                          )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                          <p className="font-medium text-sm truncate group-hover:text-primary transition-colors">
                                            {video.title}
                                          </p>
                                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                            {video.duration_minutes && (
                                              <span className="flex items-center gap-1">
                                                <Clock className="h-3 w-3" />
                                                {video.duration_minutes} min
                                              </span>
                                            )}
                                            {videoProgress > 0 && !isCompleted && (
                                              <span className="text-primary">{Math.round(videoProgress)}% assistido</span>
                                            )}
                                          </div>
                                        </div>
                                        {isCompleted && (
                                          <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          );
                        })}
                      </Accordion>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
