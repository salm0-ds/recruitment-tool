# Recruiter Meeting Assistant

Live assistant for recruiters: listens to a meeting, transcribes **Me** (your mic) and **Client**
(the meeting audio) separately, and shows suggestions, concerns and web research as cards.

```
frontend/  Vite + React + TypeScript + Tailwind  ->  Cloudflare Workers (static assets)
backend/   Python FastAPI WebSocket server       ->  Render
```

Live Demo: https://recruitment-tool.saaim357-a.workers.dev

<img width="300" height="600" alt="image" src="https://github.com/user-attachments/assets/455a5be8-089a-4849-be8b-ef7dca9f3e88" />


## How to run locally
Prerequisites
- Sign-up to Deepgram and get an api key: https://console.deepgram.com/signup
- Sign-up to Anthropic and get an api key: https://platform.claude.com/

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
