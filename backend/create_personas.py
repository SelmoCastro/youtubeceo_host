import db

def create_tables():
    print("--- CREATING ENTERPRISE TABLES ---")
    conn = db.get_db_connection()
    try:
        with conn.cursor() as cur:
            # 1. AI Personas
            cur.execute("""
                CREATE TABLE IF NOT EXISTS public.ai_personas (
                    user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
                    system_prompt TEXT DEFAULT 'Você é um assistente útil.',
                    default_tags TEXT DEFAULT 'geral'
                );
            """)
            print("✅ ai_personas created.")

            # 2. API Vault (Encrypted)
            cur.execute("""
                CREATE TABLE IF NOT EXISTS public.api_vault (
                    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
                    provider TEXT NOT NULL,
                    api_key TEXT NOT NULL, -- Encrypted
                    iv TEXT NOT NULL,      -- Initialization Vector
                    model TEXT,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
                    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
                    PRIMARY KEY (user_id, provider)
                );
            """)
            print("✅ api_vault created.")

            # 3. Audit Logs
            cur.execute("""
                CREATE TABLE IF NOT EXISTS public.audit_logs (
                    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                    user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
                    action TEXT NOT NULL,
                    details JSONB,
                    ip_address TEXT,
                    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
                );
            """)
            print("✅ audit_logs created.")
            
            conn.commit()
            print("SUCCESS: Tables ready.")
    except Exception as e:
        print(f"Error: {e}")
        conn.rollback()
    finally:
        conn.close()

if __name__ == "__main__":
    create_tables()
