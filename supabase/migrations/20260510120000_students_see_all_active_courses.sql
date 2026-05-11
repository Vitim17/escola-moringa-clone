-- Alunos passam a ver todos os cursos ativos (catálogo corporativo),
-- sem depender de linha em enrollments. Matrícula continua opcional para relatórios.
--
-- Pré-requisito no Supabase (Etapa 7): estas helpers costumam já existir; aqui criamos/recriamos
-- para o script funcionar mesmo se você não rodou migrações antigas.

CREATE OR REPLACE FUNCTION public.profile_auth_uid(_profile_id uuid, _profile_user_id uuid)
RETURNS uuid
LANGUAGE sql
STABLE
AS $$
  SELECT COALESCE(_profile_user_id, _profile_id);
$$;

CREATE OR REPLACE FUNCTION public.is_admin(_uid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE public.profile_auth_uid(p.id, p.user_id) = _uid
      AND p.role = 'admin'
      AND COALESCE(p.is_active, true) = true
  )
  OR EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = _uid AND ur.role::text = 'admin'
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
    WHERE public.profile_auth_uid(p.id, p.user_id) = _uid
      AND p.role = 'tutor'
      AND p.tutor_request_status = 'approved'
      AND COALESCE(p.is_active, true) = true
  );
$$;

CREATE OR REPLACE FUNCTION public.is_active_profile(_uid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE public.profile_auth_uid(p.id, p.user_id) = _uid
      AND COALESCE(p.is_active, true) = true
  );
$$;

CREATE OR REPLACE FUNCTION public.is_student(_uid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT NOT public.is_admin(_uid)
    AND NOT public.is_approved_tutor(_uid)
    AND public.is_active_profile(_uid)
    AND (
      EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE public.profile_auth_uid(p.id, p.user_id) = _uid
          AND p.role = 'aluno'
      )
      OR EXISTS (
        SELECT 1 FROM public.user_roles ur
        WHERE ur.user_id = _uid
          AND ur.role::text = 'student'
      )
    );
$$;

DROP POLICY IF EXISTS "courses_select_enrolled_or_staff" ON public.courses;
CREATE POLICY "courses_select_enrolled_or_staff"
ON public.courses FOR SELECT
USING (
  public.is_admin(auth.uid())
  OR (
    public.is_approved_tutor(auth.uid())
    AND created_by = auth.uid()
  )
  OR (
    public.is_active_profile(auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.enrollments e
      WHERE e.course_id = courses.id
        AND e.user_id = auth.uid()
        AND e.status IN ('active', 'completed')
    )
  )
  OR (
    public.is_student(auth.uid())
    AND courses.is_active = true
  )
);

DROP POLICY IF EXISTS "modules_select_enrolled_or_staff" ON public.modules;
CREATE POLICY "modules_select_enrolled_or_staff"
ON public.modules FOR SELECT
USING (
  public.is_admin(auth.uid())
  OR (
    public.is_approved_tutor(auth.uid())
    AND created_by = auth.uid()
  )
  OR (
    public.is_active_profile(auth.uid())
    AND EXISTS (
      SELECT 1
      FROM public.enrollments e
      WHERE e.course_id = modules.course_id
        AND e.user_id = auth.uid()
        AND e.status IN ('active', 'completed')
    )
  )
  OR (
    public.is_student(auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = modules.course_id AND c.is_active = true
    )
  )
);

DROP POLICY IF EXISTS "lessons_select_enrolled_or_staff" ON public.lessons;
CREATE POLICY "lessons_select_enrolled_or_staff"
ON public.lessons FOR SELECT
USING (
  public.is_admin(auth.uid())
  OR (
    public.is_approved_tutor(auth.uid())
    AND created_by = auth.uid()
  )
  OR (
    public.is_active_profile(auth.uid())
    AND EXISTS (
      SELECT 1
      FROM public.modules m
      JOIN public.enrollments e ON e.course_id = m.course_id
      WHERE m.id = lessons.module_id
        AND e.user_id = auth.uid()
        AND e.status IN ('active', 'completed')
    )
  )
  OR (
    public.is_student(auth.uid())
    AND EXISTS (
      SELECT 1
      FROM public.modules m
      JOIN public.courses c ON c.id = m.course_id
      WHERE m.id = lessons.module_id AND c.is_active = true
    )
  )
);
