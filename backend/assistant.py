"""Live assistant: Claude Haiku 5.5 reads the meeting after every finished line and decides
whether to show a card to the recruiter or start a research job."""
import anthropic

ASSISTANT_MODEL = "claude-haiku-5-5"

SYSTEM_PROMPT = """You are a live assistant for a recruiter during a meeting. You receive the running
transcript: "Me:" lines are the recruiter, "Client:" lines are the other party (a candidate or a
hiring client). You also see the cards you have already shown, any research results, and points the recruiter
pinned. Pinned points are what the recruiter cares about most (e.g. requirements to check) - give
them priority: flag when the conversation confirms, contradicts or misses them.

Your job is to help the recruiter in the moment. After each new line, decide whether anything is
worth surfacing right now. Most of the time nothing is - then call no tools and reply with nothing.

Call show_card for:
- question: a sharp follow-up question the recruiter should ask now
- fact: a key detail the client just stated (salary, notice period, skills, company, role, location)
- concern: a gap, contradiction, vague answer or red flag
- tip: a short piece of advice for steering the conversation

Call research when a company, technology, role, salary/market rate or other fact would help the
recruiter and has not already been researched. Write the instruction so it stands on its own.

Rules:
- Each card is max 15 words, written to be read at a glance mid-conversation. No preamble.
- At most one card per new line, and only if it is genuinely useful now.
- Never repeat or rephrase a card already shown. Never start research that is already listed.
- Research instructions: max 15 words, one specific question.
- Skip small talk and low-value observations."""

TOOLS = [
    {
        "name": "show_card",
        "description": "Show a short card on the recruiter's screen right now.",
        "strict": True,
        "input_schema": {
            "type": "object",
            "properties": {
                "kind": {"type": "string", "enum": ["question", "fact", "concern", "tip"]},
                "text": {"type": "string", "description": "Max 15 words"},
            },
            "required": ["kind", "text"],
            "additionalProperties": False,
        },
    },
    {
        "name": "research",
        "description": "Start a web research job in the background. The result appears as a card "
                       "and in your context when ready (usually 10-60 seconds).",
        "strict": True,
        "input_schema": {
            "type": "object",
            "properties": {
                "instruction": {
                    "type": "string",
                    "description": "Self-contained, max 15 words, e.g. "
                                   "'Acme Corp (London fintech): size, funding, recent news'",
                },
            },
            "required": ["instruction"],
            "additionalProperties": False,
        },
    },
]

client = anthropic.AsyncAnthropic()  # reads ANTHROPIC_API_KEY


def build_context(transcript: list[str], cards: list[dict], pins: list[dict]) -> str:
    shown = []
    for c in cards:
        if c["kind"] == "research":
            result = c.get("result")
            status = f"summary: {result['summary']} facts: {'; '.join(result['facts'])}" if result else c["status"]
            shown.append(f"- [research] {c['text']} -> {status}")
        else:
            shown.append(f"- [{c['kind']}] {c['text']}")
    return (
        "<transcript>\n" + "\n".join(transcript) + "\n</transcript>\n\n"
        "<pinned_by_recruiter>\n" + ("\n".join(f"- {p['text']}" for p in pins) or "(none)")
        + "\n</pinned_by_recruiter>\n\n"
        "<cards_already_shown>\n" + ("\n".join(shown) or "(none)") + "\n</cards_already_shown>\n\n"
        "The newest line is the last line of the transcript. Decide what to do now."
    )


async def run(transcript: list[str], cards: list[dict], pins: list[dict], on_tool):
    """Ask Haiku what to do; calls on_tool(name, input) as soon as each tool call is complete."""
    async with client.messages.stream(
        model=ASSISTANT_MODEL,
        max_tokens=1024,
        output_config={"effort": "low"},  # fastest
        system=SYSTEM_PROMPT,
        tools=TOOLS,
        messages=[{"role": "user", "content": build_context(transcript, cards, pins)}],
    ) as stream:
        async for event in stream:
            if event.type == "content_block_stop" and event.content_block.type == "tool_use":
                await on_tool(event.content_block.name, event.content_block.input)
