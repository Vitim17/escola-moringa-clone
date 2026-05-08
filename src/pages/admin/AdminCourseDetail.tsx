import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { uploadFile, resolveMediaUrl } from "@/lib/storage";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Loader2,
  Pencil,
  Plus,
  Eye,
  ChevronRight,
  Trash2,
  PlayCircle,
  FileText,
  ExternalLink,
  Bookmark,
} from "lucide-react";
import { EmptyState } from "@/components/ds";
import { useToast } from "@/hooks/use-toast";

interface CourseData {
  id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  thumbnail_storage_path?: string | null;
  is_active: boolean;
}

interface ModuleRow {
  id: string;
  title: string;
  description: string | null;
  display_order: number | null;
  is_active: boolean;
}

interface LessonRow {
  id: string;
  module_id: string;
  title: string;
  description: string | null;
  lesson_type: "video" | "material";
  video_url: string | null;
  video_storage_path: string | null;
  material_url: string | null;
  material_storage_path: string | null;
  display_order: number;
  is_active: boolean;
}

export default function AdminCourseDetail() {
  const { courseId } = useParams();
  const { toast } = useToast();
  const { user } = useAuth();
  const [course, setCourse] = useState<CourseData | null>(null);
  const [courseThumbDisplay, setCourseThumbDisplay] = useState<string | null>(null);
  const [modules, setModules] = useState<ModuleRow[]>([]);
  const [lessons, setLessons] = useState<LessonRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingModule, setSavingModule] = useState(false);
  const [savingLessonForModule, setSavingLessonForModule] = useState<string | null>(null);
  const [openLessonModuleId, setOpenLessonModuleId] = useState<string | null>(null);
  const [uploadingMedia, setUploadingMedia] = useState(false);

  const [moduleForm, setModuleForm] = useState({
    title: "",
    description: "",
    display_order: "0",
    is_active: true,
  });
  const [lessonForm, setLessonForm] = useState({
    title: "",
    description: "",
    lesson_type: "video" as "video" | "material",
    video_url: "",
    video_storage_path: "",
    material_url: "",
    material_storage_path: "",
    thumbnail_url: "",
    thumbnail_storage_path: "",
    display_order: "0",
    duration_seconds: "",
    is_active: true,
  });

  const fetchData = async () => {
    if (!courseId) return;
    setLoading(true);
    const [courseRes, modRes] = await Promise.all([
      supabase.from("courses").select("*").eq("id", courseId).maybeSingle(),
      supabase.from("modules").select("id,title,description,display_order,is_active").eq("course_id", courseId).order("display_order"),
    ]);
    const rawCourse = courseRes.data as CourseData | null;
    if (rawCourse) {
      const thumb = await resolveMediaUrl(
        "course-thumbnails",
        rawCourse.thumbnail_url,
        rawCourse.thumbnail_storage_path ?? null
      );
      setCourseThumbDisplay(thumb);
      setCourse(rawCourse);
    } else {
      setCourse(null);
      setCourseThumbDisplay(null);
    }

    const moduleRows = (modRes.data as ModuleRow[] | null) ?? [];
    const moduleIds = moduleRows.map((item) => item.id);

    let lessonRows: LessonRow[] = [];
    if (moduleIds.length > 0) {
      const { data: lessonRes } = await supabase
        .from("lessons")
        .select(
          "id,module_id,title,description,lesson_type,video_url,video_storage_path,material_url,material_storage_path,display_order,is_active"
        )
        .in("module_id", moduleIds)
        .order("display_order");
      lessonRows = (lessonRes as LessonRow[] | null) ?? [];
    }

    setModules(moduleRows);
    setLessons(lessonRows);
    setLoading(false);
  };

  useEffect(() => {
    void fetchData();
  }, [courseId]);

  const groupedLessons = useMemo(() => {
    const map = new Map<string, LessonRow[]>();
    modules.forEach((module) => {
      map.set(module.id, lessons.filter((lesson) => lesson.module_id === module.id));
    });
    return map;
  }, [modules, lessons]);

  const createModule = async (event: FormEvent) => {
    event.preventDefault();
    if (!courseId) return;
    const title = moduleForm.title.trim();
    if (!title) {
      toast({ title: "Informe o título do módulo", variant: "destructive" });
      return;
    }
    setSavingModule(true);
    const { error } = await supabase.from("modules").insert({
      course_id: courseId,
      title,
      description: moduleForm.description.trim() || null,
      display_order: Number(moduleForm.display_order) || 0,
      is_active: moduleForm.is_active,
    });
    setSavingModule(false);
    if (error) {
      toast({ title: "Erro ao criar módulo", description: error.message, variant: "destructive" });
      return;
    }
    setModuleForm({ title: "", description: "", display_order: "0", is_active: true });
    toast({ title: "Módulo criado com sucesso" });
    void fetchData();
  };

  const createLesson = async (moduleId: string) => {
    const title = lessonForm.title.trim();
    if (!title) {
      toast({
        title: "Informe o título da aula",
        description: "O título é obrigatório para salvar no banco de dados.",
        variant: "destructive",
      });
      return;
    }

    if (lessonForm.lesson_type === "video") {
      const hasVideo =
        Boolean(lessonForm.video_url?.trim()) || Boolean(lessonForm.video_storage_path?.trim());
      if (!hasVideo) {
        toast({
          title: "Vídeo obrigatório",
          description: "Faça o upload de um arquivo ou informe uma URL externa de vídeo.",
          variant: "destructive",
        });
        return;
      }
    } else {
      const hasMaterial =
        Boolean(lessonForm.material_url?.trim()) || Boolean(lessonForm.material_storage_path?.trim());
      if (!hasMaterial) {
        toast({
          title: "Material obrigatório",
          description: "Faça o upload do PDF ou informe o material.",
          variant: "destructive",
        });
        return;
      }
    }

    setSavingLessonForModule(moduleId);
    const payload = {
      module_id: moduleId,
      title,
      description: lessonForm.description.trim() || null,
      lesson_type: lessonForm.lesson_type,
      video_url: lessonForm.lesson_type === "video" ? lessonForm.video_url?.trim() || null : null,
      video_storage_path: lessonForm.lesson_type === "video" ? lessonForm.video_storage_path?.trim() || null : null,
      material_url: lessonForm.lesson_type === "material" ? lessonForm.material_url?.trim() || null : null,
      material_storage_path:
        lessonForm.lesson_type === "material" ? lessonForm.material_storage_path?.trim() || null : null,
      thumbnail_url: lessonForm.thumbnail_url?.trim() || null,
      thumbnail_storage_path: lessonForm.thumbnail_storage_path?.trim() || null,
      display_order: Number(lessonForm.display_order) || 0,
      duration_seconds: lessonForm.duration_seconds ? Number(lessonForm.duration_seconds) : 0,
      is_active: lessonForm.is_active,
      created_by: user?.id ?? null,
    };

    const { error } = await supabase.from("lessons").insert(payload);
    setSavingLessonForModule(null);

    if (error) {
      toast({ title: "Erro ao criar aula", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Aula criada com sucesso" });
    setLessonForm({
      title: "",
      description: "",
      lesson_type: "video",
      video_url: "",
      video_storage_path: "",
      material_url: "",
      material_storage_path: "",
      thumbnail_url: "",
      thumbnail_storage_path: "",
      display_order: "0",
      duration_seconds: "",
      is_active: true,
    });
    setOpenLessonModuleId(null);
    void fetchData();
  };

  const deleteModule = async (moduleId: string) => {
    if (!confirm("Excluir módulo? As aulas vinculadas serão removidas.")) return;
    const { error } = await supabase.from("modules").delete().eq("id", moduleId);
    if (error) {
      toast({ title: "Erro ao excluir módulo", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Módulo excluído" });
    void fetchData();
  };

  const deleteLesson = async (lessonId: string) => {
    if (!confirm("Excluir esta aula/material?")) return;
    const { error } = await supabase.from("lessons").delete().eq("id", lessonId);
    if (error) {
      toast({ title: "Erro ao excluir aula", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Aula excluída" });
    void fetchData();
  };

  const uploadLessonMedia = async (file: File, type: "video" | "material" | "thumb", moduleId: string) => {
    const uid = user?.id ?? "anonymous";
    const bucket = type === "video" ? "lesson-videos" : type === "material" ? "lesson-materials" : "course-thumbnails";
    const path = `${uid}/module-${moduleId}/lesson-${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
    setUploadingMedia(true);
    const result = await uploadFile(file, bucket, path);
    setUploadingMedia(false);
    if (result.error) {
      toast({ title: "Erro no upload", description: result.error, variant: "destructive" });
      return;
    }
    setLessonForm((prev) => ({
      ...prev,
      ...(type === "video" ? { video_url: result.url, video_storage_path: result.path } : {}),
      ...(type === "material" ? { material_url: result.url, material_storage_path: result.path } : {}),
      ...(type === "thumb" ? { thumbnail_url: result.url, thumbnail_storage_path: result.path } : {}),
    }));
    toast({ title: "Upload concluído", description: "Não esqueça de clicar em \"Salvar aula\" para registrar no curso." });
  };

  const hasCourseThumbnail = Boolean(course?.thumbnail_url?.trim()) || Boolean(course?.thumbnail_storage_path?.trim());

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!course) {
    return <p className="text-muted-foreground">Curso não encontrado.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <Link to="/admin" className="hover:underline">
          Admin
        </Link>
        <ChevronRight className="h-4 w-4 shrink-0" />
        <Link to="/admin/cursos" className="hover:underline">
          Cursos
        </Link>
        <ChevronRight className="h-4 w-4 shrink-0" />
        <span className="max-w-[200px] truncate">{course.title}</span>
        <ChevronRight className="h-4 w-4 shrink-0" />
        <span className="font-medium text-foreground">Conteúdo</span>
      </div>

      <Card>
        <CardContent className="space-y-4 p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="h-20 w-28 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-muted">
                {courseThumbDisplay ? (
                  <img src={courseThumbDisplay} alt={course.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-blue/15 to-brand-purple/10 text-[10px] text-muted-foreground">
                    Sem capa
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <h2 className="font-heading text-2xl font-bold">{course.title}</h2>
                <p className="text-muted-foreground">{course.description || "Sem descrição."}</p>
                <Badge className="mt-2" variant={course.is_active ? "default" : "secondary"}>
                  {course.is_active ? "Ativo" : "Inativo"}
                </Badge>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline">
                <Link to="/admin/cursos">Voltar para cursos</Link>
              </Button>
              <Button asChild variant="outline">
                <Link to={`/admin/cursos/novo?edit=${course.id}`}>
                  <Pencil className="mr-2 h-4 w-4" />
                  Editar curso
                </Link>
              </Button>
              <Button asChild className="bg-gradient-accent">
                <Link to={`/escola/curso/${course.id}`}>
                  <Eye className="mr-2 h-4 w-4" />
                  Ver como aluno
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 space-y-0">
          <CardTitle className="text-base">Passo 1: Dados do curso</CardTitle>
          <Button asChild variant="outline" size="sm">
            <Link to={`/admin/cursos/novo?edit=${course.id}`}>
              <Pencil className="mr-2 h-3 w-3" />
              Editar dados
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>{course.title?.trim() ? "✓ Título preenchido" : "○ Título pendente"}</p>
          <p>{course.description?.trim() ? "✓ Descrição preenchida" : "○ Descrição pendente (recomendado)"}</p>
          <p>{hasCourseThumbnail ? "✓ Thumbnail configurada" : "○ Thumbnail pendente"}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 space-y-0">
          <CardTitle className="text-base">Passo 2: Módulos</CardTitle>
          {courseId ? (
            <Button asChild variant="ghost" size="sm">
              <Link to={`/admin/cursos/${courseId}/modulos`}>
                <Bookmark className="mr-2 h-4 w-4" />
                Lista completa de módulos
              </Link>
            </Button>
          ) : null}
        </CardHeader>
        <CardContent>
          <form className="mb-6 grid gap-3 md:grid-cols-2" onSubmit={createModule}>
            <div className="space-y-2 md:col-span-2">
              <Label>Título do módulo</Label>
              <Input
                value={moduleForm.title}
                onChange={(e) => setModuleForm((prev) => ({ ...prev, title: e.target.value }))}
                required
                placeholder="Ex.: Fundamentos"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>Descrição</Label>
              <Textarea
                value={moduleForm.description}
                onChange={(e) => setModuleForm((prev) => ({ ...prev, description: e.target.value }))}
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label>Ordem</Label>
              <Input
                type="number"
                value={moduleForm.display_order}
                onChange={(e) => setModuleForm((prev) => ({ ...prev, display_order: e.target.value }))}
              />
            </div>
            <div className="flex items-center justify-between rounded-lg border px-4 py-3">
              <Label htmlFor="mod-active">Ativo</Label>
              <Switch
                id="mod-active"
                checked={moduleForm.is_active}
                onCheckedChange={(value) => setModuleForm((prev) => ({ ...prev, is_active: value }))}
              />
            </div>
            <p className="text-xs text-muted-foreground md:col-span-2">
              Módulos inativos não aparecem para o aluno — verifique se está ativo antes de publicar aulas.
            </p>
            <div className="flex justify-end md:col-span-2">
              <Button type="submit" disabled={savingModule}>
                {savingModule ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
                Adicionar módulo
              </Button>
            </div>
          </form>

          {modules.length === 0 ? (
            <EmptyState
              title="Este curso ainda não tem módulos"
              description="Adicione o primeiro módulo para poder criar aulas e materiais."
            />
          ) : (
            <div className="space-y-4">
              {modules.map((module) => (
                <Card key={module.id}>
                  <CardContent className="space-y-4 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h4 className="font-semibold">{module.title}</h4>
                        <p className="text-sm text-muted-foreground">{module.description || "Sem descrição"}</p>
                        <p className="mt-1 text-xs text-muted-foreground">Ordem: {module.display_order ?? 0}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant={module.is_active ? "default" : "secondary"}>
                          {module.is_active ? "Ativo" : "Inativo"}
                        </Badge>
                        <Button variant="ghost" size="sm" onClick={() => void deleteModule(module.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>

                    <div>
                      <h5 className="mb-2 text-sm font-semibold">Passo 3: Aulas e materiais</h5>
                      {(groupedLessons.get(module.id) ?? []).length === 0 ? (
                        <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
                          Este módulo ainda não tem aulas. Use o botão abaixo para adicionar vídeo ou PDF.
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {(groupedLessons.get(module.id) ?? []).map((lesson) => {
                            const hasFile =
                              lesson.lesson_type === "video"
                                ? Boolean(lesson.video_url || lesson.video_storage_path)
                                : Boolean(lesson.material_url || lesson.material_storage_path);
                            return (
                              <div
                                key={lesson.id}
                                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3"
                              >
                                <div>
                                  <p className="font-medium">{lesson.title}</p>
                                  <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                    {lesson.lesson_type === "video" ? (
                                      <PlayCircle className="h-3.5 w-3.5" />
                                    ) : (
                                      <FileText className="h-3.5 w-3.5" />
                                    )}
                                    {lesson.lesson_type === "video" ? "Vídeo" : "Material/PDF"} •{" "}
                                    {lesson.is_active ? "Ativa" : "Inativa"} •{" "}
                                    {hasFile ? "Arquivo/URL configurados" : "Sem arquivo"}
                                  </p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  <Button asChild variant="outline" size="sm">
                                    <Link to={`/admin/aulas/${lesson.id}`}>
                                      <ExternalLink className="mr-1 h-3 w-3" />
                                      Editar
                                    </Link>
                                  </Button>
                                  <Button asChild variant="outline" size="sm">
                                    <Link to={`/escola/aula/${lesson.id}`} target="_blank" rel="noreferrer">
                                      Pré-visualizar
                                    </Link>
                                  </Button>
                                  <Button variant="ghost" size="sm" onClick={() => void deleteLesson(lesson.id)}>
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                  </Button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <Button
                      className="w-full"
                      variant="outline"
                      onClick={() => setOpenLessonModuleId(openLessonModuleId === module.id ? null : module.id)}
                    >
                      + Adicionar aula ou material
                    </Button>

                    {openLessonModuleId === module.id ? (
                      <div className="space-y-3 rounded-xl border bg-muted/20 p-4">
                        <div className="space-y-2">
                          <Label>Título da aula *</Label>
                          <Input
                            value={lessonForm.title}
                            onChange={(e) => setLessonForm((prev) => ({ ...prev, title: e.target.value }))}
                            placeholder="Obrigatório para salvar"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Descrição</Label>
                          <Textarea
                            value={lessonForm.description}
                            onChange={(e) => setLessonForm((prev) => ({ ...prev, description: e.target.value }))}
                            rows={2}
                          />
                        </div>
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                          <div className="space-y-2">
                            <Label>Tipo</Label>
                            <select
                              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                              value={lessonForm.lesson_type}
                              onChange={(e) =>
                                setLessonForm((prev) => ({ ...prev, lesson_type: e.target.value as "video" | "material" }))
                              }
                            >
                              <option value="video">Vídeo</option>
                              <option value="material">Material / PDF</option>
                            </select>
                          </div>
                          <div className="space-y-2">
                            <Label>Ordem</Label>
                            <Input
                              type="number"
                              value={lessonForm.display_order}
                              onChange={(e) => setLessonForm((prev) => ({ ...prev, display_order: e.target.value }))}
                            />
                          </div>
                        </div>
                        {lessonForm.lesson_type === "video" ? (
                          <>
                            <div className="space-y-2">
                              <Label>Upload de vídeo</Label>
                              <div className="flex items-center gap-2">
                                <Input
                                  type="file"
                                  accept=".mp4,.webm,.mov,video/mp4,video/webm,video/quicktime"
                                  disabled={uploadingMedia}
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) void uploadLessonMedia(file, "video", module.id);
                                  }}
                                />
                                {uploadingMedia ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                              </div>
                              {lessonForm.video_storage_path ? (
                                <p className="text-xs text-muted-foreground">Arquivo: {lessonForm.video_storage_path}</p>
                              ) : null}
                            </div>
                            <div className="space-y-2">
                              <Label>Ou URL externa de vídeo</Label>
                              <Input
                                placeholder="https://..."
                                value={lessonForm.video_url}
                                onChange={(e) => setLessonForm((prev) => ({ ...prev, video_url: e.target.value }))}
                              />
                            </div>
                          </>
                        ) : (
                          <div className="space-y-2">
                            <Label>Upload de PDF</Label>
                            <div className="flex items-center gap-2">
                              <Input
                                type="file"
                                accept=".pdf,application/pdf"
                                disabled={uploadingMedia}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) void uploadLessonMedia(file, "material", module.id);
                                }}
                              />
                              {uploadingMedia ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                            </div>
                            {lessonForm.material_storage_path ? (
                              <p className="text-xs text-muted-foreground">Arquivo: {lessonForm.material_storage_path}</p>
                            ) : null}
                          </div>
                        )}
                        <div className="space-y-2">
                          <Label>Thumbnail da aula (opcional)</Label>
                          <Input
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                            disabled={uploadingMedia}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) void uploadLessonMedia(file, "thumb", module.id);
                            }}
                          />
                        </div>
                        <div className="flex items-center justify-between rounded-lg border px-4 py-3">
                          <Label htmlFor={`lesson-active-${module.id}`}>Aula ativa</Label>
                          <Switch
                            id={`lesson-active-${module.id}`}
                            checked={lessonForm.is_active}
                            onCheckedChange={(value) => setLessonForm((prev) => ({ ...prev, is_active: value }))}
                          />
                        </div>
                        <div className="flex justify-end">
                          <Button
                            type="button"
                            onClick={() => void createLesson(module.id)}
                            disabled={savingLessonForModule === module.id || uploadingMedia}
                          >
                            {savingLessonForModule === module.id ? (
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : null}
                            Salvar aula
                          </Button>
                        </div>
                      </div>
                    ) : null}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
