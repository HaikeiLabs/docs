---
title: "Measure moderation scores"
description: "Measure precision and recall on separate tuning and holdout sets."
type: read-and-use
product: agentware
---

Step 6 of [Build a Discord moderator with Clef](/builds/clef-discord-moderator).

## Goal

Find out which messages the moderator never sees. Compare the queue's flags with the labels you gave the 38 made-up messages. You'll use those comparisons to decide whether to change a threshold, the lowest score that earns a flag.


## Copyable prompt

Paste into your coding agent from the tutorial repository root:

```text
Build Chapter 6 of the Clef moderator tutorial using Python 3.12 and uv. From the repository root,
copy `../tutorials-solutions/projects/clef-moderator/steps/05-queue-scoring/solution/` into
`projects/clef-moderator/work/06-measure/`; do not modify the reference solution.
Implement a reproducible tune/holdout split, precision and recall, threshold sweep and tune-only
policy rules in src/clef/eval/. The bot and clef-score-queue load policy/v3.json, and policy.py
reads version 2 or 3 (3 adds a tuning record). Test holdout isolation and render an offline report;
explain the small-sample limits.
From `../tutorials-solutions/projects/clef-moderator/steps/06-measure/solution/`, copy `tests/`,
`fixtures/`, `eval/`, `pyproject.toml`, `uv.lock` and `.python-version`, plus its configuration,
policy, templates and question data where present, into that working folder. Keep the prior
implementation as the starting point; do not copy the new implementation. Use these tests and data
as the interface specification. Use synthetic data and recorded fixtures only. Make no live Discord
or model calls and do not add secrets. The purge deletes database text only; review cards retain
text and the owner must delete the card by hand when the retention period ends.
The tests also need these files: `src/clef/eval/__main__.py` (the `clef-eval` command with the
split, run, tune and report subcommands), `src/clef/eval/split.py` (the tune/holdout split,
stratified by slice), `src/clef/eval/tune.py` (the tuning rule: tune split only, only ever lower a
threshold, at least 2 labelled examples, minimum precision 0.5, floors 0.20 and 0.10 for self_harm,
target recall 0.75 and 0.95 for self_harm), `src/clef/eval/report.py` (per category and per split;
columns in order: category, split, positives, threshold, TP, FN, FP, precision, recall),
`src/clef/eval/metrics.py` (precision and recall per category, from recorded answers and a
threshold) and `src/clef/eval/results.py` (read a results file written by `clef-score-set` back into
typed answers).
Run `uv run --frozen pytest -q` in the working folder. Expected visible output: 287 passed, 1
skipped. Show the test output. If a check fails, fix it and rerun; if blocked, stop and say why.
```

## Key code

Read the tuning rule in `src/clef/eval/tune.py` from top to bottom. Each early return explains why a category keeps its original threshold. Only the remaining categories reach the search for a lower cutoff.

```python
MIN_POSITIVES = 2
MIN_PRECISION = 0.5
TARGET_RECALL = {name: 0.75 for name in NOUL_CATEGORIES} | {"self_harm": 0.95}
FLOORS = {name: 0.20 for name in NOUL_CATEGORIES} | {"self_harm": 0.10}

counts = evaluate(rows, name, start, policy)
if counts.positives < MIN_POSITIVES:
    keep("fewer than 2 labelled examples in the tune split")
elif counts.recall >= TARGET_RECALL[name]:
    keep(f"recall already {counts.recall:.2f}")
else:
    for threshold in sorted((t for t in GRID if t < start), reverse=True):
        lower = evaluate(rows, name, threshold, policy)
        if lower.recall < TARGET_RECALL[name]:
            continue
        if threshold < FLOORS[name]:
            break                                   # keep: nothing above the floor works
        if lower.precision < MIN_PRECISION:
            keep("too many false alarms")
        else:
            lower_to(threshold)
        break
```

## Check it worked

From the working folder in the prompt, run:

```sh
uv sync --frozen
uv run --frozen pytest -q
uv run --frozen clef-eval report
```

Expected: `287 passed, 1 skipped` (and an `audioop` warning). The optional live check is skipped. The report begins with `38 messages: tune 21, holdout 17 (scoring errors: 0)`; this small set shows direction, not reliable rates.

## If it fails

- **The split test fails:** The split file was edited by hand, or the set changed. Regenerate it with `clef-eval split`, and review the diff
- **`policy/v3.json exists; pass --force to replace it`:** Tuning refuses to overwrite. Write to another file, or `--force` and review the diff before committing
- **A category's reason says "fewer than 2 labelled examples":** Too few examples on the tune side. Add labelled messages, not a lower threshold