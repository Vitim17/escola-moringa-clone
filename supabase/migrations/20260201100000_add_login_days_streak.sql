-- Migration: Track login days for "dias seguidos" (consecutive days streak)
-- One record per user per calendar day - counts the DAY of login, not each login event

CREATE TABLE IF NOT EXISTS public.user_login_days (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    login_date date NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    UNIQUE(user_id, login_date)
);

CREATE INDEX IF NOT EXISTS idx_user_login_days_user_date 
ON public.user_login_days(user_id, login_date DESC);

ALTER TABLE public.user_login_days ENABLE ROW LEVEL SECURITY;

-- Users can insert their own login day (upsert via insert on conflict do nothing)
CREATE POLICY "Users can insert own login days" 
ON public.user_login_days 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Users can view their own login days
CREATE POLICY "Users can view own login days" 
ON public.user_login_days 
FOR SELECT 
USING (auth.uid() = user_id);

COMMENT ON TABLE public.user_login_days IS 'Tracks which calendar days the user logged in - one row per user per day for streak calculation';
