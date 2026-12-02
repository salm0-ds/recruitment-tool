"""Research agent: takes one search instruction, researches the web, returns a JSON-ready dict.

Uses Claude Opus 5.5 (best quality) in fast mode (up to 2.5x faster output) with
Anthropic's server-side web search and web fetch tools.
"""
from datetime import date

import anthropic

RESEARCH_MODEL = "claude-opus-5-5"

SYSTEM_PROMPT = """You are a research agent supporting a recruiter who is in a live meeting right now.
You get one research instruction. Research it on the web quickly but properly: prefer recent,
authoritative sources, cross-check key numbers, and stop as soon as you have a solid answer.

When done, call submit_research exactly once. Keep it short enough to read in a few seconds
during a conversation: a 1-2 sentence summary and at most 5 concrete facts (numbers, dates,
names). Include the URLs you relied on."""

SUBMIT_TOOL = {
    "name": "submit_research",
    "description": "Return the finished research result. Call exactly once, at the end.",
    "strict": True,
    "input_schema": {
        "type": "object",
        "properties": {
            "title": {"type": "string", "description": "Short title, e.g. 'Acme Corp overview'"},
            "summary": {"type": "string", "description": "1-2 sentence answer"},
            "facts": {"type": "array", "items": {"type": "string"}, "description": "Up to 5 key facts"},
            "sources": {"type": "array", "items": {"type": "string"}, "description": "Source URLs"},
        },
        "required": ["title", "summary", "facts", "sources"],
        "additionalProperties": False,
    },
}

TOOLS = [
    {"type": "web_search_20260209", "name": "web_search", "max_uses": 5},
    {"type": "web_fetch_20260209", "name": "web_fetch", "max_uses": 3},
    SUBMIT_TOOL,
]

client = anthropic.AsyncAnthropic()  # reads ANTHROPIC_API_KEY


async def _call(messages: list, fast: bool):
    extra = {"speed": "fast"} if fast else {}
    # Fast attempt: no SDK retries, so a rate limit falls back to standard speed immediately.
    api = client.with_options(max_retries=0) if fast else client
    async with api.beta.messages.stream(
        model=RESEARCH_MODEL,
        max_tokens=16000,
        system=SYSTEM_PROMPT,
        tools=TOOLS,
        messages=messages,
        output_config={"effort": "medium"},
        # If a safety classifier declines, the API retries on a suitable fallback model.
        betas=["server-side-fallback-2026-07-01"],
        fallbacks="default",
        **extra,
    ) as stream:
        return await stream.get_final_message()


async def research(instruction: str) -> dict:
    """Run one research job. Returns {"title", "summary", "facts", "sources"}."""
    messages = [{
        "role": "user",
        "content": f"Today's date: {date.today().isoformat()}\n\nResearch instruction: {instruction}",
    }]
    fast = True
    for _ in range(5):  # a few continuations at most (server tools can pause long turns)
        try:
            response = await _call(messages, fast)
        except (anthropic.RateLimitError, anthropic.BadRequestError):
            if not fast:
                raise
            fast = False  # fast mode unavailable or rate-limited: use standard speed
            response = await _call(messages, fast)

        for block in response.content:
            if block.type == "tool_use" and block.name == "submit_research":
                return block.input

        if response.stop_reason == "pause_turn":
            messages = messages[:1] + [{"role": "assistant", "content": response.content}]
            continue
        if response.stop_reason == "refusal":
            raise RuntimeError("Research was declined by the model's safety checks")
        break

    # The model answered in plain text instead of calling submit_research.
    text = "".join(b.text for b in response.content if b.type == "text").strip()
    return {"title": instruction, "summary": text or "No result.", "facts": [], "sources": []}
