import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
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
import { Button } from "@/components/ui/button";
import { ArrowLeft, BookOpenText, CheckCircle2, Circle, Loader2, PlayCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ds";
import { VaPremiumPdfViewer, VaPremiumVideoPlayer } from "@/components/learning";
import { cn } from "@/lib/utils";

interface LessonData {
  id: string;
  module_id: string;
  title: string;
  description: string | null;
  lesson_type: "video" | "material";
  video_url: string | null;
  video_storage_path: string | null;
  material_url: string | null;
  material_storage_path: string | null;
  material_type?: string | null;
  duration_seconds: number | null;
}

export default function VideoPlayer() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [lesson, setLesson] = useState<LessonData | null>(null);
  const [courseId, setCourseId] = useState<string | null>(null);
  const [resolvedVideoUrl, setResolvedVideoUrl] = useState<string | null>(null);
  const [resolvedMaterialUrl, setResolvedMaterialUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [denied, setDenied] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [lastPositionSeconds, setLastPositionSeconds] = useState(0);
  const [maxWatchedSeconds, setMaxWatchedSeconds] = useState(0);
  const [durationSeconds, setDurationSeconds] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState<number | null>(null);
  const [totalPages, setTotalPages] = useState<number | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [savingProgress, setSavingProgress] = useState(false);
  const [videoEnded, setVideoEnded] = useState(false);
  const [pdfLastPage, setPdfLastPage] = useState(false);
  const lastPosRef = useRef(0);
  const maxWatchRef = useRef(0);
  const durationRef = useRef(0);
  const currentPageRef = useRef<number | null>(null);
  const totalPagesRef = useRef<number | null>(null);
  const pdfSaveTimerRef = useRef<number | null>(null);

  const canPlayVideo = useMemo(
    () => lesson?.lesson_type === "video" && Boolean(resolvedVideoUrl),
    [lesson?.lesson_type, resolvedVideoUrl]
  );
  const canReadMaterial = useMemo(
    () => lesson?.lesson_type === "material" && Boolean(resolvedMaterialUrl),
    [lesson?.lesson_type, resolvedMaterialUrl]
  );

  const mergeProgressRow = useCallback((row: LessonProgressSummary | null) => {
    if (!row) return;
    setProgressPercent(row.progress_percent ?? 0);
    setLastPositionSeconds(Number(row.last_position_seconds ?? 0));
    setMaxWatchedSeconds(Number(row.max_watched_seconds ?? 0));
    setDurationSeconds(row.duration_seconds ?? null);
    setCurrentPage(row.current_page ?? null);
    setTotalPages(row.total_pages ?? null);
    setIsCompleted(Boolean(row.completed));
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
      if (!user || !lesson) return;
      setSavingProgress(true);
      try {
        const row = await updateLessonProgress({
          userId: user.id,
          courseId,
          moduleId: lesson.module_id,
          lessonId: lesson.id,
          contentType: contentTypeForLesson(lesson),
          lastPositionSeconds: Math.floor(positionSeconds),
          maxWatchedSeconds: Math.floor(maxWatchedForPercent),
          durationSeconds: extra?.durationSeconds ?? (durationRef.current || lesson.duration_seconds),
          currentPage: extra?.currentPage ?? currentPageRef.current,
          totalPages: extra?.totalPages ?? totalPagesRef.current,
          progressPercent: extra?.progressPercent ?? undefined,
        });
        mergeProgressRow(row);
      } finally {
        setSavingProgress(false);
      }
    },
    [courseId, lesson, mergeProgressRow, user]
  );

  const markLessonComplete = useCallback(async () => {
    if (!user || !lesson || isCompleted) return;
    setSavingProgress(true);
    try {
      const row = await completeLesson({
        userId: user.id,
        courseId,
        moduleId: lesson.module_id,
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        contentType: contentTypeForLesson(lesson),
        lastPositionSeconds: Math.floor(lastPosRef.current),
        maxWatchedSeconds: Math.floor(maxWatchRef.current),
        durationSeconds: durationRef.current || lesson.duration_seconds,
        currentPage: currentPageRef.current,
        totalPages: totalPagesRef.current,
      });
      mergeProgressRow(row);
      await queryClient.invalidateQueries({ queryKey: learningQueryKeys.all });
    } finally {
      setSavingProgress(false);
    }
  }, [courseId, isCompleted, lesson, mergeProgressRow, queryClient, user]);

  useEffect(() => {
    if (!authLoading && !user) navigate("/login");
  }, [authLoading, user, navigate]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user || !lessonId) return;
      try {
        const { data: lessonData } = await supabase.from("lessons").select("*").eq("id", lessonId).eq("is_active", true).maybeSingle();
        if (!lessonData) {
          setDenied(true);
          setLoading(false);
          return;
        }

        const row = lessonData as LessonData;
        const { data: moduleData } = await supabase.from("modules").select("course_id").eq("id", row.module_id).maybeSingle();
        const courseId = moduleData?.course_id;
        if (!courseId) {
          setDenied(true);
          setLoading(false);
          return;
        }
        setCourseId(courseId);

        const videoResolved =
          row.lesson_type === "video"
            ? await resolveMediaUrl("lesson-videos", row.video_url, row.video_storage_path)
            : null;
        const materialResolved =
          row.lesson_type === "material"
            ? await resolveMediaUrl("lesson-materials", row.material_url, row.material_storage_path)
            : null;

        setLesson(row);
        setResolvedVideoUrl(videoResolved);
        setResolvedMaterialUrl(materialResolved);

        const { data: pData } = await supabase
          .from("lesson_progress")
          .select("last_position_seconds, max_watched_seconds, duration_seconds, current_page, total_pages, progress_percent, completed")
          .eq("user_id", user.id)
          .eq("lesson_id", row.id)
          .maybeSingle();

        const storedLastPosition = Number(pData?.last_position_seconds ?? 0);
        const storedMaxWatched = Number(pData?.max_watched_seconds ?? 0);
        const storedDuration = Number(pData?.duration_seconds ?? row.duration_seconds ?? 0);
        const storedCurrentPage = pData?.current_page ?? null;
        const storedTotalPages = pData?.total_pages ?? null;
        setLastPositionSeconds(storedLastPosition);
        setMaxWatchedSeconds(storedMaxWatched);
        setDurationSeconds(storedDuration || null);
        setCurrentPage(storedCurrentPage);
        setTotalPages(storedTotalPages);
        setProgressPercent(pData?.progress_percent ?? 0);
        setIsCompleted(pData?.completed ?? false);
        lastPosRef.current = storedLastPosition;
        maxWatchRef.current = storedMaxWatched;
        durationRef.current = storedDuration;
        currentPageRef.current = storedCurrentPage;
        totalPagesRef.current = storedTotalPages;
        setVideoEnded(Boolean(pData?.completed) || (storedDuration > 0 && storedMaxWatched >= storedDuration * 0.95) || Number(pData?.progress_percent ?? 0) >= 95);
        setPdfLastPage(Boolean(pData?.completed) || (Number(storedTotalPages ?? 0) > 0 && Number(storedCurrentPage ?? 0) >= Number(storedTotalPages ?? 0)));
      } finally {
        setLoading(false);
      }
    };
    void fetchData();
  }, [lessonId, user]);

  const videoInitial = useMemo(() => {
    if (!lesson || lesson.lesson_type !== "video") {
      return { t: 0, max: 0 };
    }
    const dur = durationSeconds ?? lesson.duration_seconds ?? 0;
    const lp = lastPositionSeconds;
    const pp = progressPercent;
    const max = dur > 0 ? Math.min(dur, Math.max(lp, maxWatchedSeconds, (pp / 100) * dur)) : Math.max(lp, maxWatchedSeconds);
    const t = dur > 0 ? Math.min(lp, max) : lp;
    return { t, max };
  }, [lesson, lastPositionSeconds, maxWatchedSeconds, durationSeconds, progressPercent]);

  useEffect(() => {
    if (!lesson || lesson.lesson_type !== "video") return;
    const id = window.setInterval(() => {
      void saveProgress(lastPosRef.current, maxWatchRef.current, { durationSeconds: durationRef.current });
    }, 12000);
    return () => clearInterval(id);
  }, [lesson, saveProgress]);

  useEffect(() => {
    return () => {
      if (pdfSaveTimerRef.current) window.clearTimeout(pdfSaveTimerRef.current);
    };
  }, []);

  const handlePdfPageChange = useCallback(
    (page: number, pages: number) => {
      currentPageRef.current = page;
      totalPagesRef.current = pages;
      setCurrentPage(page);
      setTotalPages(pages);
      if (pages > 0 && page >= pages) setPdfLastPage(true);
      if (pdfSaveTimerRef.current) window.clearTimeout(pdfSaveTimerRef.current);
      const nextPercent = pages > 0 ? Math.round((page / pages) * 100) : undefined;
      pdfSaveTimerRef.current = window.setTimeout(() => {
        void saveProgress(0, 0, { currentPage: page, totalPages: pages, progressPercent: nextPercent });
      }, 650);
    },
    [saveProgress]
  );

  const completionEligible = useMemo(() => {
    if (!lesson) return false;
    if (isCompleted) return true;
    if (lesson.lesson_type === "video") {
      const duration = durationRef.current || durationSeconds || lesson.duration_seconds || 0;
      const maxWatched = Math.max(maxWatchRef.current, maxWatchedSeconds);
      return videoEnded || progressPercent >= 95 || (duration > 0 && maxWatched >= duration * 0.95);
    }
    return pdfLastPage || (Number(totalPages ?? 0) > 0 && Number(currentPage ?? 0) >= Number(totalPages ?? 0));
  }, [lesson, isCompleted, videoEnded, progressPercent, maxWatchedSeconds, durationSeconds, pdfLastPage, currentPage, totalPages]);

  const completeDisabled = savingProgress || (!isCompleted && !completionEligible);

  if (authLoading || loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (denied || !lesson) {
    return (
      <div className="container py-6">
        <EmptyState
          icon={Circle}
          title="Acesso negado"
          description="Você não possui matrícula para esta aula."
          primaryAction={{ label: "Voltar para cursos", to: "/escola/cursos" }}
        />
      </div>
    );
  }

  return (
    <div className="container space-y-5 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="outline">
          <Link to="/escola/cursos">
            <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
          </Link>
        </Button>
        <Button
          variant={isCompleted ? "default" : "outline"}
          className={cn(completeDisabled && "cursor-not-allowed opacity-45")}
          onClick={() => void markLessonComplete()}
          disabled={completeDisabled}
        >
          {savingProgress ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : isCompleted ? (
            <CheckCircle2 className="mr-2 h-4 w-4" />
          ) : (
            <Circle className="mr-2 h-4 w-4" />
          )}
          {isCompleted ? "Concluída" : "Marcar concluída"}
        </Button>
      </div>

      {!completeDisabled || isCompleted ? null : (
        <p className="text-center text-xs text-muted-foreground">
          {lesson.lesson_type === "video"
            ? "Assista ao conteúdo completo para liberar a conclusão."
            : "Percorra o material até a última página para liberar a conclusão."}
        </p>
      )}

      <Card>
        <CardContent className="space-y-4 p-6">
          <h1 className="font-heading text-2xl font-bold">{lesson.title}</h1>
          {lesson.description ? <p className="text-muted-foreground">{lesson.description}</p> : null}
          <p className="text-sm text-muted-foreground">
            Progresso: {progressPercent}% {savingProgress ? "• salvando..." : ""}
          </p>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full bg-brand-blue" style={{ width: `${progressPercent}%` }} />
          </div>
        </CardContent>
      </Card>

      {canPlayVideo ? (
        <div className="overflow-hidden rounded-3xl border border-brand-blue/30 bg-gradient-to-br from-slate-950 via-slate-900 to-[#0c1222] p-4 shadow-2xl ring-1 ring-brand-blue/20 md:p-6">
          <VaPremiumVideoPlayer
            lessonKey={lesson.id}
            src={resolvedVideoUrl!}
            initialTimeSeconds={videoInitial.t}
            initialMaxWatchedSeconds={videoInitial.max}
            onTick={(t, mx, duration) => {
              lastPosRef.current = t;
              maxWatchRef.current = mx;
              durationRef.current = duration;
              setDurationSeconds(duration || null);
            }}
            onPause={(t, mx, duration) => {
              durationRef.current = duration;
              setDurationSeconds(duration || null);
              void saveProgress(t, mx, { durationSeconds: duration });
            }}
            onEnded={(t, mx, duration) => {
              durationRef.current = duration;
              setDurationSeconds(duration || null);
              setVideoEnded(true);
              void saveProgress(t, Math.max(mx, duration), { durationSeconds: duration, progressPercent: 100 });
            }}
          />
        </div>
      ) : canReadMaterial ? (
        <div className="space-y-4">
          <VaPremiumPdfViewer
            lessonKey={lesson.id}
            url={resolvedMaterialUrl!}
            title={lesson.title}
            initialPage={currentPage ?? 1}
            onPageChange={handlePdfPageChange}
            onReachedLastPage={() => setPdfLastPage(true)}
          />
          <div className="rounded-xl border border-dashed border-muted-foreground/25 bg-muted/30 px-4 py-3 text-center text-xs text-muted-foreground">
            <BookOpenText className="mx-auto mb-1 h-5 w-5 opacity-70" />
            Leitura protegida — sem download pela interface.
          </div>
        </div>
      ) : (
        <EmptyState icon={PlayCircle} title="Conteúdo indisponível" description="Esta aula não possui mídia vinculada." />
      )}
    </div>
  );
}
