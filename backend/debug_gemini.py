import os
import google.generativeai as genai
from dotenv import load_dotenv
import psycopg2
from psycopg2.extras import RealDictCursor

# Load Env
load_dotenv()

def get_db_connection():
    try:
        return psycopg2.connect(
            dbname="postgres",
            user="postgres",
            password="vmCSTq2a24V598S#",
            host="localhost",
            port="5432"
        )
    except Exception as e:
        print(f"DB Connection Error: {e}")
        return None

def debug_gemini():
    conn = get_db_connection()
    if not conn: return

    with open("debug_log.txt", "w", encoding="ascii", errors="ignore") as f:
        def log(msg):
            print(msg)
            f.write(str(msg) + "\n")

        log(f"Google GenAI Version: {genai.__version__}")
        
        try:
            cur = conn.cursor(cursor_factory=RealDictCursor)
            # Use default UUID
            user_id = "00000000-0000-0000-0000-000000000000"
            cur.execute("SELECT provider, api_key, model FROM public.user_api_keys WHERE user_id = %s AND provider = 'google'", (user_id,))
            row = cur.fetchone()
            
            if not row:
                log("No google settings found for default_user")
                return

            api_key = row['api_key']
            model_name = row['model']

            log(f"\n--- DEBUG INFO ---")
            log(f"Stored Model Name: '{model_name}'")
            log(f"API Key (Masked): {api_key[:5]}...{api_key[-5:] if api_key else 'None'}")
            
            genai.configure(api_key=api_key)

            models_to_test = ["gemini-pro", "gemini-1.5-flash", "models/gemini-1.5-flash", "gemini-1.5-flash-001"]
            
            for m_name in models_to_test:
                log(f"\n--- TESTING: {m_name} ---")
                try:
                    model = genai.GenerativeModel(m_name)
                    response = model.generate_content("Say OK")
                    log(f"✅ SUCCESS: {m_name}")
                except Exception as e:
                    log(f"❌ FAILED: {m_name} -> {e}")

        except Exception as e:
            log(f"Global Error: {e}")
        finally:
            conn.close()

if __name__ == "__main__":
    debug_gemini()
