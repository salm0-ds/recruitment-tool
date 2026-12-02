// Where the Python backend lives. Set VITE_BACKEND_URL when building for production
// (e.g. https://your-backend.onrender.com). Locally it defaults to the uvicorn dev server.
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'

export const WS_URL = BACKEND_URL.replace(/^http/, 'ws').replace(/\/$/, '') + '/ws/audio'
