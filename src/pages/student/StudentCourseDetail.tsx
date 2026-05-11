import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { resolveMediaUrl } from "@/lib/storage";
import {
  completeLesson,
  contentTypeForLesson,
  learningQueryKeys,
  updateLessonProgress,
  type LessonProgressSummary,
} from "@/services/learningProgress";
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
  course_id?: string | null;
  module_id?: string | null;
  content_type?: "video" | "pdf" | "material" | "lesson";
  completed: boolean;
  progress_percent: number;
  last_position_seconds?: number | null;
  max_watched_seconds?: number | null;
  duration_seconds?: number | null;
  current_page?: number | null;
  total_pages?: number | null;
  completed_at?: string | null;
  updated_at?: string | null;
}

export default function StudentCourseDetail() {
  const { courseId } = useParams();
  const { user, isAdmin } = useAuth();
  const queryClient = useQueryClient();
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
  const durationRef = useRef(0);
  const currentPageRef = useRef<number | null>(null);
  const totalPagesRef = useRef<number | null>(null);
  const pdfSaveTimerRef = useRef<number | null>(null);
  const playerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!user || !courseId) return;
      try {
        if (!isAdmin) {
          const { data: activeCourse } = await supabase
            .from("courses")
            .select("id")
            .eq("id", courseId)
            .eq("is_active", true)
            .maybeSingle();
          if (!activeCourse) {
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
            .select("lesson_id, course_id, module_id, content_type, completed, progress_percent, last_position_seconds, max_watched_seconds, duration_seconds, current_page, total_pages, completed_at, updated_at")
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

  const mergeProgressRow = useCallback((row: LessonProgressSummary | ProgressRow | null) => {
    if (!row) return;
    setProgress((prev) => {
      const next = prev.filter((item) => item.lesson_id !== row.lesson_id);
      next.push({
        lesson_id: row.lesson_id,
        course_id: row.course_id,
        module_id: row.module_id,
        content_type: row.content_type,
        completed: Boolean(row.completed),
        progress_percent: row.progress_percent ?? 0,
        last_position_seconds: row.last_position_seconds ?? 0,
        max_watched_seconds: row.max_watched_seconds ?? null,
        duration_seconds: row.duration_seconds ?? null,
        current_page: row.current_page ?? null,
        total_pages: row.total_pages ?? null,
        completed_at: row.completed_at ?? null,
        updated_at: row.updated_at ?? null,
      });
      return next;
    });
  }, []);

  const saveProgress = useCallback(
    async (
      positionSeconds: number,
      maxWatchedForPercent: number,
      extra?: {
        durationSeconds?: number | null;
        currentPage?: number | null;
        totalPages?: number | null;
        progressPercent?: number | null;
      }
    ) => {
      if (!user || !selectedLesson) return;
      setSavingProgress(true);
      try {
        const row = await updateLessonProgress({
          userId: user.id,
          courseId,
          moduleId: selectedLesson.module_id,
          lessonId: selectedLesson.id,
          contentType: contentTypeForLesson(selectedLesson),
          lastPositionSeconds: Math.floor(positionSeconds),
          maxWatchedSeconds: Math.floor(maxWatchedForPercent),
          durationSeconds: extra?.durationSeconds ?? (durationRef.current || selectedLesson.duration_seconds),
          currentPage: extra?.currentPage ?? currentPageRef.current,
          totalPages: extra?.totalPages ?? totalPagesRef.current,
          progressPercent: extra?.progressPercent ?? undefined,
        });
        mergeProgressRow(row);
      } finally {
        setSavingProgress(false);
      }
    },
    [courseId, mergeProgressRow, selectedLesson, user]
  );

  const markSelectedLessonComplete = useCallback(async () => {
    if (!user || !selectedLesson) return;
    if (selectedLessonProgress?.completed) return;
    setSavingProgress(true);
    try {
      const row = await completeLesson({
        userId: user.id,
        courseId,
        moduleId: selectedLesson.module_id,
        lessonId: selectedLesson.id,
        lessonTitle: selectedLesson.title,
        contentType: contentTypeForLesson(selectedLesson),
        lastPositionSeconds: Math.floor(lastPosRef.current),
        maxWatchedSeconds: Math.floor(maxWatchRef.current),
        durationSeconds: durationRef.current || selectedLesson.duration_seconds,
        currentPage: currentPageRef.current,
        totalPages: totalPagesRef.current,
      });
      mergeProgressRow(row);
      await queryClient.invalidateQueries({ queryKey: learningQueryKeys.all });
    } finally {
      setSavingProgress(false);
    }
  }, [courseId, mergeProgressRow, queryClient, selectedLesson, selectedLessonProgress?.completed, user]);

  const videoInitial = useMemo(() => {
    if (!selectedLesson || selectedLesson.lesson_type !== "video") {
      return { initialVideoTimeSeconds: 0, initialMaxWatchedSeconds: 0 };
    }
    const p = progressMap.get(selectedLesson.id);
    const dur = p?.duration_seconds ?? selectedLesson.duration_seconds ?? 0;
    const lp = p?.last_position_seconds ?? 0;
    const pp = p?.progress_percent ?? 0;
    const watchedMax = p?.max_watched_seconds ?? 0;
    const max = dur > 0 ? Math.min(dur, Math.max(lp, watchedMax, (pp / 100) * dur)) : Math.max(lp, watchedMax);
    const t = dur > 0 ? Math.min(lp, max) : lp;
    return { initialVideoTimeSeconds: t, initialMaxWatchedSeconds: max };
  }, [selectedLesson, progressMap]);

  useEffect(() => {
    if (!selectedLesson) return;
    const p = selectedLessonProgress;
    lastPosRef.current = Number(p?.last_position_seconds ?? 0);
    maxWatchRef.current = Number(p?.max_watched_seconds ?? 0);
    durationRef.current = Number(p?.duration_seconds ?? selectedLesson.duration_seconds ?? 0);
    currentPageRef.current = p?.current_page ?? null;
    totalPagesRef.current = p?.total_pages ?? null;
    const watchedEnough =
      selectedLesson.lesson_type === "video" &&
      (Boolean(p?.completed) ||
        Number(p?.progress_percent ?? 0) >= 95 ||
        (durationRef.current > 0 && maxWatchRef.current >= durationRef.current * 0.95));
    const readEnough =
      selectedLesson.lesson_type === "material" &&
      (Boolean(p?.completed) ||
        (Number(p?.total_pages ?? 0) > 0 && Number(p?.current_page ?? 0) >= Number(p?.total_pages ?? 0)));
    setVideoEnded(watchedEnough);
    setPdfLastPage(readEnough);
    if (pdfSaveTimerRef.current) {
      window.clearTimeout(pdfSaveTimerRef.current);
      pdfSaveTimerRef.current = null;
    }
  }, [selectedLesson, selectedLessonProgress]);

  const completionEligible = useMemo(() => {
    if (!selectedLesson) return false;
    if (selectedLessonProgress?.completed) return true;
    if (selectedLesson.lesson_type === "video") {
      const duration = durationRef.current || selectedLessonProgress?.duration_seconds || selectedLesson.duration_seconds || 0;
      const maxWatched = Math.max(maxWatchRef.current, Number(selectedLessonProgress?.max_watched_seconds ?? 0));
      return videoEnded || Number(selectedLessonProgress?.progress_percent ?? 0) >= 95 || (duration > 0 && maxWatched >= duration * 0.95);
    }
    return (
      pdfLastPage ||
      (Number(selectedLessonProgress?.total_pages ?? 0) > 0 &&
        Number(selectedLessonProgress?.current_page ?? 0) >= Number(selectedLessonProgress?.total_pages ?? 0))
    );
  }, [selectedLesson, selectedLessonProgress, videoEnded, pdfLastPage]);

  useEffect(() => {
    if (!selectedLesson || selectedLesson.lesson_type !== "video") return;
    const id = window.setInterval(() => {
      void saveProgress(lastPosRef.current, maxWatchRef.current, { durationSeconds: durationRef.current });
    }, 12000);
    return () => clearInterval(id);
  }, [selectedLesson, saveProgress]);

  useEffect(() => {
    return () => {
      if (pdfSaveTimerRef.current) window.clearTimeout(pdfSaveTimerRef.current);
    };
  }, []);

  const handlePdfPageChange = useCallback(
    (currentPage: number, totalPages: number) => {
      currentPageRef.current = currentPage;
      totalPagesRef.current = totalPages;
      if (totalPages > 0 && currentPage >= totalPages) setPdfLastPage(true);
      if (pdfSaveTimerRef.current) window.clearTimeout(pdfSaveTimerRef.current);
      const progressPercent = totalPages > 0 ? Math.round((currentPage / totalPages) * 100) : undefined;
      pdfSaveTimerRef.current = window.setTimeout(() => {
        void saveProgress(0, 0, { currentPage, totalPages, progressPercent });
      }, 650);
    },
    [saveProgress]
  );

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
        description="Este curso não está disponível ou foi desativado."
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
            initialPdfPage={selectedLessonProgress?.current_page ?? 1}
            onStartFirst={continueWatching}
            onToggleComplete={() => void markSelectedLessonComplete()}
            onVideoTick={(t, mx, duration) => {
              lastPosRef.current = t;
              maxWatchRef.current = mx;
              durationRef.current = duration;
            }}
            onVideoPauseSave={(t, mx, duration) => {
              durationRef.current = duration;
              void saveProgress(t, mx, { durationSeconds: duration });
            }}
            onVideoEnded={(t, mx, duration) => {
              durationRef.current = duration;
              setVideoEnded(true);
              void saveProgress(t, Math.max(mx, duration), { durationSeconds: duration, progressPercent: 100 });
            }}
            onPdfPageChange={handlePdfPageChange}
            onPdfReachedLastPage={() => setPdfLastPage(true)}
          />
        </div>

        <aside className="surface-section order-2 space-y-3 rounded-[var(--radius-card)] p-3 sm:p-4 xl:order-none xl:max-h-[calc(100vh-8rem)] xl:overflow-y-auto">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[color:var(--text-secondary)]">
                Conteúdo do treinamento
              </p>
              <p className="mt-0.5 text-[11px] text-[color:var(--text-tertiary)]">
                {modules.length} {modules.length === 1 ? "módulo" : "módulos"} · {lessons.length} aulas
              </p>
            </div>
            <span className="font-mono text-[10px] tabular-nums text-[color:var(--text-tertiary)]">
              {overallPercent}%
            </span>
          </div>
          <div className="divider-soft" aria-hidden />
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
                    <div className="rounded-[var(--radius-card)] border border-dashed border-[color:var(--border-soft)] bg-[var(--surface)] p-4 text-sm text-[color:var(--text-secondary)]">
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
