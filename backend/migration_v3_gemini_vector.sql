-- MIGRATION V3: Switch to Gemini Embeddings (768 Dimensions)
-- Reason: User requested "Google Free Tier Only".
-- Gemini 'text-embedding-004' outputs 768 dimensions.

BEGIN;

-- 1. Alter Column Type
-- WARNING: This deletes existing data in the column if types are incompatible. 
-- Since we likely have no data yet (fresh feature), we can drop/add or alter using USING.
-- If the table is empty, this is instant.

ALTER TABLE public.ai_memories 
    ALTER COLUMN embedding TYPE vector(768);

-- 2. Recreate Index (Dimensions changed, so index is invalid)
DROP INDEX IF EXISTS ai_memories_embedding_idx;

CREATE INDEX ai_memories_embedding_idx 
ON public.ai_memories 
USING hnsw (embedding vector_cosine_ops);

COMMIT;
