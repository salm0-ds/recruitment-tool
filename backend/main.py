import asyncio
from fastapi import FastAPI, WebSocket, WebSocketDisconnect

app = FastAPI()


async def consume_audio_stream(audio_queue: asyncio.Queue[bytes], websocket: WebSocket):
    """Replace this loop with your streaming STT or Realtime/Live AI client."""
    while True:
        chunk = await audio_queue.get()
        if chunk == b"__STOP__":
            break
        # Example: forward `chunk` (16kHz, mono, 16-bit PCM) to your STT/Live session
        # and send transcript/intelligence JSON back over `websocket.send_json(...)`


@app.websocket("/ws/audio")
async def audio_ws(websocket: WebSocket):
    await websocket.accept()
    audio_queue: asyncio.Queue[bytes] = asyncio.Queue()
    consumer_task = asyncio.create_task(consume_audio_stream(audio_queue, websocket))

    try:
        while True:
            msg = await websocket.receive()
            if msg["type"] == "websocket.receive":
                if msg.get("bytes") is not None:
                    await audio_queue.put(msg["bytes"])
                elif msg.get("text") == "stop":
                    break
    except WebSocketDisconnect:
        pass
    finally:
        await audio_queue.put(b"__STOP__")
        await consumer_task
        await websocket.close()