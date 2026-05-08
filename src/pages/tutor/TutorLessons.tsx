import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";

interface LessonRow {
  id: string;
  title: string;
  lesson_type: "video" | "material";
  is_active: boolean;
}

export default function TutorLessons() {
  const { moduleId } = useParams();
  const [loading, setLoading] = useState(true);
  const [lessons, setLessons] = useState<LessonRow[]>([]);

  useEffect(() => {
    const fetchLessons = async () => {
      if (!moduleId) return;
      const { data } = await supabase.from("lessons").select("id,title,lesson_type,is_active").eq("module_id", moduleId).order("display_order");
      setLessons((data as LessonRow[] | null) ?? []);
      setLoading(false);
    };
    void fetchLessons();
  }, [moduleId]);

  if (loading) return <div className="py-20 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-4">
      <Button asChild><Link to={`/tutor/aula/nova?moduleId=${moduleId}`}>Nova aula</Link></Button>
      {lessons.map((lesson) => (
        <Card key={lesson.id}>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="font-medium">{lesson.title}</p>
              <Badge variant="outline">{lesson.lesson_type}</Badge>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link to={`/tutor/aula/${lesson.id}`}>Editar</Link>
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

