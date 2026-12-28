---
title: "Run a moderation bot with care"
description: "Require disclosure, check retention, and inspect moderation drift."
type: read-and-use
product: agentware
---

Step 8 of [Build a Discord moderator with Clef](/builds/clef-discord-moderator).

## Goal

Before you watch a real channel, give its members a plain account of who reviews their messages and how long you keep the text. You'll build three checks. The first guards intake, the second finds overdue text, and the third shows whether the moderator still finds the flags useful.


## Copyable prompt

Paste into your coding agent from the tutorial repository root:

```text
Build Chapter 8 of the Clef moderator tutorial using Python 3.12 and uv. From the repository root,
copy `../tutorials-solutions/projects/clef-moderator/steps/07-safety/solution/` into
`projects/clef-moderator/work/08-live-with-care/`; do not modify the reference solution.
Implement disclosure and channel/date gating in src/clef/care/disclosure.py (clef-disclosure prints
the text to post in the server rules; the bot reads no channel without a recorded date, kept under
the disclosures field in bot.json), database retention checks and purge records in
src/clef/care/retention.py (clef-purge --check prints the audit), plus weekly drift calculations and
warnings in src/clef/care/drift.py (clef-drift). The drift report warns when a category's approve
rate drops by 0.20 between weeks with at least 5 decisions in each, and when a category has at least
5 near misses (scores within 0.10 under a cut) making up at least 0.20 of the unflagged messages.
Use synthetic decision logs and offline tests.
From `../tutorials-solutions/projects/clef-moderator/steps/08-live-with-care/solution/`, copy
`tests/`, `fixtures/`, `pyproject.toml`, `uv.lock` and `.python-version`, plus its configuration,
policy, templates and question data where present, into that working folder. Keep the prior
implementation as the starting point; do not copy the new implementation. Use these tests and data
as the interface specification. Use synthetic data and recorded fixtures only. Make no live Discord
or model calls and do not add secrets. The purge deletes database text only; review cards retain
text and the owner must delete the card by hand when the retention period ends.
Run `uv run --frozen pytest -q` in the working folder. Expected visible output: 347 passed, 1
skipped. Show the test output. If a check fails, fix it and rerun; if blocked, stop and say why.
```

## Key code

Start with the notice the moderator will post. The reference solution fills the placeholders from the config so the notice names the watched channels and gives the configured retention period.

```markdown
**About the moderation helper bot in $channels**

- A bot reviews messages posted in $channels and flags some of them to a moderator in a private channel.
- A person makes every decision. The bot never deletes, times out, kicks or bans anyone, and it never messages you.
- If a message suggests someone may be at risk of harming themselves, the server owner is told quickly, so a person can decide how to reach out.
- What is kept: for a flagged message, its text is kept until a moderator decides, plus $retention_days days; then the purge deletes the text from the database only. The Discord review card keeps the text; the owner must delete that card by hand when the retention period ends. For every other message, only ids and scores are kept, never the text.
- Message text goes only to the server owner's own computer and model server. It is not sent to any outside service, and it is not used to train a model.
- Questions or concerns: message a moderator.
```

## Check it worked

From the working folder in the prompt, run:

```sh
uv sync --frozen
uv run --frozen pytest -q
```

Expected: `347 passed, 1 skipped` (and an `audioop` warning). The optional live check is skipped.

## If it fails

- **The bot reads nothing in a channel:** No disclosure date for it, or the messages are older than the date. Post the disclosure, record the date, check with `--check`
- **`NOT disclosed: the bot will not read it`:** The channel has no entry under `disclosures`. Post the text from `clef-disclosure`, then add the date
- **`clef-purge --check` exits 1:** Text kept past the rule: the bot wasn't running for its daily purge, or a job waited more than 30 days. Run `clef-purge`, then `--check` again