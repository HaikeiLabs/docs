---
title: "Queue messages for Clef scoring"
description: "Queue messages durably and score them only in safe model windows."
type: read-and-use
product: agentware
---

Step 5 of [Build a Discord moderator with Clef](/builds/clef-discord-moderator).

## Goal

Keep messages available for review even when your GPU server is busy or the bot restarts. You'll save each waiting message as a job in SQLite. A **scoring window** is a time when the worker may send jobs to Clef.

Watch one job through to the end. If the policy flags it, the moderator gets a card. Otherwise scoring removes the queued text and keeps the ids and scores. A separate cleanup removes flagged text 30 days after the decision.


## Copyable prompt

Paste into your coding agent from the tutorial repository root:

```text
Build Chapter 5 of the Clef moderator tutorial using Python 3.12 and uv. From the repository root,
copy `../tutorials-solutions/projects/clef-moderator/steps/04-review-channel/solution/` into
`projects/clef-moderator/work/05-queue-scoring/`; do not modify the reference solution.
Build a restart-safe SQLite queue in src/clef/scoring/queue.py and scorer.py, with the
scoring-window check in scoring/window.py, and expose clef-score-queue; fail closed on unknown model
windows, recheck before each message, cap retries and jobs, and implement database-only retention in
purge.py. Test using fake router and recorded results. The config gains retention_days and the
scoring settings (interval_s, max_jobs_per_window) as bot.example.json shows.
From `../tutorials-solutions/projects/clef-moderator/steps/05-queue-scoring/solution/`, copy
`tests/`, `fixtures/`, `pyproject.toml`, `uv.lock` and `.python-version`, plus its configuration,
policy, templates and question data where present, into that working folder. Keep the prior
implementation as the starting point; do not copy the new implementation. Use these tests and data
as the interface specification. Use synthetic data and recorded fixtures only. Make no live Discord
or model calls and do not add secrets. The purge deletes database text only; review cards retain
text and the owner must delete the card by hand when the retention period ends.
The tests also need these files: `src/clef/db.py` (the one SQLite file: it takes the schema over
from review/store.py; migration step 2 adds `flags.text_deleted_at`) and `examples/demo_queue.py`
(scores a demo batch offline).
Run `uv run --frozen pytest -q` in the working folder. Expected visible output: 257 passed, 1
skipped. Show the test output. If a check fails, fix it and rerun; if blocked, stop and say why.
```

## Key code

Read `src/clef/scoring/window.py` in the reference solution (`CODE_REPO_URL`) first. It turns the model list into a decision the worker can use before taking the next job.

```python
def check_window(status: ModelStatus, *, model: str = CLEF, declared: bool = False) -> WindowCheck:
    if status.unknown:
        return WindowCheck(False, f"can't tell the state of {', '.join(sorted(status.unknown))}")
    if status.loading:
        return WindowCheck(False, f"{', '.join(sorted(status.loading))} is loading")
    if model in status.loaded:
        return WindowCheck(True, f"{model} is loaded")
    if not status.loaded:
        return WindowCheck(True, "nothing is loaded")
    others = ", ".join(sorted(status.loaded))
    if declared:
        return WindowCheck(True, f"window declared by the owner ({others} is loaded)")
    return WindowCheck(False, f"{others} is loaded and may be in use; waiting")
```

## Check it worked

From the working folder in the prompt, run:

```sh
uv sync --frozen
uv run --frozen pytest -q
```

Expected: `257 passed, 1 skipped` (and an `audioop` warning). The optional live check is skipped.

## If it fails

- **Always `waited: can't tell the state of ...`:** A status other than `loaded`, `unloaded` or `loading`, perhaps after a llama.cpp upgrade. `curl` the model list (owner step 1) and update `fixtures/models/router.json` and the parser together
- **`waited: model list unavailable: ...`:** `CLEF_BASE_URL` wrong, or the server is down. `curl` the URL; the queue is untouched meanwhile
- **Never scores:** Another model is always loaded. Declare a window in a quiet hour: `clef-score-queue --window` (or cron it)