-- MIGRATION SCRIPT: V1 -> V1_ENTERPRISE
-- Purpose: Upgrade to 'api_vault', 'ai_personas', 'audit_logs' preserving ALL DATA.
-- Run this in your SQL Client (Postbird, pgAdmin, or via terminal).

BEGIN;

--------------------------------------------------------------------------------
-- 1. Create New Tables
--------------------------------------------------------------------------------

-- 1.1. API Vault (Replaces user_api_keys)
-- Stores Encrypted Key + IV separately.
CREATE TABLE IF NOT EXISTS public.api_vault (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    provider TEXT NOT NULL,
    encrypted_key TEXT NOT NULL,
    iv TEXT NOT NULL, 
    is_active BOOLEAN DEFAULT TRUE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, provider)
);

-- 1.2. AI Personas (Replaces channel_preferences)
-- Stores System Prompt + Tags.
CREATE TABLE IF NOT EXISTS public.ai_personas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    system_prompt TEXT,
    default_tags TEXT[], -- Array of strings
    script_token_limit INTEGER DEFAULT 2000,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id)
);

-- 1.3. Audit Logs (New)
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    action TEXT NOT NULL,
    severity TEXT DEFAULT 'INFO',
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

--------------------------------------------------------------------------------
-- 2. Data Migration (Preserve Information)
--------------------------------------------------------------------------------

-- 2.1. Migrate Keys: user_api_keys -> api_vault
-- Note: existing 'api_key' in user_api_keys is likely already 'ENC:::' format from recent code updates.
-- If it is 'ENC:::', we move it. If it is plain text, we move it as is (logic handles it).
-- We set IV to 'legacy' to indicate it needs re-encryption if strictly required later.

INSERT INTO public.api_vault (user_id, provider, encrypted_key, iv, is_active, updated_at)
SELECT 
    user_id, 
    provider, 
    api_key as encrypted_key, 
    'legacy-iv-placeholder' as iv, 
    TRUE as is_active,
    created_at as updated_at
FROM public.user_api_keys
ON CONFLICT (user_id, provider) DO NOTHING;

-- 2.2. Migrate Preferences: channel_preferences -> ai_personas
-- Map 'instructions' -> 'system_prompt'
-- Map 'style' -> 'default_tags' (Convert string to array)

INSERT INTO public.ai_personas (user_id, system_prompt, default_tags, updated_at)
SELECT 
    user_id, 
    instructions as system_prompt, 
    ARRAY[style] as default_tags, 
    updated_at
FROM public.channel_preferences
ON CONFLICT (user_id) DO NOTHING;


--------------------------------------------------------------------------------
-- 3. Cleanup (Safe Mode: Rename instead of Drop)
--------------------------------------------------------------------------------

ALTER TABLE public.user_api_keys RENAME TO user_api_keys_legacy;
ALTER TABLE public.channel_preferences RENAME TO channel_preferences_legacy;

--------------------------------------------------------------------------------
-- 4. Enable Security Level (RLS)
--------------------------------------------------------------------------------

ALTER TABLE public.api_vault ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_personas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Re-apply policies (Idempotent)
DROP POLICY IF EXISTS "User Isolation" ON public.api_vault;
CREATE POLICY "User Isolation" ON public.api_vault
USING (user_id::text = current_setting('app.current_user_id', true) OR current_setting('app.current_user_id', true) IS NULL)
WITH CHECK (user_id::text = current_setting('app.current_user_id', true) OR current_setting('app.current_user_id', true) IS NULL);

DROP POLICY IF EXISTS "User Isolation" ON public.ai_personas;
CREATE POLICY "User Isolation" ON public.ai_personas
USING (user_id::text = current_setting('app.current_user_id', true) OR current_setting('app.current_user_id', true) IS NULL)
WITH CHECK (user_id::text = current_setting('app.current_user_id', true) OR current_setting('app.current_user_id', true) IS NULL);

DROP POLICY IF EXISTS "User Isolation" ON public.audit_logs;
CREATE POLICY "User Isolation" ON public.audit_logs
USING (user_id::text = current_setting('app.current_user_id', true) OR current_setting('app.current_user_id', true) IS NULL)
WITH CHECK (user_id::text = current_setting('app.current_user_id', true) OR current_setting('app.current_user_id', true) IS NULL);

COMMIT;

-- Done! Check data in 'api_vault' and 'ai_personas'.
