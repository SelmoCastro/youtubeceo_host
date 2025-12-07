-- Migration V5: EcclesiaGPT Integration
-- Adapts the 'ai_personas' table to the 'configs' spec of Ecclesia.

ALTER TABLE public.ai_personas
    ADD COLUMN IF NOT EXISTS channel_name TEXT,
    ADD COLUMN IF NOT EXISTS niche TEXT DEFAULT 'Catolicismo',
    ADD COLUMN IF NOT EXISTS tone TEXT DEFAULT 'Solenidade',
    ADD COLUMN IF NOT EXISTS patron_saint TEXT,
    ADD COLUMN IF NOT EXISTS banned_words TEXT[] DEFAULT ARRAY[]::TEXT[],
    ADD COLUMN IF NOT EXISTS output_language TEXT DEFAULT 'pt-BR';

-- Update the existing 'system_prompt' column to use the new XML default if it's currently the generic one.
-- We will handle the Prompt logic in the application layer, but we can set a comment here.
COMMENT ON TABLE public.ai_personas IS 'Stores Channel Configs and DNA (Ecclesia configs collection equivalent).';
