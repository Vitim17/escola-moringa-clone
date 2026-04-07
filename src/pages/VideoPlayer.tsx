import { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Paywall } from "@/components/Paywall";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  ArrowLeft,
  Loader2,
  Play,
  Pause,
  Clock,
  CheckCircle2,
  Circle,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  PictureInPicture2,
} from "lucide-react";
import { LessonChapters } from "@/features/lesson/LessonChapters";
import { LessonTimeline } from "@/features/lesson/LessonTimeline";
import { getChaptersForVideo } from "@/content/chapters";
import { getStoredPosition, setStoredPosition } from "@/features/lesson/useLessonStorage";

interface VideoData {
  id: string;
  title: string;
  description: string | null;
  thumbnail: string | null;
  video_url: string;
  duration_minutes: number | null;
}

const SPEEDS = [1, 1.25, 1.5, 1.75, 2];

export default function VideoPlayer() {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [video, setVideo] = useState<VideoData | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastPosition, setLastPosition] = useState<number>(0);
  const [bufferedEnd, setBufferedEnd] = useState<number>(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [accessId, setAccessId] = useState<string | null>(null);
  const [marking, setMarking] = useState(false);
  const [showResumeDialog, setShowResumeDialog] = useState(false);
  const [showExitDialog, setShowExitDialog] = useState(false);
  const [pendingNavigate, setPendingNavigate] = useState<string | null>(null);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [stickyMini, setStickyMini] = useState(false);
  const [hasAccess, setHasAccess] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const saveProgressTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const totalSeconds = video?.duration_minutes ? video.duration_minutes * 60 : 0;
  const chapters = id ? getChaptersForVideo(id) : [];

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  const saveProgress = useCallback(
    async (currentTime: number, forceComplete?: boolean) => {
      if (!user || !id || !accessId) return;
      const position = Math.floor(currentTime);
      const progressPercent = totalSeconds > 0 ? (position / totalSeconds) * 100 : 0;
      const shouldComplete = forceComplete || progressPercent >= 90;
      try {
        await supabase
          .from("user_content_access")
          .update({
            last_position: position,
            completed: shouldComplete || isCompleted,
          })
          .eq("id", accessId);
        if (shouldComplete && !isCompleted) setIsCompleted(true);
      } catch (e) {
        console.error("Error saving progress:", e);
      }
      setStoredPosition(id, position);
    },
    [user, id, accessId, totalSeconds, isCompleted]
  );

  useEffect(() => {
    const fetchVideo = async () => {
      if (!id || !user) return;
      try {
        const [videoRes, progressRes, subRes, profPurchaseRes] = await Promise.all([
          supabase
            .from("videos")
            .select("*")
            .eq("id", id)
            .eq("is_active", true)
            .single(),
          supabase
            .from("user_content_access")
            .select("id, last_position, completed")
            .eq("user_id", user.id)
            .eq("video_id", id)
            .maybeSingle(),
          (supabase.from as any)("subscriptions")
            .select("plan, status")
            .eq("user_id", user.id)
            .eq("status", "active")
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle(),
          (supabase.from as any)("professional_purchases")
            .select("video_id")
            .eq("user_id", user.id)
            .eq("video_id", id)
            .eq("status", "paid")
            .maybeSingle(),
        ]);

        if (videoRes.error || !videoRes.data) {
          navigate("/dashboard");
          return;
        }

        const plan = subRes.data?.plan ?? null;
        const isProfPurchased = !!profPurchaseRes.data;
        const hasSub = plan === "basic" || plan === "vip";
        const isVip = plan === "vip";

        if (!hasSub && !isProfPurchased) {
          setHasAccess(false);
          setVideo(videoRes.data);
          setLoading(false);
          return;
        }

        setHasAccess(true);
        setVideo(videoRes.data);

        let initialPosition = 0;
        if (progressRes.data) {
          setAccessId(progressRes.data.id);
          setIsCompleted(progressRes.data.completed || false);
          if (progressRes.data.last_position) initialPosition = progressRes.data.last_position;
        } else {
          const { data: newAccess } = await supabase
            .from("user_content_access")
            .insert({
              user_id: user.id,
              video_id: id,
              last_position: 0,
              completed: false,
            })
            .select("id")
            .single();
          if (newAccess) setAccessId(newAccess.id);
        }

        const stored = getStoredPosition(id);
        if (stored != null && stored > 10) {
          setShowResumeDialog(true);
          setLastPosition(stored);
        } else {
          setLastPosition(initialPosition);
        }
      } catch (e) {
        console.error("Error fetching video:", e);
        navigate("/dashboard");
      } finally {
        setLoading(false);
      }
    };
    fetchVideo();
  }, [id, user, navigate]);

  useEffect(() => {
    if (!videoRef.current || showResumeDialog) return;
    if (lastPosition > 0) {
      const t = setTimeout(() => {
        if (videoRef.current) videoRef.current.currentTime = lastPosition;
      }, 500);
      return () => clearTimeout(t);
    }
  }, [showResumeDialog, lastPosition]);


  const updateBuffered = useCallback(() => {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    const buffered = v.buffered;
    for (let i = 0; i < buffered.length; i++) {
      if (buffered.start(i) <= v.currentTime && buffered.end(i) >= v.currentTime) {
        setBufferedEnd(buffered.end(i));
        return;
      }
    }
    if (buffered.length > 0) setBufferedEnd(buffered.end(buffered.length - 1));
  }, []);

  const handleTimeUpdate = useCallback(() => {
    if (!videoRef.current) return;
    const t = videoRef.current.currentTime;
    setLastPosition(t);
    updateBuffered();
    if (saveProgressTimeoutRef.current) clearTimeout(saveProgressTimeoutRef.current);
    saveProgressTimeoutRef.current = setTimeout(() => saveProgress(t), 5000);
  }, [saveProgress, updateBuffered]);

  const handlePause = useCallback(() => {
    if (videoRef.current) saveProgress(videoRef.current.currentTime);
  }, [saveProgress]);

  const handleEnded = useCallback(() => {
    if (videoRef.current) saveProgress(videoRef.current.currentTime, true);
  }, [saveProgress]);

  const seek = useCallback((seconds: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = seconds;
      setLastPosition(seconds);
    }
  }, []);

  useEffect(() => {
    window.addEventListener("beforeunload", () => {
      if (videoRef.current && accessId) {
        const pos = Math.floor(videoRef.current.currentTime);
        setStoredPosition(id!, pos);
      }
    });
    return () => {
      if (saveProgressTimeoutRef.current) clearTimeout(saveProgressTimeoutRef.current);
      if (videoRef.current && accessId) saveProgress(videoRef.current.currentTime);
    };
  }, [accessId, id, saveProgress]);

  const toggleCompleted = async () => {
    if (!accessId) return;
    setMarking(true);
    try {
      const newStatus = !isCompleted;
      await supabase.from("user_content_access").update({ completed: newStatus }).eq("id", accessId);
      setIsCompleted(newStatus);
      toast({ title: newStatus ? "Marcado como assistido!" : "Desmarcado" });
    } catch (e) {
      toast({ title: "Erro", variant: "destructive" });
    } finally {
      setMarking(false);
    }
  };

  const handleBackClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (videoRef.current && !videoRef.current.paused) {
      setShowExitDialog(true);
      setPendingNavigate("/dashboard/videos");
    } else {
      navigate("/dashboard/videos");
    }
  };

  const handleExitConfirm = () => {
    if (videoRef.current) {
      saveProgress(videoRef.current.currentTime);
      setStoredPosition(id!, videoRef.current.currentTime);
    }
    setShowExitDialog(false);
    if (pendingNavigate) navigate(pendingNavigate);
    setPendingNavigate(null);
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) videoRef.current.play();
    else videoRef.current.pause();
  };

  const stepBack = () => seek(Math.max(0, lastPosition - 10));
  const stepForward = () => seek(Math.min(totalSeconds, lastPosition + 10));

  useEffect(() => {
    if (!videoRef.current) return;
    videoRef.current.playbackRate = playbackRate;
  }, [playbackRate]);

  useEffect(() => {
    if (!videoRef.current) return;
    videoRef.current.muted = isMuted;
    videoRef.current.volume = isMuted ? 0 : volume;
  }, [isMuted, volume]);

  const toggleFullscreen = () => {
    if (!videoRef.current) return;
    if (!document.fullscreenElement) {
      videoRef.current.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const onFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  const togglePiP = () => {
    if (!videoRef.current) return;
    if (document.pictureInPictureElement) {
      document.exitPictureInPicture?.();
    } else {
      videoRef.current.requestPictureInPicture?.();
    }
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setStickyMini(!entry.isIntersecting),
      { threshold: 0, rootMargin: "-100px 0px 0px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target !== v && (e.target as HTMLElement).closest("input, textarea")) return;
      switch (e.key) {
        case " ":
          e.preventDefault();
          togglePlay();
          break;
        case "ArrowLeft":
          e.preventDefault();
          stepBack();
          break;
        case "ArrowRight":
          e.preventDefault();
          stepForward();
          break;
        case "f":
        case "F":
          if (!(e.target as HTMLElement).closest("input")) toggleFullscreen();
          break;
        case "m":
        case "M":
          e.preventDefault();
          setIsMuted((m) => !m);
          break;
        default:
          break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (authLoading || loading) {
    return (
      <Layout showFooter={false}>
        <div className="min-h-[80vh] flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden />
        </div>
      </Layout>
    );
  }

  if (!video) return null;

  if (hasAccess === false) {
    return (
      <Layout showFooter={false}>
        <div className="py-8 px-4">
          <Button variant="ghost" size="sm" className="mb-4" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4 mr-2" /> Voltar
          </Button>
          <Paywall
            title="Vídeo exclusivo para assinantes"
            description="Assine um plano para assistir a este conteúdo e todos os outros da Escola Moringa."
          />
        </div>
      </Layout>
    );
  }

  const isEmbedUrl =
    video.video_url.includes("youtube") ||
    video.video_url.includes("vimeo") ||
    video.video_url.includes("embed");

  const getEmbedUrl = (url: string) => {
    if (url.includes("youtube.com/watch?v=")) {
      const vid = url.split("v=")[1]?.split("&")[0];
      let u = `https://www.youtube.com/embed/${vid}`;
      if (lastPosition > 0) u += `?start=${Math.floor(lastPosition)}`;
      return u;
    }
    if (url.includes("youtu.be/")) {
      const vid = url.split("youtu.be/")[1]?.split("?")[0];
      let u = `https://www.youtube.com/embed/${vid}`;
      if (lastPosition > 0) u += `?start=${Math.floor(lastPosition)}`;
      return u;
    }
    return url;
  };

  const progressPercent = totalSeconds > 0 ? Math.min((lastPosition / totalSeconds) * 100, 100) : 0;

  return (
    <Layout showFooter={false}>
      <div ref={containerRef} className="min-h-screen bg-background">
        {/* Top bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-2 sm:gap-4 px-2 sm:px-4 py-2 sm:py-3 bg-card/95 backdrop-blur border-b border-border">
          <Button variant="ghost" size="sm" asChild className="flex-shrink-0">
            <a href="/dashboard/videos" onClick={handleBackClick} className="gap-1 sm:gap-2">
              <ArrowLeft className="h-4 w-4" aria-hidden />
              <span className="hidden sm:inline">Voltar</span>
            </a>
          </Button>
          <h1 className="font-heading text-sm sm:text-lg font-semibold text-foreground truncate flex-1 min-w-0">
            {video.title}
          </h1>
          <Button
            variant={isCompleted ? "default" : "outline"}
            size="sm"
            onClick={toggleCompleted}
            disabled={marking}
            className={`flex-shrink-0 ${isCompleted ? "bg-success hover:bg-success/90" : ""}`}
          >
            {marking ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            ) : isCompleted ? (
              <CheckCircle2 className="h-4 w-4" aria-hidden />
            ) : (
              <Circle className="h-4 w-4" aria-hidden />
            )}
            <span className="hidden sm:inline">{isCompleted ? "Assistido" : "Marcar como assistido"}</span>
          </Button>
        </div>

        <div className="mx-auto max-w-5xl px-2 sm:px-4">
          <div id="video-top">
            <div className="aspect-video bg-foreground relative" onContextMenu={(e) => e.preventDefault()}>
              {isEmbedUrl ? (
                <iframe
                  src={getEmbedUrl(video.video_url)}
                  className="w-full h-full"
                  title={video.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <>
                  <video
                    ref={videoRef}
                    src={video.video_url}
                    className="w-full h-full"
                    controlsList="nodownload"
                    onTimeUpdate={handleTimeUpdate}
                    onProgress={updateBuffered}
                    onCanPlay={updateBuffered}
                    onPause={handlePause}
                    onEnded={handleEnded}
                    onClick={togglePlay}
                    onContextMenu={(e) => e.preventDefault()}
                  >
                    Seu navegador não suporta vídeo.
                  </video>
                  {/* Custom controls overlay (native video only) */}
                  <div className="absolute bottom-0 left-0 right-0 p-2 sm:p-3 bg-gradient-to-t from-black/80 to-transparent flex flex-col gap-1.5 sm:gap-2">
                    <LessonTimeline
                      durationSeconds={totalSeconds}
                      currentTime={lastPosition}
                      chapters={chapters}
                      bufferedEnd={bufferedEnd}
                      onSeek={seek}
                    />
                    <div className="flex items-center gap-1 sm:gap-2 text-white">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 sm:h-9 sm:w-9 text-white hover:bg-white/20"
                        onClick={togglePlay}
                        aria-label="Play / Pausar"
                      >
                        {videoRef.current?.paused !== false ? (
                          <Play className="h-4 w-4 sm:h-5 sm:w-5" />
                        ) : (
                          <Pause className="h-4 w-4 sm:h-5 sm:w-5" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 sm:h-9 sm:w-9 text-white hover:bg-white/20"
                        onClick={stepBack}
                        aria-label="Voltar 10 segundos"
                      >
                        <RotateCcw className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 sm:h-9 sm:w-9 text-white hover:bg-white/20"
                        onClick={stepForward}
                        aria-label="Avançar 10 segundos"
                      >
                        <RotateCw className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </Button>
                      <select
                        className="h-8 sm:h-9 rounded bg-white/20 text-white text-xs sm:text-sm border-0 cursor-pointer px-1.5 sm:px-2"
                        value={playbackRate}
                        onChange={(e) => setPlaybackRate(Number(e.target.value))}
                        aria-label="Velocidade"
                      >
                        {SPEEDS.map((s) => (
                          <option key={s} value={s} className="bg-foreground text-background">
                            {s}x
                          </option>
                        ))}
                      </select>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 sm:h-9 sm:w-9 text-white hover:bg-white/20 hidden sm:flex"
                        onClick={() => setIsMuted((m) => !m)}
                        aria-label={isMuted ? "Ativar som" : "Silenciar"}
                      >
                        {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                      </Button>
                      <div className="flex-1" />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 sm:h-9 sm:w-9 text-white hover:bg-white/20 hidden sm:flex"
                        onClick={togglePiP}
                        aria-label="Picture-in-Picture"
                      >
                        <PictureInPicture2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 sm:h-9 sm:w-9 text-white hover:bg-white/20"
                        onClick={toggleFullscreen}
                        aria-label={isFullscreen ? "Sair da tela cheia" : "Tela cheia"}
                      >
                        {isFullscreen ? <Minimize className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> : <Maximize className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="border-b border-border p-3 sm:p-4 lg:p-6">
              <div className="flex items-start gap-2.5 sm:gap-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Play className="h-5 w-5 sm:h-6 sm:w-6 text-primary" aria-hidden />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="font-heading text-[0.95rem] font-bold text-foreground sm:text-xl">{video.title}</h2>
                  {video.duration_minutes && (
                    <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                      <Clock className="h-4 w-4" aria-hidden />
                      {video.duration_minutes} min
                    </p>
                  )}
                  {video.description && (
                    <p className="text-muted-foreground mt-2 text-sm">{video.description}</p>
                  )}
                </div>
              </div>
            </div>

            {!isEmbedUrl && chapters.length > 0 && (
              <div className="p-4 lg:p-6 border-b border-border">
                <LessonChapters
                  chapters={chapters}
                  currentTime={lastPosition}
                  onSeek={seek}
                />
              </div>
            )}
          </div>

        </div>

        {/* Sticky mini player */}
        {stickyMini && !isEmbedUrl && (
          <div className="fixed bottom-0 left-0 right-0 z-30 flex items-center gap-2 sm:gap-3 p-2 sm:p-3 bg-card border-t border-border shadow-lg">
            <div className="flex-1 flex items-center gap-2 sm:gap-3 min-w-0">
              <div className="w-16 sm:w-24 aspect-video rounded bg-muted overflow-hidden flex-shrink-0">
                {video.thumbnail ? (
                  <img src={video.thumbnail} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Play className="h-4 w-4 sm:h-6 sm:w-6 text-muted-foreground" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm font-medium text-foreground truncate">{video.title}</p>
                <div className="h-1 sm:h-1.5 rounded-full bg-muted mt-1 overflow-hidden">
                  <div
                    className="h-full bg-accent rounded-full transition-all"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={togglePlay} aria-label="Play / Pausar" className="h-8 w-8 sm:h-9 sm:w-9 flex-shrink-0">
              {videoRef.current?.paused !== false ? <Play className="h-4 w-4 sm:h-5 sm:w-5" /> : <Pause className="h-4 w-4 sm:h-5 sm:w-5" />}
            </Button>
            <Button variant="cta" size="sm" asChild className="flex-shrink-0 text-xs sm:text-sm">
              <a href="#video-top" onClick={() => containerRef.current?.scrollIntoView({ behavior: "smooth" })}>
                <span className="hidden sm:inline">Voltar para aula</span>
                <span className="sm:hidden">Voltar</span>
              </a>
            </Button>
          </div>
        )}

        {/* Continuar de onde parou? */}
        <AlertDialog open={showResumeDialog} onOpenChange={setShowResumeDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Continuar de onde parou?</AlertDialogTitle>
              <AlertDialogDescription>
                Você parou em {Math.floor(lastPosition / 60)}:{(Math.floor(lastPosition % 60)).toString().padStart(2, "0")}. Deseja retomar daqui?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setLastPosition(0)}>Começar do início</AlertDialogCancel>
              <AlertDialogAction onClick={() => { if (videoRef.current) videoRef.current.currentTime = lastPosition; }}>
                Continuar
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Sair da aula? */}
        <AlertDialog open={showExitDialog} onOpenChange={setShowExitDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Sair da aula?</AlertDialogTitle>
              <AlertDialogDescription>
                Vamos salvar seu progresso. Você pode retomar de onde parou depois.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setPendingNavigate(null)}>Ficar</AlertDialogCancel>
              <AlertDialogAction onClick={handleExitConfirm}>Sair e salvar</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Layout>
  );
}
