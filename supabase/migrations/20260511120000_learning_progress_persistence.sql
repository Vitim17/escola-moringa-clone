-- Persistencia robusta de progresso da V.A Academy.
-- Reaproveita lesson_progress existente e adiciona contexto, conquistas e atividade recente.

ALTER TABLE public.lesson_progress
  ADD COLUMN IF NOT EXISTS last_position_seconds numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS progress_percent numeric(5,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS completed boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS course_id uuid REFERENCES public.courses(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS module_id uuid REFERENCES public.modules(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS content_type text,
  ADD COLUMN IF NOT EXISTS max_watched_seconds numeric,
  ADD COLUMN IF NOT EXISTS duration_seconds numeric,
  ADD COLUMN IF NOT EXISTS current_page integer,
  ADD COLUMN IF NOT EXISTS total_pages integer,
  ADD COLUMN IF NOT EXISTS completed_at timestamptz,
  ADD COLUMN IF NOT EXISTS started_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.lesson_progress
  ALTER COLUMN last_position_seconds TYPE numeric USING last_position_seconds::numeric;

UPDATE public.lesson_progress lp
SET
  module_id = COALESCE(lp.module_id, l.module_id),
  course_id = COALESCE(lp.course_id, m.course_id),
  content_type = COALESCE(
    lp.content_type,
    CASE
      WHEN l.lesson_type = 'video' THEN 'video'
      WHEN l.lesson_type = 'material' THEN 'material'
      ELSE 'lesson'
    END
  ),
  duration_seconds = COALESCE(lp.duration_seconds, l.duration_seconds),
  completed_at = CASE
    WHEN lp.completed = true THEN COALESCE(lp.completed_at, lp.updated_at, now())
    ELSE lp.completed_at
  END
FROM public.lessons l
LEFT JOIN public.modules m ON m.id = l.module_id
WHERE lp.lesson_id = l.id;

UPDATE public.lesson_progress
SET content_type = 'lesson'
WHERE content_type IS NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'lesson_progress_content_type_check'
  ) THEN
    ALTER TABLE public.lesson_progress
      ADD CONSTRAINT lesson_progress_content_type_check
      CHECK (content_type IN ('video', 'pdf', 'material', 'lesson'));
  END IF;
END $$;

ALTER TABLE public.lesson_progress
  ALTER COLUMN content_type SET NOT NULL;

CREATE INDEX IF NOT EXISTS idx_lesson_progress_user_course
ON public.lesson_progress(user_id, course_id);

CREATE INDEX IF NOT EXISTS idx_lesson_progress_user_completed_type
ON public.lesson_progress(user_id, completed, content_type);

ALTER TABLE public.lesson_progress ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "lesson_progress_select_own_or_admin" ON public.lesson_progress;
CREATE POLICY "lesson_progress_select_own_or_admin"
ON public.lesson_progress FOR SELECT
USING (auth.uid() = user_id OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "lesson_progress_insert_own" ON public.lesson_progress;
DROP POLICY IF EXISTS "lesson_progress_insert_own_or_admin" ON public.lesson_progress;
CREATE POLICY "lesson_progress_insert_own_or_admin"
ON public.lesson_progress FOR INSERT
WITH CHECK (auth.uid() = user_id OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "lesson_progress_update_own" ON public.lesson_progress;
DROP POLICY IF EXISTS "lesson_progress_update_own_or_admin" ON public.lesson_progress;
CREATE POLICY "lesson_progress_update_own_or_admin"
ON public.lesson_progress FOR UPDATE
USING (auth.uid() = user_id OR public.is_admin(auth.uid()))
WITH CHECK (auth.uid() = user_id OR public.is_admin(auth.uid()));

CREATE OR REPLACE FUNCTION public.normalize_lesson_progress()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.progress_percent = LEAST(100, GREATEST(0, COALESCE(NEW.progress_percent, 0)));

  IF NEW.started_at IS NULL THEN
    NEW.started_at = now();
  END IF;

  IF NEW.completed = true THEN
    NEW.progress_percent = 100;
    IF TG_OP = 'UPDATE' THEN
      NEW.completed_at = COALESCE(NEW.completed_at, OLD.completed_at, now());
    ELSE
      NEW.completed_at = COALESCE(NEW.completed_at, now());
    END IF;
  ELSIF NEW.completed = false AND TG_OP = 'UPDATE' AND OLD.completed = true THEN
    NEW.completed_at = NULL;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_lesson_progress_normalize ON public.lesson_progress;
CREATE TRIGGER trg_lesson_progress_normalize
BEFORE INSERT OR UPDATE ON public.lesson_progress
FOR EACH ROW EXECUTE FUNCTION public.normalize_lesson_progress();

CREATE TABLE IF NOT EXISTS public.user_achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  achievement_key text NOT NULL,
  unlocked_at timestamptz NOT NULL DEFAULT now(),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE(user_id, achievement_key)
);

CREATE TABLE IF NOT EXISTS public.user_activity (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id uuid REFERENCES public.courses(id) ON DELETE SET NULL,
  lesson_id uuid REFERENCES public.lessons(id) ON DELETE SET NULL,
  activity_type text NOT NULL,
  description text NOT NULL,
  event_key text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, event_key)
);

CREATE INDEX IF NOT EXISTS idx_user_achievements_user
ON public.user_achievements(user_id, unlocked_at DESC);

CREATE INDEX IF NOT EXISTS idx_user_activity_user_created
ON public.user_activity(user_id, created_at DESC);

ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_activity ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "user_achievements_select_own_or_admin" ON public.user_achievements;
CREATE POLICY "user_achievements_select_own_or_admin"
ON public.user_achievements FOR SELECT
USING (auth.uid() = user_id OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "user_achievements_insert_own" ON public.user_achievements;
CREATE POLICY "user_achievements_insert_own"
ON public.user_achievements FOR INSERT
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_achievements_admin_manage" ON public.user_achievements;
CREATE POLICY "user_achievements_admin_manage"
ON public.user_achievements FOR ALL
USING (public.is_admin(auth.uid()))
WITH CHECK (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "user_activity_select_own_or_admin" ON public.user_activity;
CREATE POLICY "user_activity_select_own_or_admin"
ON public.user_activity FOR SELECT
USING (auth.uid() = user_id OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "user_activity_insert_own" ON public.user_activity;
CREATE POLICY "user_activity_insert_own"
ON public.user_activity FOR INSERT
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_activity_admin_manage" ON public.user_activity;
CREATE POLICY "user_activity_admin_manage"
ON public.user_activity FOR ALL
USING (public.is_admin(auth.uid()))
WITH CHECK (public.is_admin(auth.uid()));
