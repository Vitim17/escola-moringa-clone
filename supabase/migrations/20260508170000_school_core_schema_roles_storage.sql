-- Etapa 1: base escolar (schema + roles + RLS), sem regras comerciais

-- 1) Enums de perfil
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'profile_role') THEN
    CREATE TYPE public.profile_role AS ENUM ('aluno', 'tutor', 'admin');
  END IF;
END$$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'tutor_request_status') THEN
    CREATE TYPE public.tutor_request_status AS ENUM ('none', 'pending', 'approved', 'rejected');
  END IF;
END$$;

-- 2) Profiles: campos obrigatorios do novo modelo
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS role public.profile_role DEFAULT 'aluno',
  ADD COLUMN IF NOT EXISTS tutor_request_status public.tutor_request_status DEFAULT 'none',
  ADD COLUMN IF NOT EXISTS bio text,
  ADD COLUMN IF NOT EXISTS is_active boolean DEFAULT true,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

UPDATE public.profiles
SET role = CASE
  WHEN EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = profiles.id AND ur.role = 'admin'
  ) THEN 'admin'::public.profile_role
  ELSE COALESCE(role, 'aluno'::public.profile_role)
END
WHERE role IS NULL;

-- 3) Estrutura de cursos
CREATE TABLE IF NOT EXISTS public.courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  thumbnail_storage_path text,
  thumbnail_url text,
  is_active boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.modules
  ADD COLUMN IF NOT EXISTS course_id uuid REFERENCES public.courses(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS public.lessons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id uuid NOT NULL REFERENCES public.modules(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  lesson_type text NOT NULL CHECK (lesson_type IN ('video', 'material')),
  video_storage_path text,
  video_url text,
  duration_seconds integer,
  material_storage_path text,
  material_url text,
  material_type text,
  thumbnail_storage_path text,
  thumbnail_url text,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'paused', 'cancelled')),
  enrolled_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  UNIQUE(user_id, course_id)
);

CREATE TABLE IF NOT EXISTS public.lesson_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id uuid NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  last_position_seconds integer NOT NULL DEFAULT 0,
  progress_percent numeric(5,2) NOT NULL DEFAULT 0,
  completed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, lesson_id)
);

-- 4) Comunidade (somente se nao existir)
CREATE TABLE IF NOT EXISTS public.community_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  display_order integer DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.community_channels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid REFERENCES public.community_categories(id) ON DELETE SET NULL,
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  description text,
  is_private boolean DEFAULT false,
  admin_only boolean DEFAULT false
);

CREATE TABLE IF NOT EXISTS public.community_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_id uuid NOT NULL REFERENCES public.community_channels(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content text NOT NULL,
  image_url text,
  inserted_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

-- 5) Helpers de permissao
CREATE OR REPLACE FUNCTION public.is_admin(_uid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = _uid AND p.role = 'admin'
  )
  OR EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = _uid AND ur.role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_approved_tutor(_uid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = _uid
      AND p.role = 'tutor'
      AND p.tutor_request_status = 'approved'
      AND COALESCE(p.is_active, true) = true
  );
$$;

-- 6) Trigger de updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_courses_updated_at ON public.courses;
CREATE TRIGGER trg_courses_updated_at
BEFORE UPDATE ON public.courses
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_lessons_updated_at ON public.lessons;
CREATE TRIGGER trg_lessons_updated_at
BEFORE UPDATE ON public.lessons
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_lesson_progress_updated_at ON public.lesson_progress;
CREATE TRIGGER trg_lesson_progress_updated_at
BEFORE UPDATE ON public.lesson_progress
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 7) RLS
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles
DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin"
ON public.profiles FOR SELECT
USING (auth.uid() = id OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "profiles_update_own_limited_or_admin" ON public.profiles;
CREATE POLICY "profiles_update_own_limited_or_admin"
ON public.profiles FOR UPDATE
USING (auth.uid() = id OR public.is_admin(auth.uid()))
WITH CHECK (
  public.is_admin(auth.uid())
  OR (
    auth.uid() = id
    AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
    AND tutor_request_status IN ('none', 'pending', 'approved', 'rejected')
  )
);

-- Enrollments
DROP POLICY IF EXISTS "enrollments_select_own_or_admin" ON public.enrollments;
CREATE POLICY "enrollments_select_own_or_admin"
ON public.enrollments FOR SELECT
USING (auth.uid() = user_id OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "enrollments_manage_admin_only" ON public.enrollments;
CREATE POLICY "enrollments_manage_admin_only"
ON public.enrollments FOR ALL
USING (public.is_admin(auth.uid()))
WITH CHECK (public.is_admin(auth.uid()));

-- Courses (aluno ve apenas matriculados)
DROP POLICY IF EXISTS "courses_select_enrolled_or_staff" ON public.courses;
CREATE POLICY "courses_select_enrolled_or_staff"
ON public.courses FOR SELECT
USING (
  public.is_admin(auth.uid())
  OR public.is_approved_tutor(auth.uid())
  OR EXISTS (
    SELECT 1 FROM public.enrollments e
    WHERE e.course_id = courses.id
      AND e.user_id = auth.uid()
      AND e.status IN ('active', 'completed')
  )
);

DROP POLICY IF EXISTS "courses_manage_admin_or_owner_tutor" ON public.courses;
CREATE POLICY "courses_manage_admin_or_owner_tutor"
ON public.courses FOR ALL
USING (
  public.is_admin(auth.uid())
  OR (public.is_approved_tutor(auth.uid()) AND created_by = auth.uid())
)
WITH CHECK (
  public.is_admin(auth.uid())
  OR (public.is_approved_tutor(auth.uid()) AND created_by = auth.uid())
);

-- Modules
DROP POLICY IF EXISTS "modules_select_enrolled_or_staff" ON public.modules;
CREATE POLICY "modules_select_enrolled_or_staff"
ON public.modules FOR SELECT
USING (
  public.is_admin(auth.uid())
  OR public.is_approved_tutor(auth.uid())
  OR EXISTS (
    SELECT 1
    FROM public.enrollments e
    WHERE e.course_id = modules.course_id
      AND e.user_id = auth.uid()
      AND e.status IN ('active', 'completed')
  )
);

DROP POLICY IF EXISTS "modules_manage_admin_or_owner_tutor" ON public.modules;
CREATE POLICY "modules_manage_admin_or_owner_tutor"
ON public.modules FOR ALL
USING (
  public.is_admin(auth.uid())
  OR (public.is_approved_tutor(auth.uid()) AND created_by = auth.uid())
)
WITH CHECK (
  public.is_admin(auth.uid())
  OR (public.is_approved_tutor(auth.uid()) AND created_by = auth.uid())
);

-- Lessons
DROP POLICY IF EXISTS "lessons_select_enrolled_or_staff" ON public.lessons;
CREATE POLICY "lessons_select_enrolled_or_staff"
ON public.lessons FOR SELECT
USING (
  public.is_admin(auth.uid())
  OR public.is_approved_tutor(auth.uid())
  OR EXISTS (
    SELECT 1
    FROM public.modules m
    JOIN public.enrollments e ON e.course_id = m.course_id
    WHERE m.id = lessons.module_id
      AND e.user_id = auth.uid()
      AND e.status IN ('active', 'completed')
  )
);

DROP POLICY IF EXISTS "lessons_manage_admin_or_owner_tutor" ON public.lessons;
CREATE POLICY "lessons_manage_admin_or_owner_tutor"
ON public.lessons FOR ALL
USING (
  public.is_admin(auth.uid())
  OR (public.is_approved_tutor(auth.uid()) AND created_by = auth.uid())
)
WITH CHECK (
  public.is_admin(auth.uid())
  OR (public.is_approved_tutor(auth.uid()) AND created_by = auth.uid())
);

-- Progresso do aluno
DROP POLICY IF EXISTS "lesson_progress_select_own_or_admin" ON public.lesson_progress;
CREATE POLICY "lesson_progress_select_own_or_admin"
ON public.lesson_progress FOR SELECT
USING (auth.uid() = user_id OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "lesson_progress_insert_own" ON public.lesson_progress;
CREATE POLICY "lesson_progress_insert_own"
ON public.lesson_progress FOR INSERT
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "lesson_progress_update_own" ON public.lesson_progress;
CREATE POLICY "lesson_progress_update_own"
ON public.lesson_progress FOR UPDATE
USING (auth.uid() = user_id OR public.is_admin(auth.uid()))
WITH CHECK (auth.uid() = user_id OR public.is_admin(auth.uid()));

-- Comunidade
DROP POLICY IF EXISTS "community_categories_read_auth" ON public.community_categories;
CREATE POLICY "community_categories_read_auth"
ON public.community_categories FOR SELECT
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "community_categories_admin_manage" ON public.community_categories;
CREATE POLICY "community_categories_admin_manage"
ON public.community_categories FOR ALL
USING (public.is_admin(auth.uid()))
WITH CHECK (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "community_channels_read_auth" ON public.community_channels;
CREATE POLICY "community_channels_read_auth"
ON public.community_channels FOR SELECT
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "community_channels_admin_manage" ON public.community_channels;
CREATE POLICY "community_channels_admin_manage"
ON public.community_channels FOR ALL
USING (public.is_admin(auth.uid()))
WITH CHECK (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "community_messages_read_auth" ON public.community_messages;
CREATE POLICY "community_messages_read_auth"
ON public.community_messages FOR SELECT
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "community_messages_insert_active_profile" ON public.community_messages;
CREATE POLICY "community_messages_insert_active_profile"
ON public.community_messages FOR INSERT
WITH CHECK (
  auth.uid() = user_id
  AND EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND COALESCE(p.is_active, true) = true
  )
);

DROP POLICY IF EXISTS "community_messages_update_delete_owner_or_admin" ON public.community_messages;
CREATE POLICY "community_messages_update_delete_owner_or_admin"
ON public.community_messages FOR UPDATE
USING (auth.uid() = user_id OR public.is_admin(auth.uid()))
WITH CHECK (auth.uid() = user_id OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "community_messages_delete_owner_or_admin" ON public.community_messages;
CREATE POLICY "community_messages_delete_owner_or_admin"
ON public.community_messages FOR DELETE
USING (auth.uid() = user_id OR public.is_admin(auth.uid()));
