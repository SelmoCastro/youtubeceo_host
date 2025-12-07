# 📄 Guia Técnico: APIs de IA Generativa em Nuvem (Imagem e Vídeo)
**Data de Atualização**: Dezembro 2025  
**Escopo**: Soluções Serverless (Sem uso de GPU local)

## 1. Introdução
Este documento lista as interfaces de programação de aplicações (APIs) disponíveis para geração de mídia sintética que não exigem hardware local. As soluções estão divididas entre **Totalmente Gratuitas** (geralmente mantidas pela comunidade ou fundos de pesquisa) e **Freemium** (créditos gratuitos na inscrição).

## 2. APIs de Geração de Imagem (Text-to-Image)

### A. Pollinations.ai (Recomendação Principal - Gratuito Ilimitado)
A solução mais robusta para uso gratuito e ilimitado atualmente. Não requer chave de API (Keyless) para uso padrão.
*   **Modelo**: Wrapper para múltiplos modelos (`flux`, `flux-realism`, `any-dark`).
*   **Custo**: Gratuito e Ilimitado (Open Source).
*   **Autenticação**: Nenhuma necessária para URL simples.
*   **Latência**: Baixa (< 5 segundos).
*   **Endpoint**: `https://pollinations.ai/p/{prompt}`

### B. Hugging Face Inference API (Serverless)
Acesso a milhares de modelos hospedados na infraestrutura compartilhada da Hugging Face.
*   **Modelos**: `FLUX.1-schnell`, `Stable Diffusion 3.5 Large`.
*   **Custo**: Gratuito (Rate Limits aplicáveis baseados na carga global).
*   **Requisito**: Token de Acesso (Gratuito em huggingface.co/settings/tokens).
*   **Observação**: Em horários de pico, pode retornar erro 503 (Model too busy).
*   **Endpoint**: `https://api-inference.huggingface.co/models/{model_id}`

### C. Google Gemini API (Via Google AI Studio)
*   **Modelo**: Imagen 3.
*   **Custo**: Gratuito (Free Tier). Atualmente, o Google oferece uma cota generosa para testes e desenvolvimento.
*   **Qualidade**: Altíssima (concorre com DALL-E 3).
*   **Restrição**: Filtros de segurança rígidos (não gera pessoas reais ou conteúdo NSFW).

## 3. APIs de Geração de Vídeo (Text-to-Video)
*Nota: Devido ao alto custo de GPU, não existem APIs de vídeo ilimitadas e gratuitas com alta performance.*

### A. Stability AI
A API padrão da indústria para vídeo open-weight hospedado.
*   **Modelo**: Stable Video Diffusion (SVD).
*   **Custo**: 25 créditos na inscrição. Depois, é pago.

### B. Luma Dream Machine (Via Web Automation)
*   **Alternativa**: Wrappers não oficiais que automatizam a conta gratuita da interface web.

### C. Hugging Face (Spaces via API)
*   **Custo**: Gratuito (lento, fila CPU/GPU compartilhada).
*   **Uso**: Via biblioteca `gradio_client` em Python.

## 4. Tabela de Referência Técnica
| Nome da API | Tipo | Autenticação | Custo | URL Base / Docs |
| :--- | :--- | :--- | :--- | :--- |
| **Pollinations** | Imagem | Nenhuma | **Grátis/Ilimitado** | pollinations.ai |
| **Hugging Face** | Img/Vídeo | Bearer Token | Grátis (fila) | huggingface.co |
| **Google Imagen** | Imagem | API Key | Free Tier | ai.google.dev |
| **Stability AI** | Img/Vídeo | API Key | 25 Créditos | platform.stability.ai |

## 5. Exemplo de Implementação (Python - Pollinations)
```python
import requests
import random

def gerar_imagem_pollinations(prompt, nome_arquivo="imagem.png"):
    # Adiciona seed aleatória para garantir variação
    seed = random.randint(0, 999999)
    url = f"https://pollinations.ai/p/{prompt}?width=1280&height=720&seed={seed}&model=flux"
    
    response = requests.get(url)
    
    if response.status_code == 200:
        with open(nome_arquivo, 'wb') as f:
            f.write(response.content)
        print(f"Imagem salva como {nome_arquivo}")
    else:
        print("Erro na geração")
```

## 6. APIs Adicionais (Atualização Dez/2025)

### Prodia
*   **Descrição**: API rápida (latência ~190ms) focada em desenvolvedores.
*   **Autenticação**: Requer Token (app.prodia.com).
*   **Endpoint**: POST `/v1/job`.
*   **Header**: `Authorization: Bearer <token>`.

### DeepAI
*   **Endpoint**: `https://api.deepai.org/api/text2img`.
*   **Uso**: POST com `api-key` no header e `text` no body.
*   **Custo**: Possui camada gratuita limitada, plano Pro $4.99/mês.

### Puter.js
*   **Tipo**: Biblioteca Frontend (JS).
*   **Uso**: `puter.ai.txt2img("prompt")` direto no navegador.
*   **Limitação**: Dependência de script externo, mas sem chave de API.

### HeyGen (Vídeo)
*   **Custo**: 10 créditos grátis no sandbox.
*   **Limitação**: Vídeos curtos (< 30s).
*   **Uso**: Ideal para avatares falantes.

### Runway & Outros
*   **Runway**: 125 créditos únicos na inscrição.
*   **Ziggeo/Jitsi**: SDKs para vídeo, requer setup mais complexo.

---
**Nota**: Para este projeto, mantemos o **Pollinations (Flux)** como recomendação principal devido à facilidade (Keyless) e qualidade (Flux).
