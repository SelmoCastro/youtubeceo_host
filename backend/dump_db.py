import db
import json

try:
    conn = db.get_db_connection()
    if not conn:
        print("DATABASE CONNECTION FAILED")
    else:
        with conn.cursor() as cur:
            cur.execute("SELECT provider, api_key, model FROM public.user_api_keys")
            rows = cur.fetchall()
            print("--- DATA IN DB ---")
            for row in rows:
                print(f"Provider: {row[0]}, Key: {row[1]}, Model: {row[2]}")
            print("------------------")
except Exception as e:
    print(f"Error: {e}")

print("--- LOCAL FILE ---")
print(db._get_local_file_keys())
