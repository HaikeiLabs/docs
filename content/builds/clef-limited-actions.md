---
title: "Let a moderation bot act carefully"
description: "Add capped warnings and timeouts that require Kei authorization and allow owner undo."
type: read-and-use
product: agentware
---

Step 9 of [Build a Discord moderator with Clef](/builds/clef-discord-moderator).

## Goal

Let the bot do two small, reversible things on its own: **warn** a member with a reply, and give a short **timeout**. Every action has to be allowed by a policy outside the bot, and the owner can undo every one from the review card. The bot still can't ban, kick, delete, change roles or DM anyone, and it never acts on a possible self-harm message.


## Key code

The client accepts a Kei decision of `permit` or `allow`; a denial, error, timeout, or malformed response prevents the action. The allow-list is an enum, so a ban can't even be written down (`src/clef/actions/model.py`):

```python
MAX_TIMEOUT_S = 24 * 60 * 60

class ActionKind(Enum):
    WARN = "warn"
    TIMEOUT = "timeout"
    CLEAR_TIMEOUT = "clear_timeout"
    RETRACT_WARNING = "retract_warning"
```

## Check it worked

From the working folder in the prompt, run:

```sh
uv sync --frozen
uv run --frozen ruff check . && uv run --frozen ruff format --check . && uv run --frozen mypy
uv run --frozen pytest -q
```

Expected: `438 passed, 1 skipped` (and an `audioop` warning). The optional live check is skipped.

## If it fails

- **Every action is `denied (missing_token)`:** `KEI_RUNTIME_TOKEN` is not set for the bot. Load it from your secret store into the container's environment
- **`denied (proxy_unreachable)`:** `kei-proxy serve` isn't running, or `KEI_RUNTIME_SOCKET_PATH` points elsewhere. Start the container with `KEI_PROXY_SERVE=true`; check the socket path
- **`denied (tool_not_registered)`:** The bot couldn't register its two tools at start-up. Check the start-up log; the runtime token must allow `tools:register`
## Copyable prompt

Paste into your coding agent from the tutorial repository root:

```text
Build Chapter 9 of the Clef moderator tutorial using Python 3.12 and uv. From the repository root,
copy `../tutorials-solutions/projects/clef-moderator/steps/08-live-with-care/solution/` into
`projects/clef-moderator/work/09-letting-it-act/`; do not modify the reference solution.
This is a draft: add narrowly allowed warnings, timeouts and owner Undo with rate and duration caps,
fail-closed Kei authorization, fake Discord and proxy, and durable action records in
src/clef/actions/. Start from the chapter 8 solution you just copied, whose names may differ from
yours. Test offline; live Discord setup is separate.
From `../tutorials-solutions/projects/clef-moderator/steps/09-letting-it-act/solution/`, copy
`tests/`, `fixtures/`, `live/`, `deploy/tools.json`, `pyproject.toml`, `uv.lock` and
`.python-version`, plus its configuration, policy, templates and question data where present, into
that working folder. Keep the prior implementation as the starting point; do not copy the new
implementation. Use these tests and data as the interface specification. Use synthetic data and
recorded fixtures only. Make no live Discord or model calls and do not add secrets. The purge
deletes database text only; review cards retain text and the owner must delete the card by hand when
the retention period ends.
The tests also need these files: `src/clef/actions/model.py` (the only moderation actions allowed,
with their limits: two actions, both temporary or retractable, and both only after Kei authorizes
them), `src/clef/actions/policy.py` (`policy/actions.v1.json`: which likely flags may lead to which
action; only the automatic actions, only under the hard cap, never self-harm, and never a
needs-a-human flag), `src/clef/actions/kei.py` (the kei-proxy client, specified below),
`src/clef/actions/discord_rest.py` (the only code that changes anything on a member or in a member
channel: two Discord REST calls, no others), `live/clef_live_suite.py` (the live test-server suite:
a tester bot posts six synthetic messages for the running moderator to score),
`src/clef/actions/executor.py` (run one planned action: re-check the limits, ask Kei, call Discord,
log it), `src/clef/actions/plan.py` (scores in, at most one action out; pure code, no I/O),
`src/clef/actions/runner.py` (glue for the bot: for one stored flag, plan and maybe execute an
action), `src/clef/actions/store.py` (the action log: what was tried, what Kei said, what happened,
and any undo), `src/clef/live/verdict.py` (judge one live test-guild run from what Discord says
happened) and `src/clef/ops/health.py` (`/healthz`, `/livez` and `/metrics` for Kubernetes,
Prometheus and keep-alive).
The kei-proxy client (`src/clef/actions/kei.py`) makes three requests to the kei-proxy Unix socket
(`KEI_RUNTIME_SOCKET_PATH`, base URL `http://kei-proxy`), each with `Authorization: Bearer
<KEI_RUNTIME_TOKEN>`:
1. `POST /v1/tools:register` once at start-up: body schema `kei.tool-manifest/v4`, `sync_mode`
`merge` (Kei's default `replace` would remove tools this installation registered elsewhere), and the
two write tools `discord.timeout_member` and `discord.post_warning`, each with `name`, `service` and
`source` `discord`, `operation_class` `write`, `route.harness_executor` with `executor`
`clef-moderator` (the `EXECUTOR` constant in `kei.py`) and `registration` the tool's own name,
`description` and `enabled: true`, and no argument schemas (v4 refuses unknown fields). On failure
it reads `error.message` or `code`.
2. `PUT /v1/session`: body schema `kei.session/v2` with `service_principal_name` `clef-moderator`;
it reads back `session_id` (must be a non-empty string) and `subject_type` (absent or
`service_principal`).
3. `POST /v1/authorize` before each action, adding header `X-Kei-Session: <session_id>`: body schema
`kei.authorize-request/v1` with `schema`, `tool` (`discord.timeout_member` or
`discord.post_warning`), `action` (the action kind), `resource`
(`guilds/<guild_id>/members/<user_id>` or `channels/<channel_id>/messages`), `span_id` (a uuid4 we
generate; the action log keys on it, and Kei's audit records it too) and `framework`
`clef-moderator`; no tool_args, which Kei refuses with HTTP 400 for harness_executor tools. The
response schema must be `kei.authorize-response/v1`; it reads `decision` (only `permit` or `allow`
lets the action run), `reason_code` (or `code`), `policy_id` and `policy_bundle_version`. On
`session_not_found` it reopens the session once and retries once. A deny, an error, a timeout or a
malformed answer means no action (fail closed).
The fake proxy in the tests does not check these requests, so an agent that guesses still gets a
green suite — and passing the tests does not prove the client works with a real kei-proxy.
Run `uv run --frozen pytest -q` in the working folder. Expected visible output: 438 passed, 1
skipped. Show the test output. If a check fails, fix it and rerun; if blocked, stop and say why.
```
