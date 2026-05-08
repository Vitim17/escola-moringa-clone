import { FormEvent, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { uploadFile } from "@/lib/storage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Loader2, Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminCourseForm() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const courseId = new URLSearchParams(location.search).get("edit");
  const isEdit = Boolean(courseId);

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [selectedThumbName, setSelectedThumbName] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    thumbnail_url: "",
    thumbnail_storage_path: "",
    is_active: true,
  });

  useEffect(() => {
    const fetchCourse = async () => {
      if (!courseId) return;
      const { data } = await supabase.from("courses").select("*").eq("id", courseId).maybeSingle();
      if (data) {
        setForm({
          title: data.title ?? "",
          description: data.description ?? "",
          thumbnail_url: data.thumbnail_url ?? "",
          thumbnail_storage_path: data.thumbnail_storage_path ?? "",
          is_active: data.is_active ?? true,
        });
      }
      setLoading(false);
    };
    fetchCourse();
  }, [courseId]);

  const handleUpload = async (file: File) => {
    setUploadingThumb(true);
    const scope = courseId ?? "novo";
    const path = `${user?.id ?? "admin"}/course-${scope}/thumb-${Date.now()}-${file.name}`;
    const result = await uploadFile(file, "course-thumbnails", path);
    if (result.error) {
      toast({ title: "Erro no upload", description: result.error, variant: "destructive" });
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
    setSaving(true);
    const payload = {
      title: form.title,
      description: form.description || null,
      thumbnail_url: form.thumbnail_url || null,
      thumbnail_storage_path: form.thumbnail_storage_path || null,
      is_active: form.is_active,
      created_by: user?.id ?? null,
    };

    const action = isEdit
      ? supabase.from("courses").update(payload).eq("id", courseId!).select("id").single()
      : supabase.from("courses").insert(payload).select("id").single();

    const { data, error } = await action;
    setSaving(false);

    if (error) {
      toast({ title: "Erro ao salvar curso", description: error.message, variant: "destructive" });
      return;
    }

    const targetCourseId = data?.id ?? courseId;
    toast({ title: isEdit ? "Curso atualizado" : "Curso criado" });
    if (targetCourseId) {
      navigate(`/admin/cursos/${targetCourseId}/conteudo`);
      return;
    }
    navigate("/admin/cursos");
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
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground">
            {isEdit ? "Editar curso" : "Novo curso"}
          </h2>
          <p className="text-muted-foreground">Configure as informações principais do curso</p>
        </div>
        <Button type="button" variant="outline" asChild>
          <Link to="/admin/cursos">Voltar para cursos</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Dados do curso</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="title">Título</Label>
              <Input
                id="title"
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descrição</Label>
              <Textarea
                id="description"
                rows={4}
                value={form.description}
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="thumb">Thumbnail</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="thumb"
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setSelectedThumbName(file.name);
                      void handleUpload(file);
                    }
                  }}
                  disabled={uploadingThumb}
                />
                {uploadingThumb && <Loader2 className="h-4 w-4 animate-spin" />}
              </div>
              <p className="text-xs text-muted-foreground">Formatos: JPG, PNG, WEBP (max 5MB)</p>
              {selectedThumbName ? <p className="text-xs text-muted-foreground">Arquivo: {selectedThumbName}</p> : null}
              {form.thumbnail_url ? (
                <div className="rounded-lg border p-2 w-fit space-y-2">
                  <img src={form.thumbnail_url} alt="thumbnail" className="h-28 w-44 object-cover rounded" />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setForm((prev) => ({ ...prev, thumbnail_url: "", thumbnail_storage_path: "" }))}
                  >
                    Remover thumbnail
                  </Button>
                </div>
              ) : null}
            </div>

            <div className="flex items-center justify-between rounded-lg border p-3">
              <Label htmlFor="active">Curso ativo</Label>
              <Switch
                id="active"
                checked={form.is_active}
                onCheckedChange={(checked) => setForm((prev) => ({ ...prev, is_active: checked }))}
              />
            </div>

            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" asChild>
                <Link to="/admin/cursos">Cancelar</Link>
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Upload className="h-4 w-4 mr-2" />}
                {isEdit ? "Salvar alterações" : "Criar curso"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

