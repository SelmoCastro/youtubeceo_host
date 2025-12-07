import google.generativeai as genai
import psycopg2
from psycopg2.extras import RealDictCursor

def test_models():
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
        print("No API key found")
        return

    api_key = row['api_key']
    genai.configure(api_key=api_key)
    
    # Test A: No prefix
    print("\n--- TEST A: 'gemini-2.5-flash' (No Prefix) ---")
    try:
        model = genai.GenerativeModel("gemini-2.5-flash")
        response = model.generate_content("Hi")
        print("✅ Success!")
    except Exception as e:
        print(f"❌ Failed: {e}")

    # Test B: With prefix
    print("\n--- TEST B: 'models/gemini-2.5-flash' (With Prefix) ---")
    try:
        model = genai.GenerativeModel("models/gemini-2.5-flash")
        response = model.generate_content("Hi")
        print("✅ Success!")
    except Exception as e:
        print(f"❌ Failed: {e}")

if __name__ == "__main__":
    test_models()
