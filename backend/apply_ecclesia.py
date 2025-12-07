import db

def apply_migration():
    print("--- APPLYING ECCLESIA MIGRATION (V5) ---")
    conn = db.get_db_connection()
    try:
        with conn.cursor() as cur:
            with open("migration_v5_ecclesia.sql", "r") as f:
                sql = f.read()
                cur.execute(sql)
                conn.commit()
                print("✅ Migration V5 applied successfully.")
                print("   - Added columns: channel_name, niche, tone, patron_saint, banned_words.")
    except Exception as e:
        print(f"❌ Error applying migration: {e}")
        conn.rollback()
    finally:
        conn.close()

if __name__ == "__main__":
    apply_migration()
