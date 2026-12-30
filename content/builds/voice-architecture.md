---
title: "Design a local voice assistant"
description: "Draw the voice and background paths and identify their trust boundaries."
type: read-and-use
product: agentware
---

Step 1 of [Build a Pedro voice assistant](/builds/pedro-voice). Get the tutorial code at `CODE_REPO_URL`.

## Goal

Draw the path from speech to a reply and the separate path for slower requests. Identify where untrusted input crosses a boundary and who decides whether an action can run.

## Copyable prompt

Give this to your coding agent from the repository root.

```text
Goal: write a one-page architecture and threat-model document for a
full-duplex voice assistant on a Mac, saved as
projects/pedro-voice/steps/01-architecture/DESIGN-NOTES.md.

Starting point: this is the first step, so there is no earlier folder
to copy. Read this project's README.md (architecture table and status
labels) and the "System overview" of
https://thinkingmachines.ai/blog/interaction-models/.

Folder: projects/pedro-voice/steps/01-architecture/ — the document is
the one file you create.

Files to create or change: DESIGN-NOTES.md only.

Constraints: no code in this step; the document must cover all seven
sections (two loops, component inventory, trust boundaries, data
classification, outbound connections, closed catalog, status labels);
name the four untrusted inputs (Moshi's text, the user transcript, the
background model's output, email content) and mark the local callers
too — anything on the Mac, a web page in a browser included, may try
your ports and sockets; no real hostnames or
private-network names — use placeholders such as
inference.private.example; documented is not verified, so label every
claim Implemented, Planned, Unverified, or Blocked. No live calls, no
model downloads, no microphone use.

Acceptance tests, in short — the finished document must let the reader
answer yes to every one:
1. The fast loop keeps running at 80 ms per frame even if the worker,
   the background model and the network are all down.
2. Every listener is bound to loopback or an owner-only Unix socket.
3. All four untrusted inputs are named, each with the boundary that
   stops it from authorizing an action, and the local callers are
   marked (a browser page can reach loopback).
4. Every outbound connection is listed, with a reason and whether it
   can be turned off.
5. Credentials stay out of prompts, model context, logs and Git.
6. It says what the interaction model server writes to disk, and where.
7. Every action passes a deterministic check the model cannot override.
8. A scheduled run is re-authorized when it fires, not only when it
   was created.
9. Every claim is labelled Implemented, Planned, Unverified, or
   Blocked.

Expected result: a one-page document that answers yes to every
acceptance test above. There is no test suite for a document: the
reader checks it against the nine questions.

If a check fails, fix it and rerun; if blocked, stop and say why.
```

## Architecture

The fast loop forwards speech without waiting for slower work. The slow loop handles speech-to-text, requests and permission checks; bounded queues keep a slow reader from holding up the audio path.

From `steps/01-architecture/solution/README.md`:

| Loop | Pace | Components | What it may wait on |
|---|---|---|---|
| **Fast** | One Moshi step every 80 ms | Client, `pedro_bridge`, `moshi-backend` | Nothing in the slow loop |
| **Slow** | Seconds to hours | STT, `pedro_worker`, Qwen on `llama-server`, `kei-proxy`, workflow store, email reader, LFM3-Audio | Each other, with timeouts |

## Check it worked

There is no command or automated output for this design step. Read the document against the nine acceptance questions in the prompt; the expected result is a yes to each question.

## If it fails

| Symptom | What to do |
|---|---|
| The fast loop waits for the worker. | Separate the paths and show how a full queue is handled. |
| A scheduled run is authorized only when created. | Add a permission check when it fires. |

Next: [Build the audio bridge](/builds/voice-bridge).
