---
title: "Confirm and schedule workflows"
description: "Hold proposed workflows for confirmation and check permission again when they run."
type: read-and-use
product: agentware
---

Step 6 of [Build a Pedro voice assistant](/builds/pedro-voice). Get the tutorial code at `CODE_REPO_URL`.

## Goal

A workflow stores a task for later. A proposed write waits for confirmation, and each scheduled run asks for permission again. An idempotent request can be repeated without creating a second workflow.

## Copyable prompt

Give this to your coding agent from the tutorial repository root.

```text
Goal: extend the voice worker so scheduled jobs survive a restart and
run only after the owner confirms them. Store workflows, reminders and
pending proposals in an owner-only SQLite file, add a two-phase
confirmation command, and a scheduler that claims each due fire so it
runs at most once and asks Kei again on every fire.

Starting point: your Step 05 solution folder
(projects/pedro-voice/steps/05-tool-calls/solution/). Copy it to
projects/pedro-voice/steps/06-workflows/solution/ and build there. If
you skipped Step 05, start from its reference solution instead:
CODE_REPO_URL/projects/pedro-voice/steps/05-tool-calls/solution/README.md

Folder: projects/pedro-voice/steps/06-workflows/solution/ — a uv
project that contains its own copy of the earlier steps' bridge,
protocol and worker packages.

Files to create or change: src/pedro_worker/store.py (SQLite WAL, 0600
in a 0700 dir, O_NOFOLLOW), confirm.py, scheduler.py, protocol v2 in
src/pedro_protocol/events.py (SCHEMA_VERSION 2,
Outcome.NEEDS_CONFIRMATION), config.example.json (state_db and
schedule_tick_s), and new tests. The two GPU config examples from
Step 05 (config.gpu-qwen.example.json and
config.gpu-glm.example.json) and their test cases in
test_worker_model.py are deleted: this step runs the local fixture model only,
and the connector topics bring the examples back. The v1 fixtures
fixtures/agent_result.v1.jsonl and
fixtures/user_utterance.v1.jsonl are deleted, replaced by
fixtures/agent_result.v2.jsonl and fixtures/user_utterance.v2.jsonl,
because the protocol is v2 now. Copied tests and their fakes change
for v2 too (test_protocol.py, worker_fakes.py). Wiring in worker.py,
handlers.py, catalog.py, audit.py, policy.py, probe.py, ratelimit.py,
__init__.py and __main__.py (the confirm CLI and the scheduler)
changes too; change what you need and keep the copied tests passing.

Constraints: an allowed write is held as a pending proposal (p- plus 8
hex digits, 120 s expiry) and answered with needs_confirmation, never
run at once; pedro-worker confirm re-validates, asks Kei again, applies
the write with the pending id as its idempotency key, then deletes the
pending proposal (exit 0 ran, 1 refused, 2 bad config or id); each
scheduler fire is claimed first by a unique key (wf-N@YYYY-MM-DD or
wf-N@once) so it happens at most once; a workflow fire re-authorizes
the inner tool with fixed arguments and a deny skips that run but keeps
the workflow; reminders are delivered to a sink with no Kei call and
their text never appears in the confirmation text, list_workflows
output or the audit; at most 20 active items, checked before Kei and
again at confirm; no network in tests, wall-clock time injected, one
pinned clock shared by worker, confirm command and scheduler so the
demo runs the same on any day.

Acceptance tests, in short — every one needs at least one test:
1. Owner-only modes; workflows and pending proposals survive a
   restart; a create with the same key returns the same id; a
   symlinked file is refused.
2. An allowed write returns needs_confirmation and runs nothing;
   confirm asks Kei a second time and creates exactly one item; a
   second confirm finds nothing.
3. An expired confirmation creates nothing and does not ask Kei; a
   permit revoked before confirm creates nothing.
4. A workflow fires once per day, not for a time before it was
   created, and never twice (two ticks, or a restarted worker on the
   same file).
5. A revoked permit or Kei down at fire time skips the run and keeps
   the workflow; restoring the permit lets the next day run.
6. A reminder is delivered once, without a Kei call, and its text is
   not in the audit.
7. The demo shows a held write, the owner's confirm, a fire denied
   without the email permit, and a fire that runs once the permit
   exists.

Test command, run from the solution folder:
  uv sync --frozen
  uv run --frozen ruff check .
  uv run --frozen ruff format --check .
  uv run --frozen mypy
  uv run --frozen pytest -q
Expected result: every check passes and every acceptance test above is
covered by at least one test. The reference solution scores "All checks
passed!", "64 files already formatted", "Success: no issues found in 63
source files", and "238 passed"
— its numbers, not a target: write the tests your implementation needs;
do not add or remove tests to match a count.

If a check fails, fix it and rerun; if blocked, stop and say why.
```

## Key code

This records the confirmation outcome and returns a result. The audit records the decision and outcome so they can be reviewed without saving the raw arguments.

From `steps/06-workflows/solution/src/pedro_worker/confirm.py`:

```python
        def done(
            outcome: Outcome,
            text: str,
            reason: str,
            *,
            operation: str | None = None,
            digest: str | None = None,
            decision: str = "not_asked",
            rule: str = "",
            policy_ms: int | None = None,
        ) -> ConfirmResult:
            self._audit.record(
                event_entry(
                    session_id=session, subject=subject, operation=operation,
                    args_digest=digest, decision=decision, reason=reason, rule=rule,
                    outcome=outcome.value, policy_ms=policy_ms,
                )
            )  # fmt: skip
            return ConfirmResult(outcome, text)
```

## Check it worked

From `projects/pedro-voice/steps/06-workflows/solution`, install the locked dependencies with `uv sync --frozen`, then run:

```sh
uv run --frozen pytest -q
```

The tutorial records this result:

```text
238 passed
```

## If it fails

| Symptom | What to do |
|---|---|
| A pending request is not confirmed. | Check the pending identifier and confirm the intended request. |
| A scheduled action is denied. | Check the permission decision at the time it fires; creation does not authorize later runs. |

Next: [Summarize email safely](/builds/voice-email).
