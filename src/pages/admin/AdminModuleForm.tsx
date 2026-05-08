import { FormEvent, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Trash2, BookOpenCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ModuleRow {
  id: string;
  title: string;
  description: string | null;
  display_order: number | null;
  is_active: boolean | null;
}

export default function AdminModuleForm() {
  const { courseId } = useParams();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modules, setModules] = useState<ModuleRow[]>([]);
  const [courseTitle, setCourseTitle] = useState("Curso");
  const [form, setForm] = useState({
    title: "",
    description: "",
    display_order: "0",
    is_active: true,
  });

  const fetchData = async () => {
    if (!courseId) return;
    const [courseRes, modRes] = await Promise.all([
      supabase.from("courses").select("title").eq("id", courseId).maybeSingle(),
      supabase.from("modules").select("*").eq("course_id", courseId).order("display_order"),
    ]);
    setCourseTitle(courseRes.data?.title ?? "Curso");
    setModules((modRes.data as ModuleRow[] | null) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    void fetchData();
  }, [courseId]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!courseId) return;
    setSaving(true);
    const { error } = await supabase.from("modules").insert({
      course_id: courseId,
      title: form.title,
      description: form.description || null,
      display_order: Number(form.display_order) || 0,
      is_active: form.is_active,
    });
    setSaving(false);
    if (error) {
      toast({ title: "Erro ao criar módulo", description: error.message, variant: "destructive" });
      return;
    }
    setForm({ title: "", description: "", display_order: "0", is_active: true });
    toast({ title: "Módulo criado" });
    void fetchData();
  };

  const handleDelete = async (moduleId: string) => {
    if (!confirm("Excluir módulo? As aulas vinculadas serão removidas.")) return;
    const { error } = await supabase.from("modules").delete().eq("id", moduleId);
    if (error) {
      toast({ title: "Erro ao excluir", description: error.message, variant: "destructive" });
      return;
    }
    void fetchData();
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
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground">Módulos do curso</h2>
          <p className="text-muted-foreground">{courseTitle}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link to="/admin/cursos">Voltar para cursos</Link>
          </Button>
          {courseId ? (
            <>
              <Button asChild variant="outline">
                <Link to={`/admin/cursos/${courseId}/conteudo`}>Continuar configuração do curso</Link>
              </Button>
              <Button asChild>
                <Link to={`/escola/curso/${courseId}`}>Ver como aluno</Link>
              </Button>
            </>
          ) : null}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Novo módulo</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="title">Título</Label>
              <Input
                id="title"
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="desc">Descrição</Label>
              <Textarea
                id="desc"
                rows={3}
                value={form.description}
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="order">Ordem</Label>
              <Input
                id="order"
                type="number"
                value={form.display_order}
                onChange={(e) => setForm((prev) => ({ ...prev, display_order: e.target.value }))}
              />
            </div>
            <div className="flex items-center justify-between rounded-lg border px-4 py-3">
              <Label htmlFor="active">Ativo</Label>
              <Switch
                id="active"
                checked={form.is_active}
                onCheckedChange={(checked) => setForm((prev) => ({ ...prev, is_active: checked }))}
              />
            </div>
            <div className="md:col-span-2 flex justify-end">
              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
                Criar módulo
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Módulos cadastrados</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Módulo</TableHead>
                <TableHead>Ordem</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {modules.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-10 text-muted-foreground">
                    Nenhum módulo cadastrado.
                  </TableCell>
                </TableRow>
              ) : (
                modules.map((mod) => (
                  <TableRow key={mod.id}>
                    <TableCell>
                      <p className="font-medium">{mod.title}</p>
                      {mod.description ? <p className="text-xs text-muted-foreground line-clamp-1">{mod.description}</p> : null}
                    </TableCell>
                    <TableCell>{mod.display_order ?? 0}</TableCell>
                    <TableCell>
                      <Badge variant={mod.is_active ? "default" : "secondary"}>
                        {mod.is_active ? "Ativo" : "Inativo"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex gap-2">
                        <Button asChild variant="outline" size="sm">
                          <Link to={`/admin/cursos/${courseId}/conteudo`}>
                            <BookOpenCheck className="h-4 w-4 mr-1" />
                            Conteúdo do curso
                          </Link>
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => void handleDelete(mod.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

