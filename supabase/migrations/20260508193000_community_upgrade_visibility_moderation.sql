-- Etapa 5: Comunidade da escola (categorias, canais, mensagens, visibilidade e moderação)

-- 1) Ajustes de schema
ALTER TABLE public.community_categories
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.community_channels
  ADD COLUMN IF NOT EXISTS visibility text NOT NULL DEFAULT 'all',
  ADD COLUMN IF NOT EXISTS course_id uuid REFERENCES public.courses(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS display_order int NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.community_messages
  ADD COLUMN IF NOT EXISTS parent_id uuid REFERENCES public.community_messages(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS attachment_url text,
  ADD COLUMN IF NOT EXISTS attachment_storage_path text,
  ADD COLUMN IF NOT EXISTS is_pinned boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_deleted boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'community_channels_visibility_check'
  ) THEN
    ALTER TABLE public.community_channels
      ADD CONSTRAINT community_channels_visibility_check
      CHECK (visibility IN ('all', 'enrolled', 'tutors', 'admins'));
  END IF;
END $$;

-- 2) Trigger updated_at
DROP TRIGGER IF EXISTS trg_community_categories_updated_at ON public.community_categories;
CREATE TRIGGER trg_community_categories_updated_at
BEFORE UPDATE ON public.community_categories
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_community_channels_updated_at ON public.community_channels;
CREATE TRIGGER trg_community_channels_updated_at
BEFORE UPDATE ON public.community_channels
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_community_messages_updated_at ON public.community_messages;
CREATE TRIGGER trg_community_messages_updated_at
BEFORE UPDATE ON public.community_messages
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3) Helpers de acesso por canal
CREATE OR REPLACE FUNCTION public.is_active_profile(_uid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.user_id = _uid
      AND COALESCE(p.is_active, true) = true
  );
$$;

CREATE OR REPLACE FUNCTION public.can_access_community_channel(_uid uuid, _channel_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.community_channels ch
    WHERE ch.id = _channel_id
      AND COALESCE(ch.is_active, true) = true
      AND (
        public.is_admin(_uid)
        OR (
          public.is_active_profile(_uid)
          AND (
            ch.visibility = 'all'
            OR (
              ch.visibility = 'tutors'
              AND public.is_approved_tutor(_uid)
            )
            OR (
              ch.visibility = 'admins'
              AND public.is_admin(_uid)
            )
            OR (
              ch.visibility = 'enrolled'
              AND ch.course_id IS NOT NULL
              AND EXISTS (
                SELECT 1
                FROM public.enrollments e
                WHERE e.course_id = ch.course_id
                  AND e.user_id = _uid
                  AND e.status IN ('active', 'completed')
              )
            )
          )
        )
      )
  );
$$;

-- 4) RLS
ALTER TABLE public.community_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_messages ENABLE ROW LEVEL SECURITY;

-- Categorias
DROP POLICY IF EXISTS "community_categories_read_active_auth" ON public.community_categories;
CREATE POLICY "community_categories_read_active_auth"
ON public.community_categories FOR SELECT
USING (
  auth.uid() IS NOT NULL
  AND COALESCE(is_active, true) = true
);

DROP POLICY IF EXISTS "community_categories_admin_manage_all" ON public.community_categories;
CREATE POLICY "community_categories_admin_manage_all"
ON public.community_categories FOR ALL
USING (public.is_admin(auth.uid()))
WITH CHECK (public.is_admin(auth.uid()));

-- Canais
DROP POLICY IF EXISTS "community_channels_select_by_visibility" ON public.community_channels;
CREATE POLICY "community_channels_select_by_visibility"
ON public.community_channels FOR SELECT
USING (
  auth.uid() IS NOT NULL
  AND public.can_access_community_channel(auth.uid(), id)
);

DROP POLICY IF EXISTS "community_channels_admin_manage_all" ON public.community_channels;
CREATE POLICY "community_channels_admin_manage_all"
ON public.community_channels FOR ALL
USING (public.is_admin(auth.uid()))
WITH CHECK (public.is_admin(auth.uid()));

-- Mensagens
DROP POLICY IF EXISTS "community_messages_select_if_channel_allowed" ON public.community_messages;
CREATE POLICY "community_messages_select_if_channel_allowed"
ON public.community_messages FOR SELECT
USING (
  auth.uid() IS NOT NULL
  AND public.can_access_community_channel(auth.uid(), channel_id)
);

DROP POLICY IF EXISTS "community_messages_insert_if_allowed_and_active" ON public.community_messages;
CREATE POLICY "community_messages_insert_if_allowed_and_active"
ON public.community_messages FOR INSERT
WITH CHECK (
  auth.uid() = user_id
  AND public.is_active_profile(auth.uid())
  AND public.can_access_community_channel(auth.uid(), channel_id)
);

DROP POLICY IF EXISTS "community_messages_update_owner_or_admin" ON public.community_messages;
CREATE POLICY "community_messages_update_owner_or_admin"
ON public.community_messages FOR UPDATE
USING (
  auth.uid() = user_id
  OR public.is_admin(auth.uid())
)
WITH CHECK (
  (
    auth.uid() = user_id
    AND is_pinned = COALESCE((SELECT m.is_pinned FROM public.community_messages m WHERE m.id = community_messages.id), false)
  )
  OR public.is_admin(auth.uid())
);

DROP POLICY IF EXISTS "community_messages_delete_owner_or_admin" ON public.community_messages;
CREATE POLICY "community_messages_delete_owner_or_admin"
ON public.community_messages FOR DELETE
USING (auth.uid() = user_id OR public.is_admin(auth.uid()));

