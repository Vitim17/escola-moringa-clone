import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { resolveMediaUrl } from "@/lib/storage";
import { GraduationCap } from "lucide-react";
import { EmptyState, SkeletonCardGrid } from "@/components/ds";
import { CourseCardPremium } from "@/components/premium";

interface CourseRow {
  id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  thumbnail_storage_path?: string | null;
  is_active: boolean;
}

interface LessonProgressRow {
  lesson_id: string;
  completed: boolean;
}

interface LessonRow {
  id: string;
  module_id: string;
}

interface ModuleRow {
  id: string;
  course_id: string;
}

export default function StudentCourses() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState<CourseRow[]>([]);
  const [modules, setModules] = useState<ModuleRow[]>([]);
  const [lessons, setLessons] = useState<LessonRow[]>([]);
  const [progress, setProgress] = useState<LessonProgressRow[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        const { data: allCourses } = await supabase.from("courses").select("id").eq("is_active", true);
        const allowedCourseIds = (allCourses ?? []).map((c) => c.id);

        if (allowedCourseIds.length === 0) {
          setCourses([]);
          setModules([]);
          setLessons([]);
          setProgress([]);
          setLoading(false);
          return;
        }

        const [courseRes, moduleRes] = await Promise.all([
          supabase.from("courses").select("*").in("id", allowedCourseIds).eq("is_active", true).order("title"),
          supabase.from("modules").select("id, course_id").in("course_id", allowedCourseIds).eq("is_active", true),
        ]);

        const fetchedModules = (moduleRes.data as ModuleRow[] | null) ?? [];
        const moduleIds = fetchedModules.map((m) => m.id);
        const { data: lessonRows } = await supabase
          .from("lessons")
          .select("id, module_id")
          .in("module_id", moduleIds.length ? moduleIds : ["00000000-0000-0000-0000-000000000000"])
          .eq("is_active", true);
        const filteredLessons = (lessonRows as LessonRow[] | null) ?? [];

        const { data: progressRows } = await supabase
          .from("lesson_progress")
          .select("lesson_id, completed")
          .eq("user_id", user.id)
          .in("lesson_id", filteredLessons.map((l) => l.id));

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
        setModules(fetchedModules);
        setLessons(filteredLessons);
        setProgress((progressRows as LessonProgressRow[] | null) ?? []);
      } finally {
        setLoading(false);
      }
    };
    void fetchData();
  }, [user]);

  const progressByCourse = useMemo(() => {
    const completedIds = new Set(progress.filter((p) => p.completed).map((p) => p.lesson_id));
    const lessonByModule = new Map<string, LessonRow[]>();
    for (const lesson of lessons) {
      const list = lessonByModule.get(lesson.module_id) ?? [];
      list.push(lesson);
      lessonByModule.set(lesson.module_id, list);
    }

    const moduleByCourse = new Map<string, ModuleRow[]>();
    for (const module of modules) {
      const list = moduleByCourse.get(module.course_id) ?? [];
      list.push(module);
      moduleByCourse.set(module.course_id, list);
    }

    const result = new Map<string, { total: number; completed: number; percent: number }>();
    for (const course of courses) {
      const modList = moduleByCourse.get(course.id) ?? [];
      const courseLessons = modList.flatMap((m) => lessonByModule.get(m.id) ?? []);
      const total = courseLessons.length;
      const completed = courseLessons.filter((l) => completedIds.has(l.id)).length;
      const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
      result.set(course.id, { total, completed, percent });
    }
    return result;
  }, [courses, modules, lessons, progress]);

  if (loading) {
    return <SkeletonCardGrid count={6} />;
  }

  if (courses.length === 0) {
    return (
      <EmptyState
        icon={GraduationCap}
        title="Nenhum curso disponível"
        description="Quando o administrador publicar cursos ativos, eles aparecerão aqui."
      />
    );
  }

  return (
    <div className="space-y-6 md:space-y-7">
      <header className="flex flex-col gap-2 border-b border-[color:var(--divider)] pb-4 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <GraduationCap className="icon-line h-4 w-4" aria-hidden />
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[color:var(--text-secondary)]">
              Catálogo
            </p>
          </div>
          <h2 className="mt-1 font-heading text-xl font-bold tracking-tight text-[color:var(--text-primary)] sm:text-2xl">
            Treinamentos
          </h2>
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-[color:var(--text-secondary)]">
            Catálogo ativo — progresso e metadados por curso.
          </p>
        </div>
        <p className="text-[11px] tabular-nums text-[color:var(--text-tertiary)] sm:text-right">
          {courses.length} {courses.length === 1 ? "curso disponível" : "cursos disponíveis"}
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
        {courses.map((course) => {
          const p = progressByCourse.get(course.id) ?? { total: 0, completed: 0, percent: 0 };
          return (
            <CourseCardPremium
              key={course.id}
              title={course.title}
              description={course.description}
              thumbnailUrl={course.thumbnail_url}
              progressPercent={p.percent}
              progressLabel={`${p.completed}/${p.total} conteúdos`}
              ctaLabel={p.percent > 0 && p.percent < 100 ? "Continuar assistindo" : "Abrir curso"}
              to={`/escola/curso/${course.id}`}
            />
          );
        })}
      </div>
    </div>
  );
}

