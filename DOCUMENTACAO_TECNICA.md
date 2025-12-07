# YouTube CEO - Documentation (Master)

> [!IMPORTANT]
> This document serves as the **Single Source of Truth** for the architecture, setup, and maintenance of the YouTube CEO application.

---

## 1. Overview
**YouTube CEO** is an advanced SaaS application designed to automate YouTube channel management. It combines **AI (LLMs + Image Generation)** with **Data Analytics** to help creators optimize their content, generate viral thumbnails, and manage monetization.

### Core Features
- **Dashboard & Analytics**: Real-time channel tracking (Views, Subs, Revenue).
- **Magic Video Maker**: Upload raw text -> AI generates Script, Storyboard, and Images.
- **Optimization**: AI-powered title/description optimization for high CTR.
- **Authentication**: Secure multi-user system with JWT and Database Isolation.
- **AI Memory (RAG)**: Learns from user content to improve future suggestions.

---

## 2. Architecture & Tech Stack

The system follows a **Hybrid Application Architecture**:

### Frontend
- **Framework**: [Next.js 14](https://nextjs.org/) (React, TypeScript).
- **Styling**: Tailwind CSS + Lucide Icons + Framer Motion.
- **State Management**: React `useState`/`useContext`.
- **Communication**: REST API (fetch).

### Backend
- **Framework**: [FastAPI](https://fastapi.tiangolo.com/) (Python 3.11+).
- **Authentication**: JWT (Access Tokens) + HTTPOnly Cookies (Refresh Tokens).
- **Security**: Bcrypt (SHA256 Pre-hashed) for passwords.

### Database (Hybrid)
1.  **PostgreSQL (Local)**:
    *   Stores `users`, `refresh_tokens`, `video_metrics`, `channel_history`.
    *   **RLS (Row Level Security)**: Logic enabled to enforce user isolation.
2.  **ChromaDB (Local Vector Store)**:
    *   Stores AI Vectors (`ai_memories`).
    *   Used because `pgvector` requires complex setup on Windows.
    *   Located at: `backend/chroma_db_storage`.

```mermaid
graph TD
    User[Web Client] -->|HTTPS| Next[Next.js Frontend]
    Next -->|REST API| API[FastAPI Backend]
    
    subgraph "Backend Layer"
        API -->|Auth| AuthModule[Auth Routes]
        API -->|AI Logic| GenAI[Gemini / Flux / OpenAI]
        API -->|Data| DBController[DB Module]
    end
    
    subgraph "Data Layer"
        DBController -->|Users/App Data| Postgres[(PostgreSQL)]
        DBController -->|Embeddings| Chroma[(ChromaDB)]
    end
```

---

## 3. Database Schema

### `public.users`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key. |
| `email` | TEXT | Unique User Email. |
| `password_hash` | TEXT | Bcrypt Hash of SHA256(password). |
| `role` | TEXT | 'user' or 'admin'. |
| `created_at` | TIMESTAMP | Registration date. |

### `public.refresh_tokens`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Token ID. |
| `user_id` | UUID | Owner. |
| `token_hash` | TEXT | Hash of the refresh token. |
| `expires_at` | TIMESTAMP | Expiration date (7 days). |

### `public.ai_personas`
| Column | Type | Description |
| :--- | :--- | :--- |
| `user_id` | UUID | Owner. |
| `system_prompt` | TEXT | Custom AI instructions. |
| `default_tags` | TEXT | Global tags for content. |

> [!NOTE]
> Tables `video_metrics` and `channel_history` also exist for analytics data.

---

## 4. Setup & Installation

### Prerequisites
- Python 3.11+
- Node.js 18+
- PostgreSQL (Running locally on port 5432)

### Backend Setup
1.  Navigate to `backend/`.
2.  Create virtual env (optional) and install dependencies:
    ```bash
    pip install -r requirements.txt
    pip install email-validator bcrypt chromadb python-jose passlib
    ```
3.  **Database Migration**:
    *   Run `python backend/init_db.py` (Base tables).
    *   Run `python backend/apply_auth.py` (Auth tables).
    *   Run `python backend/create_personas.py` (Enterprise tables).
4.  Start Server:
    ```bash
    python main.py
    ```
    running on `http://127.0.0.1:8000`.

### Frontend Setup
1.  Navigate to `next-frontend/`.
2.  Install packages:
    ```bash
    npm install
    npm install sonner lucide-react framer-motion
    ```
3.  Start Dev Server:
    ```bash
    npm run dev
    ```
    running on `http://localhost:3000`.

---

## 5. Troubleshooting Common Issues

### "Failed to fetch" on Login/Register
*   **Cause**: Backend is down or crashed.
*   **Fix**: Check the Python terminal. If crashed, fix the error and restart `python main.py`.

### "ValueError: password cannot be longer than 72 bytes"
*   **Cause**: `passlib` conflict with `bcrypt` on Windows.
*   **Fix**: We replaced `passlib` with direct `bcrypt` usage in `auth_utils.py`. Restart the backend.

### "Rendered more hooks than..." (Frontend)
*   **Cause**: Hooks (`useState`, `useEffect`) inside conditional statements (`if`).
*   **Fix**: All Hooks must be at the very top of the function component.

### 404 Not Found on `/api/auth/register`
*   **Cause**: `email-validator` missing caused Auth Routes to skip loading.
*   **Fix**: `pip install email-validator` -> Restart Backend.

---

## 6. Access & Security
*   **JWT Access Tokens**: valid for 30 minutes. Stored in memory (Frontend JS).
*   **Refresh Tokens**: valid for 7 days. Stored in **HTTPOnly Cookie** (Server-side only).
*   **Passwords**: Never stored plain. Hashed using SHA256 -> Bcrypt (Work Factor 12).
*   **HybridDB**: Vectors are stored locally in file-based ChromaDB; no external cloud vector connection needed.

---
**Version**: 1.0.0 (Alpha) - Local Dev Checkpoint
**Author**: Antigravity Agent
