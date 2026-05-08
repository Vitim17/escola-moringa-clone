import { useEffect, useState, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import {
  Plus,
  Edit2,
  Trash2,
  Loader2,
  Upload,
  FolderUp,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";
import { uploadFile, deleteFile } from "@/lib/storage";

interface Video {
  id: string;
  title: string;
  description: string | null;
  thumbnail: string | null;
  video_url: string;
  duration_minutes: number | null;
  category_id: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
}

interface Category {
  id: string;
  title: string;
}

interface BulkUploadItem {
  file: File;
  title: string;
  status: "pending" | "uploading" | "done" | "error";
  progress: number;
  error?: string;
  videoUrl?: string;
}

function fileNameToTitle(name: string): string {
  return name
    .replace(/\.[^/.]+$/, "")
    .replace(/[-_]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^./, (c) => c.toUpperCase());
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(0)} KB`;
  if (bytes < 1073741824) return `${(bytes / 1048576).toFixed(0)} MB`;
  return `${(bytes / 1073741824).toFixed(1)} GB`;
}

export default function AdminVideos() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState<Video | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    video_url: "",
    thumbnail: "",
    categoryTitle: "",
    duration_minutes: "",
    display_order: "0",
    is_active: true,
  });

  const [bulkDialogOpen, setBulkDialogOpen] = useState(false);
  const [bulkItems, setBulkItems] = useState<BulkUploadItem[]>([]);
  const [bulkUploading, setBulkUploading] = useState(false);
  const bulkInputRef = useRef<HTMLInputElement>(null);

  const { toast } = useToast();

  const fetchVideos = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("videos")
        .select("*")
        .order("display_order");
      if (error) throw error;
      setVideos(data || []);
    } catch (error) {
      console.error("Error fetching videos:", error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os treinamentos.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("categories")
        .select("id, title")
        .eq("is_active", true)
        .order("title");
      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  }, []);

  useEffect(() => {
    fetchVideos();
    fetchCategories();
  }, [fetchVideos, fetchCategories]);

  const getOrCreateCategoryId = async (categoryTitle: string): Promise<string | null> => {
    const trimmedTitle = categoryTitle.trim();
    if (!trimmedTitle) return null;
    const existing = categories.find(
      (cat) => cat.title.toLowerCase() === trimmedTitle.toLowerCase()
    );
    if (existing) return existing.id;
    const { data, error } = await supabase
      .from("categories")
      .insert({ title: trimmedTitle, is_active: true })
      .select("id, title")
      .single();
    if (error) throw error;
    if (data) {
      setCategories((prev) => [...prev, data]);
      return data.id;
    }
    return null;
  };

  // ─── Single video upload (for edit dialog) ───
  const handleVideoUpload = async (file: File) => {
    if (file.size > 1073741824) {
      toast({ title: "Arquivo muito grande", description: "Máximo 1 GB.", variant: "destructive" });
      return;
    }
    setUploading(true);
    try {
      const result = await uploadFile(file, "videos");
      if (result.error) {
        toast({ title: "Erro no upload", description: result.error, variant: "destructive" });
        return;
      }
      setFormData((prev) => ({ ...prev, video_url: result.url }));
      toast({ title: "Vídeo enviado!" });
    } catch {
      toast({ title: "Erro no upload", description: "Falha ao enviar vídeo.", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const handleThumbnailUpload = async (file: File) => {
    setUploadingThumbnail(true);
    try {
      const result = await uploadFile(file, "covers");
      if (result.error) {
        toast({ title: "Erro no upload", description: result.error, variant: "destructive" });
        return;
      }
      setFormData((prev) => ({ ...prev, thumbnail: result.url }));
      toast({ title: "Thumbnail enviada!" });
    } catch {
      toast({ title: "Erro no upload", description: "Falha ao enviar thumbnail.", variant: "destructive" });
    } finally {
      setUploadingThumbnail(false);
    }
  };

  // ─── Edit / Create single ───
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const categoryId = await getOrCreateCategoryId(formData.categoryTitle);
      const payload = {
        title: formData.title,
        description: formData.description || null,
        video_url: formData.video_url,
        thumbnail: formData.thumbnail || null,
        category_id: categoryId,
        duration_minutes: formData.duration_minutes ? parseInt(formData.duration_minutes) : null,
        display_order: parseInt(formData.display_order) || 0,
        is_active: formData.is_active,
      };

      if (editingVideo) {
        const { error } = await supabase
          .from("videos")
          .update(payload)
          .eq("id", editingVideo.id);
        if (error) throw error;
        toast({ title: "Curso atualizado!" });
      } else {
        const { error } = await supabase.from("videos").insert(payload);
        if (error) throw error;
        toast({ title: "Curso criado!" });
      }

      setEditDialogOpen(false);
      resetForm();
      fetchVideos();
    } catch (error) {
      console.error("Error saving video:", error);
      toast({ title: "Erro", description: "Não foi possível salvar o treinamento.", variant: "destructive" });
    }
  };

  const handleDelete = async (video: Video) => {
    if (!confirm(`Excluir "${video.title}"? As mensagens de progresso dos colaboradores serão perdidas.`)) return;
    try {
      if (video.video_url) {
        const videoPath = video.video_url.split("/").slice(-2).join("/");
        if (videoPath.includes("/")) await deleteFile("videos", videoPath);
      }
      if (video.thumbnail) {
        const thumbPath = video.thumbnail.split("/").slice(-2).join("/");
        if (thumbPath.includes("/")) await deleteFile("covers", thumbPath);
      }
      const { error } = await supabase.from("videos").delete().eq("id", video.id);
      if (error) throw error;
      toast({ title: "Curso excluído!" });
      fetchVideos();
    } catch (error) {
      console.error("Error deleting video:", error);
      toast({ title: "Erro", description: "Não foi possível excluir.", variant: "destructive" });
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      video_url: "",
      thumbnail: "",
      categoryTitle: "",
      duration_minutes: "",
      display_order: "0",
      is_active: true,
    });
    setEditingVideo(null);
  };

  const openEditDialog = (video: Video) => {
    setEditingVideo(video);
    setFormData({
      title: video.title,
      description: video.description || "",
      video_url: video.video_url,
      thumbnail: video.thumbnail || "",
      categoryTitle: categories.find((cat) => cat.id === video.category_id)?.title || "",
      duration_minutes: video.duration_minutes?.toString() || "",
      display_order: video.display_order.toString(),
      is_active: video.is_active,
    });
    setEditDialogOpen(true);
  };

  const openNewDialog = () => {
    resetForm();
    setEditDialogOpen(true);
  };

  // ─── Bulk Upload ───
  const handleBulkFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const items: BulkUploadItem[] = files
      .filter((f) => f.type.startsWith("video/") || /\.(mp4|mov|mkv|avi|webm|flv)$/i.test(f.name))
      .map((f) => ({
        file: f,
        title: fileNameToTitle(f.name),
        status: "pending" as const,
        progress: 0,
      }));

    if (items.length === 0) {
      toast({ title: "Nenhum vídeo selecionado", description: "Selecione arquivos de vídeo.", variant: "destructive" });
      return;
    }

    const tooLarge = items.filter((i) => i.file.size > 1073741824);
    if (tooLarge.length > 0) {
      toast({
        title: "Arquivos muito grandes",
        description: `${tooLarge.length} arquivo(s) excedem 1 GB e serão ignorados.`,
        variant: "destructive",
      });
    }

    setBulkItems(items.filter((i) => i.file.size <= 1073741824));
    setBulkDialogOpen(true);
    e.target.value = "";
  };

  const updateBulkItem = (index: number, updates: Partial<BulkUploadItem>) => {
    setBulkItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...updates } : item))
    );
  };

  const removeBulkItem = (index: number) => {
    setBulkItems((prev) => prev.filter((_, i) => i !== index));
  };

  const startBulkUpload = async () => {
    setBulkUploading(true);

    for (let i = 0; i < bulkItems.length; i++) {
      const item = bulkItems[i];
      if (item.status === "done") continue;

      updateBulkItem(i, { status: "uploading", progress: 10 });

      try {
        const result = await uploadFile(item.file, "videos", undefined, (pct) => {
          updateBulkItem(i, { progress: Math.round(pct * 0.9) });
        });
        if (result.error) throw new Error(result.error);

        updateBulkItem(i, { progress: 95 });

        const { error } = await supabase.from("videos").insert({
          title: item.title,
          video_url: result.url,
          is_active: true,
          display_order: videos.length + i,
        });
        if (error) throw error;

        updateBulkItem(i, { status: "done", progress: 100, videoUrl: result.url });
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Erro desconhecido";
        updateBulkItem(i, { status: "error", progress: 0, error: msg });
      }
    }

    setBulkUploading(false);
    fetchVideos();
    toast({
      title: "Upload em lote concluído",
      description: "Agora você pode editar título, categoria e thumbnail de cada vídeo na tabela.",
    });
  };

  const bulkDoneCount = bulkItems.filter((i) => i.status === "done").length;
  const bulkErrorCount = bulkItems.filter((i) => i.status === "error").length;
  const bulkAllDone = bulkItems.length > 0 && bulkDoneCount + bulkErrorCount === bulkItems.length;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="border-brand-blue/20 bg-brand-blue/5">
        <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-medium text-foreground">Fluxo recomendado atualizado</p>
            <p className="text-sm text-muted-foreground">
              As aulas em vídeo agora fazem parte de Cursos &gt; Módulos &gt; Aulas.
            </p>
          </div>
          <Button asChild>
            <Link to="/admin/cursos">Ir para Cursos</Link>
          </Button>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground">Gestão de Treinamentos</h2>
          <p className="text-muted-foreground">Gerencie aulas e treinamentos em vídeo da plataforma</p>
        </div>
        <div className="flex gap-2">
          <input
            ref={bulkInputRef}
            type="file"
            accept="video/*,.mp4,.mov,.mkv,.avi,.webm,.flv"
            multiple
            className="hidden"
            onChange={handleBulkFilesSelected}
          />
          <Button variant="outline" onClick={() => bulkInputRef.current?.click()}>
            <FolderUp className="h-4 w-4 mr-2" />
            Upload em Lote
          </Button>
          <Button onClick={openNewDialog}>
            <Plus className="h-4 w-4 mr-2" />
            Novo Curso
          </Button>
        </div>
      </div>

      {/* Edit / New Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto overflow-x-hidden">
          <DialogHeader>
            <DialogTitle>{editingVideo ? "Editar Curso" : "Novo Curso"}</DialogTitle>
            <DialogDescription>
              {editingVideo
                ? "Edite as informações do treinamento. Apenas título e vídeo são obrigatórios."
                : "Preencha as informações. Apenas título e vídeo são obrigatórios."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Título *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descrição</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Categoria</Label>
              <Input
                id="category"
                list="categories-list"
                placeholder="Digite ou escolha a categoria"
                value={formData.categoryTitle}
                onChange={(e) => setFormData((prev) => ({ ...prev, categoryTitle: e.target.value }))}
              />
              <datalist id="categories-list">
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.title} />
                ))}
              </datalist>
            </div>

            <div className="space-y-2">
              <Label htmlFor="video_file">Arquivo do treinamento (vídeo) {!editingVideo && "*"}</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="video_file"
                  type="file"
                  accept="video/*,.mp4,.mov,.mkv,.avi,.webm,.flv"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (!formData.title) {
                        setFormData((prev) => ({ ...prev, title: fileNameToTitle(file.name) }));
                      }
                      handleVideoUpload(file);
                    }
                  }}
                  disabled={uploading}
                />
                {uploading && <Loader2 className="h-4 w-4 animate-spin" />}
              </div>
              <p className="text-xs text-muted-foreground">Até 1 GB — .mp4, .mov, .mkv, .avi, .webm</p>
              {formData.video_url && (
                <p className="text-xs text-brand-blue flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" /> Vídeo enviado
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="thumbnail_file">Thumbnail (opcional)</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="thumbnail_file"
                  type="file"
                  accept="image/*,.jpg,.jpeg,.png,.webp,.gif,.bmp,.svg,.tif,.tiff,.avif,.heic,.heif"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleThumbnailUpload(file);
                  }}
                  disabled={uploadingThumbnail}
                />
                {uploadingThumbnail && <Loader2 className="h-4 w-4 animate-spin" />}
              </div>
              <p className="text-xs text-muted-foreground">
                Aceita qualquer formato de imagem compatível com o navegador.
              </p>
              {formData.thumbnail && (
                <img src={formData.thumbnail} alt="Thumbnail" className="h-20 w-auto rounded mt-1" />
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="duration_minutes">Duração (min)</Label>
                <Input
                  id="duration_minutes"
                  type="number"
                  value={formData.duration_minutes}
                  onChange={(e) => setFormData((prev) => ({ ...prev, duration_minutes: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="display_order">Ordem</Label>
                <Input
                  id="display_order"
                  type="number"
                  value={formData.display_order}
                  onChange={(e) => setFormData((prev) => ({ ...prev, display_order: e.target.value }))}
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, is_active: checked }))}
              />
              <Label htmlFor="is_active">Ativo</Label>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => { setEditDialogOpen(false); resetForm(); }}>
                Cancelar
              </Button>
              <Button type="submit" disabled={!formData.title || !formData.video_url || uploading}>
                {editingVideo ? "Atualizar" : "Criar"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Bulk Upload Dialog */}
      <Dialog open={bulkDialogOpen} onOpenChange={(open) => { if (!bulkUploading) setBulkDialogOpen(open); }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Upload em Lote</DialogTitle>
            <DialogDescription>
              {bulkItems.length} vídeo(s) selecionado(s). Edite os nomes antes de enviar. Após o upload, você pode editar categoria, thumbnail e descrição na tabela.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
            {bulkItems.map((item, i) => (
              <Card key={i} className={`border ${item.status === "done" ? "border-brand-blue/20 bg-brand-blue/5" : item.status === "error" ? "border-red-200 bg-red-50/50" : ""}`}>
                <CardContent className="p-3">
                  <div className="flex items-start gap-3">
                    <div className="flex-1 min-w-0 space-y-2">
                      <Input
                        value={item.title}
                        onChange={(e) => updateBulkItem(i, { title: e.target.value })}
                        disabled={item.status === "uploading" || item.status === "done"}
                        className="font-medium"
                        placeholder="Título do vídeo"
                      />
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span>{item.file.name}</span>
                        <span>{formatBytes(item.file.size)}</span>
                        {item.status === "done" && (
                          <span className="text-brand-blue flex items-center gap-1">
                            <CheckCircle2 className="h-3 w-3" /> Enviado
                          </span>
                        )}
                        {item.status === "error" && (
                          <span className="text-red-600 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" /> {item.error}
                          </span>
                        )}
                      </div>
                      {item.status === "uploading" && (
                        <Progress value={item.progress} className="h-1.5" />
                      )}
                    </div>
                    {item.status !== "uploading" && item.status !== "done" && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 flex-shrink-0 text-muted-foreground"
                        onClick={() => removeBulkItem(i)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {bulkItems.length > 0 && (
            <div className="flex items-center justify-between pt-2 border-t">
              <p className="text-sm text-muted-foreground">
                {bulkDoneCount}/{bulkItems.length} enviados
                {bulkErrorCount > 0 && <span className="text-red-500 ml-1">({bulkErrorCount} com erro)</span>}
              </p>
              <div className="flex gap-2">
                {!bulkUploading && (
                  <Button variant="outline" onClick={() => { setBulkDialogOpen(false); setBulkItems([]); }}>
                    {bulkAllDone ? "Fechar" : "Cancelar"}
                  </Button>
                )}
                {!bulkAllDone && (
                  <Button onClick={startBulkUpload} disabled={bulkUploading || bulkItems.length === 0}>
                    {bulkUploading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Enviando…
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4 mr-2" />
                        Enviar {bulkItems.filter((i) => i.status !== "done").length} vídeo(s)
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Videos Table */}
      <div className="border rounded-lg overflow-x-auto">
        <Table className="min-w-[700px]">
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">Thumb</TableHead>
              <TableHead>Título</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead className="w-24">Duração</TableHead>
              <TableHead className="w-20">Ordem</TableHead>
              <TableHead className="w-20">Status</TableHead>
              <TableHead className="text-right w-24">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {videos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                  <Upload className="h-10 w-10 mx-auto mb-3 text-muted-foreground/40" />
                  <p className="font-medium">Nenhum treinamento cadastrado</p>
                  <p className="text-sm mt-1">
                    Use "Novo Curso" ou "Upload em Lote" para começar.
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              videos.map((video) => {
                const category = categories.find((c) => c.id === video.category_id);
                return (
                  <TableRow key={video.id}>
                    <TableCell>
                      {video.thumbnail ? (
                        <img
                          src={video.thumbnail}
                          alt={video.title}
                          className="h-10 w-16 object-cover rounded"
                        />
                      ) : (
                        <div className="h-10 w-16 bg-muted rounded flex items-center justify-center">
                          <Upload className="h-4 w-4 text-muted-foreground" />
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <p className="font-medium truncate max-w-[250px]">{video.title}</p>
                      {video.description && (
                        <p className="text-xs text-muted-foreground truncate max-w-[250px]">{video.description}</p>
                      )}
                    </TableCell>
                    <TableCell className="text-sm">{category?.title || "—"}</TableCell>
                    <TableCell className="text-sm">
                      {video.duration_minutes ? `${video.duration_minutes} min` : "—"}
                    </TableCell>
                    <TableCell className="text-sm">{video.display_order}</TableCell>
                    <TableCell>
                      <Badge variant={video.is_active ? "default" : "secondary"} className="text-xs">
                        {video.is_active ? "Ativo" : "Inativo"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEditDialog(video)} className="h-8 w-8 p-0">
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(video)} className="h-8 w-8 p-0">
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
