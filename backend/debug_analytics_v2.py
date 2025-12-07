import os
import json
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
import datetime

SCOPES = [
    'https://www.googleapis.com/auth/youtube.force-ssl',
    'https://www.googleapis.com/auth/yt-analytics.readonly',
    'https://www.googleapis.com/auth/yt-analytics-monetary.readonly',
    'https://www.googleapis.com/auth/youtube.upload'
]

TOKEN_FILE = 'token.json'

def debug_analytics_v2():
    print("--- TESTE REPORT GERAL (SEM FILTRO DE ID) ---")
    
    if not os.path.exists(TOKEN_FILE):
        print("ERRO: token.json nao encontrado")
        return

    try:
        creds = Credentials.from_authorized_user_file(TOKEN_FILE, SCOPES)
    except:
        print("Erro lendo token")
        return

    try:
        service = build('youtubeAnalytics', 'v2', credentials=creds)
        
        end_date = datetime.date.today().strftime("%Y-%m-%d")
        start_date = "2023-01-01"
        
        print("Tentando buscar Top 10 videos + CTR...")
        
        # STRATEGY: Do NOT filter by specific video IDs. 
        # Just ask for the list sorted by views.
        response = service.reports().query(
            ids='channel==MINE',
            startDate=start_date,
            endDate=end_date,
            metrics='views,impressionsClickThroughRate', # Testing both
            dimensions='video',
            sort='-views',
            maxResults=10
        ).execute()
        
        print("✅ SUCESSO! A API ACEITOU A 'ABORDAGEM DE RELATORIO'!")
        print(json.dumps(response, indent=2))
        
    except Exception as e:
        print("\n❌ FALHA TAMBEM NA ABORDAGEM DE RELATORIO")
        if hasattr(e, 'content'):
             print(f"Erro: {e.content.decode('utf-8')}")
        else:
             print(f"Erro: {e}")

if __name__ == "__main__":
    debug_analytics_v2()
