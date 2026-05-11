import { supabase } from "@/integrations/supabase/client";
import { resolveMediaUrl } from "@/lib/storage";
import type { Json } from "@/integrations/supabase/types";

export type LearningContentType = "video" | "pdf" | "material" | "lesson";

export interface CourseSummary {
  id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  thumbnail_storage_path?: string | null;
  created_at?: string | null;
}

export interface ModuleSummary {
  id: string;
  course_id: string;
  title?: string | null;
  description?: string | null;
  display_order?: number | null;
}

export interface LessonSummary {
  id: string;
  module_id: string;
  title: string;
  lesson_type: "video" | "material";
  duration_seconds: number | null;
  display_order?: number | null;
  material_url?: string | null;
  material_storage_path?: string | null;
}

export interface LessonProgressSummary {
  id?: string;
  user_id?: string;
  lesson_id: string;
  course_id: string | null;
  module_id: string | null;
  content_type: LearningContentType;
  progress_percent: number;
  last_position_seconds: number;
  max_watched_seconds: number | null;
  duration_seconds: number | null;
  current_page: number | null;
  total_pages: number | null;
  completed: boolean;
  completed_at: string | null;
  started_at?: string | null;
  updated_at?: string | null;
}

export interface CourseProgressSummary {
  courseId: string;
  total: number;
  completed: number;
  totalLessons: number;
  completedLessons: number;
  totalMaterials: number;
  completedMaterials: number;
  percent: number;
}

export interface ModuleProgressSummary {
  moduleId: string;
  courseId: string;
  total: number;
  completed: number;
  percent: number;
}

export interface AchievementProgress {
  key: string;
  title: string;
  description: string;
  unlocked: boolean;
  unlockedAt: string | null;
  progress: number;
  maxProgress: number;
}

export interface RecentLearningActivity {
  id: string;
  user_id: string;
  course_id: string | null;
  lesson_id: string | null;
  activity_type: string;
  description: string;
  created_at: string;
  metadata: Json;
}

export interface UserLearningStats {
  totalCourses: number;
  totalContent: number;
  completedContent: number;
  totalLessons: number;
  completedLessons: number;
  totalMaterials: number;
  completedMaterials: number;
  completedCourses: number;
  overallProgress: number;
  courses: CourseSummary[];
  modules: ModuleSummary[];
  lessons: LessonSummary[];
  progress: LessonProgressSummary[];
  progressByLessonId: Record<string, LessonProgressSummary>;
  courseProgressById: Record<string, CourseProgressSummary>;
  moduleProgressById: Record<string, ModuleProgressSummary>;
  achievements: AchievementProgress[];
  recentActivity: RecentLearningActivity[];
}

export interface ProgressMutationInput {
  userId?: string;
  courseId?: string | null;
  moduleId?: string | null;
  lessonId: string;
  contentType?: LearningContentType;
  progressPercent?: number;
  maxWatchedSeconds?: number | null;
  durationSeconds?: number | null;
  lastPositionSeconds?: number | null;
  currentPage?: number | null;
  totalPages?: number | null;
}

export interface CompleteLessonInput extends ProgressMutationInput {
  lessonTitle?: string | null;
}

interface AchievementDefinition {
  key: string;
  title: string;
  description: string;
  progress: (stats: Pick<UserLearningStats, "completedLessons" | "completedMaterials" | "completedCourses" | "completedContent" | "totalContent" | "overallProgress">) => number;
  maxProgress: (stats: Pick<UserLearningStats, "totalContent">) => number;
  unlocked: (stats: Pick<UserLearningStats, "completedLessons" | "completedMaterials" | "completedCourses" | "completedContent" | "totalContent" | "overallProgress">) => boolean;
}

export const learningQueryKeys = {
  all: ["learning"] as const,
  userStats: (userId: string) => ["learning", "userStats", userId] as const,
  courseProgress: (userId: string, courseId: string) => ["learning", "courseProgress", userId, courseId] as const,
  lessonProgress: (userId: string, lessonId: string) => ["learning", "lessonProgress", userId, lessonId] as const,
};

export const ACHIEVEMENT_DEFINITIONS: AchievementDefinition[] = [
  {
    key: "primeira_aula",
    title: "Primeira Aula",
    description: "Conclua sua primeira aula em video.",
    progress: (stats) => Math.min(stats.completedLessons, 1),
    maxProgress: () => 1,
    unlocked: (stats) => stats.completedLessons >= 1,
  },
  {
    key: "estudante_dedicado",
    title: "Estudante Dedicado",
    description: "Conclua 5 aulas em video.",
    progress: (stats) => Math.min(stats.completedLessons, 5),
    maxProgress: () => 5,
    unlocked: (stats) => stats.completedLessons >= 5,
  },
  {
    key: "leitor_iniciante",
    title: "Leitor Iniciante",
    description: "Conclua seu primeiro PDF ou material.",
    progress: (stats) => Math.min(stats.completedMaterials, 1),
    maxProgress: () => 1,
    unlocked: (stats) => stats.completedMaterials >= 1,
  },
  {
    key: "avido_leitor",
    title: "Avido Leitor",
    description: "Conclua 5 PDFs ou materiais.",
    progress: (stats) => Math.min(stats.completedMaterials, 5),
    maxProgress: () => 5,
    unlocked: (stats) => stats.completedMaterials >= 5,
  },
  {
    key: "primeiro_curso",
    title: "Primeiro Curso",
    description: "Conclua todos os conteudos de um curso.",
    progress: (stats) => Math.min(stats.completedCourses, 1),
    maxProgress: () => 1,
    unlocked: (stats) => stats.completedCourses >= 1,
  },
  {
    key: "progresso_total",
    title: "Progresso Total",
    description: "Conclua todos os conteudos disponiveis.",
    progress: (stats) => Math.min(stats.completedContent, Math.max(stats.totalContent, 1)),
    maxProgress: (stats) => Math.max(stats.totalContent, 1),
    unlocked: (stats) => stats.totalContent > 0 && stats.completedContent >= stats.totalContent,
  },
];

const EMPTY_ID = "00000000-0000-0000-0000-000000000000";

function clampPercent(value: number | null | undefined) {
  if (!Number.isFinite(Number(value))) return 0;
  return Math.min(100, Math.max(0, Math.round(Number(value))));
}

function isMaterialType(contentType: LearningContentType) {
  return contentType === "pdf" || contentType === "material";
}

function normalizeContentType(value: string | null | undefined, lesson?: Partial<LessonSummary> | null): LearningContentType {
  if (value === "video" || value === "pdf" || value === "material" || value === "lesson") return value;
  return contentTypeForLesson(lesson);
}

export function contentTypeForLesson(lesson?: Partial<LessonSummary> | null): LearningContentType {
  if (!lesson) return "lesson";
  if (lesson.lesson_type === "video") return "video";
  const materialHints = [
    lesson.material_url,
    lesson.material_storage_path,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return materialHints.includes("pdf") ? "pdf" : "material";
}

async function requireCurrentUser(expectedUserId?: string) {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  const currentUserId = data.user?.id;
  if (!currentUserId) throw new Error("Usuario autenticado obrigatorio para salvar progresso.");
  if (expectedUserId && expectedUserId !== currentUserId) {
    throw new Error("Nao e permitido salvar progresso para outro usuario.");
  }
  return currentUserId;
}

async function resolveLessonContext(input: ProgressMutationInput) {
  const { data: lesson, error } = await supabase
    .from("lessons")
    .select("id, module_id, title, lesson_type, duration_seconds, material_url, material_storage_path")
    .eq("id", input.lessonId)
    .maybeSingle();
  if (error) throw error;
  if (!lesson) throw new Error("Aula nao encontrada para persistir progresso.");

  const moduleId = input.moduleId ?? lesson.module_id;
  let courseId = input.courseId ?? null;
  if (!courseId && moduleId) {
    const { data: moduleRow, error: moduleError } = await supabase
      .from("modules")
      .select("course_id")
      .eq("id", moduleId)
      .maybeSingle();
    if (moduleError) throw moduleError;
    courseId = moduleRow?.course_id ?? null;
  }

  return {
    lesson,
    lessonTitle: "title" in lesson ? lesson.title : null,
    moduleId,
    courseId,
    contentType: input.contentType ?? contentTypeForLesson(lesson as LessonSummary),
    durationSeconds: input.durationSeconds ?? lesson.duration_seconds ?? null,
  };
}

function calculateProgressPercent(
  input: ProgressMutationInput,
  existing: Partial<LessonProgressSummary> | null,
  contentType: LearningContentType,
  durationSeconds: number | null,
) {
  if (existing?.completed) return 100;

  let nextPercent = input.progressPercent;
  if (contentType === "video" && durationSeconds && durationSeconds > 0) {
    const watched = Math.max(
      Number(input.maxWatchedSeconds ?? 0),
      Number(input.lastPositionSeconds ?? 0),
      Number(existing?.max_watched_seconds ?? 0),
    );
    nextPercent = (watched / durationSeconds) * 100;
  }

  if (isMaterialType(contentType) && input.totalPages && input.totalPages > 0 && input.currentPage) {
    nextPercent = (input.currentPage / input.totalPages) * 100;
  }

  return Math.max(clampPercent(existing?.progress_percent ?? 0), clampPercent(nextPercent ?? 0));
}

export async function updateLessonProgress(input: ProgressMutationInput): Promise<LessonProgressSummary | null> {
  const userId = await requireCurrentUser(input.userId);
  const context = await resolveLessonContext(input);

  const { data: existing, error: existingError } = await supabase
    .from("lesson_progress")
    .select("*")
    .eq("user_id", userId)
    .eq("lesson_id", input.lessonId)
    .maybeSingle();
  if (existingError) throw existingError;

  const maxWatchedSeconds =
    context.contentType === "video"
      ? Math.max(
          Number(existing?.max_watched_seconds ?? 0),
          Number(input.maxWatchedSeconds ?? 0),
          Number(input.lastPositionSeconds ?? 0),
        )
      : existing?.max_watched_seconds ?? null;

  const progressPercent = calculateProgressPercent(
    input,
    existing as Partial<LessonProgressSummary> | null,
    context.contentType,
    context.durationSeconds,
  );

  const payload = {
    user_id: userId,
    lesson_id: input.lessonId,
    course_id: context.courseId,
    module_id: context.moduleId,
    content_type: context.contentType,
    progress_percent: existing?.completed ? 100 : progressPercent,
    last_position_seconds: Math.max(0, Math.floor(Number(input.lastPositionSeconds ?? existing?.last_position_seconds ?? 0))),
    max_watched_seconds: maxWatchedSeconds,
    duration_seconds: context.durationSeconds,
    current_page: input.currentPage ?? existing?.current_page ?? null,
    total_pages: input.totalPages ?? existing?.total_pages ?? null,
    completed: Boolean(existing?.completed ?? false),
    completed_at: existing?.completed_at ?? null,
  };

  const { data, error } = await supabase
    .from("lesson_progress")
    .upsert(payload, { onConflict: "user_id,lesson_id" })
    .select("*")
    .maybeSingle();
  if (error) throw error;
  return data as LessonProgressSummary | null;
}

async function recordActivity(input: {
  userId: string;
  courseId: string | null;
  lessonId?: string | null;
  activityType: string;
  description: string;
  eventKey: string;
  metadata?: Json;
}) {
  const { error } = await supabase.from("user_activity").upsert(
    {
      user_id: input.userId,
      course_id: input.courseId,
      lesson_id: input.lessonId ?? null,
      activity_type: input.activityType,
      description: input.description,
      event_key: input.eventKey,
      metadata: input.metadata ?? {},
    },
    { onConflict: "user_id,event_key", ignoreDuplicates: true },
  );
  if (error) console.warn("[user_activity]", error.message);
}

export async function completeLesson(input: CompleteLessonInput): Promise<LessonProgressSummary | null> {
  const userId = await requireCurrentUser(input.userId);
  const context = await resolveLessonContext({ ...input, userId });

  const { data: existing, error: existingError } = await supabase
    .from("lesson_progress")
    .select("*")
    .eq("user_id", userId)
    .eq("lesson_id", input.lessonId)
    .maybeSingle();
  if (existingError) throw existingError;

  const alreadyCompleted = Boolean(existing?.completed);
  const maxWatchedSeconds =
    context.contentType === "video"
      ? Math.max(
          Number(existing?.max_watched_seconds ?? 0),
          Number(input.maxWatchedSeconds ?? 0),
          Number(input.lastPositionSeconds ?? 0),
          Number(context.durationSeconds ?? 0),
        )
      : existing?.max_watched_seconds ?? null;

  const payload = {
    user_id: userId,
    lesson_id: input.lessonId,
    course_id: context.courseId,
    module_id: context.moduleId,
    content_type: context.contentType,
    progress_percent: 100,
    last_position_seconds: Math.max(0, Math.floor(Number(input.lastPositionSeconds ?? existing?.last_position_seconds ?? 0))),
    max_watched_seconds: maxWatchedSeconds,
    duration_seconds: context.durationSeconds,
    current_page: input.currentPage ?? existing?.current_page ?? null,
    total_pages: input.totalPages ?? existing?.total_pages ?? null,
    completed: true,
    completed_at: existing?.completed_at ?? new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("lesson_progress")
    .upsert(payload, { onConflict: "user_id,lesson_id" })
    .select("*")
    .maybeSingle();
  if (error) throw error;

  if (!alreadyCompleted) {
    const lessonTitle = input.lessonTitle || context.lessonTitle || "conteudo";
    const material = isMaterialType(context.contentType);
    await recordActivity({
      userId,
      courseId: context.courseId,
      lessonId: input.lessonId,
      activityType: material ? "material_completed" : "lesson_completed",
      description: material ? `Leu o material ${lessonTitle}` : `Concluiu a aula ${lessonTitle}`,
      eventKey: `${material ? "material_completed" : "lesson_completed"}:${input.lessonId}`,
      metadata: {
        lesson_title: lessonTitle,
        content_type: context.contentType,
      },
    });
  }

  const stats = await fetchUserLearningStats(userId);
  await evaluateAchievements(userId, stats);
  await recordCourseCompletionIfNeeded(userId, context.courseId, stats);

  return data as LessonProgressSummary | null;
}

async function recordCourseCompletionIfNeeded(userId: string, courseId: string | null, stats: UserLearningStats) {
  if (!courseId) return;
  const courseProgress = stats.courseProgressById[courseId];
  if (!courseProgress || courseProgress.total === 0 || courseProgress.percent < 100) return;
  const course = stats.courses.find((item) => item.id === courseId);
  await recordActivity({
    userId,
    courseId,
    activityType: "course_completed",
    description: `Concluiu o curso ${course?.title ?? "treinamento"}`,
    eventKey: `course_completed:${courseId}`,
    metadata: {
      course_title: course?.title ?? null,
      completed_content: courseProgress.completed,
      total_content: courseProgress.total,
    },
  });
}

export async function evaluateAchievements(userId: string, stats?: UserLearningStats) {
  const snapshot = stats ?? (await fetchUserLearningStats(userId));
  const unlocked = ACHIEVEMENT_DEFINITIONS.filter((definition) => definition.unlocked(snapshot));
  if (unlocked.length === 0) return [];

  const rows = unlocked.map((definition) => ({
    user_id: userId,
    achievement_key: definition.key,
    metadata: {
      completed_lessons: snapshot.completedLessons,
      completed_materials: snapshot.completedMaterials,
      completed_courses: snapshot.completedCourses,
      completed_content: snapshot.completedContent,
      total_content: snapshot.totalContent,
      overall_progress: snapshot.overallProgress,
    },
  }));

  const { error } = await supabase
    .from("user_achievements")
    .upsert(rows, { onConflict: "user_id,achievement_key", ignoreDuplicates: true });
  if (error) console.warn("[user_achievements]", error.message);
  return unlocked.map((definition) => definition.key);
}

function buildAchievements(
  baseStats: Pick<UserLearningStats, "completedLessons" | "completedMaterials" | "completedCourses" | "completedContent" | "totalContent" | "overallProgress">,
  persistedRows: Array<{ achievement_key: string; unlocked_at: string }> = [],
): AchievementProgress[] {
  const persisted = new Map(persistedRows.map((row) => [row.achievement_key, row]));
  return ACHIEVEMENT_DEFINITIONS.map((definition) => {
    const stored = persisted.get(definition.key);
    const unlockedByRule = definition.unlocked(baseStats);
    return {
      key: definition.key,
      title: definition.title,
      description: definition.description,
      unlocked: Boolean(stored) || unlockedByRule,
      unlockedAt: stored?.unlocked_at ?? null,
      progress: definition.progress(baseStats),
      maxProgress: definition.maxProgress(baseStats),
    };
  });
}

export async function fetchUserLearningStats(userId: string): Promise<UserLearningStats> {
  const { data: courseRows, error: courseError } = await supabase
    .from("courses")
    .select("id, title, description, thumbnail_url, thumbnail_storage_path, created_at")
    .eq("is_active", true)
    .order("created_at", { ascending: false });
  if (courseError) throw courseError;

  const baseCourses = (courseRows ?? []) as CourseSummary[];
  const courses = await Promise.all(
    baseCourses.map(async (course) => ({
      ...course,
      thumbnail_url: await resolveMediaUrl("course-thumbnails", course.thumbnail_url, course.thumbnail_storage_path ?? null),
    })),
  );
  const courseIds = courses.map((course) => course.id);

  const { data: moduleRows, error: moduleError } = await supabase
    .from("modules")
    .select("id, course_id, title, description, display_order")
    .in("course_id", courseIds.length ? courseIds : [EMPTY_ID])
    .eq("is_active", true)
    .order("display_order");
  if (moduleError) throw moduleError;

  const modules = ((moduleRows ?? []) as ModuleSummary[]).filter((module) => Boolean(module.course_id));
  const moduleIds = modules.map((module) => module.id);

  const { data: lessonRows, error: lessonError } = await supabase
    .from("lessons")
    .select("id, module_id, title, lesson_type, duration_seconds, display_order, material_url, material_storage_path")
    .in("module_id", moduleIds.length ? moduleIds : [EMPTY_ID])
    .eq("is_active", true)
    .order("display_order");
  if (lessonError) throw lessonError;

  const lessons = (lessonRows ?? []) as LessonSummary[];
  const lessonIds = lessons.map((lesson) => lesson.id);

  let rawProgress: LessonProgressSummary[] = [];
  if (lessonIds.length > 0) {
    const { data: progressRows, error: progressError } = await supabase
      .from("lesson_progress")
      .select("id, user_id, lesson_id, course_id, module_id, content_type, progress_percent, last_position_seconds, max_watched_seconds, duration_seconds, current_page, total_pages, completed, completed_at, started_at, updated_at")
      .eq("user_id", userId)
      .in("lesson_id", lessonIds)
      .order("updated_at", { ascending: false });
    if (progressError) throw progressError;
    rawProgress = (progressRows ?? []) as LessonProgressSummary[];
  }

  const moduleById = new Map(modules.map((module) => [module.id, module]));
  const lessonById = new Map(lessons.map((lesson) => [lesson.id, lesson]));

  const progress = rawProgress.map((row) => {
    const lesson = lessonById.get(row.lesson_id);
    const module = lesson ? moduleById.get(lesson.module_id) : null;
    const contentType = normalizeContentType(row.content_type, lesson);
    return {
      ...row,
      course_id: row.course_id ?? module?.course_id ?? null,
      module_id: row.module_id ?? lesson?.module_id ?? null,
      content_type: contentType,
      progress_percent: clampPercent(row.progress_percent),
      last_position_seconds: Number(row.last_position_seconds ?? 0),
      max_watched_seconds: row.max_watched_seconds == null ? null : Number(row.max_watched_seconds),
      duration_seconds: row.duration_seconds == null ? lesson?.duration_seconds ?? null : Number(row.duration_seconds),
      completed: Boolean(row.completed),
    };
  });

  const progressByLessonId = Object.fromEntries(progress.map((row) => [row.lesson_id, row]));
  const lessonsByModuleId = lessons.reduce<Record<string, LessonSummary[]>>((acc, lesson) => {
    acc[lesson.module_id] = acc[lesson.module_id] ?? [];
    acc[lesson.module_id].push(lesson);
    return acc;
  }, {});
  const modulesByCourseId = modules.reduce<Record<string, ModuleSummary[]>>((acc, module) => {
    acc[module.course_id] = acc[module.course_id] ?? [];
    acc[module.course_id].push(module);
    return acc;
  }, {});

  const courseProgressById: Record<string, CourseProgressSummary> = {};
  for (const course of courses) {
    const courseLessons = (modulesByCourseId[course.id] ?? []).flatMap((module) => lessonsByModuleId[module.id] ?? []);
    const total = courseLessons.length;
    const completedLessonsForCourse = courseLessons.filter((lesson) => progressByLessonId[lesson.id]?.completed);
    const videoLessons = courseLessons.filter((lesson) => !isMaterialType(contentTypeForLesson(lesson)));
    const materialLessons = courseLessons.filter((lesson) => isMaterialType(contentTypeForLesson(lesson)));
    const completedVideos = videoLessons.filter((lesson) => progressByLessonId[lesson.id]?.completed).length;
    const completedMaterials = materialLessons.filter((lesson) => progressByLessonId[lesson.id]?.completed).length;
    courseProgressById[course.id] = {
      courseId: course.id,
      total,
      completed: completedLessonsForCourse.length,
      totalLessons: videoLessons.length,
      completedLessons: completedVideos,
      totalMaterials: materialLessons.length,
      completedMaterials,
      percent: total > 0 ? clampPercent((completedLessonsForCourse.length / total) * 100) : 0,
    };
  }

  const moduleProgressById: Record<string, ModuleProgressSummary> = {};
  for (const module of modules) {
    const moduleLessons = lessonsByModuleId[module.id] ?? [];
    const completed = moduleLessons.filter((lesson) => progressByLessonId[lesson.id]?.completed).length;
    moduleProgressById[module.id] = {
      moduleId: module.id,
      courseId: module.course_id,
      total: moduleLessons.length,
      completed,
      percent: moduleLessons.length > 0 ? clampPercent((completed / moduleLessons.length) * 100) : 0,
    };
  }

  const lessonContentTypes = lessons.map((lesson) => contentTypeForLesson(lesson));
  const totalLessons = lessonContentTypes.filter((type) => !isMaterialType(type)).length;
  const totalMaterials = lessonContentTypes.filter(isMaterialType).length;
  const completedLessons = lessons.filter((lesson) => {
    const type = contentTypeForLesson(lesson);
    return !isMaterialType(type) && progressByLessonId[lesson.id]?.completed;
  }).length;
  const completedMaterials = lessons.filter((lesson) => {
    const type = contentTypeForLesson(lesson);
    return isMaterialType(type) && progressByLessonId[lesson.id]?.completed;
  }).length;
  const completedContent = completedLessons + completedMaterials;
  const totalContent = lessons.length;
  const completedCourses = Object.values(courseProgressById).filter((item) => item.total > 0 && item.percent >= 100).length;
  const overallProgress = totalContent > 0 ? clampPercent((completedContent / totalContent) * 100) : 0;

  const [achievementRes, activityRes] = await Promise.all([
    supabase
      .from("user_achievements")
      .select("achievement_key, unlocked_at")
      .eq("user_id", userId),
    supabase
      .from("user_activity")
      .select("id, user_id, course_id, lesson_id, activity_type, description, created_at, metadata")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(12),
  ]);

  if (achievementRes.error) console.warn("[user_achievements]", achievementRes.error.message);
  if (activityRes.error) console.warn("[user_activity]", activityRes.error.message);

  const baseStats = {
    totalCourses: courses.length,
    totalContent,
    completedContent,
    totalLessons,
    completedLessons,
    totalMaterials,
    completedMaterials,
    completedCourses,
    overallProgress,
  };

  return {
    ...baseStats,
    courses,
    modules,
    lessons,
    progress,
    progressByLessonId,
    courseProgressById,
    moduleProgressById,
    achievements: buildAchievements(baseStats, (achievementRes.data ?? []) as Array<{ achievement_key: string; unlocked_at: string }>),
    recentActivity: ((activityRes.data ?? []) as RecentLearningActivity[]),
  };
}
