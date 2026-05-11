-- Alunos passam a ver todos os cursos ativos (catálogo corporativo),
-- sem depender de linha em enrollments. Matrícula continua opcional para relatórios.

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
          AND ur.role IN ('student', 'aluno')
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
