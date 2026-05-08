import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { uploadFile } from "@/lib/storage";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle2, Loader2 } from "lucide-react";

interface CourseOption { id: string; title: string; }
interface ModuleOption { id: string; title: string; course_id: string; }

export default function TutorLessonForm() {
  const { lessonId } = useParams();
  const isCreate = lessonId === "nova";
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const queryModuleId = useMemo(() => new URLSearchParams(location.search).get("moduleId") ?? "", [location.search]);

  const [loading, setLoading] = useState(!isCreate);
  const [saving, setSaving] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingMaterial, setUploadingMaterial] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [modules, setModules] = useState<ModuleOption[]>([]);
  const [form, setForm] = useState({
    course_id: "",
    module_id: queryModuleId,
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

  useEffect(() => {
    const fetchPermitted = async () => {
      if (!user) return;
      const q = supabase.from("courses").select("id,title").eq("is_active", true);
      const courseRes = isAdmin ? await q : await q.eq("created_by", user.id);
      const courseList = (courseRes.data as CourseOption[] | null) ?? [];
      setCourses(courseList);

      const modRes = await supabase
        .from("modules")
        .select("id,title,course_id")
        .in("course_id", courseList.map((c) => c.id).length ? courseList.map((c) => c.id) : ["00000000-0000-0000-0000-000000000000"]);
      setModules((modRes.data as ModuleOption[] | null) ?? []);
    };
    void fetchPermitted();
  }, [user, isAdmin]);

  useEffect(() => {
    const fetchExisting = async () => {
      if (isCreate || !lessonId) return;
      const { data } = await supabase.from("lessons").select("*").eq("id", lessonId).maybeSingle();
      if (data) {
        const { data: moduleRow } = await supabase.from("modules").select("course_id").eq("id", data.module_id).maybeSingle();
        setForm({
          course_id: moduleRow?.course_id ?? "",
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
          display_order: String(data.display_order ?? 0),
          duration_seconds: data.duration_seconds ? String(data.duration_seconds) : "",
          is_active: data.is_active ?? true,
        });
      }
      setLoading(false);
    };
    void fetchExisting();
  }, [isCreate, lessonId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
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
      display_order: Number(form.display_order) || 0,
      duration_seconds: form.duration_seconds ? Number(form.duration_seconds) : 0,
      is_active: form.is_active,
      created_by: user.id,
    };
    const req = isCreate ? supabase.from("lessons").insert(payload) : supabase.from("lessons").update(payload).eq("id", lessonId!);
    const { error } = await req;
    setSaving(false);
    if (!error) navigate(`/tutor/modulo/${form.module_id}/aulas`);
  };

  if (loading) return <div className="py-20 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <Card>
      <CardContent className="p-6">
        <h2 className="font-heading text-xl font-bold mb-4">{isCreate ? "Nova aula" : "Editar aula"}</h2>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <Label>Curso</Label>
            <Select value={form.course_id} onValueChange={(v) => setForm((p) => ({ ...p, course_id: v, module_id: "" }))}>
              <SelectTrigger><SelectValue placeholder="Selecione um curso" /></SelectTrigger>
              <SelectContent>{courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <Label>Módulo</Label>
            <Select value={form.module_id} onValueChange={(v) => setForm((p) => ({ ...p, module_id: v }))}>
              <SelectTrigger><SelectValue placeholder="Selecione um módulo" /></SelectTrigger>
              <SelectContent>{modules.filter((m) => !form.course_id || m.course_id === form.course_id).map((m) => <SelectItem key={m.id} value={m.id}>{m.title}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label>Título</Label><Input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} required /></div>
          <div><Label>Descrição</Label><Textarea value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} /></div>
          <div>
            <Label>Tipo da aula</Label>
            <Select value={form.lesson_type} onValueChange={(v: "video" | "material") => setForm((p) => ({ ...p, lesson_type: v }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="video">Vídeo</SelectItem>
                <SelectItem value="material">Material/PDF</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {form.lesson_type === "video" ? (
            <>
              <div>
                <Label>Upload de vídeo</Label>
                <Input type="file" accept=".mp4,.webm,.mov,video/mp4,video/webm,video/quicktime" onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  if (!form.module_id) return;
                  setUploadingVideo(true);
                  const path = `${user?.id ?? "tutor"}/module-${form.module_id}/lesson-${lessonId ?? "nova"}/video-${Date.now()}-${f.name}`;
                  const res = await uploadFile(f, "lesson-videos", path);
                  if (!res.error) setForm((p) => ({ ...p, video_url: res.url, video_storage_path: res.path }));
                  setUploadingVideo(false);
                }} />
                {uploadingVideo ? <p className="text-xs text-muted-foreground mt-1">Enviando vídeo...</p> : null}
                {!uploadingVideo && form.video_storage_path ? <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5" /> Vídeo enviado</p> : null}
              </div>
              <div><Label>ou URL externa</Label><Input value={form.video_url} onChange={(e) => setForm((p) => ({ ...p, video_url: e.target.value }))} /></div>
            </>
          ) : (
            <div>
              <Label>Upload PDF/material</Label>
              <Input type="file" accept=".pdf,application/pdf" onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                if (!form.module_id) return;
                setUploadingMaterial(true);
                const path = `${user?.id ?? "tutor"}/module-${form.module_id}/lesson-${lessonId ?? "nova"}/material-${Date.now()}-${f.name}`;
                const res = await uploadFile(f, "lesson-materials", path);
                if (!res.error) setForm((p) => ({ ...p, material_url: res.url, material_storage_path: res.path }));
                setUploadingMaterial(false);
              }} />
              {uploadingMaterial ? <p className="text-xs text-muted-foreground mt-1">Enviando material...</p> : null}
              {!uploadingMaterial && form.material_storage_path ? <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5" /> Material enviado</p> : null}
            </div>
          )}

          <div>
            <Label>Thumbnail</Label>
            <Input type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              if (!form.module_id) return;
              setUploadingThumb(true);
              const path = `${user?.id ?? "tutor"}/module-${form.module_id}/lesson-${lessonId ?? "nova"}/thumb-${Date.now()}-${f.name}`;
              const res = await uploadFile(f, "course-thumbnails", path);
              if (!res.error) setForm((p) => ({ ...p, thumbnail_url: res.url, thumbnail_storage_path: res.path }));
              setUploadingThumb(false);
            }} />
            {uploadingThumb ? <p className="text-xs text-muted-foreground mt-1">Enviando thumbnail...</p> : null}
            {!uploadingThumb && form.thumbnail_storage_path ? <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5" /> Thumbnail enviada</p> : null}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div><Label>Ordem</Label><Input type="number" value={form.display_order} onChange={(e) => setForm((p) => ({ ...p, display_order: e.target.value }))} /></div>
            <div><Label>Duração (seg)</Label><Input type="number" value={form.duration_seconds} onChange={(e) => setForm((p) => ({ ...p, duration_seconds: e.target.value }))} /></div>
          </div>
          <div className="flex items-center justify-between rounded-lg border px-4 py-3">
            <Label htmlFor="active">Ativa</Label>
            <Switch id="active" checked={form.is_active} onCheckedChange={(v) => setForm((p) => ({ ...p, is_active: v }))} />
          </div>

          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" asChild><Link to="/tutor/cursos">Cancelar</Link></Button>
            <Button type="submit" disabled={saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Salvar aula"}</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

