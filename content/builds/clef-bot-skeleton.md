---
title: "Build a Discord bot skeleton"
description: "Build a Discord intake skeleton with narrow permissions and a bounded queue."
type: read-and-use
product: agentware
---

Step 3 of [Build a Discord moderator with Clef](/builds/clef-discord-moderator).

## Goal

Collect just the messages a moderator wants reviewed. You'll build the part of the bot that receives new messages from Discord, checks the server and channel, and puts eligible messages in a temporary queue with their channel topic. In this step the queue lives in memory, so restarting clears it.


## Copyable prompt

Paste into your coding agent from the tutorial repository root:

```text
Build Chapter 3 of the Clef moderator tutorial using Python 3.12 and uv. From the repository root,
copy `../tutorials-solutions/projects/clef-moderator/steps/02-design-questions/solution/` into
`projects/clef-moderator/work/03-bot-skeleton/`; do not modify the reference solution.
Add redacted environment-token handling, strict configuration, intake filtering, a bounded queue,
and minimal Discord intents and permissions in src/clef/bot/. Cover configuration, invite checks and
fake Discord in tests.
The tests also need these files: `src/clef/bot/__main__.py` (the `clef-bot` command that runs the
moderator bot on a test server) and `src/clef/bot/gateway.py` (the discord.py side: intents,
permissions, and turning a message into ours).
From `../tutorials-solutions/projects/clef-moderator/steps/03-bot-skeleton/solution/`, copy
`tests/`, `fixtures/`, `pyproject.toml`, `uv.lock` and `.python-version`, plus its configuration,
policy, templates and question data where present, into that working folder. Keep the prior
implementation as the starting point; do not copy the new implementation. Use these tests and data
as the interface specification. Use only synthetic data and recorded fixtures; make no live Discord
or model calls, do not add secrets, and keep tests deterministic.
Run `uv run --frozen pytest -q` in the working folder. Expected visible output: 176 passed, 1
skipped (the optional live check). Show the test output. If a check fails, fix it and rerun; if
blocked, stop and say why.
```

## Key code

Start at the connection in the reference solution (`CODE_REPO_URL`). The gateway settings select what Discord will deliver. The intake function then decides which of those messages to keep. discord.py is the only new runtime dependency.

The narrow intents and the permissions, from `src/clef/bot/gateway.py`:

```python
def make_intents() -> discord.Intents:
    """Only what the bot needs. Message Content is privileged: enable it in the portal."""
    intents = discord.Intents.none()
    intents.guilds = True
    intents.guild_messages = True
    intents.message_content = True
    return intents


INVITE_PERMISSIONS = discord.Permissions(
    view_channel=True,
    read_message_history=True,
    send_messages=True,  # the review channel only (step 4)
    embed_links=True,  # flag cards are embeds (step 4)
)
```

## Check it worked

From the working folder in the prompt, run:

```sh
uv sync --frozen
uv run --frozen pytest -q
```

Expected: `176 passed, 1 skipped` (and an `audioop` warning). The optional live check is skipped.

## If it fails

- **`clef-bot: set DISCORD_BOT_TOKEN in your shell`:** No token in this shell. `read -rs DISCORD_BOT_TOKEN && export DISCORD_BOT_TOKEN`
- **`DISCORD_BOT_TOKEN holds whitespace`:** The paste picked up a space or newline. Paste the token alone
- **Refuses to start because the token is in the config file:** The token value was pasted into `bot.json`. Remove it from the file **and reset the token** in the portal: assume it leaked