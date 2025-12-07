import os
import json
from google_auth_oauthlib.flow import InstalledAppFlow
from google.oauth2.credentials import Credentials

# REDUCED Scopes (No Monetary) to avoid 500 Error
SCOPES = [
    'https://www.googleapis.com/auth/youtube.force-ssl',
    'https://www.googleapis.com/auth/yt-analytics.readonly',
    'https://www.googleapis.com/auth/youtube.upload'
]

TOKEN_FILE = 'token.json'
CLIENT_SECRETS_FILE = 'client_secret.json'

def authenticate():
    print("--- YouTube Auth (Fallback) ---")
    print("Tentando autenticar SEM permissões de receita para evitar erro 500...")
    
    # Validation
    if not os.path.exists(CLIENT_SECRETS_FILE):
        print(f"ERROR: {CLIENT_SECRETS_FILE} not found!")
        return

    flow = InstalledAppFlow.from_client_secrets_file(CLIENT_SECRETS_FILE, SCOPES)
    # Use a specific port if random port fails
    creds = flow.run_local_server(port=0)

    # Save Credentials
    with open(TOKEN_FILE, 'w') as token:
        token.write(creds.to_json())
    
    print(f"\nSUCCESS! Token saved to {TOKEN_FILE}")
    print("Agora reinicie o backend e teste.")

if __name__ == "__main__":
    # Ensure usage from backend directory context
    script_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(script_dir)
    authenticate()
