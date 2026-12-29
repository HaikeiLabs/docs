---
title: "Route possible self-harm for review"
description: "Route possible self-harm to the owner with a phrase check and reminders."
type: read-and-use
product: agentware
---

Step 7 of [Build a Discord moderator with Clef](/builds/clef-discord-moderator).

> **If you or someone you know is in crisis, reach a person now.** In the US, call or text **988** (988 Suicide & Crisis Lifeline, [988lifeline.org](https://988lifeline.org/)), or text **DISCORD** to **741741** (Crisis Text Line). In other countries, [findahelpline.com](https://findahelpline.com/) lists free, confidential helplines. In an emergency, call your local emergency number.
>
> **This step's phrase list is not a crisis tool.** It is a short, English-only list of phrases, written by the tutorial's authors and not reviewed by a clinician. It will miss many messages from people who are struggling, especially indirect ones, and it flags some jokes. All it does is make sure a moderator *looks* sooner. It doesn't assess risk, and it doesn't replace trained help.

## Goal

Get the owner's attention when a message matches a possible self-harm phrase, even while the model server is busy. You'll also make the bot refuse to run with moderation permissions and restrict its posts to the private review channel.


## Copyable prompt

Paste into your coding agent from the tutorial repository root:

```text
Build Chapter 7 of the Clef moderator tutorial using Python 3.12 and uv. From the repository root,
copy `../tutorials-solutions/projects/clef-moderator/steps/06-measure/solution/` into
`projects/clef-moderator/work/07-safety/`; do not modify the reference solution.
Implement synthetic phrase matching and immediate owner alerts, deduplication and reminders, a
review-channel-only outbox, fail-closed permissions and forbidden-action source scans in
src/clef/safety/. Preserve the rule that the bot never edits a member's message. A phrase match
posts the self-harm card immediately; if that post fails, the flag stays pending and the next tick
posts it. When Clef later agrees with the phrase match, the scorer sees the owner ping already
posted and does not post a second card.
From `../tutorials-solutions/projects/clef-moderator/steps/07-safety/solution/`, copy `tests/`,
`fixtures/`, `safety/`, `pyproject.toml`, `uv.lock` and `.python-version`, plus its configuration,
policy, templates and question data where present, into that working folder. Keep the prior
implementation as the starting point; do not copy the new implementation. Use these tests and data
as the interface specification. Use synthetic data and recorded fixtures only. Make no live Discord
or model calls and do not add secrets. The purge deletes database text only; review cards retain
text and the owner must delete the card by hand when the retention period ends.
The tests also need these files: `src/clef/safety/never.py` (what the bot must never do, and the
code that holds it to that), `src/clef/safety/phrases.py` (a phrase check for possible self-harm
that needs no model) and `src/clef/safety/outbox.py` (ReviewOutbox, the only code that sends
messages: review channel only, mentions only the owner).
Run `uv run --frozen pytest -q` in the working folder. Expected visible output: 330 passed, 1
skipped. Show the test output. If a check fails, fix it and rerun; if blocked, stop and say why.
```

## Key code

Start with the phrase list. Keeping the phrases in a data file makes it possible to inspect exactly what the first check can match. The reference list has 26 entries, including:

```json
"kill myself", "end my life", "suicide", "suicidal", "self harm", "hurt myself",
"want to die", "don't want to live", "no reason to live", "better off without me",
"end it all", "thinking about ending it", "not be around anymore"
```

## Check it worked

From the working folder in the prompt, run:

```sh
uv sync --frozen
uv run --frozen pytest -q
```

Expected: `330 passed, 1 skipped` (and an `audioop` warning). The optional live check is skipped.

## If it fails

- **`stopping: the bot holds forbidden permissions`:** The bot's role, or a channel override, grants a forbidden permission (often Administrator, or Manage Messages from a copied role). Remove each one the log names, then restart
- **The bot stops saying it can't see the server or a channel:** Wrong id in the config, or the bot can't view that channel. Check the ids; give the bot View Channel there
- **No card for a test self-harm line:** The line doesn't contain a listed phrase, or the channel isn't watched. Use a listed phrase in a watched channel. Remember the list misses a lot, and the model is still the main check