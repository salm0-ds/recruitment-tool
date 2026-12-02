"""State for one meeting (one browser connection): transcript, cards, and the background jobs."""
import asyncio

from fastapi import WebSocket

import assistant
import research

MAX_CARD_WORDS = 20  # hard limit, enforced even if the model writes more


class Session:
    def __init__(self, websocket: WebSocket):
        self.websocket = websocket
        self.transcript: list[str] = []  # finished lines, e.g. "Client: Hello"
        self.cards: list[dict] = []
        self.pins: list[dict] = []  # points the recruiter pinned, e.g. {"id": 1, "text": "Must have Kubernetes"}
        self.new_text = asyncio.Event()
        self.tasks: set[asyncio.Task] = set()
        self._spawn(self._assistant_loop())

    async def send(self, msg: dict):
        try:
            await self.websocket.send_json(msg)
        except Exception:
            pass  # browser already gone

    async def error(self, text: str):
        await self.send({"type": "error", "error": text})

    def _spawn(self, coro):
        task = asyncio.create_task(coro)
        self.tasks.add(task)
        task.add_done_callback(self.tasks.discard)

    def close(self):
        for task in list(self.tasks):
            task.cancel()

    # --- transcript -------------------------------------------------------

    async def on_text(self, speaker: str, text: str, is_final: bool):
        await self.send({"type": "transcript", "speaker": speaker, "text": text, "is_final": is_final})
        if is_final:
            self.transcript.append(f"{speaker}: {text}")
            self.new_text.set()  # wake the assistant straight away

    # --- cards ------------------------------------------------------------

    async def add_card(self, kind: str, text: str, **extra) -> dict:
        card = {"id": len(self.cards) + 1, "kind": kind, "text": research.shorten(text, MAX_CARD_WORDS), **extra}
        self.cards.append(card)
        await self.send({"type": "card", "card": card})
        return card

    # --- pinned points (shown on the page and given to the assistant) -------

    async def pin(self, text: str):
        text = text.strip()
        if text and not any(p["text"] == text for p in self.pins):
            self.pins.append({"id": max([p["id"] for p in self.pins], default=0) + 1, "text": text})
        await self.send({"type": "pins", "pins": self.pins})

    async def unpin(self, pin_id: int):
        self.pins = [p for p in self.pins if p["id"] != pin_id]
        await self.send({"type": "pins", "pins": self.pins})

    # --- live assistant (Haiku) -------------------------------------------

    async def _assistant_loop(self):
        """After each finished line, ask the assistant what to do.

        If lines arrive while it is still thinking, the next call uses the latest
        transcript - calls never overlap.
        """
        while True:
            await self.new_text.wait()
            self.new_text.clear()
            try:
                await assistant.run(self.transcript, self.cards, self.pins, self._on_tool)
            except Exception as e:  # e.g. missing ANTHROPIC_API_KEY, rate limit
                await self.error(f"Assistant: {e}")

    async def _on_tool(self, name: str, args: dict):
        if name == "show_card":
            await self.add_card(args["kind"], args["text"])
        elif name == "research":
            await self.start_research(args["instruction"], requested_by="assistant")

    # --- research agent ---------------------------------------------------

    async def start_research(self, instruction: str, requested_by: str):
        if any(c["kind"] == "research" and c.get("instruction") == instruction for c in self.cards):
            return  # already researched
        card = await self.add_card(
            "research", instruction, status="searching", requested_by=requested_by, instruction=instruction
        )
        self._spawn(self._research(card))  # background: never blocks the live loop

    async def _research(self, card: dict):
        try:
            card["result"] = await research.research(card["instruction"])  # full text, not the shortened card
            card["status"] = "done"
        except Exception as e:
            card["status"] = f"failed: {e}"
        await self.send({"type": "card", "card": card})  # browser updates the card in place
