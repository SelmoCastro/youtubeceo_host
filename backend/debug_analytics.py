import os
import json
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
import datetime

# SCOPES must match setup_auth.py exactly
SCOPES = [
    'https://www.googleapis.com/auth/youtube.force-ssl',
    'https://www.googleapis.com/auth/yt-analytics.readonly',
    'https://www.googleapis.com/auth/yt-analytics-monetary.readonly',
    'https://www.googleapis.com/auth/youtube.upload'
]

TOKEN_FILE = 'token.json'

def debug_analytics():
    print("--- INICIANDO DIAGNOSTICO ANALYTICS ---")
    
    if not os.path.exists(TOKEN_FILE):
        print("ERRO: Arquivo token.json nao encontrado!")
        return

    try:
        creds = Credentials.from_authorized_user_file(TOKEN_FILE, SCOPES)
        print("Credenciais carregadas.")
    except Exception as e:
        print(f"ERRO ao ler token: {e}")
        return

    if not creds.valid:
        print("Token invalido ou expirado. Tentando refresh...")
        try:
             from google.auth.transport.requests import Request
             creds.refresh(Request())
             print("Token renovado com sucesso!")
        except Exception as e:
             print(f"Falha ao renovar token: {e}")
             return

    try:
        service = build('youtubeAnalytics', 'v2', credentials=creds)
        service_yt = build('youtube', 'v3', credentials=creds)
        print("Servicos Google construidos.")
        
        end_date = datetime.date.today().strftime("%Y-%m-%d")
        start_date = "2023-01-01"

        # Mimic main.py logic
        video_ids = []
        try:
             # Get uploads playlist
             ch = service_yt.channels().list(mine=True, part='contentDetails').execute()
             uploads = ch['items'][0]['contentDetails']['relatedPlaylists']['uploads']
             # Get items
             items = service_yt.playlistItems().list(playlistId=uploads, part='contentDetails', maxResults=5).execute()
             video_ids = [i['contentDetails']['videoId'] for i in items.get('items', [])]
             print(f"IDs para teste: {video_ids}")
        except Exception as e:
             print(f"Erro buscando IDs: {e}")
             video_ids = ["VIDEO_ID_TESTE"]

        video_filter = "video==" + ",".join(video_ids)

        print(f"Tentando buscar CTR para {len(video_ids)} videos...")
        
        print(f"IDs sendo usados: {video_ids}")
        
        # EXACT QUERY FROM MAIN.PY
        response = service.reports().query(
            ids='channel==MINE',
            startDate=start_date,
            endDate=end_date,
            metrics='views',
            dimensions='video',  
            filters=video_filter,
            maxResults=len(video_ids)
        ).execute()
        
        print("SUCESSO! A API Respondeu:")
        print(json.dumps(response, indent=2))
        
    except Exception as e:
        print("\n--- ERRO NA CHAMADA DA API ---")
        if hasattr(e, 'content'):
            print(f"Conteudo do Erro: {e.content.decode('utf-8')}")
        else:
            print(f"Erro: {e}")




if __name__ == "__main__":
    debug_analytics()
    input("\nPressione ENTER para fechar...")
