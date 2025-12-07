# --- Stage 1: Build the Next.js Frontend ---
FROM node:18-alpine AS frontend-builder
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install
COPY . .
# Update next.config.js to output: 'export' for static serving
# Force next.config.js to have output: export using echo (safer than sed)
RUN echo "module.exports = { output: 'export', images: { unoptimized: true } }" > next.config.js
# Build static assets to /app/out
RUN npm run build

# --- Stage 2: Setup Python Backend & Serve ---
# --- Stage 2: Setup Python Backend & Serve ---
FROM python:3.10-slim
WORKDIR /app

# Install system dependencies if needed (FFmpeg included)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    ffmpeg \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy Backend Code
COPY backend/ ./backend/

# Copy Config Files (if they exist)
COPY token.json* client_secret.json* api_config.json* ./

# Copy Frontend Build from Stage 1
COPY --from=frontend-builder /app/out ./out

# Create a non-root user and fix permissions
RUN useradd -m -u 1000 user && \
    chown -R user:user /app
USER user
ENV PATH="/home/user/.local/bin:$PATH"

# Expose Hugging Face Port
EXPOSE 7860

# Run FastAPI
CMD ["uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "7860"]
