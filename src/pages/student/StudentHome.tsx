import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { resolveMediaUrl } from "@/lib/storage";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState, IconBadge, SkeletonDashboard } from "@/components/ds";
import { BookOpenCheck, CircleCheckBig, Gauge, GraduationCap } from "lucide-react";
import { CourseCardPremium } from "@/components/premium";

interface CourseRow {
  id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  thumbnail_storage_path?: string | null;
}
interface EnrollmentRow {
  course_id: string;
}
interface ModuleRow {
  id: string;
  course_id: string;
}
interface LessonRow {
  id: string;
  module_id: string;
}
interface ProgressRow {
  lesson_id: string;
  completed: boolean;
}

export default function StudentHome() {
  const { user, isAdmin } = useAuth();
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState<CourseRow[]>([]);
  const [modules, setModules] = useState<ModuleRow[]>([]);
  const [lessons, setLessons] = useState<LessonRow[]>([]);
  const [progress, setProgress] = useState<ProgressRow[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        let courseIds: string[] = [];
        if (isAdmin) {
          const { data } = await supabase.from("courses").select("id").eq("is_active", true);
          courseIds = (data ?? []).map((c) => c.id);
        } else {
          const { data } = await supabase
            .from("enrollments")
            .select("course_id")
            .eq("user_id", user.id)
            .eq("status", "active");
          courseIds = ((data as EnrollmentRow[] | null) ?? []).map((e) => e.course_id);
        }

        if (courseIds.length === 0) {
          setCourses([]);
          setLoading(false);
          return;
        }

        const [courseRes, moduleRes] = await Promise.all([
          supabase.from("courses").select("*").in("id", courseIds).eq("is_active", true).order("title"),
          supabase.from("modules").select("id, course_id").in("course_id", courseIds).eq("is_active", true),
        ]);
        const mRows = (moduleRes.data as ModuleRow[] | null) ?? [];
        const moduleIds = mRows.map((m) => m.id);
        const { data: lessonRows } = await supabase
          .from("lessons")
          .select("id, module_id")
          .in("module_id", moduleIds.length ? moduleIds : ["00000000-0000-0000-0000-000000000000"])
          .eq("is_active", true);
        const lRows = (lessonRows as LessonRow[] | null) ?? [];

        const { data: progressRows } = await supabase
          .from("lesson_progress")
          .select("lesson_id, completed")
          .eq("user_id", user.id)
          .in("lesson_id", lRows.map((l) => l.id));

        const baseCourses = (courseRes.data as CourseRow[] | null) ?? [];
        const hydratedCourses = await Promise.all(
          baseCourses.map(async (course) => ({
            ...course,
            thumbnail_url: await resolveMediaUrl(
              "course-thumbnails",
              course.thumbnail_url,
              course.thumbnail_storage_path ?? null
            ),
          }))
        );
        setCourses(hydratedCourses);
        setModules(mRows);
        setLessons(lRows);
        setProgress((progressRows as ProgressRow[] | null) ?? []);
      } finally {
        setLoading(false);
      }
    };
    void fetchData();
  }, [user, isAdmin]);

  const stats = useMemo(() => {
    const completedIds = new Set(progress.filter((p) => p.completed).map((p) => p.lesson_id));
    const totalLessons = lessons.length;
    const completedLessons = lessons.filter((l) => completedIds.has(l.id)).length;
    const percent = totalLessons ? Math.round((completedLessons / totalLessons) * 100) : 0;
    return {
      enrolledCourses: courses.length,
      totalLessons,
      completedLessons,
      percent,
    };
  }, [courses, lessons, progress]);

  if (loading) return <SkeletonDashboard />;

  const firstName = user?.user_metadata?.full_name?.split(" ")[0] || "Colaborador";

  return (
    <div className="space-y-6 premium-noise">
      <Card className="rounded-3xl border-white/15 bg-gradient-hero text-primary-foreground shadow-lg">
        <CardContent className="space-y-4 p-5 sm:p-8 md:space-y-5 md:p-10">
          <div className="space-y-2">
            <p className="text-xs font-medium text-primary-foreground/90 sm:text-sm">Olá, {firstName}</p>
            <h1 className="font-heading text-2xl font-bold leading-tight sm:text-3xl md:text-[1.65rem] lg:text-4xl">
              Seu ambiente de cursos corporativos
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-primary-foreground/85 sm:text-base">
              Acompanhe seu progresso e continue seus treinamentos obrigatórios.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button asChild variant="cta" size="lg" className="w-full min-h-[48px] sm:w-auto">
              <Link to="/escola/cursos">Ver meus cursos</Link>
            </Button>
            <Button asChild variant="secondaryOnDark" size="lg" className="w-full min-h-[48px] sm:w-auto">
              <Link to="/escola/progresso">Ver progresso</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4 md:gap-4">
        <Card><CardContent className="p-5"><IconBadge icon={GraduationCap} size="sm" /><p className="mt-2 text-sm text-muted-foreground">Cursos</p><p className="text-2xl font-bold">{stats.enrolledCourses}</p></CardContent></Card>
        <Card><CardContent className="p-5"><IconBadge icon={BookOpenCheck} size="sm" variant="cyan" /><p className="mt-2 text-sm text-muted-foreground">Aulas totais</p><p className="text-2xl font-bold">{stats.totalLessons}</p></CardContent></Card>
        <Card><CardContent className="p-5"><IconBadge icon={CircleCheckBig} size="sm" variant="purple" /><p className="mt-2 text-sm text-muted-foreground">Concluídas</p><p className="text-2xl font-bold">{stats.completedLessons}</p></CardContent></Card>
        <Card><CardContent className="p-5"><IconBadge icon={Gauge} size="sm" variant="gradient" /><p className="mt-2 text-sm text-muted-foreground">Progresso</p><p className="text-2xl font-bold">{stats.percent}%</p></CardContent></Card>
      </div>

      <Card>
        <CardContent className="p-6 space-y-4">
          <h2 className="font-heading text-xl font-semibold">Cursos matriculados</h2>
          {courses.length === 0 ? (
            <EmptyState
              icon={GraduationCap}
              title="Você ainda não possui cursos"
              description="Peça ao administrador para liberar sua matrícula."
            />
          ) : (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {courses.slice(0, 6).map((course) => (
                <CourseCardPremium
                  key={course.id}
                  title={course.title}
                  description={course.description}
                  thumbnailUrl={course.thumbnail_url}
                  progressPercent={stats.percent}
                  progressLabel={`${stats.completedLessons}/${stats.totalLessons} aulas`}
                  ctaLabel="Abrir curso"
                  to={`/escola/curso/${course.id}`}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
