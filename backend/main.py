import asyncio
import json
import os
from pathlib import Path

import anthropic
import websockets
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse

app = FastAPI()

INDEX_HTML = Path(__file__).parent / "static" / "index.html"

# Our audio is raw 16-bit PCM, 16kHz, 2 channels (interleaved): channel 0 = my mic, channel 1 = meeting.
# multichannel=true makes Deepgram transcribe each channel separately and tell us which one spoke.
DEEPGRAM_URL = (
    "wss://api.deepgram.com/v1/listen"
    "?model=nova-3&encoding=linear16&sample_rate=16000&channels=2&multichannel=true"
    "&interim_results=true&smart_format=true"
)

CLAUDE_MODEL = "claude-haiku-5-5"
SPEAKERS = {0: "Me", 1: "Client"}  # Deepgram channel index -> label

CLAUDE_PROMPT = (
    "You are listening to a live meeting through a running transcript. "
    "Lines starting with 'Me:' are the user; lines starting with 'Client:' are the other side of the meeting. "
    "In 2-3 short sentences, explain what is happening in the conversation so far. "
    "Plain text only."
)

claude = anthropic.AsyncAnthropic()  # reads ANTHROPIC_API_KEY


@app.get("/")
async def index():
    """Simple test page that captures audio and streams it to /ws/audio."""
    return FileResponse(INDEX_HTML)


async def explain_with_claude(transcript: list[str], new_text: asyncio.Event, websocket: WebSocket):
    """Each time a new sentence is finished, stream Claude's explanation to the browser.

    If sentences arrive while Claude is still answering, the next call simply
    uses the latest transcript — calls never overlap.
    """
    while True:
        await new_text.wait()
        new_text.clear()
        await websocket.send_json({"type": "ai_start"})
        try:
            async with claude.messages.stream(
                model=CLAUDE_MODEL,
                max_tokens=1024,
                output_config={"effort": "low"},  # fastest
                system=CLAUDE_PROMPT,
                messages=[{"role": "user", "content": "\n".join(transcript)}],
            ) as stream:
                async for text in stream.text_stream:
                    await websocket.send_json({"type": "ai_delta", "text": text})
        except Exception as e:  # e.g. missing ANTHROPIC_API_KEY, rate limit
            await websocket.send_json({"type": "error", "error": f"Claude: {e}"})


async def consume_audio_stream(audio_queue: asyncio.Queue[bytes], websocket: WebSocket):
    """Forward audio to Deepgram, send transcripts to the browser, and trigger Claude."""
    api_key = os.environ.get("DEEPGRAM_API_KEY")
    if not api_key:
        await websocket.send_json({"type": "error", "error": "DEEPGRAM_API_KEY is not set on the server"})
        return

    transcript: list[str] = []  # finished sentences, e.g. "Client: Hello"
    new_text = asyncio.Event()
    claude_task = asyncio.create_task(explain_with_claude(transcript, new_text, websocket))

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
                if not text:
                    continue
                speaker = SPEAKERS[data["channel_index"][0]]
                await websocket.send_json(
                    {"type": "transcript", "speaker": speaker, "text": text, "is_final": data["is_final"]}
                )
                if data["is_final"]:
                    transcript.append(f"{speaker}: {text}")
                    new_text.set()  # tell Claude straight away

        try:
            await asyncio.gather(send_audio(), receive_transcripts())
        finally:
            claude_task.cancel()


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
            print("Error:", e)
        try:
            await websocket.close()
        except Exception:
            pass
        print("Client disconnected")
