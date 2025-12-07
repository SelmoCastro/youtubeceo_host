
import google.generativeai as genai
import os
from dotenv import load_dotenv
import psycopg2 

# Load from DB since user might not have env var set
try:
    conn = psycopg2.connect("postgresql://postgres:postgres@localhost:5432/youtube_ceo")
    cur = conn.cursor()
    cur.execute("SELECT api_key FROM user_api_keys WHERE user_id='default_user' AND provider='google'")
    row = cur.fetchone()
    if row:
        api_key = row[0]
        genai.configure(api_key=api_key)
        print(f"Using API Key from DB: {api_key[:5]}...")
        
        print("\nListing Models:")
        for m in genai.list_models():
            if 'generateContent' in m.supported_generation_methods:
                print(f"- {m.name}")
    else:
        print("No API Key found in DB")
except Exception as e:
    print(f"Error: {e}")
