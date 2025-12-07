import db

def check_personas():
    print("--- CHECKING AI_PERSONAS ---")
    conn = db.get_db_connection()
    try:
        with conn.cursor() as cur:
            cur.execute("""
                SELECT EXISTS (
                    SELECT FROM information_schema.tables 
                    WHERE table_name = 'ai_personas'
                );
            """)
            exists = cur.fetchone()[0]
            print(f"Table 'ai_personas' exists: {exists}")
            
    except Exception as e:
        print(f"Error: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    check_personas()
