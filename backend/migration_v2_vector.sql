-- MIGRATION V2: RAG / Vector Memory
-- Prerequisites: You MUST have the 'vector' extension installed in Postgres.
-- If running locally on standard Postgres 15+, you might need to run the installer to add pgvector.
-- If using Supabase/Docker, it's usually included.

BEGIN;

-- 1. Enable Extension
-- NOTE: This might fail if the extension binaries are not installed on the OS.
CREATE EXTENSION IF NOT EXISTS vector;

-- 2. Create Memories Table
-- Adapted for Local Schema (public.users instead of auth.users)
CREATE TABLE IF NOT EXISTS public.ai_memories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    
    content TEXT NOT NULL,           -- The text chunk
    embedding vector(1536),          -- OpenAI text-embedding-3-small uses 1536 dimensions
                                     -- Gemini text-embedding-004 uses 768. 
                                     -- If using Gemini, CHANGE TO vector(768).
    
    metadata JSONB DEFAULT '{}',     -- Extra info
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Create Index (HNSW for speed)
-- Uses cosine distance (vector_cosine_ops)
CREATE INDEX IF NOT EXISTS ai_memories_embedding_idx 
ON public.ai_memories 
USING hnsw (embedding vector_cosine_ops);

-- 4. Enable Security (RLS)
ALTER TABLE public.ai_memories ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policy
-- Using our simulated session variable 'app.current_user_id'
DROP POLICY IF EXISTS "User Isolation Memories" ON public.ai_memories;

CREATE POLICY "User Isolation Memories" ON public.ai_memories
USING (user_id::text = current_setting('app.current_user_id', true) OR current_setting('app.current_user_id', true) IS NULL)
WITH CHECK (user_id::text = current_setting('app.current_user_id', true) OR current_setting('app.current_user_id', true) IS NULL);

COMMIT;
