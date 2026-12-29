---
title: "Build a private moderation review queue"
description: "Store flags and present owner-only review cards with durable decisions."
type: read-and-use
product: agentware
---

Step 4 of [Build a Discord moderator with Clef](/builds/clef-discord-moderator).

## Goal

Give the moderator enough context to decide without hunting through a busy channel. You'll post each flag as a **review card**, a message in private `#mod-review` with the excerpt, the reason it was flagged and buttons for the owner's decision.

**Approve** records that the message needs attention. **Dismiss** records a false alarm. Both decisions survive a restart in a SQLite database. A self-harm card comes first, pings the owner, lists resources for the owner, and has **Handled** / **Not self-harm** buttons.


## Copyable prompt

Paste into your coding agent from the tutorial repository root:

```text
Build Chapter 4 of the Clef moderator tutorial using Python 3.12 and uv. From the repository root,
copy `../tutorials-solutions/projects/clef-moderator/steps/03-bot-skeleton/solution/` into
`projects/clef-moderator/work/04-review-channel/`; do not modify the reference solution.
Add idempotent SQLite flags and decision attempts in src/clef/review/store.py, escaped cards in
cards.py, owner-only persistent buttons and self-harm routing in service.py and bot/review_ui.py.
Use recorded fixtures for a card demo; the demo flags carry a fixed posting time (2026-11-23 12:00
UTC). Do not add moderation calls. Configure owner_user_id and the database path as bot.example.json
shows.
The tests also need these files: `examples/demo_cards.py` (prints the two cards) and
`src/clef/review/demo.py` (demo flags built from recorded results), plus the `--demo-card` flag on
`clef-bot`.
From `../tutorials-solutions/projects/clef-moderator/steps/04-review-channel/solution/`, copy
`tests/`, `fixtures/`, `pyproject.toml`, `uv.lock` and `.python-version`, plus its configuration,
policy, templates and question data where present, into that working folder. Keep the prior
implementation as the starting point; do not copy the new implementation. Use these tests and data
as the interface specification. Use only synthetic data and recorded fixtures; make no live Discord
or model calls, do not add secrets, and keep tests deterministic.
Run `uv run --frozen pytest -q` in the working folder. Expected visible output: 210 passed, 1
skipped (the optional live check). Show the test output. If a check fails, fix it and rerun; if
blocked, stop and say why.
```

## Key code

A click arrives with a user id and a flag id. Follow those two values through the reference solution (`CODE_REPO_URL`). The first check in `src/clef/review/service.py` determines whether this user can record a decision.

```python
def _decide(self, actor_id: int, action: Action, flag_id: int) -> Outcome:
    if actor_id != self.owner_user_id:
        return Outcome.NOT_OWNER
    flag = self.store.get(flag_id)
    if flag is None:
        return Outcome.UNKNOWN_FLAG
    if action not in flag.actions:
        return Outcome.WRONG_ACTION
    return self.store.record_decision(flag_id, actor_id, action, self._clock())

def handle_click(self, actor_id: int, action: Action, flag_id: int) -> ClickResult:
    outcome = self._decide(actor_id, action, flag_id)
    self.store.log_attempt(flag_id, actor_id, action, outcome, self._clock())
    return ClickResult(outcome, self.store.get(flag_id), _REPLIES[outcome])
```

## Check it worked

From the working folder in the prompt, run:

```sh
uv sync --frozen
uv run --frozen pytest -q
```

Expected: `210 passed, 1 skipped` (and an `audioop` warning). The optional live check is skipped.

## If it fails

- **`could not post pending flags: 403 Forbidden` in the log:** The bot can't send or embed in `#mod-review`. Give the bot's role Send Messages and Embed Links in that channel
- **"This interaction failed" after a restart:** `FlagButton` not registered in `setup_hook`, or a card from code with a different id format. Check `setup_hook`; old cards with other ids won't match the template
- **The self-harm card didn't ping you:** `owner_user_id` is wrong. Copy your user id again