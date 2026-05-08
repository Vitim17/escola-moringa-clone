import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import {
  Plus,
  Edit2,
  Trash2,
  Loader2,
  FolderOpen,
  Play,
  BookOpen,
  Layers,
  ChevronRight,
} from "lucide-react";

interface Module {
  id: string;
  title: string;
  description: string | null;
  cover_image: string | null;
  display_order: number | null;
  is_active: boolean | null;
}

interface Category {
  id: string;
  title: string;
  description: string | null;
  module_id: string | null;
  display_order: number | null;
  is_active: boolean | null;
}

interface Video {
  id: string;
  title: string;
  category_id: string | null;
  display_order: number | null;
}

interface Ebook {
  id: string;
  title: string;
  category_id: string | null;
}

export default function AdminModules() {
  const [modules, setModules] = useState<Module[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [ebooks, setEbooks] = useState<Ebook[]>([]);
  const [loading, setLoading] = useState(true);

  const [moduleDialogOpen, setModuleDialogOpen] = useState(false);
  const [editingModule, setEditingModule] = useState<Module | null>(null);
  const [moduleForm, setModuleForm] = useState({
    title: "",
    description: "",
    cover_image: "",
    is_active: true,
  });

  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryModuleId, setCategoryModuleId] = useState<string>("");
  const [categoryForm, setCategoryForm] = useState({
    title: "",
    description: "",
    is_active: true,
  });

  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [assignCategoryId, setAssignCategoryId] = useState<string>("");

  const { toast } = useToast();

  const fetchAll = useCallback(async () => {
    try {
      const [modulesRes, categoriesRes, videosRes, ebooksRes] = await Promise.all([
        supabase.from("modules").select("*").order("display_order"),
        supabase.from("categories").select("*").order("display_order"),
        supabase.from("videos").select("id, title, category_id, display_order").order("display_order"),
        supabase.from("ebooks").select("id, title, category_id").order("display_order"),
      ]);

      if (modulesRes.data) setModules(modulesRes.data);
      if (categoriesRes.data) setCategories(categoriesRes.data);
      if (videosRes.data) setVideos(videosRes.data);
      if (ebooksRes.data) setEbooks(ebooksRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const getModuleCategories = (moduleId: string) =>
    categories.filter((c) => c.module_id === moduleId);

  const getCategoryVideos = (categoryId: string) =>
    videos.filter((v) => v.category_id === categoryId);

  const getCategoryEbooks = (categoryId: string) =>
    ebooks.filter((e) => e.category_id === categoryId);

  const getModuleContentCount = (moduleId: string) => {
    const catIds = getModuleCategories(moduleId).map((c) => c.id);
    const vCount = videos.filter((v) => v.category_id && catIds.includes(v.category_id)).length;
    const eCount = ebooks.filter((e) => e.category_id && catIds.includes(e.category_id)).length;
    return { videos: vCount, ebooks: eCount, total: vCount + eCount };
  };

  const unassignedVideos = videos.filter(
    (v) => !v.category_id || !categories.some((c) => c.id === v.category_id)
  );

  const unassignedEbooks = ebooks.filter(
    (e) => !e.category_id || !categories.some((c) => c.id === e.category_id)
  );

  // ── Module CRUD ──

  const handleModuleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        title: moduleForm.title,
        description: moduleForm.description || null,
        cover_image: moduleForm.cover_image || null,
        is_active: moduleForm.is_active,
      };

      if (editingModule) {
        const { error } = await supabase
          .from("modules")
          .update(payload)
          .eq("id", editingModule.id);
        if (error) throw error;
        toast({ title: "Módulo atualizado!" });
      } else {
        const { error } = await supabase.from("modules").insert({
          ...payload,
          display_order: modules.length + 1,
        });
        if (error) throw error;
        toast({ title: "Módulo criado!" });
      }

      setModuleDialogOpen(false);
      resetModuleForm();
      fetchAll();
    } catch (error) {
      console.error("Error saving module:", error);
      toast({ title: "Erro", description: "Não foi possível salvar o módulo.", variant: "destructive" });
    }
  };

  const handleDeleteModule = async (id: string) => {
    if (!confirm("Excluir este módulo? As categorias associadas perderão a referência.")) return;
    try {
      await supabase.from("categories").update({ module_id: null }).eq("module_id", id);
      const { error } = await supabase.from("modules").delete().eq("id", id);
      if (error) throw error;
      toast({ title: "Módulo excluído!" });
      fetchAll();
    } catch (error) {
      console.error("Error deleting module:", error);
      toast({ title: "Erro", description: "Não foi possível excluir.", variant: "destructive" });
    }
  };

  const openEditModuleDialog = (mod: Module) => {
    setEditingModule(mod);
    setModuleForm({
      title: mod.title,
      description: mod.description || "",
      cover_image: mod.cover_image || "",
      is_active: mod.is_active ?? true,
    });
    setModuleDialogOpen(true);
  };

  const resetModuleForm = () => {
    setEditingModule(null);
    setModuleForm({ title: "", description: "", cover_image: "", is_active: true });
  };

  // ── Category CRUD ──

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        title: categoryForm.title,
        description: categoryForm.description || null,
        module_id: categoryModuleId || null,
        is_active: categoryForm.is_active,
      };

      if (editingCategory) {
        const { error } = await supabase
          .from("categories")
          .update(payload)
          .eq("id", editingCategory.id);
        if (error) throw error;
        toast({ title: "Categoria atualizada!" });
      } else {
        const moduleCats = categories.filter((c) => c.module_id === categoryModuleId);
        const { error } = await supabase.from("categories").insert({
          ...payload,
          display_order: moduleCats.length + 1,
        });
        if (error) throw error;
        toast({ title: "Categoria criada!" });
      }

      setCategoryDialogOpen(false);
      resetCategoryForm();
      fetchAll();
    } catch (error) {
      console.error("Error saving category:", error);
      toast({ title: "Erro", description: "Não foi possível salvar a categoria.", variant: "destructive" });
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm("Excluir esta categoria? Os vídeos e materiais perderão a referência.")) return;
    try {
      await supabase.from("videos").update({ category_id: null }).eq("category_id", id);
      await supabase.from("ebooks").update({ category_id: null }).eq("category_id", id);
      const { error } = await supabase.from("categories").delete().eq("id", id);
      if (error) throw error;
      toast({ title: "Categoria excluída!" });
      fetchAll();
    } catch (error) {
      console.error("Error deleting category:", error);
      toast({ title: "Erro", description: "Não foi possível excluir.", variant: "destructive" });
    }
  };

  const openNewCategoryDialog = (moduleId: string) => {
    resetCategoryForm();
    setCategoryModuleId(moduleId);
    setCategoryDialogOpen(true);
  };

  const openEditCategoryDialog = (cat: Category) => {
    setEditingCategory(cat);
    setCategoryModuleId(cat.module_id || "");
    setCategoryForm({
      title: cat.title,
      description: cat.description || "",
      is_active: cat.is_active ?? true,
    });
    setCategoryDialogOpen(true);
  };

  const resetCategoryForm = () => {
    setEditingCategory(null);
    setCategoryForm({ title: "", description: "", is_active: true });
    setCategoryModuleId("");
  };

  // ── Assign videos to category ──

  const handleAssignVideo = async (videoId: string, categoryId: string) => {
    try {
      const { error } = await supabase
        .from("videos")
        .update({ category_id: categoryId })
        .eq("id", videoId);
      if (error) throw error;
      toast({ title: "Vídeo atribuído à categoria!" });
      fetchAll();
    } catch (error) {
      console.error("Error assigning video:", error);
      toast({ title: "Erro", description: "Não foi possível atribuir.", variant: "destructive" });
    }
  };

  const handleUnassignVideo = async (videoId: string) => {
    try {
      const { error } = await supabase
        .from("videos")
        .update({ category_id: null })
        .eq("id", videoId);
      if (error) throw error;
      toast({ title: "Vídeo removido da categoria." });
      fetchAll();
    } catch (error) {
      console.error("Error unassigning video:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground">Módulos & Categorias</h2>
          <p className="text-muted-foreground">
            Organize treinamentos em módulos e categorias para facilitar o acesso dos colaboradores
          </p>
        </div>
        <Button onClick={() => { resetModuleForm(); setModuleDialogOpen(true); }}>
          <Plus className="h-4 w-4 mr-2" />
          Novo Módulo
        </Button>
      </div>

      {/* Unassigned content warning */}
      {(unassignedVideos.length > 0 || unassignedEbooks.length > 0) && (
        <Card className="border-brand-purple/20 bg-brand-purple/5">
          <CardContent className="p-4">
            <p className="text-sm font-medium text-brand-violet mb-2">
              Conteúdo sem categoria ({unassignedVideos.length} vídeos, {unassignedEbooks.length} materiais)
            </p>
            <div className="flex flex-wrap gap-2">
              {unassignedVideos.map((v) => (
                <Badge key={v.id} variant="outline" className="text-xs bg-white">
                  <Play className="h-3 w-3 mr-1" />
                  {v.title}
                </Badge>
              ))}
              {unassignedEbooks.map((e) => (
                <Badge key={e.id} variant="outline" className="text-xs bg-white">
                  <BookOpen className="h-3 w-3 mr-1" />
                  {e.title}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Modules */}
      {modules.length === 0 ? (
        <Card className="p-12 text-center">
          <Layers className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-heading font-semibold text-lg mb-2">Nenhum módulo criado</h3>
          <p className="text-muted-foreground mb-4">
            Crie módulos para organizar os treinamentos da plataforma.
          </p>
          <Button onClick={() => { resetModuleForm(); setModuleDialogOpen(true); }}>
            <Plus className="h-4 w-4 mr-2" />
            Criar primeiro módulo
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {modules.map((mod) => {
            const counts = getModuleContentCount(mod.id);
            const moduleCats = getModuleCategories(mod.id);

            return (
              <Card key={mod.id} className="overflow-hidden">
                <CardContent className="p-0">
                  {/* Module header */}
                  <div className="flex items-center justify-between p-4 md:p-5 border-b border-border">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Layers className="h-5 w-5 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <h3 className="font-heading font-bold text-foreground truncate">
                            {mod.title}
                          </h3>
                          <Badge variant={mod.is_active ? "default" : "secondary"} className="text-xs flex-shrink-0">
                            {mod.is_active ? "Ativo" : "Inativo"}
                          </Badge>
                        </div>
                        {mod.description && (
                          <p className="text-sm text-muted-foreground truncate">{mod.description}</p>
                        )}
                        <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                          <span>{moduleCats.length} categorias</span>
                          <span>{counts.videos} vídeos</span>
                          <span>{counts.ebooks} materiais</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <Button variant="outline" size="sm" onClick={() => openNewCategoryDialog(mod.id)}>
                        <Plus className="h-3.5 w-3.5 mr-1" />
                        Categoria
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => openEditModuleDialog(mod)}>
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDeleteModule(mod.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>

                  {/* Categories inside module */}
                  {moduleCats.length > 0 && (
                    <div className="p-4 md:p-5 bg-muted/20">
                      <Accordion type="single" collapsible className="space-y-2">
                        {moduleCats.map((cat) => {
                          const catVideos = getCategoryVideos(cat.id);
                          const catEbooks = getCategoryEbooks(cat.id);

                          return (
                            <AccordionItem
                              key={cat.id}
                              value={cat.id}
                              className="bg-card rounded-lg border border-border px-4"
                            >
                              <AccordionTrigger className="hover:no-underline py-3">
                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                  <FolderOpen className="h-4 w-4 text-primary flex-shrink-0" />
                                  <span className="font-medium truncate">{cat.title}</span>
                                  <Badge variant="secondary" className="text-xs flex-shrink-0">
                                    {catVideos.length + catEbooks.length}
                                  </Badge>
                                  {!cat.is_active && (
                                    <Badge variant="outline" className="text-xs flex-shrink-0">Inativa</Badge>
                                  )}
                                </div>
                              </AccordionTrigger>
                              <AccordionContent className="pb-4">
                                <div className="space-y-2 pt-2">
                                  {catVideos.map((v) => (
                                    <div
                                      key={v.id}
                                      className="flex items-center justify-between gap-2 p-2 rounded-lg bg-muted/50"
                                    >
                                      <div className="flex items-center gap-2 min-w-0">
                                        <Play className="h-3.5 w-3.5 text-blue-500 flex-shrink-0" />
                                        <span className="text-sm truncate">{v.title}</span>
                                      </div>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-7 text-xs text-muted-foreground"
                                        onClick={() => handleUnassignVideo(v.id)}
                                      >
                                        Remover
                                      </Button>
                                    </div>
                                  ))}
                                  {catEbooks.map((e) => (
                                    <div
                                      key={e.id}
                                      className="flex items-center gap-2 p-2 rounded-lg bg-muted/50"
                                    >
                                      <BookOpen className="h-3.5 w-3.5 text-brand-blue flex-shrink-0" />
                                      <span className="text-sm truncate">{e.title}</span>
                                    </div>
                                  ))}

                                  {catVideos.length === 0 && catEbooks.length === 0 && (
                                    <p className="text-sm text-muted-foreground text-center py-2">
                                      Nenhum conteúdo nesta categoria.
                                    </p>
                                  )}

                                  {/* Assign unassigned videos */}
                                  {unassignedVideos.length > 0 && (
                                    <div className="pt-2 border-t border-border mt-2">
                                      <p className="text-xs font-medium text-muted-foreground mb-2">
                                        Adicionar vídeo a esta categoria:
                                      </p>
                                      <div className="flex flex-wrap gap-1">
                                        {unassignedVideos.map((v) => (
                                          <Button
                                            key={v.id}
                                            variant="outline"
                                            size="sm"
                                            className="h-7 text-xs"
                                            onClick={() => handleAssignVideo(v.id, cat.id)}
                                          >
                                            <Plus className="h-3 w-3 mr-1" />
                                            {v.title.length > 30 ? v.title.slice(0, 30) + "…" : v.title}
                                          </Button>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>

                                <div className="flex gap-2 pt-3 border-t border-border mt-3">
                                  <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => openEditCategoryDialog(cat)}>
                                    <Edit2 className="h-3 w-3 mr-1" />
                                    Editar
                                  </Button>
                                  <Button variant="ghost" size="sm" className="h-7 text-xs text-destructive" onClick={() => handleDeleteCategory(cat.id)}>
                                    <Trash2 className="h-3 w-3 mr-1" />
                                    Excluir
                                  </Button>
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          );
                        })}
                      </Accordion>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Module Dialog */}
      <Dialog
        open={moduleDialogOpen}
        onOpenChange={(open) => {
          setModuleDialogOpen(open);
          if (!open) resetModuleForm();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingModule ? "Editar Módulo" : "Novo Módulo"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleModuleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="mod-title">Título</Label>
              <Input
                id="mod-title"
                value={moduleForm.title}
                onChange={(e) => setModuleForm({ ...moduleForm, title: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="mod-desc">Descrição</Label>
              <Textarea
                id="mod-desc"
                value={moduleForm.description}
                onChange={(e) => setModuleForm({ ...moduleForm, description: e.target.value })}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="mod-cover">URL da Imagem de Capa</Label>
              <Input
                id="mod-cover"
                type="url"
                value={moduleForm.cover_image}
                onChange={(e) => setModuleForm({ ...moduleForm, cover_image: e.target.value })}
                placeholder="https://..."
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="mod-active">Ativo</Label>
              <Switch
                id="mod-active"
                checked={moduleForm.is_active}
                onCheckedChange={(checked) => setModuleForm({ ...moduleForm, is_active: checked })}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={() => setModuleDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit">{editingModule ? "Salvar" : "Criar"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Category Dialog */}
      <Dialog
        open={categoryDialogOpen}
        onOpenChange={(open) => {
          setCategoryDialogOpen(open);
          if (!open) resetCategoryForm();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingCategory ? "Editar Categoria" : "Nova Categoria"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCategorySubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cat-module">Módulo</Label>
              <Select value={categoryModuleId} onValueChange={setCategoryModuleId}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o módulo" />
                </SelectTrigger>
                <SelectContent>
                  {modules.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="cat-title">Título</Label>
              <Input
                id="cat-title"
                value={categoryForm.title}
                onChange={(e) => setCategoryForm({ ...categoryForm, title: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cat-desc">Descrição</Label>
              <Textarea
                id="cat-desc"
                value={categoryForm.description}
                onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                rows={2}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="cat-active">Ativa</Label>
              <Switch
                id="cat-active"
                checked={categoryForm.is_active}
                onCheckedChange={(checked) => setCategoryForm({ ...categoryForm, is_active: checked })}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={() => setCategoryDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={!categoryModuleId}>
                {editingCategory ? "Salvar" : "Criar"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
