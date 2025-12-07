import db
import os

def apply_migration():
    print("--- APPLYING AUTH MIGRATION V4 ---")
    migration_file = "migration_v4_auth.sql"
    
    if not os.path.exists(migration_file):
        print("❌ Migration file not found.")
        return

    try:
        with open(migration_file, 'r') as f:
            sql = f.read()
            
        conn = db.get_db_connection()
        with conn.cursor() as cur:
            cur.execute(sql)
            conn.commit()
            print("✅ Migration Applied Successfully!")
            
    except Exception as e:
        print(f"❌ Error applying migration: {e}")
        if conn: conn.rollback()
    finally:
        if conn: conn.close()

if __name__ == "__main__":
    apply_migration()
