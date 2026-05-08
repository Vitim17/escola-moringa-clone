import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, Plus, Pencil, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface LessonRow {
  id: string;
  title: string;
  description: string | null;
  lesson_type: "video" | "material";
  display_order: number;
  is_active: boolean;
}

export default function AdminLessons() {
  const { moduleId } = useParams();
  const { toast } = useToast();
  const [moduleTitle, setModuleTitle] = useState("Módulo");
  const [courseId, setCourseId] = useState("");
  const [lessons, setLessons] = useState<LessonRow[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    if (!moduleId) return;
    const [modRes, lessonRes] = await Promise.all([
      supabase.from("modules").select("title,course_id").eq("id", moduleId).maybeSingle(),
      supabase.from("lessons").select("*").eq("module_id", moduleId).order("display_order"),
    ]);
    setModuleTitle(modRes.data?.title ?? "Módulo");
    setCourseId(modRes.data?.course_id ?? "");
    setLessons((lessonRes.data as LessonRow[] | null) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    void fetchData();
  }, [moduleId]);

  const handleDelete = async (lessonId: string) => {
    if (!confirm("Excluir aula?")) return;
    const { error } = await supabase.from("lessons").delete().eq("id", lessonId);
    if (error) {
      toast({ title: "Erro ao excluir aula", description: error.message, variant: "destructive" });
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
          <h2 className="font-heading text-2xl font-bold text-foreground">Aulas</h2>
          <p className="text-muted-foreground">{moduleTitle}</p>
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
              <Button asChild variant="outline">
                <Link to={`/escola/curso/${courseId}`}>Ver como aluno</Link>
              </Button>
            </>
          ) : null}
          <Button asChild>
            <Link to={`/admin/aulas/novo?moduleId=${moduleId}`}>
              <Plus className="h-4 w-4 mr-2" />
              Nova aula
            </Link>
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Aulas do módulo</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Título</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Ordem</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lessons.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                    Nenhuma aula cadastrada.
                  </TableCell>
                </TableRow>
              ) : (
                lessons.map((lesson) => (
                  <TableRow key={lesson.id}>
                    <TableCell>
                      <p className="font-medium">{lesson.title}</p>
                      {lesson.description ? <p className="text-xs text-muted-foreground line-clamp-1">{lesson.description}</p> : null}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{lesson.lesson_type === "video" ? "Vídeo" : "Material"}</Badge>
                    </TableCell>
                    <TableCell>{lesson.display_order}</TableCell>
                    <TableCell>
                      <Badge variant={lesson.is_active ? "default" : "secondary"}>
                        {lesson.is_active ? "Ativa" : "Inativa"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex gap-2">
                        <Button asChild size="sm" variant="outline">
                          <Link to={`/admin/aulas/${lesson.id}`}>
                            <Pencil className="h-4 w-4 mr-1" />
                            Editar
                          </Link>
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => void handleDelete(lesson.id)}>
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

