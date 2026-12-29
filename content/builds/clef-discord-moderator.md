---
title: Build a Discord moderator with Clef
description: Build a Discord moderation queue with Clef, human review, privacy safeguards, and optional limited actions.
type: read-and-use
product: agentware
draft: true
parts:
  - clef-decision-model
  - clef-score-a-message
  - clef-design-questions
  - clef-bot-skeleton
  - clef-review-channel
  - clef-queue-scoring
  - clef-measure-scores
  - clef-safety
  - clef-live-with-care
  - clef-limited-actions
---

## What you'll build

A Python bot scores synthetic messages, queues possible issues, and shows the owner a private review card. In steps 0–8, a person makes every moderation decision. The optional final step adds warnings and capped timeouts, subject to Kei authorization and owner undo.

The bot has been tested offline with recorded model answers and fake services, and on a separate Discord test server with synthetic messages. One veiled threat was missed; some undo and restart scenarios remain unverified.

## What is a decision model?

A chat model generates text; a decision model scores answers to questions you supply. Clef returns scores your code can compare with thresholds to decide which messages need review.

## Time and what you need

Work through the steps at your own pace. You need Python 3.12, [uv](https://docs.astral.sh/uv/getting-started/installation/), a coding agent, and the tutorial and reference solutions at `CODE_REPO_URL`. Install Python with `uv python install 3.12`. The prompts assume the tutorial checkout and solutions checkout are siblings named `tutorials` and `tutorials-solutions`; run them from the tutorial repository root. Offline checks use synthetic data and recorded answers; the first run may download dependencies.

For a live experiment, use your own model server, credentials, Discord bot token, and separate test server with test accounts. Step 9 also needs your own Kei configuration. Keep secrets out of the repository.

## Privacy rules

Use only made-up messages in examples and tests. Before the bot reads a real channel, tell its members in the server rules that a bot reviews messages, who decides, any enabled actions, and the retention policy. Check Discord's current Developer Policy before deployment.

Unflagged text is deleted after scoring; flagged text is kept until a decision and for 30 days afterward. The purge deletes database text only: the owner must delete the Discord review card by hand when its retention period ends. Message text goes from Discord to your machine and your own model server; do not send it to a hosted API or train on members' messages.

## Steps

0. [How can Clef help a Discord moderator?](/builds/clef-decision-model)
1. [How do you ask Clef to score a message?](/builds/clef-score-a-message)
2. [How do you design moderation questions?](/builds/clef-design-questions)
3. [Build a Discord bot skeleton](/builds/clef-bot-skeleton)
4. [Build a private moderation review queue](/builds/clef-review-channel)
5. [Queue messages for Clef scoring](/builds/clef-queue-scoring)
6. [Measure moderation scores](/builds/clef-measure-scores)
7. [Route possible self-harm for review](/builds/clef-safety)
8. [Run a moderation bot with care](/builds/clef-live-with-care)
9. [Let a moderation bot act carefully](/builds/clef-limited-actions)

## What it will never do

Steps 0–8 do not delete messages, time out, kick or ban members, send DMs, or reply in public channels. Step 9 can issue a warning reply or a timeout of at most 24 hours; it still never deletes, kicks, bans, changes roles, or sends DMs, and never acts on a possible self-harm message. The tutorial does not include real Discord messages, tokens, or server addresses.
