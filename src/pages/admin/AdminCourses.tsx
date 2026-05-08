import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { resolveMediaUrl } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Plus, Pencil, Eye, Layers3, Power } from "lucide-react";
import { EmptyState } from "@/components/ds";
import { DataTablePremium, PageHeaderPremium, StatusBadgePremium, ThumbnailFrame } from "@/components/premium";

interface CourseRow {
  id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  thumbnail_storage_path?: string | null;
  is_active: boolean;
  created_at: string;
}

export default function AdminCourses() {
  const [courses, setCourses] = useState<CourseRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      const { data } = await supabase.from("courses").select("*").order("created_at", { ascending: false });
      const raw = (data as CourseRow[] | null) ?? [];
      const hydrated = await Promise.all(
        raw.map(async (c) => ({
          ...c,
          thumbnail_url: await resolveMediaUrl("course-thumbnails", c.thumbnail_url, c.thumbnail_storage_path ?? null),
        }))
      );
      setCourses(hydrated);
      setLoading(false);
    };
    void fetchCourses();
  }, []);

  const toggleCourseStatus = async (course: CourseRow) => {
    const nextStatus = !course.is_active;
    if (!confirm(`${nextStatus ? "Ativar" : "Desativar"} o curso "${course.title}"?`)) return;
    const { error } = await supabase.from("courses").update({ is_active: nextStatus }).eq("id", course.id);
    if (!error) {
      setCourses((prev) => prev.map((item) => (item.id === course.id ? { ...item, is_active: nextStatus } : item)));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeaderPremium
        title="Cursos"
        subtitle="Gerencie cursos corporativos e trilhas com fluxo guiado."
        actions={<Button asChild>
          <Link to="/admin/cursos/novo">
            <Plus className="h-4 w-4 mr-2" />
            Novo curso
          </Link>
        </Button>}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Lista de cursos</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : courses.length === 0 ? (
            <EmptyState
              title="Nenhum curso cadastrado"
              description="Crie o primeiro curso para iniciar a trilha de aprendizado."
              primaryAction={{ label: "Novo curso", to: "/admin/cursos/novo" }}
            />
          ) : (
            <>
              <div className="space-y-4 lg:hidden">
                {courses.map((course) => (
                  <Card key={course.id} className="overflow-hidden border-brand-blue/15 shadow-card">
                    <CardHeader className="pb-2">
                      <div className="flex gap-3">
                        <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                          <ThumbnailFrame
                            src={course.thumbnail_url}
                            alt={course.title}
                            ratioClassName="h-full w-full object-cover"
                            className="rounded-lg"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <CardTitle className="font-heading text-base leading-snug">{course.title}</CardTitle>
                          {course.description ? (
                            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{course.description}</p>
                          ) : null}
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <StatusBadgePremium active={course.is_active} />
                            <span className="text-xs text-muted-foreground">
                              {new Date(course.created_at).toLocaleDateString("pt-BR")}
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardFooter className="flex flex-col gap-2 border-t bg-muted/30 pt-4 sm:flex-row">
                      <Button asChild variant="outline" className="w-full sm:flex-1">
                        <Link to={`/admin/cursos/${course.id}/conteudo`}>
                          <Eye className="mr-2 h-4 w-4" />
                          Conteúdo
                        </Link>
                      </Button>
                      <Button asChild variant="outline" className="w-full sm:flex-1">
                        <Link to={`/admin/cursos/novo?edit=${course.id}`}>
                          <Pencil className="mr-2 h-4 w-4" />
                          Editar
                        </Link>
                      </Button>
                      <Button asChild className="w-full bg-gradient-accent sm:flex-1">
                        <Link to={`/escola/curso/${course.id}`}>
                          <Layers3 className="mr-2 h-4 w-4" />
                          Ver como aluno
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        className="w-full text-destructive hover:bg-destructive/10 hover:text-destructive sm:w-auto"
                        onClick={() => void toggleCourseStatus(course)}
                      >
                        <Power className="mr-2 h-4 w-4" />
                        {course.is_active ? "Desativar curso" : "Ativar curso"}
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>

              <DataTablePremium className="hidden lg:block">
                <Table className="min-w-[840px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Curso</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Criado em</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {courses.map((course) => (
                      <TableRow key={course.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="h-12 w-16 overflow-hidden rounded-md bg-muted">
                              <ThumbnailFrame
                                src={course.thumbnail_url}
                                alt={course.title}
                                ratioClassName="h-full w-full"
                                className="rounded-md"
                              />
                            </div>
                            <div>
                              <p className="font-medium">{course.title}</p>
                              {course.description && (
                                <p className="text-xs text-muted-foreground line-clamp-1">{course.description}</p>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <StatusBadgePremium active={course.is_active} />
                        </TableCell>
                        <TableCell>{new Date(course.created_at).toLocaleDateString("pt-BR")}</TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex flex-wrap justify-end gap-2">
                            <Button asChild variant="outline" size="sm">
                              <Link to={`/admin/cursos/${course.id}/conteudo`}>
                                <Eye className="mr-1 h-4 w-4" />
                                Gerenciar conteúdo
                              </Link>
                            </Button>
                            <Button asChild variant="outline" size="sm">
                              <Link to={`/admin/cursos/novo?edit=${course.id}`}>
                                <Pencil className="mr-1 h-4 w-4" />
                                Editar
                              </Link>
                            </Button>
                            <Button asChild size="sm" className="bg-gradient-accent">
                              <Link to={`/escola/curso/${course.id}`}>
                                <Layers3 className="mr-1 h-4 w-4" />
                                Ver como aluno
                              </Link>
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => void toggleCourseStatus(course)}>
                              <Power className="mr-1 h-4 w-4" />
                              {course.is_active ? "Desativar" : "Ativar"}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </DataTablePremium>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

