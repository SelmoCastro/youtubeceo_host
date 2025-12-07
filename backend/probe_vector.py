import db
import traceback

def test_vector():
    print("--- PROBING VECTOR DB ---")
    try:
        # Try to save a dummy memory
        # Gemini embedding is 768 float vals
        # We'll use a small zeroed list just to check type acceptance or table existence.
        # Actually proper size is safer.
        dummy_vec = [0.0] * 768 
        
        print("Attempting to save memory...")
        success = db.save_memory("default_user", "Probe Memory", dummy_vec, {"test": True})
        
        if success:
            print("SUCCESS: Vector saved to Postgres!")
        else:
            print("FAILURE: save_memory returned False.")
            
    except Exception as e:
        print(f"CRITICAL ERROR: {e}")
        traceback.print_exc()

if __name__ == "__main__":
    test_vector()
