import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

interface Course {
  id: string;
  title: string;
  description: string | null;
}

export default function TutorCourseDetail() {
  const { courseId } = useParams();
  const { user, isAdmin } = useAuth();
  const [loading, setLoading] = useState(true);
  const [course, setCourse] = useState<Course | null>(null);

  useEffect(() => {
    const fetchCourse = async () => {
      if (!courseId || !user) return;
      let q = supabase.from("courses").select("id,title,description").eq("id", courseId);
      if (!isAdmin) q = q.eq("created_by", user.id);
      const { data } = await q.maybeSingle();
      setCourse((data as Course | null) ?? null);
      setLoading(false);
    };
    void fetchCourse();
  }, [courseId, user, isAdmin]);

  if (loading) return <div className="py-20 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!course) return <p className="text-muted-foreground">Curso não encontrado ou sem permissão.</p>;

  return (
    <Card>
      <CardContent className="p-6 space-y-4">
        <h2 className="font-heading text-2xl font-bold">{course.title}</h2>
        <p className="text-muted-foreground">{course.description || "Sem descrição."}</p>
        <Button asChild>
          <Link to={`/tutor/curso/${course.id}/modulos`}>Gerenciar módulos</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

