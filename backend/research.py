"""Research agent: takes one search instruction, researches the web, returns a JSON-ready dict.

Uses Claude Sonnet 5.5 (strong quality at a fraction of Opus's price) with Anthropic's
server-side web search and web fetch tools. Reading is capped to keep input tokens low.
"""
from datetime import date

import anthropic

RESEARCH_MODEL = "claude-sonnet-5-5"

SYSTEM_PROMPT = """You are a research agent supporting a recruiter who is in a live meeting right now.
You get one research instruction. Research it on the web quickly but properly: prefer recent,
authoritative sources, cross-check key numbers, and stop as soon as you have a solid answer.
Search results are usually enough: only fetch a page when the results don't answer the question.

When done, call submit_research exactly once. The recruiter reads it in 5 seconds mid-conversation:
- title: 2-5 words
- summary: one sentence, max 20 words, the direct answer
- facts: max 3, each max 12 words, concrete (numbers, dates, names) - no filler
- sources: the 1-2 best URLs
Leave out anything the recruiter can't use right now."""

SUBMIT_TOOL = {
    "name": "submit_research",
    "description": "Return the finished research result. Call exactly once, at the end.",
    "strict": True,
    "input_schema": {
        "type": "object",
        "properties": {
            "title": {"type": "string", "description": "2-5 words, e.g. 'Acme Corp overview'"},
            "summary": {"type": "string", "description": "One sentence, max 20 words"},
            "facts": {"type": "array", "items": {"type": "string"}, "description": "Max 3 facts, each max 12 words"},
            "sources": {"type": "array", "items": {"type": "string"}, "description": "1-2 best source URLs"},
        },
        "required": ["title", "summary", "facts", "sources"],
        "additionalProperties": False,
    },
}

TOOLS = [
    {"type": "web_search_20260209", "name": "web_search", "max_uses": 3},
    # Fetched pages are the biggest token cost: at most 1 page, trimmed.
    {"type": "web_fetch_20260209", "name": "web_fetch", "max_uses": 1, "max_content_tokens": 8000},
    SUBMIT_TOOL,
]

# Hard limits, enforced in code even if the model writes more.
MAX_TITLE_WORDS, MAX_SUMMARY_WORDS, MAX_FACTS, MAX_FACT_WORDS, MAX_SOURCES = 6, 25, 3, 15, 2

client = anthropic.AsyncAnthropic()  # reads ANTHROPIC_API_KEY


def shorten(text: str, max_words: int) -> str:
    words = text.split()
    return " ".join(words[:max_words]) + ("…" if len(words) > max_words else "")


def _tidy(result: dict) -> dict:
    return {
        "title": shorten(result.get("title", ""), MAX_TITLE_WORDS),
        "summary": shorten(result.get("summary", ""), MAX_SUMMARY_WORDS),
        "facts": [shorten(f, MAX_FACT_WORDS) for f in result.get("facts", [])[:MAX_FACTS]],
        "sources": result.get("sources", [])[:MAX_SOURCES],
    }


async def _call(messages: list):
    async with client.beta.messages.stream(
        model=RESEARCH_MODEL,
        max_tokens=16000,
        system=SYSTEM_PROMPT,
        tools=TOOLS,
        messages=messages,
        output_config={"effort": "medium"},
        # If a safety classifier declines, the API retries on a suitable fallback model.
        betas=["server-side-fallback-2026-07-01"],
        fallbacks="default",
    ) as stream:
        return await stream.get_final_message()


async def research(instruction: str) -> dict:
    """Run one research job. Returns {"title", "summary", "facts", "sources"}."""
    messages = [{
        "role": "user",
        "content": f"Today's date: {date.today().isoformat()}\n\nResearch instruction: {instruction}",
    }]
    for _ in range(5):  # a few continuations at most (server tools can pause long turns)
        response = await _call(messages)

        for block in response.content:
            if block.type == "tool_use" and block.name == "submit_research":
                return _tidy(block.input)

        if response.stop_reason == "pause_turn":
            messages = messages[:1] + [{"role": "assistant", "content": response.content}]
            continue
        if response.stop_reason == "refusal":
            raise RuntimeError("Research was declined by the model's safety checks")
        break

    # The model answered in plain text instead of calling submit_research.
    text = "".join(b.text for b in response.content if b.type == "text").strip()
    return _tidy({"title": instruction, "summary": text or "No result."})
