import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { EmptyState } from "@/components/ds";

interface CourseRow {
  id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
}

export default function TutorCourses() {
  const { user, isAdmin } = useAuth();
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState<CourseRow[]>([]);

  useEffect(() => {
    const fetchCourses = async () => {
      if (!user) return;
      const q = supabase.from("courses").select("id,title,description,thumbnail_url").eq("is_active", true).order("title");
      const { data } = isAdmin ? await q : await q.eq("created_by", user.id);
      setCourses((data as CourseRow[] | null) ?? []);
      setLoading(false);
    };
    void fetchCourses();
  }, [user, isAdmin]);

  if (loading) return <div className="py-20 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (courses.length === 0) {
    return (
      <EmptyState
        title="Nenhum curso permitido"
        description="Quando cursos forem atribuídos ao seu usuário, eles aparecerão aqui."
      />
    );
  }

  return (
    <div className="space-y-5">
      <h2 className="font-heading text-2xl font-bold">Meus cursos</h2>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {courses.map((course) => (
          <Card key={course.id}>
            <CardContent className="p-0">
              <div className="h-36 rounded-t-2xl overflow-hidden bg-muted">
                {course.thumbnail_url ? <img src={course.thumbnail_url} alt={course.title} className="h-full w-full object-cover" /> : null}
              </div>
              <div className="p-4 space-y-3">
                <h3 className="font-semibold">{course.title}</h3>
                {course.description ? <p className="text-sm text-muted-foreground line-clamp-2">{course.description}</p> : null}
                <div className="flex gap-2">
                  <Button asChild size="sm"><Link to={`/tutor/curso/${course.id}`}>Detalhes</Link></Button>
                  <Button asChild variant="outline" size="sm"><Link to={`/tutor/curso/${course.id}/modulos`}>Módulos</Link></Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

