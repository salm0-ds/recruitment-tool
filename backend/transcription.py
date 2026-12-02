"""Speech to text: streams the 2-channel audio to Deepgram and reports finished/interim lines."""
import asyncio
import json
import os
from typing import Awaitable, Callable

import websockets

# Our audio is raw 16-bit PCM, 16kHz, 2 channels (interleaved): channel 0 = my mic, channel 1 = meeting.
# multichannel=true makes Deepgram transcribe each channel separately and tell us which one spoke.
DEEPGRAM_URL = (
    "wss://api.deepgram.com/v1/listen"
    "?model=nova-3&encoding=linear16&sample_rate=16000&channels=2&multichannel=true"
    "&interim_results=true&smart_format=true"
)

SPEAKERS = {0: "Me", 1: "Client"}  # Deepgram channel index -> label


async def transcribe(
    audio_queue: asyncio.Queue[bytes],
    on_text: Callable[[str, str, bool], Awaitable[None]],
):
    """Send audio chunks from the queue to Deepgram until b"__STOP__".

    Calls on_text(speaker, text, is_final) for every transcript Deepgram returns.
    """
    api_key = os.environ.get("DEEPGRAM_API_KEY")
    if not api_key:
        raise RuntimeError("DEEPGRAM_API_KEY is not set on the server")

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
                    speaker = SPEAKERS[data["channel_index"][0]]
                    await on_text(speaker, text, data["is_final"])

        await asyncio.gather(send_audio(), receive_transcripts())
