-- Migration: Add progress tracking for videos and ebooks
-- This allows tracking individual student progress on each content

-- Add last_position column to track video progress (in seconds)
ALTER TABLE public.user_content_access 
ADD COLUMN IF NOT EXISTS last_position integer DEFAULT 0;

-- Add completed column to explicitly mark content as completed
ALTER TABLE public.user_content_access 
ADD COLUMN IF NOT EXISTS completed boolean DEFAULT false;

-- Add updated_at column to track when progress was last updated
ALTER TABLE public.user_content_access 
ADD COLUMN IF NOT EXISTS updated_at timestamp with time zone DEFAULT now();

-- Remove the constraint that forces either ebook_id OR video_id (we may want both null for future features)
-- First check if constraint exists before dropping
DO $$ 
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.constraint_column_usage 
        WHERE constraint_name = 'check_content_type'
    ) THEN
        ALTER TABLE public.user_content_access DROP CONSTRAINT check_content_type;
    END IF;
END $$;

-- Add new constraint that allows either ebook_id or video_id (at least one must be set)
ALTER TABLE public.user_content_access 
ADD CONSTRAINT check_content_type 
CHECK (ebook_id IS NOT NULL OR video_id IS NOT NULL);

-- Create index for faster queries on user progress
CREATE INDEX IF NOT EXISTS idx_user_content_access_user_video 
ON public.user_content_access(user_id, video_id) 
WHERE video_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_user_content_access_user_ebook 
ON public.user_content_access(user_id, ebook_id) 
WHERE ebook_id IS NOT NULL;

-- Policy: Allow users to INSERT their own progress records
DROP POLICY IF EXISTS "Users can insert own content access" ON public.user_content_access;
CREATE POLICY "Users can insert own content access" 
ON public.user_content_access 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Policy: Allow users to UPDATE their own progress records
DROP POLICY IF EXISTS "Users can update own content access" ON public.user_content_access;
CREATE POLICY "Users can update own content access" 
ON public.user_content_access 
FOR UPDATE 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Create trigger to auto-update updated_at
CREATE OR REPLACE FUNCTION public.update_user_content_access_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_user_content_access_updated_at ON public.user_content_access;
CREATE TRIGGER trigger_update_user_content_access_updated_at
    BEFORE UPDATE ON public.user_content_access
    FOR EACH ROW
    EXECUTE FUNCTION public.update_user_content_access_updated_at();

-- Comment on columns for documentation
COMMENT ON COLUMN public.user_content_access.last_position IS 'Last watched position in seconds for videos';
COMMENT ON COLUMN public.user_content_access.completed IS 'Whether the content has been marked as completed';
COMMENT ON COLUMN public.user_content_access.updated_at IS 'When the progress was last updated';
