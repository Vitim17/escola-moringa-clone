import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { resolveMediaUrl } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SkeletonDashboard } from "@/components/ds";
import {
  ArrowRight,
  BookOpenCheck,
  CalendarClock,
  CircleCheckBig,
  Clock3,
  Compass,
  FileText,
  Flame,
  GraduationCap,
  History,
  MonitorPlay,
  Sparkles,
} from "lucide-react";
import { CourseCardPremium } from "@/components/premium";

interface CourseRow {
  id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  thumbnail_storage_path?: string | null;
  created_at?: string | null;
}
interface ModuleRow {
  id: string;
  course_id: string;
}
interface LessonRow {
  id: string;
  module_id: string;
  title: string;
  lesson_type: "video" | "material";
  duration_seconds: number | null;
  display_order: number | null;
}
interface ProgressRow {
  lesson_id: string;
  completed: boolean;
  progress_percent: number;
  updated_at: string | null;
}

interface CourseProgress {
  total: number;
  completed: number;
  percent: number;
}

function formatDurationMin(seconds: number | null) {
  if (!seconds) return "Duração livre";
  const minutes = Math.max(1, Math.ceil(seconds / 60));
  return `${minutes} min`;
}

export default function StudentHome() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState<CourseRow[]>([]);
  const [modules, setModules] = useState<ModuleRow[]>([]);
  const [lessons, setLessons] = useState<LessonRow[]>([]);
  const [progress, setProgress] = useState<ProgressRow[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        const { data } = await supabase.from("courses").select("id").eq("is_active", true);
        const courseIds = (data ?? []).map((c) => c.id);

        if (courseIds.length === 0) {
          setCourses([]);
          setLoading(false);
          return;
        }

        const [courseRes, moduleRes] = await Promise.all([
          supabase
            .from("courses")
            .select("id, title, description, thumbnail_url, thumbnail_storage_path, created_at")
            .in("id", courseIds)
            .eq("is_active", true)
            .order("created_at", { ascending: false }),
          supabase.from("modules").select("id, course_id").in("course_id", courseIds).eq("is_active", true),
        ]);
        const mRows = (moduleRes.data as ModuleRow[] | null) ?? [];
        const moduleIds = mRows.map((m) => m.id);
        const { data: lessonRows } = await supabase
          .from("lessons")
          .select("id, module_id, title, lesson_type, duration_seconds, display_order")
          .in("module_id", moduleIds.length ? moduleIds : ["00000000-0000-0000-0000-000000000000"])
          .eq("is_active", true)
          .order("display_order");
        const lRows = (lessonRows as LessonRow[] | null) ?? [];

        const { data: progressRows } = await supabase
          .from("lesson_progress")
          .select("lesson_id, completed, progress_percent, updated_at")
          .eq("user_id", user.id)
          .in("lesson_id", lRows.map((l) => l.id))
          .order("updated_at", { ascending: false });

        const baseCourses = (courseRes.data as CourseRow[] | null) ?? [];
        const hydratedCourses = await Promise.all(
          baseCourses.map(async (course) => ({
            ...course,
            thumbnail_url: await resolveMediaUrl(
              "course-thumbnails",
              course.thumbnail_url,
              course.thumbnail_storage_path ?? null,
            ),
          })),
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
  }, [user]);

  /* ---------------------------- derivações ----------------------------- */

  const progressByLesson = useMemo(() => {
    const map = new Map<string, ProgressRow>();
    progress.forEach((p) => map.set(p.lesson_id, p));
    return map;
  }, [progress]);

  const progressByCourse = useMemo(() => {
    const lessonsByModule = new Map<string, LessonRow[]>();
    lessons.forEach((l) => {
      const arr = lessonsByModule.get(l.module_id) ?? [];
      arr.push(l);
      lessonsByModule.set(l.module_id, arr);
    });
    const modulesByCourse = new Map<string, ModuleRow[]>();
    modules.forEach((m) => {
      const arr = modulesByCourse.get(m.course_id) ?? [];
      arr.push(m);
      modulesByCourse.set(m.course_id, arr);
    });

    const map = new Map<string, CourseProgress>();
    for (const c of courses) {
      const courseLessons = (modulesByCourse.get(c.id) ?? []).flatMap((m) => lessonsByModule.get(m.id) ?? []);
      const total = courseLessons.length;
      const completed = courseLessons.filter((l) => progressByLesson.get(l.id)?.completed).length;
      const percent = total ? Math.round((completed / total) * 100) : 0;
      map.set(c.id, { total, completed, percent });
    }
    return map;
  }, [courses, modules, lessons, progressByLesson]);

  const totals = useMemo(() => {
    const videoLessons = lessons.filter((l) => l.lesson_type === "video");
    const materialLessons = lessons.filter((l) => l.lesson_type === "material");
    const totalContent = lessons.length;
    const completedContent = lessons.filter((l) => progressByLesson.get(l.id)?.completed).length;
    const completedLessons = videoLessons.filter((l) => progressByLesson.get(l.id)?.completed).length;
    const completedMaterials = materialLessons.filter((l) => progressByLesson.get(l.id)?.completed).length;
    const overallPercent = totalContent ? Math.round((completedContent / totalContent) * 100) : 0;
    const completedCourses = courses.filter((c) => (progressByCourse.get(c.id)?.percent ?? 0) >= 100).length;
    return {
      totalLessons: videoLessons.length,
      completedLessons,
      totalMaterials: materialLessons.length,
      completedMaterials,
      overallPercent,
      completedCourses,
      enrolledCourses: courses.length,
    };
  }, [lessons, progressByLesson, courses, progressByCourse]);

  /** Última aula consumida (vídeo ou material) → "Continue de onde parou" */
  const continueLesson = useMemo(() => {
    const recent = progress
      .filter((p) => !p.completed && (p.progress_percent ?? 0) > 0)
      .sort((a, b) => {
        const ta = a.updated_at ? Date.parse(a.updated_at) : 0;
        const tb = b.updated_at ? Date.parse(b.updated_at) : 0;
        return tb - ta;
      });
    for (const item of recent) {
      const lesson = lessons.find((l) => l.id === item.lesson_id);
      if (!lesson) continue;
      const module = modules.find((m) => m.id === lesson.module_id);
      if (!module) continue;
      const course = courses.find((c) => c.id === module.course_id);
      if (!course) continue;
      return { lesson, course, percent: Math.round(item.progress_percent ?? 0) };
    }
    return null;
  }, [progress, lessons, modules, courses]);

  /** "Próximos treinamentos obrigatórios" = cursos com progresso < 100% */
  const mandatoryCourses = useMemo(() => {
    return courses
      .map((c) => ({ course: c, ...(progressByCourse.get(c.id) ?? { total: 0, completed: 0, percent: 0 }) }))
      .filter((item) => item.total > 0 && item.percent < 100)
      .sort((a, b) => b.percent - a.percent)
      .slice(0, 3);
  }, [courses, progressByCourse]);

  /** "Novidades / materiais liberados" = aulas de material (PDF) mais recentes ainda não concluídas */
  const newReleases = useMemo(() => {
    const materialLessons = lessons.filter((l) => l.lesson_type === "material");
    if (materialLessons.length === 0) {
      const recentCourses = [...courses]
        .sort((a, b) => Date.parse(b.created_at ?? "") - Date.parse(a.created_at ?? ""))
        .slice(0, 3);
      return recentCourses.map((c) => ({
        kind: "course" as const,
        course: c,
      }));
    }
    return materialLessons.slice(0, 4).map((lesson) => {
      const module = modules.find((m) => m.id === lesson.module_id);
      const course = module ? courses.find((c) => c.id === module.course_id) : null;
      return { kind: "material" as const, lesson, course };
    });
  }, [lessons, modules, courses]);

  if (loading) return <SkeletonDashboard />;

  const firstName = user?.user_metadata?.full_name?.split(" ")[0] || "Colaborador";

  /* ----------------------------- render ------------------------------- */

  /** Caso especial: catálogo vazio — usar bloco editorial em vez de empty genérico */
  if (courses.length === 0) {
    return (
      <div className="space-y-6">
        <header className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[color:var(--text-secondary)]">
            Olá, {firstName}
          </p>
          <h1 className="font-heading text-[1.45rem] font-bold tracking-tight text-[color:var(--text-primary)] sm:text-2xl">
            Bom dia, vamos por onde?
          </h1>
        </header>
        <div className="surface-section rounded-[var(--radius-card)] p-6 sm:p-8">
          <div className="flex flex-col gap-3 sm:max-w-2xl">
            <Compass className="icon-line-accent h-6 w-6" aria-hidden />
            <h2 className="font-heading text-lg font-semibold text-[color:var(--text-primary)] sm:text-xl">
              Nenhum treinamento ativo ainda
            </h2>
            <p className="text-sm leading-relaxed text-[color:var(--text-secondary)]">
              Assim que o administrador publicar cursos para o seu perfil, eles aparecerão aqui — junto com sua próxima ação recomendada.
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Button asChild variant="outline">
                <Link to="/escola/perfil">Conta corporativa</Link>
              </Button>
              <Button asChild variant="ghost">
                <Link to="/escola/comunidade">Comunidade</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7 md:space-y-9">
      {/* Saudação editorial — sem KPI no topo. */}
      <header className="flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[color:var(--text-secondary)]">
            Olá, {firstName}
          </p>
          <h1 className="font-heading text-[1.45rem] font-bold tracking-tight text-[color:var(--text-primary)] sm:text-2xl md:text-[1.65rem]">
            O que vamos avançar hoje?
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[color:var(--text-secondary)]">
            Continue treinamentos em andamento, conclua obrigatórios e fique por dentro do que foi publicado para o seu perfil.
          </p>
        </div>
        <div className="hidden items-center gap-2 sm:flex">
          <Button asChild variant="outline" size="sm">
            <Link to="/escola/cursos">Ver catálogo</Link>
          </Button>
          <Button asChild variant="hero" size="sm">
            <Link to="/escola/progresso">
              Meu progresso
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </header>

      {/* 1. Continue de onde parou ---------------------------------------- */}
      <section aria-labelledby="continue-heading" className="space-y-3">
        <SectionEyebrow id="continue-heading" icon={<History className="icon-line h-4 w-4" />}>
          Continue de onde parou
        </SectionEyebrow>

        {continueLesson ? (
          <ContinueCard
            courseId={continueLesson.course.id}
            courseTitle={continueLesson.course.title}
            lessonTitle={continueLesson.lesson.title}
            lessonType={continueLesson.lesson.lesson_type}
            duration={continueLesson.lesson.duration_seconds}
            percent={continueLesson.percent}
            thumbnailUrl={continueLesson.course.thumbnail_url}
          />
        ) : (
          <div className="surface-section flex flex-col gap-3 rounded-[var(--radius-card)] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex items-start gap-3">
              <Sparkles className="icon-line-accent mt-1 h-5 w-5" aria-hidden />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[color:var(--text-primary)]">Nenhuma aula em andamento</p>
                <p className="mt-0.5 text-xs text-[color:var(--text-secondary)]">
                  Inicie um treinamento — sua próxima retomada aparece aqui automaticamente.
                </p>
              </div>
            </div>
            <Button asChild variant="hero" size="sm" className="shrink-0">
              <Link to="/escola/cursos">
                Explorar treinamentos
                <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>
        )}
      </section>

      {/* 2. Próximos treinamentos obrigatórios ---------------------------- */}
      <section aria-labelledby="mandatory-heading" className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <SectionEyebrow id="mandatory-heading" icon={<Flame className="icon-line h-4 w-4" />}>
            Próximos treinamentos obrigatórios
          </SectionEyebrow>
          <Link
            to="/escola/cursos"
            className="text-xs font-semibold text-[color:var(--text-secondary)] underline-offset-4 hover:text-[color:var(--text-primary)] hover:underline"
          >
            Ver todos
          </Link>
        </div>

        {mandatoryCourses.length === 0 ? (
          <div className="surface-section rounded-[var(--radius-card)] p-5 text-sm text-[color:var(--text-secondary)] sm:p-6">
            Tudo em dia — você concluiu os treinamentos disponíveis para seu perfil.
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-3">
            {mandatoryCourses.map((item) => (
              <MandatoryCourseRow
                key={item.course.id}
                courseId={item.course.id}
                title={item.course.title}
                completed={item.completed}
                total={item.total}
                percent={item.percent}
              />
            ))}
          </div>
        )}
      </section>

      {/* 3. Novidades / materiais liberados ------------------------------- */}
      <section aria-labelledby="news-heading" className="space-y-3">
        <SectionEyebrow id="news-heading" icon={<CalendarClock className="icon-line h-4 w-4" />}>
          Novidades & materiais liberados
        </SectionEyebrow>

        <div className="grid gap-3 sm:grid-cols-2">
          {newReleases.length === 0 ? (
            <div className="surface-section rounded-[var(--radius-card)] p-5 text-sm text-[color:var(--text-secondary)] sm:col-span-2">
              Nada novo publicado no momento.
            </div>
          ) : (
            newReleases.map((item, idx) => (
              <NewsItem
                key={`${item.kind}-${idx}`}
                title={item.kind === "material" ? item.lesson.title : item.course.title}
                subtitle={
                  item.kind === "material"
                    ? item.course
                      ? `Material em ${item.course.title}`
                      : "Material liberado"
                    : "Curso publicado recentemente"
                }
                meta={
                  item.kind === "material"
                    ? formatDurationMin(item.lesson.duration_seconds)
                    : item.course.created_at
                      ? new Date(item.course.created_at).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })
                      : "Recente"
                }
                kind={item.kind}
                href={item.kind === "course" ? `/escola/curso/${item.course.id}` : item.course ? `/escola/curso/${item.course.id}` : "/escola/cursos"}
              />
            ))
          )}
        </div>
      </section>

      {/* 4. Cursos disponíveis -------------------------------------------- */}
      <section aria-labelledby="catalog-heading" className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <SectionEyebrow id="catalog-heading" icon={<GraduationCap className="icon-line h-4 w-4" />}>
            Cursos disponíveis
          </SectionEyebrow>
          <Link
            to="/escola/cursos"
            className="text-xs font-semibold text-[color:var(--text-secondary)] underline-offset-4 hover:text-[color:var(--text-primary)] hover:underline"
          >
            Ver catálogo
          </Link>
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {courses.slice(0, 6).map((course) => {
            const cp = progressByCourse.get(course.id) ?? { total: 0, completed: 0, percent: 0 };
            return (
              <CourseCardPremium
                key={course.id}
                title={course.title}
                description={course.description}
                thumbnailUrl={course.thumbnail_url}
                progressPercent={cp.percent}
                progressLabel={`${cp.completed}/${cp.total} conteúdos`}
                ctaLabel={cp.percent > 0 && cp.percent < 100 ? "Continuar" : "Abrir curso"}
                to={`/escola/curso/${course.id}`}
              />
            );
          })}
        </div>
      </section>

      {/* 5. Resumo rápido (rodapé discreto) ------------------------------- */}
      <section aria-labelledby="summary-heading" className="space-y-3">
        <SectionEyebrow id="summary-heading" icon={<CircleCheckBig className="icon-line h-4 w-4" />}>
          Resumo rápido
        </SectionEyebrow>
        <div className="surface-section grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-card)] sm:grid-cols-5">
          <SummaryItem label="Cursos" value={totals.enrolledCourses} hint="Liberados" />
          <SummaryItem label="Concluídas" value={`${totals.completedLessons}/${totals.totalLessons}`} hint="Aulas" />
          <SummaryItem label="Materiais lidos" value={`${totals.completedMaterials}/${totals.totalMaterials}`} hint="PDFs" />
          <SummaryItem label="Cursos finalizados" value={totals.completedCourses} hint="Total" />
          <SummaryItem label="Progresso geral" value={`${totals.overallPercent}%`} hint="Percentual" />
        </div>
      </section>
    </div>
  );
}

/* ============================== subcomponentes ============================ */

function SectionEyebrow({
  id,
  icon,
  children,
}: {
  id: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-2">
      {icon}
      <h2
        id={id}
        className="font-heading text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-[color:var(--text-secondary)]"
      >
        {children}
      </h2>
      <span className="ml-1 h-px flex-1 bg-[color:var(--divider)]" aria-hidden />
    </div>
  );
}

function ContinueCard({
  courseId,
  courseTitle,
  lessonTitle,
  lessonType,
  duration,
  percent,
  thumbnailUrl,
}: {
  courseId: string;
  courseTitle: string;
  lessonTitle: string;
  lessonType: "video" | "material";
  duration: number | null;
  percent: number;
  thumbnailUrl?: string | null;
}) {
  const TypeIcon = lessonType === "video" ? MonitorPlay : FileText;
  return (
    <article className="surface-card relative overflow-hidden rounded-[var(--radius-card)]">
      <div className="grid gap-0 md:grid-cols-[260px_1fr]">
        {/* Capa contextual em navy refinado, não preto chapado */}
        <div className="relative h-36 overflow-hidden md:h-auto">
          {thumbnailUrl ? (
            <>
              <img src={thumbnailUrl} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0a0e36]/85 via-[#0a0e36]/40 to-transparent" />
            </>
          ) : (
            <div className="absolute inset-0 surface-player" />
          )}
          <div className="absolute inset-0 flex flex-col justify-end gap-1 p-4 text-white md:p-5">
            <span className="inline-flex w-fit items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/90 backdrop-blur-sm">
              <TypeIcon className="h-3 w-3" strokeWidth={2} />
              {lessonType === "video" ? "Vídeo" : "Material"}
            </span>
            <p className="text-[11px] uppercase tracking-[0.14em] text-white/65">{courseTitle}</p>
          </div>
        </div>

        {/* Conteúdo editorial */}
        <div className="flex flex-col gap-3 p-5 md:p-6">
          <div className="space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[color:var(--text-secondary)]">
              Próximo passo
            </p>
            <h3 className="font-heading text-lg font-bold leading-snug tracking-tight text-[color:var(--text-primary)] sm:text-xl">
              {lessonTitle}
            </h3>
            <p className="text-xs text-[color:var(--text-secondary)]">
              <Clock3 className="mr-1 inline h-3 w-3 align-[-1px]" strokeWidth={2} />
              {formatDurationMin(duration)}
              <span className="mx-2 text-[color:var(--text-tertiary)]">·</span>
              {percent}% concluído
            </p>
          </div>

          {/* Barra fina, discreta */}
          <div className="h-1 w-full overflow-hidden rounded-full bg-[color:var(--canvas-alt)]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-navy via-brand-blue to-brand-purple transition-all duration-700"
              style={{ width: `${percent}%` }}
            />
          </div>

          <div className="mt-1 flex flex-wrap gap-2">
            <Button asChild variant="hero" size="sm" className="min-h-[40px]">
              <Link to={`/escola/curso/${courseId}`}>
                Retomar agora
                <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="ghost" size="sm" className="min-h-[40px]">
              <Link to={`/escola/curso/${courseId}`}>Ver módulo</Link>
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}

function MandatoryCourseRow({
  courseId,
  title,
  completed,
  total,
  percent,
}: {
  courseId: string;
  title: string;
  completed: number;
  total: number;
  percent: number;
}) {
  return (
    <Link
      to={`/escola/curso/${courseId}`}
      className="group surface-card flex flex-col justify-between gap-3 rounded-[var(--radius-card)] p-4 transition hover:-translate-y-px hover:shadow-card-hover"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="font-heading text-sm font-semibold leading-snug text-[color:var(--text-primary)]">
          {title}
        </p>
        <Badge
          variant="outline"
          className="shrink-0 border-[color:var(--border-soft)] bg-transparent text-[10px] font-semibold uppercase tracking-wide text-[color:var(--text-secondary)]"
        >
          {percent === 0 ? "Pendente" : "Em andamento"}
        </Badge>
      </div>
      <div className="space-y-1.5">
        <div className="h-1 overflow-hidden rounded-full bg-[color:var(--canvas-alt)]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-navy to-brand-blue transition-all duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] text-[color:var(--text-secondary)]">
          <span className="tabular-nums">
            {completed}/{total} aulas
          </span>
          <span className="inline-flex items-center gap-1 text-[color:var(--text-tertiary)] transition-colors group-hover:text-[color:var(--text-primary)]">
            Abrir
            <ArrowRight className="h-3 w-3" />
          </span>
        </div>
      </div>
    </Link>
  );
}

function NewsItem({
  title,
  subtitle,
  meta,
  kind,
  href,
}: {
  title: string;
  subtitle: string;
  meta: string;
  kind: "material" | "course";
  href: string;
}) {
  const Icon = kind === "material" ? FileText : BookOpenCheck;
  return (
    <Link
      to={href}
      className="group flex items-start gap-3 rounded-[var(--radius-card)] border border-[color:var(--card-border)] bg-[var(--surface-soft)] p-4 transition hover:border-[color:var(--border-strong)] hover:bg-[var(--surface)]"
    >
      <span className="icon-circle shrink-0 group-hover:icon-circle--accent">
        <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[color:var(--text-tertiary)]">
            {kind === "material" ? "Material" : "Curso"}
          </p>
          <span className="text-[10px] text-[color:var(--text-tertiary)]">{meta}</span>
        </div>
        <p className="mt-0.5 font-heading text-sm font-semibold leading-snug text-[color:var(--text-primary)]">
          {title}
        </p>
        <p className="mt-0.5 line-clamp-1 text-xs text-[color:var(--text-secondary)]">{subtitle}</p>
      </div>
    </Link>
  );
}

function SummaryItem({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <div className="bg-[var(--surface)] px-4 py-4 sm:px-5 sm:py-5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[color:var(--text-secondary)]">
        {label}
      </p>
      <p className="mt-1 text-lg font-bold tabular-nums tracking-tight text-[color:var(--text-primary)] sm:text-xl">
        {value}
      </p>
      {hint ? <p className="text-[10px] text-[color:var(--text-tertiary)]">{hint}</p> : null}
    </div>
  );
}
