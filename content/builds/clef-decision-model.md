---
title: "How can Clef help a Discord moderator?"
description: "Interpret recorded Clef scores for synthetic messages and choose a review threshold."
type: read-and-use
product: agentware
---

Step 0 of [Build a Discord moderator with Clef](/builds/clef-discord-moderator).

## Goal

Give a moderator a way to find a fake giveaway in a busy channel. You'll read three saved answers from Clef and decide which message deserves a closer look. In Steps 0–8 the bot never takes moderation action; Step 9 is a draft that adds limited actions.


## Copyable prompt

Paste into your coding agent from the tutorial repository root:

```text
Review the three synthetic Clef recordings from chapter 0 in CODE_REPO_URL. Explain the scam score
and a 0.85 review threshold, distinguish a score from a verdict, and explain why uncertain results
need human review. Do not use real messages or connect to any service.
```

## Key code

The recorded giveaway has a scam score of `0.988`. Comparing it with `0.85` flags it for review; the score is a signal, not a verdict. The recorded trash-talk severity is `2.20` with confidence `0.20`, so inspect the question and probabilities before drawing a conclusion.

## Check it worked

```sh
python3 -c "print(0.988 >= 0.85)"
```

Expected output: `True`. This checks the threshold comparison, not the model.

## If it fails

If the result is `False`, check the comparison and the two numeric values; rerun the command.
