# Diretrizes de Desenvolvimento e UI/UX

## 2. UI/UX: Diretrizes de Interface e Experiência
Esta seção define como a aplicação deve se comportar e parecer para o usuário final, garantindo usabilidade e profissionalismo.

### A. Princípios Visuais (Look & Feel)
*   **Minimalismo Funcional**: O design deve priorizar a clareza dos dados. Evitar excesso de elementos decorativos.
*   **Paleta de Cores**:
    *   **Primária**: Azul Profundo ou Roxo Digital (Ação Principal).
    *   **Erro/Alerta**: Vermelho suave / Amarelo.
    *   **Sucesso**: Verde.
    *   **Fundo**: Dark Mode (#020617) ou Cinza Claro.

### B. Componentes de Interface
*   **Navegação**: Sidebar retrátil ou Header fixo. Links com estados claros (Ativo/Hover).
*   **Tabelas**: Sticky Header, Zebrado, Paginação/Infinite Scroll.
*   **Formulários**: Labels visíveis, Validação em tempo real, Botões desabilitados no envio.

### C. Experiência do Usuário (UX Flow)
*   **Loading**: Sempre mostrar Spinner/Barra de progresso. Botões com estado "Enviando...".
*   **Toasts**: Feedback flutuante (Sucesso/Erro).
*   **Tratamento de Erros**: Mensagens amigáveis ("Ocorreu um problema") em vez de Stack Traces.

### D. Responsividade
*   Layout fluido. Sidebar vira Hambúrguer no mobile. Tabelas com scroll horizontal.

---

## 3. Fluxo de Desenvolvimento (Workflow)
Adotamos a **Estratégia Híbrida**:

### Ambiente Local (Windows)
*   **Estratégia**: "Direto no Ferro" (Sem Docker).
*   **Motivo**: Performance e Hot Reload.
*   **Frontend**: `npm run dev` (Porta 3000).
*   **Backend**: `uvicorn main:app --reload` (Porta 8000).

### Ambiente de Produção (Hugging Face)
*   **Estratégia**: Container Docker (Multi-stage).
*   **Motivo**: Padronização Linux.
*   **Mecanismo**: Dockerfile compila React e Python juntos.

---

## 4. Guia de Comandos (Cheatsheet)

### Terminal 1: Backend (Python)
```powershell
# 1. Ativar o ambiente virtual
.\venv\Scripts\activate

# 2. Instalar dependências (SEMPRE que houver novidade)
pip install -r requirements.txt

# 3. Rodar o servidor
uvicorn main:app --reload
```

### Terminal 2: Frontend (Next.js)
```powershell
cd next-frontend

# 1. Instalar dependências
npm install

# 2. Rodar o servidor
npm run dev
```

---

## 5. Regra de Ouro para o Deploy ⚠️
O Protocolo de Segurança para garantir o funcionamento no Docker (Linux):

Sempre que você instalar uma nova biblioteca no Python (ex: `pip install pandas`), você deve imediatamente executar:

```powershell
pip freeze > requirements.txt
```
*Isso garante que o Docker saiba o que instalar quando for para o ar.*
