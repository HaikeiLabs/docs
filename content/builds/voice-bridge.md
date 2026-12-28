---
title: "Build the audio bridge"
description: "Forward local audio while making a separate copy for speech-to-text."
type: read-and-use
product: agentware
---

Step 2 of [Build a Pedro voice assistant](/builds/pedro-voice). Get the tutorial code at `CODE_REPO_URL`.

## Goal

The bridge passes audio between the client and Moshi. It copies input for speech-to-text without letting a slow reader hold up the conversation.

## Copyable prompt

Give this to your coding agent from the tutorial repository root.

```text
Goal: build pedro_bridge, a Python asyncio pass-through proxy that
forwards audio between a local client and a Moshi server, copies
microphone audio to a speech-to-text seam, and emits UserUtterance
events on an owner-only Unix socket.

Starting point: your Step 01 design notes
(projects/pedro-voice/steps/01-architecture/DESIGN-NOTES.md). If you
skipped Step 01, its reference solution is
CODE_REPO_URL/projects/pedro-voice/steps/01-architecture/solution/README.md

Folder: projects/pedro-voice/steps/02-bridge/solution/ — a uv project
(python 3.12, websockets pinned in uv.lock) with packages pedro_protocol
and pedro_bridge, tests/ under it, and examples/loopback_latency.py.

Files to create or change: src/pedro_protocol/events.py (versioned UserUtterance
schema), src/pedro_protocol/ipc.py (0700 dir, 0600 socket, one-reader
LineWriter, offer() that drops and counts), src/pedro_bridge/proxy.py
(forward-first bridge), stt.py (Stt protocol + scripted fixture engine),
moshi.py (message kinds and the client-message refusal rule), tls.py
(pinned upstream certificate), config.py (loopback-only rules),
counters.py, __main__.py (pedro-bridge CLI), plus offline tests.

Wire facts: every binary message starts with a one-byte kind — 0
handshake, 1 audio, 2 text, 3 control, 4 metadata, 5 error, 6 ping.
The path is /api/chat and the client's query string is passed
through (Moshi's sampling parameters). Moshi
serves wss:// with a self-signed cert.pem for localhost; trust
exactly that file, no system roots; Moshi writes that cert.pem on
first start (moshi-metal topic). The utterance
line is a UTF-8 JSON line {"schema_version": 1, "event": {…}};
the event object has exactly type ("user_utterance"), session_id,
seq (starts at 1), started_ms, ended_ms, text and source
("fixture"), with 0 <= started_ms <= ended_ms — measured by
the engine from the session's start: started_ms when the first
audio copy reaches it, ended_ms when the completing copy
arrives; text at most 4 KiB of UTF-8,
session_id 1–64 bytes, the line at most 16 KiB.

Flags, with defaults: --listen-host set to the loopback host, --listen-port 8997,
--upstream wss://localhost:8998, --upstream-ca Moshi's cert.pem, the
only trusted cert (no default; required for a wss upstream, exit 2
without it; a ws upstream needs none), --tls-cert and --tls-key
(optional, together;
without them the bridge serves plain ws://), --socket (required, the
owner-only utterance socket), --stt none|fixture|kyutai|whisper
(default none; kyutai and whisper exit code 2, not implemented in
Step 02), --stt-fixture (required by --stt fixture), --audio-queue 64,
--utterance-queue 32. The fixture file is JSON, at most 64 KiB:
{"lines": [{"after_audio_messages": <int>, "text": "<str>"}, ...]}
counts from 1, strictly increasing; after that many audio copies
reach the engine it emits the text as one utterance — copies the
engine receives, not messages the client sent; dropped copies never
count.

Constraints: listen and connect on loopback only; refuse any
WebSocket upgrade that carries an Origin header with 403 before any
session exists (a browser page on this machine reaches loopback too,
and a browser always sends Origin; your clients and Kyutai's Python
client send none), counting the refusal and never logging the header's
value; forward audio byte-for-byte in order; never split, reorder or
refuse audio; never forward text frames, empty binary messages or
unknown-kind binary messages to Moshi (count them); never send
WebSocket pings upstream (a ping payload ends Moshi's session); never
let a slow speech-to-text reader block or delay the audio path — drop
and count instead; trust exactly the upstream's certificate and
follow no redirect from the upstream (a 3xx handshake answer is a
failed connect, never a second connection to another address); never
route through ambient HTTP proxy settings; no model, audio
device, or network beyond loopback in tests; no real speech-to-text
yet (fixture engine only).

Acceptance tests, in short — every one needs at least one test:
1. A mix of audio, control, metadata and a 64 KiB message passes
   through byte-for-byte, in order, in both directions; the path and
   query reach the upstream.
2. After the scripted number of client audio messages the worker reads
   one valid v1 UserUtterance; upstream text messages produce none.
3. A 0700 directory and a 0600 socket are created; wrong modes, a
   foreign owner, a symlinked directory, a regular file and a
   wrong-mode socket are refused; a stale socket is replaced, a live
   one is not.
4. With a slow engine and a tiny queue, every audio message still
   reaches the upstream on time, and the dropped copies are counted.
5. Upstream down: the client is closed with code 1011 and reason
   "upstream unavailable"; upstream gone without a close frame, 1011
   "upstream ended"; the upstream's own close reaches the client with
   its code and reason unchanged. The bridge does not panic, and the
   next client gets the same. An upstream that answers the handshake
   with a 3xx redirect is the same failure: the redirect is never
   followed.
6. The upstream's 360 s close reaches the client unchanged, and a new
   session works.
7. The bridge adds under 10 ms per message on loopback.
8. An upgrade that carries an Origin header is refused with 403 before
   any session exists; the refusal is counted, and the log line never
   contains the header's value.

Test command, run from the solution folder:
  uv sync --frozen
  uv run --frozen ruff check .
  uv run --frozen ruff format --check .
  uv run --frozen mypy
  uv run --frozen pytest -q
Expected result: every check passes and every acceptance test above is
covered by at least one test. The reference solution scores "All checks
passed!", "21 files already formatted", "Success: no issues found in 20
source files", and "35 passed"
— its numbers, not a target: write the tests your implementation needs;
do not add or remove tests to match a count.

If a check fails, fix it and rerun; if blocked, stop and say why.
```

## Key code

This checks who may connect before a session starts. It refuses browser-origin requests and nonlocal peers so a web page cannot use the local bridge.

From `steps/02-bridge/solution/src/pedro_bridge/proxy.py`:

```python
    def _check_request(self, conn: ServerConnection, request: Request) -> Response | None:
        # A web page in a browser on this machine reaches loopback too, and a browser
        # always sends an Origin header on the upgrade. Our clients and Kyutai's Python
        # client send none: an Origin means a page, refused before any session exists.
        # The header's value is never logged.
        if request.headers.get("Origin") is not None:
            self.counters.browser_origin_refused += 1
            logger.warning("refused a WebSocket upgrade that carried an Origin header")
            return conn.respond(HTTPStatus.FORBIDDEN, "origin refused\n")
        host = conn.remote_address[0] if conn.remote_address else ""
        try:
            loopback = ipaddress.ip_address(host).is_loopback
        except ValueError:
            loopback = False
        if not loopback:
            logger.warning("refused a non-loopback peer")
            return conn.respond(HTTPStatus.FORBIDDEN, "loopback only\n")
        if request.path.split("?", 1)[0] != CHAT_PATH:
            return conn.respond(HTTPStatus.NOT_FOUND, "not found\n")
        if len(request.path) > MAX_PATH_AND_QUERY:
            return conn.respond(HTTPStatus.REQUEST_URI_TOO_LONG, "too long\n")
        if self._active >= self.config.max_sessions:
            self.counters.sessions_refused += 1
            return conn.respond(HTTPStatus.SERVICE_UNAVAILABLE, "session limit\n")
        return None
```

## Check it worked

From `projects/pedro-voice/steps/02-bridge/solution`, install the locked dependencies with `uv sync --frozen`, then run:

```sh
uv run --frozen pytest -q
```

The tutorial records this result:

```text
35 passed
```

## If it fails

| Symptom | What to do |
|---|---|
| A browser connection receives 403. | Browser requests carry an Origin header and are refused. Use the intended local client. |
| The client reports upstream unavailable. | Check that the local upstream is reachable and the configured certificate matches. |

Next: [Add a voice worker](/builds/voice-agents).
