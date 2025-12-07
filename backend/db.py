import os
import json
import psycopg2
from psycopg2.extras import RealDictCursor
import uuid
import datetime
import base64

# Config
# Priority: Env Vars > api_config.json > Defaults
def load_config():
    config = {}
    
    # Try loading from api_config.json
    try:
        if os.path.exists('api_config.json'):
            with open('api_config.json', 'r') as f:
                file_config = json.load(f)
                config.update(file_config)
    except: pass

    return config

CONF = load_config()

# Default to Localhost if not found in config
DB_HOST = os.getenv("DB_HOST", "localhost")
DB_NAME = os.getenv("DB_NAME", "postgres")
DB_USER = os.getenv("DB_USER", "postgres")
DB_PASS = os.getenv("DB_PASS", CONF.get("SUPABASE_DB_PASSWORD", "vmCSTq2a24V598S#"))
DB_PORT = os.getenv("DB_PORT", "5432")

# Intelligent Override: If Supabase URL is present, use it as DB Host
if "SUPABASE_URL" in CONF and "supabase.co" in CONF["SUPABASE_URL"]:
    # Extract project ID from URL (https://xyz.supabase.co -> db.xyz.supabase.co)
    project_id = CONF["SUPABASE_URL"].split("//")[1].split(".")[0]
    DB_HOST = f"db.{project_id}.supabase.co"
    DB_USER = "postgres" # Supabase default user is always postgres
    print(f"🔌 Connecting to Supabase Cloud: {DB_HOST}")

DEFAULT_USER_UUID = "00000000-0000-0000-0000-000000000000"
LOCAL_KEYS = 'local_keys.json'

def get_db_connection():
    try:
        conn = psycopg2.connect(
            host=DB_HOST,
            database=DB_NAME,
            user=DB_USER,
            password=DB_PASS,
            port=DB_PORT
        )
        return conn
    except Exception as e:
        print(f"Database Connection Error: {e}")
        return None

# --- Security: Encryption Service ---

def get_encryption_key():
    return "master-key-change-me-in-prod"

def encrypt_value(value: str) -> dict:
    """
    Encrypts a value. Returns dict { 'encrypted_key': str, 'iv': str }
    """
    if not value: return None
    # SIMULATION: In real AES, generate random IV.
    # Here we mock it to demonstrate the DB structure.
    iv = "iv-" + str(uuid.uuid4())[:8]
    
    # Mock Cipher: Reverse string + IV + Base64
    combined = f"{value[::-1]}|{iv}" 
    encrypted_key = base64.b64encode(combined.encode()).decode()
    
    return {
        "encrypted_key": encrypted_key,
        "iv": iv
    }

def decrypt_value(encrypted_key: str, iv: str) -> str:
    """
    Decrypts using the Key and IV.
    """
    if not encrypted_key: return None
    try:
        # Legacy check: if no IV was provided (migration), try simple base64 or raw
        if iv == 'legacy-iv-placeholder' or not iv:
            # Try splitting ENC::: if it exists (Legacy V1)
            if encrypted_key.startswith("ENC:::"):
                 encoded = encrypted_key.split("ENC:::", 1)[1]
                 return base64.b64decode(encoded).decode()
            return encrypted_key # Assume plaintext

        decoded = base64.b64decode(encrypted_key).decode()
        if "|" in decoded:
            original_reversed = decoded.split("|")[0]
            return original_reversed[::-1]
        return decoded
    except Exception as e:
        print(f"Decryption failed: {e}")
        return None

# --- Tables & Accessors (Enterprise V1) ---

def get_api_keys(user_id):
    """Fetches keys from public.api_vault"""
    if user_id == "default_user": user_id = DEFAULT_USER_UUID
    
    conn = get_db_connection()
    if not conn: return _get_local_file_keys() 

    keys_map = {}
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            cur.execute("""
                SELECT provider, encrypted_key, iv, is_active
                FROM public.api_vault 
                WHERE user_id = %s AND is_active = TRUE
            """, (user_id,))
            rows = cur.fetchall()
            
            for row in rows:
                decrypted = decrypt_value(row['encrypted_key'], row['iv'])
                keys_map[row['provider']] = {
                    "api_key": decrypted,
                    "model": "auto"
                }
    except Exception as e:
        print(f"Error fetching vault: {e}")
        # If table doesn't exist yet, return file keys
        return _get_local_file_keys()
    finally:
        if conn: conn.close()
    
    if not keys_map:
        return _get_local_file_keys()
        
    return keys_map

def save_api_key(user_id, provider, api_key):
    """Saves key to public.api_vault with Encryption"""
    if user_id == "default_user": user_id = DEFAULT_USER_UUID
    
    conn = get_db_connection()
    if not conn: return _save_local_file_key(provider, api_key, None)

    try:
        security_data = encrypt_value(api_key)
        
        with conn.cursor() as cur:
            cur.execute("""
                INSERT INTO public.api_vault (user_id, provider, encrypted_key, iv, is_active, updated_at)
                VALUES (%s, %s, %s, %s, TRUE, NOW())
                ON CONFLICT (user_id, provider) 
                DO UPDATE SET 
                    encrypted_key = EXCLUDED.encrypted_key,
                    iv = EXCLUDED.iv,
                    is_active = TRUE,
                    updated_at = NOW();
            """, (user_id, provider, security_data['encrypted_key'], security_data['iv']))
            
            log_audit(conn, user_id, "updated_key", "INFO", {"provider": provider})
            conn.commit()
            return True
    except Exception as e:
        print(f"Error saving to vault: {e}")
        return False
    finally:
        if conn: conn.close()

def get_ai_persona(user_id):
    """Fetches from public.ai_personas (matches Ecclesia configs)"""
    if user_id == "default_user": user_id = DEFAULT_USER_UUID
    
    conn = get_db_connection()
    if not conn: return {"instructions": "", "tags": []}

    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            cur.execute("""
                SELECT system_prompt, default_tags, script_token_limit, 
                       channel_name, niche, tone, patron_saint, banned_words 
                FROM public.ai_personas 
                WHERE user_id = %s
            """, (user_id,))
            row = cur.fetchone()
            if row:
                return {
                    "instructions": row['system_prompt'],
                    "tags": row['default_tags'],
                    "limit": row['script_token_limit'],
                    "channel_name": row.get('channel_name', ''),
                    "niche": row.get('niche', 'Catolicismo'),
                    "tone": row.get('tone', 'Solenidade'),
                    "patron_saint": row.get('patron_saint', ''),
                    "banned_words": row.get('banned_words', [])
                }
            return {"instructions": "", "tags": []}
    except:
        return {"instructions": "", "tags": []}
    finally:
        if conn: conn.close()

def save_ai_persona(user_id, system_prompt, tags, 
                   channel_name=None, niche="Catolicismo", tone="Solenidade", 
                   patron_saint=None, banned_words=None):
    """Saves to public.ai_personas"""
    if user_id == "default_user": user_id = DEFAULT_USER_UUID
    
    conn = get_db_connection()
    if not conn: return False

    try:
        with conn.cursor() as cur:
            cur.execute("""
                INSERT INTO public.ai_personas (
                    user_id, system_prompt, default_tags, 
                    channel_name, niche, tone, patron_saint, banned_words,
                    updated_at
                )
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, NOW())
                ON CONFLICT (user_id) 
                DO UPDATE SET 
                    system_prompt = EXCLUDED.system_prompt,
                    default_tags = EXCLUDED.default_tags,
                    channel_name = COALESCE(EXCLUDED.channel_name, public.ai_personas.channel_name),
                    niche = EXCLUDED.niche,
                    tone = EXCLUDED.tone,
                    patron_saint = EXCLUDED.patron_saint,
                    banned_words = COALESCE(EXCLUDED.banned_words, public.ai_personas.banned_words),
                    updated_at = NOW();
            """, (user_id, system_prompt, tags, channel_name, niche, tone, patron_saint, banned_words))
            conn.commit()
            return True
    except Exception as e:
        print(f"Error saving persona: {e}")
        return False
    finally:
        conn.close()

def log_audit(conn, user_id, action, severity, metadata=None):
    """Internal helper to insert into audit_logs"""
    try:
        # Don't fail main transaction if audit fails
        with conn.cursor() as cur:
            cur.execute("""
                INSERT INTO public.audit_logs (user_id, action, severity, metadata, created_at)
                VALUES (%s, %s, %s, %s, NOW())
            """, (user_id, action, severity, json.dumps(metadata) if metadata else '{}'))
    except Exception as e:
        print(f"Audit Log Failed: {e}")

# --- Legacy Mappings (Maintains Logic Compatibility) ---

def get_user_api_keys(user_id):
    return get_api_keys(user_id)

def save_user_api_key(user_id, provider, api_key, model=None):
    return save_api_key(user_id, provider, api_key)

def get_channel_preferences(user_id):
    p = get_ai_persona(user_id)
    # Map back to old expected structure + new tags
    return {"instructions": p.get("instructions", ""), "style": "Standard", "tags": p.get("tags", [])}

def save_channel_preferences(user_id, instructions, style):
    # We ignore style in V2, focusing on Instructions/Persona
    # Default tags empty if legacy save called
    return save_ai_persona(user_id, instructions, [])

# --- Legacy File Support ---
def _get_local_file_keys():
    if os.path.exists(LOCAL_KEYS):
         try: 
             with open(LOCAL_KEYS, 'r') as f: return json.load(f)
         except: return {}
    return {}

def _save_local_file_key(provider, api_key, model):
    current = _get_local_file_keys()
    current[provider] = {"api_key": api_key, "model": model}
    try: 
        with open(LOCAL_KEYS, 'w') as f: 
            json.dump(current, f)
        return True
    except: return False

# --- Analytics Mocks (Unchanged) ---
def get_channel_history(days=30):
    conn = get_db_connection()
    if not conn: return []
    try:
        with conn.cursor() as cur:
            cur.execute("SELECT date, views, watch_time_hours, subscribers_gained FROM public.channel_history WHERE date >= (CURRENT_DATE - INTERVAL '%s days') ORDER BY date ASC", (days,))
            return [{"date": str(r[0]), "views": r[1], "watch_time": float(r[2]), "subs": r[3]} for r in cur.fetchall()]
    except: return []
    finally: conn.close()

def get_all_video_metrics():
    conn = get_db_connection()
    if not conn: return {}
    try:
        with conn.cursor() as cur:
            cur.execute("SELECT video_id, ctr, impressions, views FROM public.video_metrics")
            return {r[0]: {"ctr": float(r[1] or 0), "impressions": r[2], "views": r[3]} for r in cur.fetchall()}
    except: return {}
    finally: conn.close()

def save_video_metrics(metrics): return True
def save_channel_history(history): return True


# --- Vector Memory (ChromaDB - Local & Free) ---
try:
    import chromadb
    # Persistent Client stores data in .gemini_memory folder
    chroma_client = chromadb.PersistentClient(path="./.gemini_memory")
    
    # Create/Get Collection
    # metadata={"hnsw:space": "cosine"} ensures cosine similarity
    memory_collection = chroma_client.get_or_create_collection(name="ai_memories", metadata={"hnsw:space": "cosine"})
    print("ChromaDB Initialized.")
except Exception as e:
    print(f"ChromaDB Init Failed: {e}")
    chroma_client = None
    memory_collection = None

def save_memory(user_id, content: str, embedding: list, metadata: dict = None):
    """Saves a semantic memory vector to ChromaDB."""
    if user_id == "default_user": user_id = DEFAULT_USER_UUID
    if not memory_collection: return False

    try:
        # Prepare Metadata
        meta = metadata or {}
        meta["user_id"] = str(user_id) # Store user_id in metadata for filtering
        meta["timestamp"] = str(datetime.datetime.now())

        # Add to Collection
        # IDs must be unique strings
        unique_id = str(uuid.uuid4())
        
        memory_collection.add(
            documents=[content],
            embeddings=[embedding],
            metadatas=[meta],
            ids=[unique_id]
        )
        return True
    except Exception as e:
        print(f"Error saving to Chroma: {e}")
        return False

def search_memories(user_id, embedding: list, limit: int = 5, threshold: float = 0.5):
    """
    Searches for similar memories in ChromaDB.
    """
    if user_id == "default_user": user_id = DEFAULT_USER_UUID
    if not memory_collection: return []

    try:
        # Query
        results = memory_collection.query(
            query_embeddings=[embedding],
            n_results=limit,
            where={"user_id": str(user_id)} # Filter by user
        )
        
        # Results structure: {'documents': [[...]], 'metadatas': [[...]], 'distances': [[...]]}
        # Chroma uses Distance. Similarity = 1 - Distance (approx for Cosine)
        
        mapped_results = []
        if results['documents']:
            docs = results['documents'][0]
            metas = results['metadatas'][0]
            dists = results['distances'][0]
            
            for i in range(len(docs)):
                similarity = 1 - dists[i] # Convert distance to similarity
                if similarity >= threshold: # Simple toggle
                    mapped_results.append({
                        "content": docs[i],
                        "metadata": metas[i],
                        "similarity": similarity
                    })
        
        return mapped_results
            
    except Exception as e:
        print(f"Error searching Chroma: {e}")
        return []


# --- User & Auth Management ---

def create_user(email, password_hash):
    """Creates a new user with hashed password."""
    conn = get_db_connection()
    if not conn: return None
    try:
        with conn.cursor() as cur:
            # Check if exists
            cur.execute("SELECT id FROM public.users WHERE email = %s", (email,))
            if cur.fetchone():
                return None # Already exists
            
            # Insert
            user_id = str(uuid.uuid4())
            cur.execute("""
                INSERT INTO public.users (id, email, password_hash, created_at, role, email_confirmed_at)
                VALUES (%s, %s, %s, NOW(), 'user', NOW())
                RETURNING id;
            """, (user_id, email, password_hash))
            
            new_id = cur.fetchone()[0]
            conn.commit()
            return str(new_id)
            
    except Exception as e:
        print(f"Error creating user: {e}")
        return None
    finally:
        conn.close()

def get_user_by_email(email):
    """Fetches user record by email."""
    conn = get_db_connection()
    if not conn: return None
    try:
        with conn.cursor() as cur:
            cur.execute("SELECT id, email, password_hash, role FROM public.users WHERE email = %s", (email,))
            row = cur.fetchone()
            if row:
                return {"id": str(row[0]), "email": row[1], "password_hash": row[2], "role": row[3]}
            return None
    finally:
        conn.close()

def save_refresh_token(user_id, token_hash, expires_at):
    """Stores a refresh token."""
    conn = get_db_connection()
    if not conn: return False
    try:
        with conn.cursor() as cur:
            cur.execute("""
                INSERT INTO public.refresh_tokens (user_id, token_hash, expires_at)
                VALUES (%s, %s, %s)
            """, (user_id, token_hash, expires_at))
            conn.commit()
            return True
    finally:
        conn.close()

def revoke_refresh_token(token_hash):
    """Revokes a token."""
    conn = get_db_connection()
    if not conn: return False
    try:
        with conn.cursor() as cur:
            cur.execute("UPDATE public.refresh_tokens SET revoked = TRUE WHERE token_hash = %s", (token_hash,))
            conn.commit()
            return True
    finally:
        conn.close()

def init_db():
    # Only creating user table here if needed.
    # Rest is handled by Migration Scripts (v1_enterprise.sql, v2_vector.sql, v4_auth.sql)
    conn = get_db_connection()
    if not conn: return
    try:
        with conn.cursor() as cur:
            cur.execute("CREATE TABLE IF NOT EXISTS public.users (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), email TEXT UNIQUE NOT NULL, created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW());")
            # Default admin is created here, but password needs reset if we use Auth flow.
            # cur.execute(f"INSERT INTO public.users (id, email) VALUES ('{DEFAULT_USER_UUID}', 'admin@local.com') ON CONFLICT (email) DO NOTHING;")
            conn.commit()
    except: pass
    finally: conn.close()

if __name__ == "__main__":
    init_db()
