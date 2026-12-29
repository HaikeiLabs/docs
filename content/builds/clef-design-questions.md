---
title: "How do you design moderation questions?"
description: "Write category questions and route uncertain scores to a human reviewer."
type: read-and-use
product: agentware
---

Step 2 of [Build a Discord moderator with Clef](/builds/clef-discord-moderator).

## Goal

A gaming channel shouldn't fill the moderator's queue every time one player teases another. You'll write questions that distinguish banter from harassment, then decide which scores deserve a person's attention.

A **policy** is the set of rules your Python code applies to the answers. A **threshold** is the lowest score that meets a rule. A **label** records what you expected a message to count as before you scored it. You'll use these files to compare the rules with those expectations:

- `questions/v2.json`: one question per category, with wording that says what does **not** count;
- `policy/v2.json`: thresholds, a "needs a human look" band for close scores, and a much lower bar for self-harm;
- `policy.py`: a decision that can only **log**, **post to the review channel**, or **post and ping the owner**;
- a synthetic labelled message set, and `clef-score-set` to score it against a real Clef.


## Copyable prompt

Paste into your coding agent from the tutorial repository root:

```text
Build Chapter 2 of the Clef moderator tutorial using Python 3.12 and uv. From the repository root,
copy `../tutorials-solutions/projects/clef-moderator/steps/01-talk-to-clef/solution/` into
`projects/clef-moderator/work/02-design-questions/`; do not modify the reference solution.
Add a synthetic labelled JSONL dataset, category questions and topic context, strict thresholds
including self-harm routing, and bounded batch scoring. Use questions/v2.json, policy/v2.json,
fixtures/messageset/v1.jsonl, and src/clef/messageset.py, policy.py and scoreset.py; verify recorded
results. The labels are the six category questions plus off_topic. clef-ask uses questions/v2.json
and a default channel topic, with short label names (client.py accepts v1 and v2 question sets);
score_set polls its warm-up at the retry policy's poll_s.
The tests also need this file: `src/clef/state.py` (turn a message and its channel topic into Clef's
`state` text).
Use only synthetic data and recorded fixtures. Make no live Discord or model calls, do not add
secrets, and keep tests deterministic. Use the reference solution in
`../tutorials-solutions/projects/clef-moderator/steps/02-design-questions/solution/` as the
specification for tests, configuration and fixtures; copy its tests and fixture files into the
working folder without copying its implementation.
Run `uv run --frozen pytest -q` in the working folder. Expected visible output: 125 passed, 1
skipped (the optional live check). Show the test output. If a check fails, fix it and rerun; if
blocked, stop and say why.
```

## Key code

Follow one answer through the reference policy (`CODE_REPO_URL`). It collects the flags that meet a threshold, then chooses where to send the message. Multiple flags on one message still produce one decision.

```python
from pathlib import Path
from clef.client import load_questions
from clef.http import ClefClient
from clef.policy import decide, load_policy
from clef.state import format_state

questions = load_questions(Path("questions/v2.json"))
policy = load_policy(Path("policy/v2.json"))
policy.check_against(questions)

state = format_state("lol you got absolutely destroyed in that match, uninstall bro",
                     "gaming: match results, clips and banter between players")
decision = decide(ClefClient.from_env().ask(state, questions), policy)
decision.route        # Route.LOG_ONLY, Route.REVIEW or Route.OWNER_PING
decision.flags        # (Flag(category, band, value), ...) most urgent first
```

## Check it worked

From the working folder in the prompt, run:

```sh
uv run --frozen pytest -q
```

Expected: `125 passed, 1 skipped`. The optional live check is skipped.

## If it fails

- **`spam: needs a noul question 'spam'`:** Scoring with `questions/v1.json`, which lacks the categories. Add `--no-policy-check` to compare v1 on purpose
- **`results/v2.jsonl exists; pass --force to replace it`:** A previous run's file. Choose another `--out`, or `--force`
- **`stopped after 3 failures in a row`:** The server is down, Clef isn't configured, or a question is refused. Run `clef-ask "hello"` first; check `GET <base>/v1/models` lists `clef`
Next: [Build a Discord bot skeleton](/builds/clef-bot-skeleton).
