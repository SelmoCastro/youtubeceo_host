import requests
import sys

def probe():
    print("--- PROBING BACKEND ---")
    try:
        # Check Health (if exists) or Docs
        url = "http://127.0.0.1:8000/docs"
        print(f"Connecting to {url}...")
        res = requests.get(url, timeout=2)
        print(f"Status: {res.status_code}")
        
        if res.status_code == 200:
            print("✅ Backend is UP.")
        else:
            print(f"⚠️ Backend returned {res.status_code}")
            
    except Exception as e:
        print(f"❌ CONNECTION FAILED: {e}")
        print("Backend is likely DOWN or blocking connections.")

if __name__ == "__main__":
    probe()
