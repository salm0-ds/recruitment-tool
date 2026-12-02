"""Web server: the /ws/audio WebSocket the frontend (../frontend) connects to.

Browser --(2-channel PCM audio + text commands)--> /ws/audio
  transcription.py  audio -> Deepgram -> labelled lines (Me / Client)
  session.py        keeps transcript + cards, runs the assistant and research jobs
  assistant.py      Claude Haiku 5.5: decides on cards / research after each line
  research.py       Claude Opus 5.5 + web search: answers one research instruction
"""
import asyncio
import json
import os

from fastapi import FastAPI, WebSocket, WebSocketDisconnect

from session import Session
from transcription import transcribe

app = FastAPI()

# Optional: comma-separated frontend URLs allowed to connect, e.g. "https://my-app.pages.dev".
# Unset = allow any (fine for local development).
ALLOWED_ORIGINS = [o.strip().rstrip("/") for o in os.environ.get("ALLOWED_ORIGINS", "").split(",") if o.strip()]


@app.get("/")
async def health():
    return {"status": "ok"}


@app.websocket("/ws/audio")
async def audio_ws(websocket: WebSocket):
    if ALLOWED_ORIGINS and websocket.headers.get("origin") not in ALLOWED_ORIGINS:
        await websocket.close(code=1008)  # policy violation: unknown website
        return
    await websocket.accept()
    print("Client connected")
    session = Session(websocket)
    audio_queue: asyncio.Queue[bytes] = asyncio.Queue()

    async def run_transcription():
        try:
            await transcribe(audio_queue, session.on_text)
        except Exception as e:  # e.g. missing DEEPGRAM_API_KEY
            await session.error(f"Transcription: {e}")

    transcribe_task = asyncio.create_task(run_transcription())

    try:
        while True:
            msg = await websocket.receive()
            if msg["type"] == "websocket.disconnect":
                break
            if msg.get("bytes") is not None:
                await audio_queue.put(msg["bytes"])
            elif msg.get("text") == "stop":
                break
            elif msg.get("text"):
                # Text commands from the page: {"research": "..."}, {"pin": "..."}, {"unpin": 3}
                command = json.loads(msg["text"])
                if command.get("research"):
                    await session.start_research(command["research"], requested_by="recruiter")
                elif command.get("pin"):
                    await session.pin(command["pin"])
                elif command.get("unpin"):
                    await session.unpin(command["unpin"])
    except WebSocketDisconnect:
        pass
    finally:
        await audio_queue.put(b"__STOP__")
        await transcribe_task
        session.close()
        try:
            await websocket.close()
        except Exception:
            pass
        print("Client disconnected")
