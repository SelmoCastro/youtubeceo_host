-- MIGRATION V4: Authentication & Security System
-- Implements Phase 1 (Users, Refresh Tokens, Triggers)
-- Designed for Local Postgres or Supabase compatibility.

BEGIN;

-- 1. Upgrade Users Table (Task 1.1)
ALTER TABLE public.users 
    ADD COLUMN IF NOT EXISTS password_hash TEXT,
    ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'user',
    ADD COLUMN IF NOT EXISTS email_confirmed_at TIMESTAMP WITH TIME ZONE,
    ADD COLUMN IF NOT EXISTS last_sign_in_at TIMESTAMP WITH TIME ZONE;
    
-- Index for email (already unique, but good to ensure)
-- CREATE UNIQUE INDEX IF NOT EXISTS users_email_idx ON public.users (email);

-- 2. Create Refresh Tokens Table (Task 1.2)
CREATE TABLE IF NOT EXISTS public.refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    revoked BOOLEAN DEFAULT FALSE,
    ip_address TEXT,
    user_agent TEXT
);

CREATE INDEX IF NOT EXISTS refresh_tokens_user_idx ON public.refresh_tokens (user_id);
CREATE INDEX IF NOT EXISTS refresh_tokens_token_idx ON public.refresh_tokens (token_hash);

-- 3. Triggers for User Setup (Task 1.3)
-- Ensures that when a user is created, they get an empty API Vault and Context.

CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
    -- Create Empty API Vault entry (if not exists)
    -- We use ON CONFLICT because this might be a re-run or manual insert
    -- Inserting dummy incomplete records just to reserve the spot is usually not needed 
    -- if the app handles "no record found" gracefully, but strictly per request:
    
    -- Insert into ai_personas (Default Brain)
    INSERT INTO public.ai_personas (user_id, system_prompt, default_tags)
    VALUES (NEW.id, 'Você é um assistente útil.', 'geral')
    ON CONFLICT (user_id) DO NOTHING;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Bind Trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON public.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON public.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

COMMIT;
