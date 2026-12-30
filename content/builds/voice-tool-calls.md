---
title: "Handle tool calls"
description: "Validate tool arguments and limit how often actions can run."
type: read-and-use
product: agentware
---

Step 5 of [Build a Pedro voice assistant](/builds/pedro-voice). Get the tutorial code at `CODE_REPO_URL`.

## Goal

Extend the worker to accept the model’s supported argument formats and six named tools. Add limits so repeated proposals cannot run without bounds.

## Copyable prompt

Give this to your coding agent from the tutorial repository root.

```text
Goal: extend the worker to six tools and a real model server: accept
the argument formats Qwen on llama.cpp and GLM on vLLM actually send
(function.arguments as a JSON string or a parsed object), measure and
discard the model's reasoning, register the catalog with kei-proxy
serve before serving requests, and enforce the rate limits Kei cannot
express.

Starting point: your Step 04 solution folder
(projects/pedro-voice/steps/04-live-stt/solution/). Copy it to
projects/pedro-voice/steps/05-tool-calls/solution/ and build there.
If you skipped Step 04, start from its reference solution instead:
CODE_REPO_URL/projects/pedro-voice/steps/04-live-stt/solution/README.md

Folder: projects/pedro-voice/steps/05-tool-calls/solution/ — the
Step 04 uv project extended to six tools and a real OpenAI-compatible
model client.

Files to create or change: src/pedro_worker/catalog.py (six tools;
list_calendar_events and set_reminder are new; read_email_summary,
list_workflows, schedule_workflow and cancel_workflow stay — strict
pydantic models with extra="forbid", no identity arguments, one call
per utterance, a 2048-byte argument cap), src/pedro_worker/calendar.py
(one local .ics file, no network and no credential; day is today,
tomorrow or an ISO date at most 14 days out, checked against the Mac's
local date; titles cleaned and capped, spoken only), reasoning.py,
ratelimit.py (at most one write proposal per 10 s and 30 tool calls
per hour; a hit is a denied result with reason rate_limited, before Kei
is asked), registration.py (register the ToolSpecs over the socket
before binding the result socket; a failed registration exits 2 and
serves nothing), probe.py and examples/probe_endpoint.py (Pedro's real
request once, shapes and lengths only), model.py (arguments as a
string or an object, re-serialised compactly so both shapes obey the
same byte cap; Agentware's ReasoningAdapter validates the reasoning
and fails closed), audit.py (reasoning_chars and reasoning_digest,
never the text), config.py (model.thinking default false;
model.sampling bounded and closed), config.example.json (calendar_ics
and model.thinking) plus the two GPU config examples
config.gpu-qwen.example.json and config.gpu-glm.example.json (a GPU
model server is a later live run), fixtures/calendar.ics (the fixture
ICS with one injection-shaped title), and new tests. pyproject.toml
uses a compatible current version of haikeilabs-agentware; adapt API use to the installed version. Wiring in worker.py,
handlers.py, __main__.py and examples/fixture_demo.py changes too;
change what you need and keep the copied tests passing.

Constraints: set_reminder, schedule_workflow and cancel_workflow stay
fixture-only (the store and the two-phase confirmation are Step 06); a
ReasoningError refuses the whole answer as malformed_reasoning, and
reasoning is never spoken, logged or sent back to a model; no real
calendar, transcript or reasoning in fixtures (the fixture ICS carries
one injection-shaped title); no network in tests — live checks belong
to the live run.

Acceptance tests, in short — every one needs at least one test:
1. The catalog lists the six tools in order, each a closed schema; the
   ToolSpecs and the v3 manifest round-trip through Agentware's
   parser.
2. A string and an object give the same proposal; an oversized object,
   a list, a number, null and an extra user_id key are refused.
3. Native and tag reasoning are recorded as length and digest only;
   bad reasoning refuses the whole answer before Kei.
4. A calendar day lists events in time order, all-day first; a long
   injection-shaped title is cut on a word; a date 15 days out, in the
   past, or not a date is refused.
5. A second write inside 10 s and a 31st call inside an hour are
   refused before Kei; refused answers spend no budget.
6. A failed registration refuses to serve, with a fixed reason and no
   daemon detail.
7. The fixture demo shows an allow on a read, an allow on a write, a
   Kei deny, an unknown-tool refusal and an injected-identity refusal.

Test command, run from the solution folder:
  uv sync --frozen
  uv run --frozen ruff check .
  uv run --frozen ruff format --check .
  uv run --frozen mypy
  uv run --frozen pytest -q
Expected result: every check passes and every acceptance test above is
covered by at least one test. The reference solution scores "206 passed", "56 files already formatted", "Success: no issues found in 55 source files"
— its numbers, not a target: write the tests your implementation needs;
do not add or remove tests to match a count.

If a check fails, fix it and rerun; if blocked, stop and say why.
```

## Key code

This rejects calls over the hourly limit and writes that arrive too close together. It records a call only after both checks pass.

From `steps/05-tool-calls/solution/src/pedro_worker/ratelimit.py`:

```python
    def admit(self, *, write: bool) -> bool:
        """Spend one call (and the write slot for a write). ``False`` means refuse."""
        now = self._clock()
        while self._calls and now - self._calls[0] >= HOUR_S:
            self._calls.popleft()
        if len(self._calls) >= self._calls_per_hour:
            return False
        if (
            write
            and self._last_write is not None
            and now - self._last_write < self._write_spacing_s
        ):
            return False
        self._calls.append(now)
        if write:
            self._last_write = now
        return True
```

## Check it worked

From `projects/pedro-voice/steps/05-tool-calls/solution`, install the locked dependencies with `uv sync --frozen`, then run:

```sh
uv run --frozen pytest -q
```

The tutorial records this result:

```text
206 passed
```

## If it fails

| Symptom | What to do |
|---|---|
| A call is refused after the hourly limit. | Wait for the rate-limit window to clear before retrying. |
| A write is refused too soon after another. | Allow the configured spacing between writes. |

Next: [Confirm and schedule workflows](/builds/voice-workflows).
