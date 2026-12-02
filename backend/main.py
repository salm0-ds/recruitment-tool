import asyncio
from pathlib import Path

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse

app = FastAPI()

INDEX_HTML = Path(__file__).parent / "static" / "index.html"


@app.get("/")
async def index():
    """Simple test page that captures audio and streams it to /ws/audio."""
    return FileResponse(INDEX_HTML)


async def consume_audio_stream(audio_queue: asyncio.Queue[bytes], websocket: WebSocket):
    """Replace this loop with your streaming STT or Realtime/Live AI client."""
    total_bytes = 0
    while True:
        chunk = await audio_queue.get()
        if chunk == b"__STOP__":
            break
        # `chunk` is 16kHz, mono, 16-bit little-endian PCM.
        # Forward it to your STT/Live session here and send results back
        # with `websocket.send_json(...)`.
        total_bytes += len(chunk)
        seconds = total_bytes / (16000 * 2)
        try:
            await websocket.send_json({"received_bytes": total_bytes, "seconds": round(seconds, 1)})
        except Exception:
            pass  # client already gone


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
        await consumer_task
        try:
            await websocket.close()
        except Exception:
            pass
        print("Client disconnected")
