import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useStudentContext } from "./StudentLayout";
import { Paywall } from "@/components/Paywall";
import { AdBanner } from "@/components/advertisements/AdBanner";
import { PdfThumbnail } from "@/components/PdfThumbnail";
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
  BookOpen,
  Search,
  ChevronRight,
  Grid3X3,
  List,
  FileText,
} from "lucide-react";

interface Ebook {
  id: string;
  title: string;
  description: string | null;
  cover_image: string | null;
  file_url: string;
  category_id: string | null;
}

interface Category {
  id: string;
  title: string;
}

export default function StudentEbooks() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const { activePlan, planLoading } = useStudentContext();
  const [ebooks, setEbooks] = useState<Ebook[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [readEbooks, setReadEbooks] = useState<string[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        const [ebooksRes, categoriesRes, accessRes] = await Promise.all([
          supabase.from("ebooks").select("*").eq("is_active", true).order("display_order"),
          supabase.from("categories").select("id, title").eq("is_active", true),
          supabase
            .from("user_content_access")
            .select("ebook_id, completed")
            .eq("user_id", user.id)
            .eq("completed", true)
            .not("ebook_id", "is", null),
        ]);
        if (ebooksRes.data) setEbooks(ebooksRes.data);
        if (categoriesRes.data) setCategories(categoriesRes.data);
        if (accessRes.data) setReadEbooks(accessRes.data.map((a) => a.ebook_id!));
      } catch (error) {
        console.error("Error fetching ebooks:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const filteredEbooks = ebooks.filter((ebook) => {
    const matchesSearch =
      ebook.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ebook.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || ebook.category_id === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getCategoryName = (categoryId: string | null) =>
    categoryId ? categories.find((c) => c.id === categoryId)?.title : null;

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
    return <Paywall title="Acesse os livros eletrônicos" description="Assine um plano para ter acesso a toda a biblioteca de livros e materiais da Escola Moringa." />;
  }

  return (
    <TooltipProvider delayDuration={300}>
      <motion.div
        className="space-y-6"
        initial="initial"
        animate="animate"
        variants={reducedMotion ? undefined : staggerContainer}
      >
        {/* Toolbar premium: título + busca + filtros + view toggle */}
        <div className="flex flex-col gap-4">
          <div>
            <h2 className="font-heading text-xl font-bold text-foreground mb-1">
              Biblioteca de Livros Eletrônicos
            </h2>
            <p className="text-sm text-muted-foreground">
              {filteredEbooks.length}{" "}
              {filteredEbooks.length === 1 ? "livro disponível" : "livros disponíveis"}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="relative flex-1 w-full sm:max-w-xs">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
                aria-hidden
              />
              <Input
                placeholder="Buscar livros..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 min-h-[40px]"
                aria-label="Buscar livros"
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

        {filteredEbooks.length === 0 ? (
          <EmptyState
            icon={<FileText className="h-7 w-7 text-muted-foreground" />}
            title="Nenhum livro encontrado"
            description={
              searchTerm
                ? "Tente buscar com outros termos ou limpe o filtro."
                : "Não há livros disponíveis no momento. Explore os cursos ou participe da comunidade."
            }
            primaryAction={
              searchTerm
                ? { label: "Limpar busca", onClick: () => setSearchTerm("") }
                : { label: "Ver cursos", to: "/dashboard/videos" }
            }
            secondaryAction={
              searchTerm ? undefined : { label: "Ir para comunidade", to: "/dashboard/comunidade" }
            }
          />
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredEbooks.map((ebook, index) => {
              const isRead = readEbooks.includes(ebook.id);
              const categoryName = getCategoryName(ebook.category_id);
              return (
                <motion.div
                  key={ebook.id}
                  variants={reducedMotion ? undefined : staggerItem}
                  transition={transition}
                >
                  <Card
                    className="group cursor-pointer overflow-hidden hover:shadow-card-hover transition-all duration-200 hover:-translate-y-0.5"
                    onClick={() => navigate(`/ebook/${ebook.id}`)}
                  >
                    <div className="relative aspect-[3/4] bg-muted overflow-hidden">
                      {ebook.cover_image ? (
                        <img
                          src={ebook.cover_image}
                          alt=""
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <PdfThumbnail
                          pdfUrl={ebook.file_url}
                          alt={ebook.title}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      )}
                      {isRead && (
                        <Badge className="absolute top-2 right-2 bg-success text-white border-0">
                          Lido
                        </Badge>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/0 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center p-4">
                        <Button size="sm" className="gap-2 min-h-[40px]">
                          <BookOpen className="h-4 w-4" aria-hidden />
                          Ler agora
                        </Button>
                      </div>
                    </div>
                    <CardContent className="p-4">
                      {categoryName && (
                        <Badge variant="outline" className="mb-2 text-xs">
                          {categoryName}
                        </Badge>
                      )}
                      <h3 className="font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                        {ebook.title}
                      </h3>
                      {ebook.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                          {ebook.description}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredEbooks.map((ebook, index) => {
              const isRead = readEbooks.includes(ebook.id);
              const categoryName = getCategoryName(ebook.category_id);
              return (
                <motion.div
                  key={ebook.id}
                  variants={reducedMotion ? undefined : staggerItem}
                  transition={transition}
                >
                  <Card
                    className="group cursor-pointer hover:shadow-card-hover transition-all"
                    onClick={() => navigate(`/ebook/${ebook.id}`)}
                  >
                    <CardContent className="p-4 flex items-center gap-4 min-h-[44px]">
                      <div className="w-16 h-20 rounded-lg bg-muted overflow-hidden flex-shrink-0">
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
                        <div className="flex items-center gap-2 mb-1">
                          {categoryName && (
                            <Badge variant="outline" className="text-xs">
                              {categoryName}
                            </Badge>
                          )}
                          {isRead && (
                            <Badge className="bg-success text-white text-xs border-0">Lido</Badge>
                          )}
                        </div>
                        <h3 className="font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                          {ebook.title}
                        </h3>
                        {ebook.description && (
                          <p className="text-sm text-muted-foreground line-clamp-1">
                            {ebook.description}
                          </p>
                        )}
                      </div>
                      <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" aria-hidden />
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
