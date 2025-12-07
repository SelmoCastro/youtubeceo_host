
import sys
import os

# Add current dir to path to find db
sys.path.append(os.getcwd())
sys.path.append(os.path.join(os.getcwd(), 'backend'))

import backend.db as db
import google.generativeai as genai

try:
    keys = db.get_user_api_keys("default_user")
    api_key = keys.get("google", {}).get("api_key") or os.getenv("GOOGLE_API_KEY")
    
    if api_key:
        print(f"Key found: {api_key[:5]}...")
        genai.configure(api_key=api_key)
        print("Listing Models:")
        for m in genai.list_models():
            if 'generateContent' in m.supported_generation_methods:
                print(f" - {m.name}")
    else:
        print("No API Key found")

except Exception as e:
    print(f"Error: {e}")
