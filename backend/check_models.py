import google.generativeai as genai
import os
import psycopg2
from psycopg2.extras import RealDictCursor

def list_models():
    # 1. Get Key
    conn = psycopg2.connect(
        dbname="postgres",
        user="postgres",
        password="vmCSTq2a24V598S#",
        host="localhost",
        port="5432"
    )
    cur = conn.cursor(cursor_factory=RealDictCursor)
    cur.execute("SELECT api_key FROM public.user_api_keys WHERE provider = 'google'")
    row = cur.fetchone()
    
    if not row:
        print("No API key found in DB")
        return

    api_key = row['api_key']
    genai.configure(api_key=api_key)
    
    # 2. List Models
    print(f"Listing models for key: {api_key[:5]}...")
    try:
        models = genai.list_models()
        with open("models_list.txt", "w", encoding="utf-8") as f:
            for m in models:
                if 'generateContent' in m.supported_generation_methods:
                    print(m.name)
                    f.write(m.name + "\n")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    list_models()
