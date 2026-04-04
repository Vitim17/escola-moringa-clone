-- Sincroniza Auth → subscriptions: novos usuários ganham linha pending (basic, price 0, email do Auth).
-- Backfill para auth.users sem nenhuma linha em subscriptions.
-- Ajustado ao schema já existente (price NOT NULL, email, etc.).

CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger
    LANGUAGE plpgsql
    SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, email)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data ->> 'full_name', 'Usuário'),
        NEW.email
    );

    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'student');

    INSERT INTO public.subscriptions (user_id, plan, status, price, email)
    VALUES (NEW.id, 'basic', 'pending', 0, NEW.email);

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

INSERT INTO public.subscriptions (user_id, plan, status, price, email)
SELECT u.id, 'basic', 'pending', 0::numeric, u.email
FROM auth.users u
WHERE NOT EXISTS (
    SELECT 1
    FROM public.subscriptions s
    WHERE s.user_id = u.id
);
