-- Etapa 7: hardening final de segurança (roles, RLS e Storage)

-- Helpers de identidade de perfil (compatível com schemas antigos/novos)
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

-- Perfil: leitura/edição apenas do próprio perfil, com trava de escalonamento
DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin"
ON public.profiles FOR SELECT
USING (
  public.profile_auth_uid(id, user_id) = auth.uid()
  OR public.is_admin(auth.uid())
);

DROP POLICY IF EXISTS "profiles_update_own_limited_or_admin" ON public.profiles;
CREATE POLICY "profiles_update_own_limited_or_admin"
ON public.profiles FOR UPDATE
USING (
  public.profile_auth_uid(id, user_id) = auth.uid()
  OR public.is_admin(auth.uid())
)
WITH CHECK (
  public.is_admin(auth.uid())
  OR (
    public.profile_auth_uid(id, user_id) = auth.uid()
    -- Usuário comum não altera role/is_active livremente
    AND role = (SELECT p.role FROM public.profiles p WHERE p.id = profiles.id)
    AND is_active = (SELECT COALESCE(p.is_active, true) FROM public.profiles p WHERE p.id = profiles.id)
    -- Pode manter o status atual ou pedir pendência
    AND (
      tutor_request_status = (SELECT p.tutor_request_status FROM public.profiles p WHERE p.id = profiles.id)
      OR tutor_request_status IN ('none', 'pending')
    )
  )
);

-- Cursos: aluno só matriculado ativo/completo; tutor só próprios cursos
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
);

-- Trigger de novo usuário sem acoplamento comercial
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO public.profiles (id, user_id, full_name, email, role, tutor_request_status, is_active)
  VALUES (
    NEW.id,
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', 'Usuário'),
    NEW.email,
    'aluno',
    'none',
    true
  )
  ON CONFLICT (id) DO UPDATE
    SET user_id = EXCLUDED.user_id,
        full_name = COALESCE(public.profiles.full_name, EXCLUDED.full_name),
        email = COALESCE(public.profiles.email, EXCLUDED.email);

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'student')
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN NEW;
END;
$$;

-- ===== Storage policies =====
-- Observação: sem drop de buckets, somente políticas.

-- Avatares: somente próprio usuário/admin
DROP POLICY IF EXISTS "avatars_select_auth" ON storage.objects;
CREATE POLICY "avatars_select_auth"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'avatars'
  AND auth.uid() IS NOT NULL
);

DROP POLICY IF EXISTS "avatars_insert_own_or_admin" ON storage.objects;
CREATE POLICY "avatars_insert_own_or_admin"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'avatars'
  AND (
    public.is_admin(auth.uid())
    OR split_part(name, '/', 1) = auth.uid()::text
  )
);

DROP POLICY IF EXISTS "avatars_update_own_or_admin" ON storage.objects;
CREATE POLICY "avatars_update_own_or_admin"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'avatars'
  AND (
    public.is_admin(auth.uid())
    OR split_part(name, '/', 1) = auth.uid()::text
  )
)
WITH CHECK (
  bucket_id = 'avatars'
  AND (
    public.is_admin(auth.uid())
    OR split_part(name, '/', 1) = auth.uid()::text
  )
);

DROP POLICY IF EXISTS "avatars_delete_own_or_admin" ON storage.objects;
CREATE POLICY "avatars_delete_own_or_admin"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'avatars'
  AND (
    public.is_admin(auth.uid())
    OR split_part(name, '/', 1) = auth.uid()::text
  )
);

-- Community: usuário ativo no próprio namespace ou admin
DROP POLICY IF EXISTS "community_select_auth" ON storage.objects;
CREATE POLICY "community_select_auth"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'community'
  AND auth.uid() IS NOT NULL
);

DROP POLICY IF EXISTS "community_insert_active_own_or_admin" ON storage.objects;
CREATE POLICY "community_insert_active_own_or_admin"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'community'
  AND (
    public.is_admin(auth.uid())
    OR (
      public.is_active_profile(auth.uid())
      AND split_part(name, '/', 1) = auth.uid()::text
    )
  )
);

DROP POLICY IF EXISTS "community_delete_owner_or_admin" ON storage.objects;
CREATE POLICY "community_delete_owner_or_admin"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'community'
  AND (
    public.is_admin(auth.uid())
    OR split_part(name, '/', 1) = auth.uid()::text
  )
);

-- Upload didático: somente admin/tutor aprovado
DROP POLICY IF EXISTS "school_media_select_auth" ON storage.objects;
CREATE POLICY "school_media_select_auth"
ON storage.objects FOR SELECT
USING (
  bucket_id IN ('lesson-videos', 'lesson-materials', 'course-thumbnails')
  AND auth.uid() IS NOT NULL
);

DROP POLICY IF EXISTS "school_media_insert_admin_or_tutor" ON storage.objects;
CREATE POLICY "school_media_insert_admin_or_tutor"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id IN ('lesson-videos', 'lesson-materials', 'course-thumbnails')
  AND (
    public.is_admin(auth.uid())
    OR (
      public.is_approved_tutor(auth.uid())
      AND split_part(name, '/', 1) = auth.uid()::text
    )
  )
);

DROP POLICY IF EXISTS "school_media_update_admin_or_tutor" ON storage.objects;
CREATE POLICY "school_media_update_admin_or_tutor"
ON storage.objects FOR UPDATE
USING (
  bucket_id IN ('lesson-videos', 'lesson-materials', 'course-thumbnails')
  AND (
    public.is_admin(auth.uid())
    OR (
      public.is_approved_tutor(auth.uid())
      AND split_part(name, '/', 1) = auth.uid()::text
    )
  )
)
WITH CHECK (
  bucket_id IN ('lesson-videos', 'lesson-materials', 'course-thumbnails')
  AND (
    public.is_admin(auth.uid())
    OR (
      public.is_approved_tutor(auth.uid())
      AND split_part(name, '/', 1) = auth.uid()::text
    )
  )
);

DROP POLICY IF EXISTS "school_media_delete_admin_or_tutor" ON storage.objects;
CREATE POLICY "school_media_delete_admin_or_tutor"
ON storage.objects FOR DELETE
USING (
  bucket_id IN ('lesson-videos', 'lesson-materials', 'course-thumbnails')
  AND (
    public.is_admin(auth.uid())
    OR (
      public.is_approved_tutor(auth.uid())
      AND split_part(name, '/', 1) = auth.uid()::text
    )
  )
);
