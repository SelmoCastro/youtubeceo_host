import db

def check_schema():
    print("--- CHECKING DATABASE SCHEMA ---")
    conn = db.get_db_connection()
    try:
        with conn.cursor() as cur:
            # Get columns for 'users' table
            cur.execute("""
                SELECT column_name, data_type 
                FROM information_schema.columns 
                WHERE table_name = 'users';
            """)
            cols = cur.fetchall()
            print("Current 'users' columns:")
            for c in cols:
                print(f" - {c[0]} ({c[1]})")
            
            # Check specifically for password_hash
            has_pwd = any(c[0] == 'password_hash' for c in cols)
            if not has_pwd:
                print("❌ CRITICAL: 'password_hash' column MISSING. Migration v4 did not run.")
            else:
                print("✅ Schema looks correct.")
    except Exception as e:
        print(f"Error checking schema: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    check_schema()
