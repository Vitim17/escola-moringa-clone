import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { uploadFile } from "@/lib/storage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ModuleOption {
  id: string;
  title: string;
}

export default function AdminLessonForm() {
  const { lessonId } = useParams();
  const isCreate = lessonId === "novo";
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryModuleId = useMemo(() => new URLSearchParams(location.search).get("moduleId"), [location.search]);

  const [loading, setLoading] = useState(!isCreate);
  const [saving, setSaving] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingMaterial, setUploadingMaterial] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [moduleOptions, setModuleOptions] = useState<ModuleOption[]>([]);
  const [courseContextId, setCourseContextId] = useState<string>("");

  const [form, setForm] = useState({
    module_id: queryModuleId ?? "",
    title: "",
    description: "",
    lesson_type: "video" as "video" | "material",
    video_url: "",
    video_storage_path: "",
    material_url: "",
    material_storage_path: "",
    thumbnail_url: "",
    thumbnail_storage_path: "",
    duration_seconds: "",
    display_order: "0",
    is_active: true,
  });

  useEffect(() => {
    const fetchModules = async () => {
      const { data } = await supabase.from("modules").select("id, title").order("title");
      setModuleOptions((data as ModuleOption[] | null) ?? []);
    };
    void fetchModules();
  }, []);

  useEffect(() => {
    const fetchLesson = async () => {
      if (isCreate || !lessonId) return;
      const { data } = await supabase.from("lessons").select("*").eq("id", lessonId).maybeSingle();
      if (data) {
        const { data: moduleData } = await supabase.from("modules").select("course_id").eq("id", data.module_id).maybeSingle();
        setCourseContextId(moduleData?.course_id ?? "");
        setForm({
          module_id: data.module_id ?? "",
          title: data.title ?? "",
          description: data.description ?? "",
          lesson_type: data.lesson_type ?? "video",
          video_url: data.video_url ?? "",
          video_storage_path: data.video_storage_path ?? "",
          material_url: data.material_url ?? "",
          material_storage_path: data.material_storage_path ?? "",
          thumbnail_url: data.thumbnail_url ?? "",
          thumbnail_storage_path: data.thumbnail_storage_path ?? "",
          duration_seconds: data.duration_seconds ? String(data.duration_seconds) : "",
          display_order: String(data.display_order ?? 0),
          is_active: data.is_active ?? true,
        });
      }
      setLoading(false);
    };
    void fetchLesson();
  }, [isCreate, lessonId]);

  useEffect(() => {
    const resolveCourseFromQueryModule = async () => {
      if (!queryModuleId) return;
      const { data } = await supabase.from("modules").select("course_id").eq("id", queryModuleId).maybeSingle();
      setCourseContextId(data?.course_id ?? "");
    };
    void resolveCourseFromQueryModule();
  }, [queryModuleId]);

  const handleUploadVideo = async (file: File) => {
    if (!form.module_id) {
      toast({ title: "Selecione um módulo antes do upload", variant: "destructive" });
      return;
    }
    setUploadingVideo(true);
    const path = `${user?.id ?? "admin"}/module-${form.module_id}/lesson-${lessonId ?? "novo"}/video-${Date.now()}-${file.name}`;
    const result = await uploadFile(file, "lesson-videos", path);
    if (result.error) {
      toast({ title: "Erro no upload de vídeo", description: result.error, variant: "destructive" });
    } else {
      setForm((prev) => ({
        ...prev,
        video_url: result.url,
        video_storage_path: result.path,
      }));
      toast({ title: "Vídeo enviado" });
    }
    setUploadingVideo(false);
  };

  const handleUploadMaterial = async (file: File) => {
    if (!form.module_id) {
      toast({ title: "Selecione um módulo antes do upload", variant: "destructive" });
      return;
    }
    setUploadingMaterial(true);
    const path = `${user?.id ?? "admin"}/module-${form.module_id}/lesson-${lessonId ?? "novo"}/material-${Date.now()}-${file.name}`;
    const result = await uploadFile(file, "lesson-materials", path);
    if (result.error) {
      toast({ title: "Erro no upload de material", description: result.error, variant: "destructive" });
    } else {
      setForm((prev) => ({
        ...prev,
        material_url: result.url,
        material_storage_path: result.path,
      }));
      toast({ title: "Material enviado" });
    }
    setUploadingMaterial(false);
  };

  const handleUploadThumb = async (file: File) => {
    if (!form.module_id) {
      toast({ title: "Selecione um módulo antes do upload", variant: "destructive" });
      return;
    }
    setUploadingThumb(true);
    const path = `${user?.id ?? "admin"}/module-${form.module_id}/lesson-${lessonId ?? "novo"}/thumb-${Date.now()}-${file.name}`;
    const result = await uploadFile(file, "course-thumbnails", path);
    if (result.error) {
      toast({ title: "Erro no upload de thumbnail", description: result.error, variant: "destructive" });
    } else {
      setForm((prev) => ({
        ...prev,
        thumbnail_url: result.url,
        thumbnail_storage_path: result.path,
      }));
      toast({ title: "Thumbnail enviada" });
    }
    setUploadingThumb(false);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.module_id) {
      toast({ title: "Selecione um módulo", variant: "destructive" });
      return;
    }

    setSaving(true);
    const payload = {
      module_id: form.module_id,
      title: form.title,
      description: form.description || null,
      lesson_type: form.lesson_type,
      video_url: form.lesson_type === "video" ? (form.video_url || null) : null,
      video_storage_path: form.lesson_type === "video" ? (form.video_storage_path || null) : null,
      material_url: form.lesson_type === "material" ? (form.material_url || null) : null,
      material_storage_path: form.lesson_type === "material" ? (form.material_storage_path || null) : null,
      thumbnail_url: form.thumbnail_url || null,
      thumbnail_storage_path: form.thumbnail_storage_path || null,
      duration_seconds: form.duration_seconds ? Number(form.duration_seconds) : 0,
      display_order: Number(form.display_order) || 0,
      is_active: form.is_active,
      created_by: user?.id ?? null,
    };

    if (form.lesson_type === "video" && !payload.video_url && !payload.video_storage_path) {
      toast({ title: "Informe vídeo por upload ou URL", variant: "destructive" });
      setSaving(false);
      return;
    }
    if (form.lesson_type === "material" && !payload.material_url && !payload.material_storage_path) {
      toast({ title: "Informe material por upload (PDF)", variant: "destructive" });
      setSaving(false);
      return;
    }

    const req = isCreate
      ? supabase.from("lessons").insert(payload)
      : supabase.from("lessons").update(payload).eq("id", lessonId!);

    const { error } = await req;
    setSaving(false);

    if (error) {
      toast({ title: "Erro ao salvar aula", description: error.message, variant: "destructive" });
      return;
    }

    toast({ title: isCreate ? "Aula criada" : "Aula atualizada" });
    const { data: modRow } = await supabase.from("modules").select("course_id").eq("id", form.module_id).maybeSingle();
    if (modRow?.course_id) {
      navigate(`/admin/cursos/${modRow.course_id}/conteudo`);
      return;
    }
    navigate(`/admin/modulos/${form.module_id}/aulas`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="mb-3 flex flex-wrap gap-2">
          <Button type="button" variant="outline" asChild>
            <Link to="/admin/cursos">Voltar para cursos</Link>
          </Button>
          {courseContextId ? (
            <>
              <Button type="button" variant="outline" asChild>
                <Link to={`/admin/cursos/${courseContextId}/conteudo`}>Continuar configuração do curso</Link>
              </Button>
              <Button type="button" asChild>
                <Link to={`/escola/curso/${courseContextId}`}>Ver como aluno</Link>
              </Button>
            </>
          ) : null}
        </div>
        <h2 className="font-heading text-2xl font-bold text-foreground">
          {isCreate ? "Nova aula" : "Editar aula"}
        </h2>
        <p className="text-muted-foreground">Configure vídeo ou material da aula</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Dados da aula</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label>Módulo</Label>
              <Select value={form.module_id} onValueChange={(value) => setForm((prev) => ({ ...prev, module_id: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um módulo" />
                </SelectTrigger>
                <SelectContent>
                  {moduleOptions.map((mod) => (
                    <SelectItem key={mod.id} value={mod.id}>
                      {mod.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="title">Título</Label>
              <Input id="title" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descrição</Label>
              <Textarea id="description" rows={3} value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
            </div>

            <div className="space-y-2">
              <Label>Tipo de aula</Label>
              <Select value={form.lesson_type} onValueChange={(value: "video" | "material") => setForm((p) => ({ ...p, lesson_type: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="video">Vídeo</SelectItem>
                  <SelectItem value="material">Material (PDF)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {form.lesson_type === "video" ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="video-upload">Upload de vídeo</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="video-upload"
                      type="file"
                      accept=".mp4,.webm,.mov,video/mp4,video/webm,video/quicktime"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void handleUploadVideo(file);
                      }}
                      disabled={uploadingVideo}
                    />
                    {uploadingVideo ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="video-url">Ou URL externa de vídeo</Label>
                  <Input
                    id="video-url"
                    value={form.video_url}
                    onChange={(e) => setForm((p) => ({ ...p, video_url: e.target.value }))}
                    placeholder="https://..."
                  />
                </div>
              </>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="material-upload">Upload de PDF/material</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="material-upload"
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void handleUploadMaterial(file);
                    }}
                    disabled={uploadingMaterial}
                  />
                  {uploadingMaterial ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="thumb">Thumbnail da aula (opcional)</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="thumb"
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleUploadThumb(file);
                  }}
                  disabled={uploadingThumb}
                />
                {uploadingThumb ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="duration">Duração (segundos)</Label>
                <Input
                  id="duration"
                  type="number"
                  value={form.duration_seconds}
                  onChange={(e) => setForm((p) => ({ ...p, duration_seconds: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="order">Ordem</Label>
                <Input
                  id="order"
                  type="number"
                  value={form.display_order}
                  onChange={(e) => setForm((p) => ({ ...p, display_order: e.target.value }))}
                />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border p-3">
              <Label htmlFor="active">Aula ativa</Label>
              <Switch id="active" checked={form.is_active} onCheckedChange={(checked) => setForm((p) => ({ ...p, is_active: checked }))} />
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" asChild>
                <Link to={form.module_id ? `/admin/modulos/${form.module_id}/aulas` : "/admin/cursos"}>Cancelar</Link>
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Upload className="h-4 w-4 mr-2" />}
                {isCreate ? "Criar aula" : "Salvar aula"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

