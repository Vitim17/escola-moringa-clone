import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { resolveMediaUrl } from "@/lib/storage";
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
  duration_seconds: number | null;
}

export default function VideoPlayer() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const { user, loading: authLoading, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [lesson, setLesson] = useState<LessonData | null>(null);
  const [resolvedVideoUrl, setResolvedVideoUrl] = useState<string | null>(null);
  const [resolvedMaterialUrl, setResolvedMaterialUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [denied, setDenied] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [lastPositionSeconds, setLastPositionSeconds] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [savingProgress, setSavingProgress] = useState(false);
  const [videoEnded, setVideoEnded] = useState(false);
  const [pdfLastPage, setPdfLastPage] = useState(false);
  const lastPosRef = useRef(0);
  const maxWatchRef = useRef(0);

  const canPlayVideo = useMemo(
    () => lesson?.lesson_type === "video" && Boolean(resolvedVideoUrl),
    [lesson?.lesson_type, resolvedVideoUrl]
  );
  const canReadMaterial = useMemo(
    () => lesson?.lesson_type === "material" && Boolean(resolvedMaterialUrl),
    [lesson?.lesson_type, resolvedMaterialUrl]
  );

  const saveProgress = useCallback(
    async (
      positionSeconds: number,
      maxWatchedForPercent: number,
      completionIntent?: boolean
    ) => {
      if (!user || !lesson) return;
      setSavingProgress(true);
      const duration = lesson.duration_seconds ?? 0;
      const watched = Math.max(positionSeconds, maxWatchedForPercent);
      const percent =
        duration > 0
          ? Math.min(100, Math.round((watched / duration) * 100))
          : completionIntent === true
            ? 100
            : progressPercent;

      let completed: boolean;
      if (completionIntent === true) completed = true;
      else if (completionIntent === false) completed = false;
      else completed = isCompleted;

      await supabase.from("lesson_progress").upsert(
        {
          user_id: user.id,
          lesson_id: lesson.id,
          last_position_seconds: Math.floor(positionSeconds),
          progress_percent: completed ? 100 : percent,
          completed,
        },
        { onConflict: "user_id,lesson_id" }
      );
      setProgressPercent(completed ? 100 : percent);
      setIsCompleted(completed);
      setSavingProgress(false);
    },
    [user, lesson, progressPercent, isCompleted]
  );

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

        const { data: enr } = await supabase
          .from("enrollments")
          .select("id")
          .eq("user_id", user.id)
          .eq("course_id", courseId)
          .eq("status", "active")
          .maybeSingle();

        if (!enr && !isAdmin) {
          setDenied(true);
          setLoading(false);
          return;
        }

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
          .select("last_position_seconds, progress_percent, completed")
          .eq("user_id", user.id)
          .eq("lesson_id", row.id)
          .maybeSingle();

        setLastPositionSeconds(pData?.last_position_seconds ?? 0);
        setProgressPercent(pData?.progress_percent ?? 0);
        setIsCompleted(pData?.completed ?? false);
        setVideoEnded(false);
        setPdfLastPage(false);
      } finally {
        setLoading(false);
      }
    };
    void fetchData();
  }, [lessonId, user, isAdmin]);

  const videoInitial = useMemo(() => {
    if (!lesson || lesson.lesson_type !== "video") {
      return { t: 0, max: 0 };
    }
    const dur = lesson.duration_seconds ?? 0;
    const lp = lastPositionSeconds;
    const pp = progressPercent;
    const max = dur > 0 ? Math.min(dur, Math.max(lp, (pp / 100) * dur)) : lp;
    const t = dur > 0 ? Math.min(lp, max) : lp;
    return { t, max };
  }, [lesson, lastPositionSeconds, progressPercent]);

  useEffect(() => {
    if (!lesson || lesson.lesson_type !== "video") return;
    const id = window.setInterval(() => {
      void saveProgress(lastPosRef.current, maxWatchRef.current);
    }, 12000);
    return () => clearInterval(id);
  }, [lesson?.id, lesson?.lesson_type, saveProgress]);

  const completionEligible = useMemo(() => {
    if (!lesson) return false;
    if (lesson.lesson_type === "video") return videoEnded;
    return pdfLastPage;
  }, [lesson, videoEnded, pdfLastPage]);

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
          onClick={() => void saveProgress(lastPosRef.current, maxWatchRef.current, isCompleted ? false : true)}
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
            onTick={(t, mx) => {
              lastPosRef.current = t;
              maxWatchRef.current = mx;
            }}
            onPause={(t, mx) => void saveProgress(t, mx)}
            onEnded={(t, mx) => {
              setVideoEnded(true);
              void saveProgress(t, mx);
            }}
          />
        </div>
      ) : canReadMaterial ? (
        <div className="space-y-4">
          <VaPremiumPdfViewer
            lessonKey={lesson.id}
            url={resolvedMaterialUrl!}
            title={lesson.title}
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
