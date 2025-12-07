#!/bin/bash

# Script de Atualização Automática (Youtube CEO)
# Rode este script sempre que quiser baixar as novidades do Git

echo "🔄 [1/4] Baixando atualizações do GitHub..."
git pull origin main

echo "🏗️ [2/4] Reconstruindo o Sistema (Isso pode demorar um pouco)..."
docker build -t youtube-ceo .

echo "🛑 [3/4] Parando versão antiga..."
docker stop app || true
docker rm app || true

echo "🚀 [4/4] Iniciando nova versão..."
docker run -d -p 80:7860 --restart always --name app youtube-ceo

echo "✅ Sucesso! Seu sistema foi atualizado."
