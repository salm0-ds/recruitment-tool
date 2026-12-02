# Recruitment Tool

Live assistant for recruiters: listens to a meeting, transcribes **Me** (your mic) and **Client**
(the meeting audio) separately, and shows suggestions, concerns and web research as cards.

```
frontend/  Vite + React + TypeScript + Tailwind  ->  Cloudflare Workers (static assets)
backend/   Python FastAPI WebSocket server       ->  Render
```

## Run locally

Backend (terminal 1):

```bash
cd backend
pip install -r requirements.txt
export DEEPGRAM_API_KEY=...      # Windows PowerShell: $env:DEEPGRAM_API_KEY="..."
export ANTHROPIC_API_KEY=...
uvicorn main:app --reload
```

Frontend (terminal 2):

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The frontend talks to `http://localhost:8000` unless `VITE_BACKEND_URL` is set.

## Deploy

### Backend on Render

1. In Render: **New > Blueprint**, pick this repository. It reads `render.yaml`.
2. Fill in the environment variables when asked:
   - `DEEPGRAM_API_KEY`, `ANTHROPIC_API_KEY`
   - `ALLOWED_ORIGINS`: your Cloudflare URL, e.g. `https://recruitment-tool.<your-subdomain>.workers.dev`
     (only that site may connect; leave empty to allow any).
3. Note the service URL, e.g. `https://recruitment-tool-backend.onrender.com`.

### Frontend on Cloudflare (Workers)

1. In Cloudflare: **Workers & Pages > Create > Continue with GitHub**, pick this repository.
2. Settings:
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy` (reads `frontend/wrangler.jsonc`)
   - Advanced settings > Path (root directory): `frontend`
   - Advanced settings > Build variables: `VITE_BACKEND_URL` = your Render URL
3. Deploy, then put the resulting `https://recruitment-tool.<your-subdomain>.workers.dev` URL into
   Render's `ALLOWED_ORIGINS` (no trailing slash).

Microphone and screen-share capture need HTTPS, which both Cloudflare and Render provide.
