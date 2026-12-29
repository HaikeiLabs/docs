---
title: "How do you ask Clef to score a message?"
description: "Build a typed Python client that validates Clef questions and recorded answers."
type: read-and-use
product: agentware
---

Step 1 of [Build a Discord moderator with Clef](/builds/clef-discord-moderator).

## Goal

Before a moderator can review a giveaway, your Python code needs to know what Clef meant by its score. You'll build a **client**, the small piece of Python that sends a message and questions to `POST /v1/systemone`, checks the reply and returns typed answers.

Start with one question of each type and three saved replies. At the end, `uv run --frozen pytest -q` passes, and with a Clef server you can run:

```bash
CLEF_BASE_URL="http://YOUR_LLAMA_SERVER:8000" uv run --frozen clef-ask "some synthetic message"
```


## Copyable prompt

Paste into your coding agent from the tutorial repository root:

```text
Build Chapter 1 of the Clef moderator tutorial using Python 3.12 and uv. Chapter 0 is conceptual and
has no code solution. Work in `projects/clef-moderator/work/01-talk-to-clef` from the repository
root; start with an empty folder and copy `pyproject.toml`, `uv.lock`, `.python-version`, `tests/`,
`fixtures/` and `questions/` from
`../tutorials-solutions/projects/clef-moderator/steps/01-talk-to-clef/solution/`.
The tests also need these files: `src/clef/__main__.py` (the `clef-ask` command: score one synthetic
message and print the answers) and `src/clef/retry.py` (detect a model swap on the shared server,
wait and retry with backoff).
Build typed question and response schemas, strict validation, safe base URL and bounded HTTP
timeouts in src/clef/client.py and src/clef/http.py. Support the three question types, a clef-ask
CLI, and fixture/fake-server tests.
Use only synthetic data and recorded fixtures. Make no live Discord or model calls, do not add
secrets, and keep tests deterministic. Use the chapter reference solution on the `solutions` branch
as the specification for tests, configuration and fixtures; copy its tests and fixture files into
the working folder without copying its implementation.
Run `uv run --frozen pytest -q` in the working folder. Expected visible output: 60 passed, 1 skipped
(the optional live check). Show the test output. If a check fails, fix it and rerun; if blocked,
stop and say why.
```

## Key code

Start with the question file in the reference solution (`CODE_REPO_URL`). `load_questions` checks its contents. `ClefClient.from_env()` reads the address of your GPU server. `ask` sends the giveaway and returns an object whose `scam` answer has a numeric `p_true` field. `clef-ask` also retries through a model swap: when the shared server unloads Clef for another model, it waits for the server to be idle again and retries the same request with backoff, capped at five tries.

```python
from pathlib import Path
from clef.client import load_questions
from clef.http import ClefClient

questions = load_questions(Path("questions/v1.json"))
client = ClefClient.from_env()                   # reads CLEF_BASE_URL
response = client.ask("FREE NITRO!! claim at disc0rd-gift.example/claim before it expires", questions)
response.answers["scam"].p_true                  # 0.988 in the recording
```

## Check it worked

From the working folder in the prompt, run:

```sh
uv run --frozen pytest -q
```

Expected: `60 passed, 1 skipped`. The optional live check is skipped.

## If it fails

- **`ModuleNotFoundError: No module named 'clef'`:** The package was installed before `src/clef` existed. `uv sync --frozen --reinstall-package clef-moderator-ch01`
- **`QuestionError: topic: "instructions" must be a non-empty string`:** A question in your file has no instructions. Add an `instructions` sentence to that question
- **`ClefHTTPError: Clef returned HTTP 400: questions.<id>: ...`:** The server refused a question the client allowed. Read the message; add the rule to `_parse_question` with a test

