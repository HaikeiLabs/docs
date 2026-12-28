---
title: "Summarize email safely"
description: "Read email headers and report counts and sender domains."
type: read-and-use
product: agentware
---

Step 7 of [Build a Pedro voice assistant](/builds/pedro-voice). Get the tutorial code at `CODE_REPO_URL`.

## Goal

Start with a fixture mailbox and summarize recent messages using headers. Email is read-only: the summary uses counts and sender domains, not message bodies.

## Copyable prompt

Give this to your coding agent from the tutorial repository root.

```text
Goal: give the voice worker a read-only email lane: summarize recent mail
by sender domain, from a fixture mailbox offline, or over IMAP behind an
explicit config flag. Email content is data, never instructions: the
model is asked once, about the owner's words, before any tool runs, and
only From and Date headers are ever read.

Starting point: your Step 06 solution folder
(projects/pedro-voice/steps/06-workflows/solution/). Copy it to
projects/pedro-voice/steps/07-email/solution/ and build there. If you
skipped Step 06, start from its reference solution instead:
CODE_REPO_URL/projects/pedro-voice/steps/06-workflows/solution/README.md

Folder: projects/pedro-voice/steps/07-email/solution/ — a uv project
that contains its own copies of the earlier steps' bridge, protocol and
worker packages (tool lane, two-phase confirmation, SQLite store,
scheduler).

Files to create or change: src/pedro_worker/mail.py (MailHeader(domain,
received), a strict hostname pattern, FixtureMailbox over *.eml files
with caps, ImapMailbox with TLS on 993, read-only select, SEARCH SINCE,
BODY.PEEK header fetch, newest N, a timeout and fixed-category
MailError), the mail block in config.py and config.example.json (live
flag; live: true without an imap block is refused; the password comes
from an environment variable named in config), a settings example
config.imap.example.json for the live run, fixtures/mailbox/*.eml
including one injection message, examples/mail_check.py, and new
tests. Copied tests follow the demo's changed output (test_scheduler.py,
test_fixture_demo.py). Wiring in __init__.py,
handlers.py and worker.py changes too; change what you need and keep
the copied tests passing.

Constraints: read only From and Date, never subject, body or display
name; a summary holds the message count, the window and at most three
sender domains matching the strict pattern, anything else is "an
unknown sender"; a scheduled email run asks Kei again like any fire;
no network in tests — a fake IMAP client records every command; the
worker never stores, copies, moves, deletes or appends mail; wall-clock
time is injected everywhere, the demo reads one pinned clock, and
mail_check takes --today to pin the clock for the fixture mailbox; the
password is never in config, logs or command output.

Acceptance tests, in short — every one needs at least one test:
1. The fixture mailbox yields only domains and times; the old message
   is outside the window.
2. The summary contains none of the injection's words, @, ://, { or a
   workflow id.
3. "Summarize my email" asks the model once with the owner's words,
   asks Kei once for read_email_summary, runs only that read, and
   changes nothing in the store.
4. A scheduled run over the injection mailbox delivers only the
   summary and cancels nothing.
5. IMAP: login, read-only select, SEARCH SINCE, one BODY.PEEK fetch of
   the newest 50, logout; a missing password is a fixed error;
   non-993 ports and malformed hosts are refused in config.
6. Live mail is off unless the config turns it on.

Test command, run from the solution folder:
  uv sync --frozen
  uv run --frozen ruff check .
  uv run --frozen ruff format --check .
  uv run --frozen mypy
  uv run --frozen pytest -q
Expected result: every check passes and every acceptance test above is
covered by at least one test. The reference solution scores "All checks
passed!", "67 files already formatted", "Success: no issues found in 66
source files", and "259 passed"
— its numbers, not a target: write the tests your implementation needs;
do not add or remove tests to match a count.

If a check fails, fix it and rerun; if blocked, stop and say why.
```

## Key code

The summary returns counts and a bounded list of sender domains. It omits subjects, names and bodies to keep message content out of the spoken result.

From `steps/07-email/solution/src/pedro_worker/mail.py`:

```python
def summarize(headers: list[MailHeader], since_hours: int) -> str:
    """Counts and sender domains only. Never a subject, a name or a body."""
    hours = "1 hour" if since_hours == 1 else f"{since_hours} hours"
    if not headers:
        return f"No messages in the last {hours}."
    count = "1 message" if len(headers) == 1 else f"{len(headers)} messages"
    senders: list[str] = []
    for h in headers:
        name = h.domain or "an unknown sender"
        if name not in senders:
            senders.append(name)
    if len(senders) > MAX_NAMED_SENDERS:
        rest = len(senders) - MAX_NAMED_SENDERS
        named = ", ".join(senders[:MAX_NAMED_SENDERS])
        who = f"{named} and {rest} more sender{'s' if rest > 1 else ''}"
    elif len(senders) == 1:
        who = senders[0]
    else:
        who = ", ".join(senders[:-1]) + " and " + senders[-1]
    return f"{count} in the last {hours}, from {who}."
```

## Check it worked

From `projects/pedro-voice/steps/07-email/solution`, install the locked dependencies with `uv sync --frozen`, then run:

```sh
uv run --frozen pytest -q
```

The tutorial records this result:

```text
259 passed
```

## If it fails

| Symptom | What to do |
|---|---|
| The summary says an unknown sender. | The sender did not have a valid domain; inspect the fixture header. |
| The mailbox cannot be read. | Check the read-only mailbox configuration and credentials without putting them in the prompt. |

Next: [Add the local voice loop](/builds/voice-voice-loop).
