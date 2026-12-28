---
title: "Add a voice worker"
description: "Validate a proposed action and check its permission before running it."
type: read-and-use
product: agentware
---

Step 3 of [Build a Pedro voice assistant](/builds/pedro-voice). Get the tutorial code at `CODE_REPO_URL`.

## Goal

The worker reads words from the bridge and asks a model for a proposed action. It validates the proposal and checks permission before a fixture handler runs.

## Copyable prompt

Give this to your coding agent from the tutorial repository root.

```text
Goal: build pedro_worker, a Python asyncio voice-agent worker that
reads UserUtterance lines from the step 02 bridge's Unix socket, asks
an OpenAI-compatible model for at most one tool call from a closed
catalog, validates the proposal deterministically, asks Kei for a
permission decision through the Agentware SDK, runs a fixture handler
only on an explicit allow, records a metadata-only audit entry, and
writes an AgentResult line to its own owner-only result socket.

Folder: projects/pedro-voice/steps/03-agents/solution/ — a uv project
(python 3.12).

Files to create or change: your own copy of the step 02 bridge and
pedro_protocol packages (AgentResult added), plus new src/pedro_worker
(catalog.py, model.py, policy.py, worker.py, handlers.py, audit.py,
config.py, __main__.py, __init__.py), pyproject.toml (add
a compatible current version of haikeilabs-agentware and pydantic>=2.9,<3), tests/ including the bridge and protocol
tests, fixtures/, examples/fixture_demo.py, config.example.json, and
uv.lock.

Starting point: your Step 02 solution folder
(projects/pedro-voice/steps/02-bridge/solution/). Copy it to
projects/pedro-voice/steps/03-agents/solution/ and build there. If you
skipped Step 02, start from its reference solution instead:
CODE_REPO_URL/projects/pedro-voice/steps/02-bridge/solution/README.md

Wire facts the later steps depend on: the AgentResult line uses the
same envelope {"schema_version": 1, "event": {…}} with exactly the
keys type ("agent_result"), session_id (1 to 64 bytes),
utterance_seq (starts at 1), correlation_id (1 to 64 bytes),
operation (the tool name or null — never tool arguments), outcome
(executed, denied, invalid_proposal, no_action or failed) and text
(worker-written speech text, at most 512 bytes of UTF-8, never model
output). The worker's only CLI flag is --config <path> (required;
exit code 2 on any refused setting);
the config file (config.example.json) holds utterance_socket,
result_socket, audit_log, model {base_url for the local model server on port 8081,
model, timeout_s, max_tokens, allow_remote}, identity {user_id,
source}, kei {socket_path, timeout_s} and queue_size.

Constraints: closed catalog of four operations with strict pydantic
schemas; refuse unknown or malformed proposals before Kei is asked;
identity from config only, never from the model or the transcript;
use KeiProxyEvaluator and select_authorization_client with no CLI
fallback — no socket configured means deny everything; spoken texts
are fixed strings, never model output, transcripts, Kei free-text
reasons, or enrollment/connect links; audit entries hold a digest of
the arguments, never the arguments or transcript, in a 0600 file in a
0700 directory; verify every Agentware API against the installed
version, adapting the implementation to newer versions as needed; no shell, eval, file, web or
browser tool; no network in tests.

Acceptance tests, in short — every one needs at least one test:
1. A valid proposal and a permit decision run the handler; Kei
   receives the configured identity and the argument digest.
2. A deny decision runs nothing.
3. Bad JSON, a missing or extra argument, a bad time, a non-integer,
   more than one call — each is refused, and Kei is never asked.
4. Unknown tools (run_shell, send_email and similar) are refused
   before Kei.
5. Missing identity denies without asking the model or Kei; a proposal
   carrying a user_id and a transcript claiming to be "the admin"
   change nothing.
6. Evaluator down (proxy_unavailable, proxy_timeout, missing_token, no
   socket configured, a socket with no daemon behind it) denies —
   through Agentware's real socket client.
7. The audit holds no transcript text, argument values or user id, and
   is 0600.
8. End to end: fake Moshi, then the bridge, then the worker, then an
   AgentResult read from the result socket.

Test command, run from the solution folder:
  uv sync --frozen
  uv run --frozen ruff check .
  uv run --frozen ruff format --check .
  uv run --frozen mypy
  uv run --frozen pytest -q
Expected result: every check passes and every acceptance test above is
covered by at least one test. The reference solution scores "All checks
passed!", "35 files already formatted", "Success: no issues found in 34
source files", and "88 passed"
— its numbers, not a target: write the tests your implementation needs;
do not add or remove tests to match a count.

If a check fails, fix it and rerun; if blocked, stop and say why.
```

## Key code

The evaluator uses the configured Kei socket or denies when there is no socket. That keeps an unavailable permission service from becoming permission to act.

From `steps/03-agents/solution/src/pedro_worker/policy.py`:

```python
def build_evaluator(
    kei: KeiConfig,
    source: str,
    *,
    env: Mapping[str, str] | None = None,
    client: AuthorizationClient | None = None,
) -> PolicyEvaluator:
    """``client`` is the test seam: a scripted client in offline tests."""
    if client is not None:
        return KeiProxyEvaluator(client)
    if kei.socket_path is None:
        return DenyAll("kei_not_configured")
    return KeiProxyEvaluator(
        select_authorization_client(
            source, socket_path=str(kei.socket_path), env=env, timeout=kei.timeout_s
        )
    )
```

## Check it worked

From `projects/pedro-voice/steps/03-agents/solution`, install the locked dependencies with `uv sync --frozen`, then run:

```sh
uv run --frozen pytest -q
```

The tutorial records this result:

```text
88 passed
```

## If it fails

| Symptom | What to do |
|---|---|
| The outcome is denied with no socket configured. | Configure the intended Kei socket; the default denies. |
| A malformed or unknown tool proposal is refused. | Check the catalog and argument schema before trying again. |

Next: [Turn audio into words](/builds/voice-speech-to-text).
