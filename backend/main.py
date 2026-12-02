import asyncio
import json
import os
from pathlib import Path

import websockets
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse

app = FastAPI()

INDEX_HTML = Path(__file__).parent / "static" / "index.html"

# Our audio is raw 16-bit PCM, 16kHz, mono — tell Deepgram exactly that.
DEEPGRAM_URL = (
    "wss://api.deepgram.com/v1/listen"
    "?model=nova-3&encoding=linear16&sample_rate=16000&channels=1"
    "&interim_results=true&smart_format=true"
)


@app.get("/")
async def index():
    """Simple test page that captures audio and streams it to /ws/audio."""
    return FileResponse(INDEX_HTML)


async def consume_audio_stream(audio_queue: asyncio.Queue[bytes], websocket: WebSocket):
    """Forward audio to Deepgram and send transcripts back to the browser."""
    api_key = os.environ.get("DEEPGRAM_API_KEY")
    if not api_key:
        await websocket.send_json({"error": "DEEPGRAM_API_KEY is not set on the server"})
        return

    async with websockets.connect(
        DEEPGRAM_URL, additional_headers={"Authorization": f"Token {api_key}"}
    ) as dg:

        async def send_audio():
            while True:
                chunk = await audio_queue.get()
                if chunk == b"__STOP__":
                    await dg.send(json.dumps({"type": "CloseStream"}))
                    return
                await dg.send(chunk)

        async def receive_transcripts():
            async for message in dg:
                data = json.loads(message)
                if data.get("type") != "Results":
                    continue
                text = data["channel"]["alternatives"][0]["transcript"]
                if text:
                    await websocket.send_json({"text": text, "is_final": data["is_final"]})

        await asyncio.gather(send_audio(), receive_transcripts())


@app.websocket("/ws/audio")
async def audio_ws(websocket: WebSocket):
    await websocket.accept()
    print("Client connected")
    audio_queue: asyncio.Queue[bytes] = asyncio.Queue()
    consumer_task = asyncio.create_task(consume_audio_stream(audio_queue, websocket))

    try:
        while True:
            msg = await websocket.receive()
            if msg["type"] == "websocket.disconnect":
                break
            if msg.get("bytes") is not None:
                await audio_queue.put(msg["bytes"])
            elif msg.get("text") == "stop":
                break
    except WebSocketDisconnect:
        pass
    finally:
        await audio_queue.put(b"__STOP__")
        try:
            await consumer_task
        except Exception as e:
            print("Deepgram error:", e)
        try:
            await websocket.close()
        except Exception:
            pass
        print("Client disconnected")
