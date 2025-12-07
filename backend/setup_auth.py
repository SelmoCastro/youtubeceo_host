import os
import json
from google_auth_oauthlib.flow import InstalledAppFlow
from google.oauth2.credentials import Credentials

# Scopes needed for the new features (Analytics + Upload)
SCOPES = [
    'https://www.googleapis.com/auth/youtube.force-ssl',
    'https://www.googleapis.com/auth/yt-analytics.readonly',
    'https://www.googleapis.com/auth/yt-analytics-monetary.readonly',
    'https://www.googleapis.com/auth/youtube.upload'
]

TOKEN_FILE = 'token.json'
CLIENT_SECRETS_FILE = 'client_secret.json'

def authenticate():
    print("--- YouTube Auth Setup ---")
    
    # Validation
    if not os.path.exists(CLIENT_SECRETS_FILE):
        print(f"ERROR: {CLIENT_SECRETS_FILE} not found!")
        print("Please download your OAuth Client Secret from Google Cloud Console")
        print("and save it as 'client_secret.json' in this folder.")
        return

    flow = InstalledAppFlow.from_client_secrets_file(CLIENT_SECRETS_FILE, SCOPES)
    creds = flow.run_local_server(port=0)

    # Save Credentials
    with open(TOKEN_FILE, 'w') as token:
        token.write(creds.to_json())
    
    print(f"\nSUCCESS! Token saved to {TOKEN_FILE}")
    print("You can now restart your backend server.")

if __name__ == "__main__":
    # Ensure usage from backend directory context
    script_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(script_dir)
    authenticate()
