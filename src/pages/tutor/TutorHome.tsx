import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpenCheck, GraduationCap, Loader2, PlayCircle, UploadCloud } from "lucide-react";
import { IconBadge } from "@/components/ds";

export default function TutorHome() {
  const { user, isAdmin } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ courses: 0, modules: 0, lessons: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      if (!user) return;
      const courseQuery = supabase.from("courses").select("id", { count: "exact", head: true });
      const { count: coursesCount } = isAdmin ? await courseQuery : await courseQuery.eq("created_by", user.id);
      const { data: modules } = isAdmin
        ? await supabase.from("modules").select("id")
        : await supabase.from("modules").select("id").eq("created_by", user.id);
      const moduleIds = (modules ?? []).map((m) => m.id);
      const { count: lessonsCount } = await supabase
        .from("lessons")
        .select("id", { count: "exact", head: true })
        .in("module_id", moduleIds.length ? moduleIds : ["00000000-0000-0000-0000-000000000000"]);
      setStats({ courses: coursesCount ?? 0, modules: modules?.length ?? 0, lessons: lessonsCount ?? 0 });
      setLoading(false);
    };
    void fetchStats();
  }, [user, isAdmin]);

  if (loading) return <div className="py-20 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-heading text-2xl font-bold">Dashboard do Tutor</h2>
        <Button asChild>
          <Link to="/tutor/aula/nova">
            <UploadCloud className="h-4 w-4 mr-2" />
            Nova aula
          </Link>
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card><CardContent className="p-6"><IconBadge icon={GraduationCap} size="sm" /><p className="text-sm text-muted-foreground mt-2">Cursos</p><p className="text-3xl font-bold">{stats.courses}</p></CardContent></Card>
        <Card><CardContent className="p-6"><IconBadge icon={BookOpenCheck} size="sm" variant="cyan" /><p className="text-sm text-muted-foreground mt-2">Módulos</p><p className="text-3xl font-bold">{stats.modules}</p></CardContent></Card>
        <Card><CardContent className="p-6"><IconBadge icon={PlayCircle} size="sm" variant="purple" /><p className="text-sm text-muted-foreground mt-2">Aulas</p><p className="text-3xl font-bold">{stats.lessons}</p></CardContent></Card>
      </div>
    </div>
  );
}

