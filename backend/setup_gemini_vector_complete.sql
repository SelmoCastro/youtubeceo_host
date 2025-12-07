-- FIXED SETUP SCRIPT: Gemini Vector Memory (Deep Fix)
-- Run this to fix the "relation does not exist" error.
-- It creates the table from scratch with the correct settings for Google Gemini.

BEGIN;

-- 1. Enable Extension (Req. pgvector installed)
CREATE EXTENSION IF NOT EXISTS vector;

-- 2. Create Table (Directly with 768 dimensions for Gemini)
CREATE TABLE IF NOT EXISTS public.ai_memories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    
    content TEXT NOT NULL,           
    embedding vector(768),           -- Correct size for Gemini 'text-embedding-004'
    
    metadata JSONB DEFAULT '{}',     
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Create/Recreate Index (HNSW for speed)
DROP INDEX IF EXISTS ai_memories_embedding_idx;

CREATE INDEX IF NOT EXISTS ai_memories_embedding_idx 
ON public.ai_memories 
USING hnsw (embedding vector_cosine_ops);

-- 4. Enable Security (RLS)
ALTER TABLE public.ai_memories ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policy (Safe Re-run)
DROP POLICY IF EXISTS "User Isolation Memories" ON public.ai_memories;

CREATE POLICY "User Isolation Memories" ON public.ai_memories
USING (user_id::text = current_setting('app.current_user_id', true) OR current_setting('app.current_user_id', true) IS NULL)
WITH CHECK (user_id::text = current_setting('app.current_user_id', true) OR current_setting('app.current_user_id', true) IS NULL);

COMMIT;

-- SUCCESS: Table 'ai_memories' is now ready for Gemini (Free).
