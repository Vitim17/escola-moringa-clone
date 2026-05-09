import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { resolveMediaUrl } from "@/lib/storage";
import { Loader2, Lock } from "lucide-react";
import { EmptyState } from "@/components/ds";
import {
  CourseBreadcrumb,
  CourseDetailPremium,
  CourseLearningHero,
  IntegratedLessonPlayer,
  LessonRowPremium,
  ModuleAccordionPremium,
} from "@/components/premium";

interface CourseRow {
  id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  thumbnail_storage_path?: string | null;
}
interface ModuleRow {
  id: string;
  title: string;
  description: string | null;
  display_order: number | null;
}
interface LessonRow {
  id: string;
  module_id: string;
  title: string;
  description: string | null;
  lesson_type: "video" | "material";
  video_url: string | null;
  video_storage_path: string | null;
  material_url: string | null;
  material_storage_path: string | null;
  display_order: number;
  duration_seconds: number | null;
}
interface ProgressRow {
  lesson_id: string;
  completed: boolean;
  progress_percent: number;
  last_position_seconds?: number;
}

export default function StudentCourseDetail() {
  const { courseId } = useParams();
  const { user, isAdmin } = useAuth();
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [course, setCourse] = useState<CourseRow | null>(null);
  const [modules, setModules] = useState<ModuleRow[]>([]);
  const [lessons, setLessons] = useState<LessonRow[]>([]);
  const [progress, setProgress] = useState<ProgressRow[]>([]);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [savingProgress, setSavingProgress] = useState(false);
  const [videoEnded, setVideoEnded] = useState(false);
  const [pdfLastPage, setPdfLastPage] = useState(false);
  const lastPosRef = useRef(0);
  const maxWatchRef = useRef(0);
  const playerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!user || !courseId) return;
      try {
        if (!isAdmin) {
          const { data: enr } = await supabase
            .from("enrollments")
            .select("id")
            .eq("user_id", user.id)
            .eq("course_id", courseId)
            .eq("status", "active")
            .maybeSingle();
          if (!enr) {
            setAllowed(false);
            setLoading(false);
            return;
          }
        }
        setAllowed(true);

        const { data: courseData } = await supabase.from("courses").select("*").eq("id", courseId).maybeSingle();
        const { data: moduleData } = await supabase
          .from("modules")
          .select("id, title, description, display_order")
          .eq("course_id", courseId)
          .eq("is_active", true)
          .order("display_order");

        const modRows = (moduleData as ModuleRow[] | null) ?? [];
        const moduleIds = modRows.map((m) => m.id);

        let lRows: LessonRow[] = [];
        if (moduleIds.length > 0) {
          const { data: lessonData } = await supabase
            .from("lessons")
            .select(
              "id, module_id, title, description, lesson_type, video_url, video_storage_path, material_url, material_storage_path, display_order, duration_seconds"
            )
            .in("module_id", moduleIds)
            .eq("is_active", true)
            .order("display_order");

          const baseLessons = (lessonData as LessonRow[] | null) ?? [];
          lRows = await Promise.all(
            baseLessons.map(async (lesson) => ({
              ...lesson,
              video_url:
                lesson.lesson_type === "video"
                  ? await resolveMediaUrl("lesson-videos", lesson.video_url, lesson.video_storage_path)
                  : null,
              material_url:
                lesson.lesson_type === "material"
                  ? await resolveMediaUrl("lesson-materials", lesson.material_url, lesson.material_storage_path)
                  : null,
            }))
          );
        }
        let progressRows: ProgressRow[] = [];
        if (lRows.length > 0) {
          const lessonIds = lRows.map((l) => l.id).filter(Boolean);
          let progressQuery = supabase
            .from("lesson_progress")
            .select("lesson_id, completed, progress_percent, last_position_seconds")
            .eq("user_id", user.id);
          progressQuery =
            lessonIds.length === 1 ? progressQuery.eq("lesson_id", lessonIds[0]) : progressQuery.in("lesson_id", lessonIds);
          const { data: progressData, error: progressError } = await progressQuery;
          if (progressError) {
            console.warn("[lesson_progress]", progressError.message);
          }
          progressRows = (progressData as ProgressRow[] | null) ?? [];
        }

        const rawCourse = (courseData as CourseRow | null) ?? null;
        const hydratedCourse = rawCourse
          ? {
              ...rawCourse,
              thumbnail_url: await resolveMediaUrl(
                "course-thumbnails",
                rawCourse.thumbnail_url,
                rawCourse.thumbnail_storage_path ?? null
              ),
            }
          : null;
        setCourse(hydratedCourse);
        setModules(modRows);
        setLessons(lRows);
        setProgress(progressRows);
      } finally {
        setLoading(false);
      }
    };
    void fetchData();
  }, [courseId, user, isAdmin]);

  const progressMap = useMemo(() => {
    const map = new Map<string, ProgressRow>();
    progress.forEach((p) => map.set(p.lesson_id, p));
    return map;
  }, [progress]);

  const nextLesson = useMemo(() => {
    const ordered = lessons.slice().sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0));
    if (!ordered.length) return null;
    const firstIncomplete = ordered.find((l) => !(progressMap.get(l.id)?.completed ?? false));
    return firstIncomplete ?? ordered[0];
  }, [lessons, progressMap]);

  const selectedLesson = useMemo(
    () => (selectedLessonId ? lessons.find((lesson) => lesson.id === selectedLessonId) ?? null : null),
    [lessons, selectedLessonId]
  );

  const selectedLessonProgress = selectedLesson ? progressMap.get(selectedLesson.id) : undefined;

  const overallPercent = useMemo(() => {
    if (!lessons.length) return 0;
    return Math.round((progress.filter((p) => p.completed).length / lessons.length) * 100);
  }, [lessons.length, progress]);

  const saveProgress = useCallback(
    async (
      positionSeconds: number,
      maxWatchedForPercent: number,
      completionIntent?: boolean /** true = marcar concluída; false = desmarcar; omitido = só salvar posição */
    ) => {
      if (!user || !selectedLesson) return;
      setSavingProgress(true);
      const duration = selectedLesson.duration_seconds ?? 0;
      const watched = Math.max(positionSeconds, maxWatchedForPercent);
      const percent =
        duration > 0
          ? Math.min(100, Math.round((watched / duration) * 100))
          : completionIntent === true
            ? 100
            : Math.round(selectedLessonProgress?.progress_percent ?? 0);

      let completed: boolean;
      if (completionIntent === true) completed = true;
      else if (completionIntent === false) completed = false;
      else completed = Boolean(selectedLessonProgress?.completed);

      await supabase.from("lesson_progress").upsert(
        {
          user_id: user.id,
          lesson_id: selectedLesson.id,
          last_position_seconds: Math.floor(positionSeconds),
          progress_percent: completed ? 100 : percent,
          completed,
        },
        { onConflict: "user_id,lesson_id" }
      );
      setProgress((prev) => {
        const next = prev.filter((item) => item.lesson_id !== selectedLesson.id);
        next.push({
          lesson_id: selectedLesson.id,
          completed,
          progress_percent: completed ? 100 : percent,
          last_position_seconds: Math.floor(positionSeconds),
        });
        return next;
      });
      setSavingProgress(false);
    },
    [user, selectedLesson, selectedLessonProgress]
  );

  const videoInitial = useMemo(() => {
    if (!selectedLesson || selectedLesson.lesson_type !== "video") {
      return { initialVideoTimeSeconds: 0, initialMaxWatchedSeconds: 0 };
    }
    const p = progressMap.get(selectedLesson.id);
    const dur = selectedLesson.duration_seconds ?? 0;
    const lp = p?.last_position_seconds ?? 0;
    const pp = p?.progress_percent ?? 0;
    const max = dur > 0 ? Math.min(dur, Math.max(lp, (pp / 100) * dur)) : lp;
    const t = dur > 0 ? Math.min(lp, max) : lp;
    return { initialVideoTimeSeconds: t, initialMaxWatchedSeconds: max };
  }, [selectedLesson, progressMap]);

  useEffect(() => {
    if (!selectedLessonId) return;
    setVideoEnded(false);
    setPdfLastPage(false);
  }, [selectedLessonId]);

  const completionEligible = useMemo(() => {
    if (!selectedLesson) return false;
    if (selectedLesson.lesson_type === "video") return videoEnded;
    return pdfLastPage;
  }, [selectedLesson, videoEnded, pdfLastPage]);

  useEffect(() => {
    if (!selectedLesson || selectedLesson.lesson_type !== "video") return;
    const id = window.setInterval(() => {
      void saveProgress(lastPosRef.current, maxWatchRef.current);
    }, 12000);
    return () => clearInterval(id);
  }, [selectedLesson?.id, selectedLesson?.lesson_type, saveProgress]);

  const selectLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setTimeout(() => {
      playerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  };

  const continueWatching = () => {
    if (!nextLesson) return;
    selectLesson(nextLesson.id);
  };

  const moduleProgress = (moduleId: string) => {
    const moduleLessons = lessons.filter((lesson) => lesson.module_id === moduleId);
    if (!moduleLessons.length) return 0;
    const completed = moduleLessons.filter((lesson) => progressMap.get(lesson.id)?.completed).length;
    return Math.round((completed / moduleLessons.length) * 100);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!allowed) {
    return (
      <EmptyState
        icon={Lock}
        title="Acesso não autorizado"
        description="Você não está matriculado neste curso."
        primaryAction={{ label: "Voltar para cursos", to: "/escola/cursos" }}
      />
    );
  }

  if (!course) {
    return <p className="text-muted-foreground">Curso não encontrado.</p>;
  }

  return (
    <CourseDetailPremium>
      <CourseBreadcrumb courseTitle={course.title} />

      <div className="lg:hidden">
        <CourseLearningHero
          variant="compact"
          title={course.title}
          description={course.description}
          thumbnailUrl={course.thumbnail_url}
          thumbnailAlt={course.title}
          progressPercent={overallPercent}
          lessonCount={lessons.length}
          onContinue={continueWatching}
          continueDisabled={lessons.length === 0}
        />
      </div>
      <div className="hidden lg:block">
        <CourseLearningHero
          title={course.title}
          description={course.description}
          thumbnailUrl={course.thumbnail_url}
          thumbnailAlt={course.title}
          progressPercent={overallPercent}
          lessonCount={lessons.length}
          onContinue={continueWatching}
          continueDisabled={lessons.length === 0}
        />
      </div>

      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col gap-6 xl:grid xl:grid-cols-[minmax(0,1fr)_400px] xl:items-start xl:gap-8"
      >
        <div ref={playerRef} className="order-1 min-w-0 xl:order-none">
          <IntegratedLessonPlayer
            lesson={selectedLesson}
            hasLessons={lessons.length > 0}
            saving={savingProgress}
            isCompleted={Boolean(selectedLesson && progressMap.get(selectedLesson.id)?.completed)}
            progressPercent={selectedLesson ? Math.round(progressMap.get(selectedLesson.id)?.progress_percent ?? 0) : 0}
            completionEligible={completionEligible}
            initialVideoTimeSeconds={videoInitial.initialVideoTimeSeconds}
            initialMaxWatchedSeconds={videoInitial.initialMaxWatchedSeconds}
            onStartFirst={continueWatching}
            onToggleComplete={() => {
              const done = Boolean(selectedLesson && progressMap.get(selectedLesson.id)?.completed);
              void saveProgress(lastPosRef.current, maxWatchRef.current, done ? false : true);
            }}
            onVideoTick={(t, mx) => {
              lastPosRef.current = t;
              maxWatchRef.current = mx;
            }}
            onVideoPauseSave={(t, mx) => void saveProgress(t, mx)}
            onVideoEnded={(t, mx) => {
              setVideoEnded(true);
              void saveProgress(t, mx);
            }}
            onPdfReachedLastPage={() => setPdfLastPage(true)}
          />
        </div>

        <aside className="order-2 space-y-4 xl:order-none xl:max-h-[calc(100vh-8rem)] xl:overflow-y-auto xl:pr-1">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Conteúdo do treinamento</p>
          {modules.length === 0 ? (
            <EmptyState
              icon={Lock}
              title="Sem módulos publicados"
              description="Este curso ainda não possui módulos ativos."
            />
          ) : (
            modules.map((module, idx) => {
              const moduleLessons = lessons
                .filter((l) => l.module_id === module.id)
                .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0));
              return (
                <ModuleAccordionPremium
                  key={module.id}
                  index={idx + 1}
                  title={module.title}
                  description={module.description}
                  lessonCount={moduleLessons.length}
                  progressPercent={moduleProgress(module.id)}
                  defaultOpen={idx === 0}
                >
                  {moduleLessons.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border/80 bg-white/60 p-4 text-sm text-muted-foreground">
                      Nenhuma aula neste módulo ainda.
                    </div>
                  ) : (
                    moduleLessons.map((lesson) => {
                      const p = progressMap.get(lesson.id);
                      const percent = Math.round(p?.progress_percent ?? 0);
                      const isCompleted = p?.completed ?? false;
                      const durLabel = lesson.duration_seconds
                        ? `${Math.ceil(lesson.duration_seconds / 60)} min`
                        : "Duração livre";
                      return (
                        <LessonRowPremium
                          key={lesson.id}
                          title={lesson.title}
                          subtitle={durLabel}
                          type={lesson.lesson_type}
                          status={isCompleted ? "completed" : percent > 0 ? "in-progress" : "not-started"}
                          actionLabel={isCompleted ? "Revisar" : percent > 0 ? "Continuar" : "Assistir"}
                          selected={lesson.id === selectedLessonId}
                          lessonProgressPercent={percent}
                          onOpen={() => selectLesson(lesson.id)}
                        />
                      );
                    })
                  )}
                </ModuleAccordionPremium>
              );
            })
          )}
        </aside>
      </motion.section>
    </CourseDetailPremium>
  );
}
