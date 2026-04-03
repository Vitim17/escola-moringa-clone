import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdBanner } from "@/components/advertisements/AdBanner";
import {
  Leaf,
  Sparkles,
  TrendingUp,
  GraduationCap,
  Lock,
  Play,
  X,
  Tag,
  ShoppingCart,
  Clock,
  CheckCircle2,
  ChevronDown,
} from "lucide-react";


interface Category {
  id: string;
  title: string;
  description: string | null;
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

const PROFISSIONALIZANTES_TITLE = "Cursos Profissionalizantes";

const categoryMeta: Record<string, { icon: typeof Leaf; color: string; bgColor: string; topics: string[] }> = {
  "Cultivo Avançado de Moringa": {
    icon: Leaf,
    color: "text-green-600",
    bgColor: "bg-green-500/10",
    topics: [
      "Análise e preparo avançado do solo",
      "Sistemas de irrigação otimizados",
      "Adubação de precisão para moringa",
      "Espaçamento e densidade de plantio",
      "Manejo integrado de pragas",
    ],
  },
  "Processamento Industrial": {
    icon: Sparkles,
    color: "text-purple-600",
    bgColor: "bg-purple-500/10",
    topics: [
      "Produção de farelo de moringa",
      "Silagem peletizada — processo completo",
      "Secagem e armazenamento industrial",
      "Controle de qualidade e padrões",
      "Equipamentos e infraestrutura",
    ],
  },
};

const caktoLinks: Record<string, string> = {
  "8a2b73d3-cdc0-45d2-9742-d99ac229f8b0": "https://pay.cakto.com.br/365iswb_834500",
  "ec7388f9-a9d9-47db-83dc-eb8abb4adad6": "https://pay.cakto.com.br/ok6nyq5_834509",
  "96d70a0c-48e0-4a88-ac34-1b4767fa2357": "https://pay.cakto.com.br/sn7kzxj_834514",
};

const comingSoonCourse = {
  title: "Negócios com Moringa",
  description:
    "Estratégias comerciais e plano de negócios para o setor. Descubra como monetizar sua produção e se posicionar no mercado crescente de moringa.",
  icon: TrendingUp,
  color: "text-blue-600",
  bgColor: "bg-blue-500/10",
  topics: [
    "Análise de mercado e oportunidades",
    "Plano de negócios para moringa",
    "Canais de distribuição e venda",
    "Precificação e margem de lucro",
    "Exportação e mercado internacional",
  ],
};

export default function StudentProfessional() {
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [activeVideo, setActiveVideo] = useState<Video | null>(null);
  const [purchasedVideoIds, setPurchasedVideoIds] = useState<Set<string>>(new Set());
  const playerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        const { data: mod } = await supabase
          .from("modules")
          .select("id")
          .eq("title", PROFISSIONALIZANTES_TITLE)
          .eq("is_active", true)
          .single();

        if (!mod) {
          setLoading(false);
          return;
        }

        const [catRes, vidRes, purchasesRes] = await Promise.all([
          supabase.from("categories").select("*").eq("module_id", mod.id).eq("is_active", true).order("display_order"),
          supabase.from("videos").select("*").eq("is_active", true).order("display_order"),
          supabase.from("professional_purchases" as any).select("video_id").eq("user_id", user.id).eq("status", "paid"),
        ]);

        const cats = catRes.data ?? [];
        setCategories(cats);
        setPurchasedVideoIds(
          new Set((purchasesRes.data ?? []).map((p: { video_id: string }) => p.video_id))
        );

        const catIds = cats.map((c) => c.id);
        setVideos((vidRes.data ?? []).filter((v) => v.category_id && catIds.includes(v.category_id)));
      } catch (err) {
        console.error("Erro ao buscar cursos profissionalizantes:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const getVideosForCategory = (catId: string) => videos.filter((v) => v.category_id === catId);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 bg-muted rounded-xl w-64 animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-64 bg-muted rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-xl font-bold text-foreground mb-1">
          Cursos Profissionalizantes
        </h2>
        <p className="text-sm text-muted-foreground">
          Especializações para quem quer aprofundar conhecimentos e ampliar sua atuação no mercado da moringa.
        </p>
      </div>

      <AdBanner position="top_banner" />

      {/* Inline Video Player */}
      {activeVideo && (
        <Card ref={playerRef} className="overflow-hidden animate-fade-in">
          <CardContent className="p-0">
            <div className="relative">
              <div className="aspect-video bg-black max-w-4xl mx-auto">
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
              <div className="absolute top-2 right-2">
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {categories.map((cat) => {
          const meta = categoryMeta[cat.title] ?? { icon: GraduationCap, color: "text-primary", bgColor: "bg-primary/10" };
          const Icon = meta.icon;
          const catVideos = getVideosForCategory(cat.id);
          const hasContent = catVideos.length > 0;
          const isExpanded = expandedCard === cat.id;

          return (
            <Card key={cat.id} className="overflow-hidden hover:shadow-card-hover transition-shadow">
              <CardContent className="p-0">
                <div className="p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className={`w-12 h-12 rounded-xl ${meta.bgColor} flex items-center justify-center flex-shrink-0`}>
                      <Icon className={`h-6 w-6 ${meta.color}`} />
                    </div>
                    {hasContent ? (
                      <Badge className="bg-green-500/10 text-green-700 border-green-500/20 text-xs flex-shrink-0">
                        <Play className="h-3 w-3 mr-1" />
                        {catVideos.length} {catVideos.length === 1 ? "vídeo" : "vídeos"}
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="text-xs flex-shrink-0">
                        <Lock className="h-3 w-3 mr-1" />
                        Em breve
                      </Badge>
                    )}
                  </div>

                  <h3 className="font-heading font-bold text-lg text-foreground mb-2">
                    {cat.title}
                  </h3>
                  {cat.description && (
                    <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                      {cat.description}
                    </p>
                  )}

                  {(meta as any).topics && (meta as any).topics.length > 0 && (
                    <div className="space-y-2 mb-5">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        O que você vai aprender
                      </p>
                      {(meta as any).topics.map((topic: string) => (
                        <div key={topic} className="flex items-start gap-2">
                          <GraduationCap className="h-3.5 w-3.5 text-primary mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-foreground">{topic}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {hasContent ? (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => setExpandedCard(isExpanded ? null : cat.id)}
                    >
                      {isExpanded ? "Recolher" : "Ver conteúdos"}
                      <ChevronDown className={`ml-2 h-4 w-4 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                    </Button>
                  ) : (
                    <Button variant="outline" size="sm" className="w-full" disabled>
                      Disponível em breve
                    </Button>
                  )}
                </div>

                {isExpanded && (
                  <div className="border-t border-border bg-muted/30 p-4 space-y-2 animate-fade-in">
                    {catVideos.map((video) => {
                      const isPlaying = activeVideo?.id === video.id;
                      const isPurchased = purchasedVideoIds.has(video.id);
                      const payLink = caktoLinks[video.id];
                      return (
                      <div
                        key={video.id}
                        onClick={() => {
                          if (isPurchased) {
                            setActiveVideo(video);
                            setTimeout(() => playerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 100);
                          }
                        }}
                        className={`flex items-center gap-3 p-3 rounded-lg transition-colors group ${
                          isPurchased ? "cursor-pointer" : "cursor-default opacity-80"
                        } ${isPlaying ? "bg-primary/10 ring-1 ring-primary" : isPurchased ? "bg-card hover:bg-muted" : "bg-card"}`}
                      >
                        <div className="w-14 h-10 rounded bg-blue-500/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
                          {video.thumbnail ? (
                            <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover" />
                          ) : (
                            <Play className="h-5 w-5 text-blue-500" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate group-hover:text-primary transition-colors">
                            {video.title}
                          </p>
                          <div className="flex items-center gap-2 flex-wrap">
                            {video.duration_minutes != null && (
                              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Clock className="h-3 w-3" />
                                {video.duration_minutes} min
                              </span>
                            )}
                            {!isPurchased && (
                              <span className="flex items-center gap-1 text-xs font-semibold text-amber-600">
                                <Tag className="h-3 w-3" /> R$37
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {isPurchased ? (
                            <Badge className="bg-green-500/10 text-green-700 border-green-500/20 text-xs">
                              <CheckCircle2 className="h-3 w-3 mr-1" /> Adquirido
                            </Badge>
                          ) : payLink ? (
                            <Button
                              asChild
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs gap-1 border-amber-500/30 text-amber-700 hover:bg-amber-500/10"
                            >
                              <a
                                href={`${payLink}?email=${encodeURIComponent(user?.email ?? "")}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <ShoppingCart className="h-3 w-3" /> Comprar
                              </a>
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs gap-1 border-amber-500/30 text-amber-700 hover:bg-amber-500/10"
                              disabled
                            >
                              <ShoppingCart className="h-3 w-3" /> Em breve
                            </Button>
                          )}
                        </div>
                      </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}

        {/* Negócios com Moringa — estático, ainda sem conteúdo */}
        <Card className="overflow-hidden hover:shadow-card-hover transition-shadow">
          <CardContent className="p-0">
            <div className="p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className={`w-12 h-12 rounded-xl ${comingSoonCourse.bgColor} flex items-center justify-center flex-shrink-0`}>
                  <comingSoonCourse.icon className={`h-6 w-6 ${comingSoonCourse.color}`} />
                </div>
                <Badge variant="secondary" className="text-xs flex-shrink-0">
                  <Lock className="h-3 w-3 mr-1" />
                  Em breve
                </Badge>
              </div>

              <h3 className="font-heading font-bold text-lg text-foreground mb-2">
                {comingSoonCourse.title}
              </h3>
              <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                {comingSoonCourse.description}
              </p>

              <div className="space-y-2 mb-5">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  O que você vai aprender
                </p>
                {comingSoonCourse.topics.map((topic) => (
                  <div key={topic} className="flex items-start gap-2">
                    <GraduationCap className="h-3.5 w-3.5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-foreground">{topic}</span>
                  </div>
                ))}
              </div>

              <Button variant="outline" size="sm" className="w-full" disabled>
                Disponível em breve
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="p-5 sm:p-6 text-center">
          <GraduationCap className="h-10 w-10 text-primary mx-auto mb-3" />
          <h3 className="font-heading font-bold text-foreground mb-2">
            Compra avulsa dentro da plataforma
          </h3>
          <p className="text-sm text-muted-foreground max-w-lg mx-auto">
            Os cursos profissionalizantes são especializações vendidas à parte.
            Não são obrigatórios para a escola, mas funcionam como aprofundamento
            para quem quer expandir sua atuação no mercado da moringa.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
