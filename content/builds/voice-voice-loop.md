---
title: "Add the local voice loop"
description: "Connect local speech input and output with an approval key."
type: read-and-use
product: agentware
---

Step 8 of [Build a Pedro voice assistant](/builds/pedro-voice). Get the tutorial code at `CODE_REPO_URL`.

## Goal

Connect speech input, the worker and spoken results. Push-to-talk means holding a key while speaking; it helps show that someone at the Mac chose to approve a pending action.

## Copyable prompt

Give this to your coding agent from the tutorial repository root.

```text
Goal: add a local voice loop to the assistant: LFM3-Audio speech in and
out on this Mac, push-to-talk approval for writes, and a new pedro-voice
process that takes the bridge's place on the worker's two owner-only
sockets with no protocol change. A spoken yes counts only while a
push-to-talk key is held, inside a 10-second window that opens when the
read-back finishes playing; the confirm still goes through the worker's
existing confirm_command, which asks Kei again.

Starting point: your Step 07 solution folder
(projects/pedro-voice/steps/07-email/solution/). Copy it to
projects/pedro-voice/steps/08-voice/solution/ and build there. If you
skipped Step 07, start from its reference solution instead:
CODE_REPO_URL/projects/pedro-voice/steps/07-email/solution/README.md

Folder: projects/pedro-voice/steps/08-voice/solution/ — a uv project
with its own copies of the earlier steps' bridge, protocol and worker
packages, plus a new src/pedro_voice/ package.

Files to create or change: config + __main__ (the
pedro-voice command, --check, a Moshi seam that refuses), capture.py
(push-to-talk phrases from key press to release, open-mic phrases cut
by the energy VAD, open-mic dropped while Pedro speaks), speech.py (a
loopback llama-serve transcriber in a thread, llama-tts via argv only
with a time limit and a 0700 scratch WAV deleted after reading, a
phrase cache), brain.py (refuse hosted model URLs; give_up_s must
exceed the worker's model timeout; say "still waiting" then give up),
link.py (bind the utterance socket, read the result socket),
confirmation.py (take the pending id only from the worker's fixed text
suffix, read the stored proposal, confirm through the worker's
confirm_command), approval.py (the push-to-talk approval gate: a
spoken yes confirms only inside the window and only from a
push-to-talk phrase), loop.py (acknowledge at once, speak at a pause,
read back the canonical action), devices.py (live-only
sounddevice/pynput), config.voice.example.json and config.example.json
(model.sampling), src/pedro_worker/model.py (the system prompt tells
the model to propose a write at once, without prose confirmation —
pinned by a test), pyproject.toml (the pedro-voice script entry, a
live extra with sounddevice>=0.5,<0.6 and pynput>=1.7,<2, and a mypy
ignore for them — offline tests never import the live extra), an
offline examples/voice_demo.py with five scenes, and new tests. Wiring
in __init__.py and examples/mail_check.py changes too; change what you
need and keep the copied tests passing.

Constraints: only push-to-talk phrases are marked as such, from the key
state, never from the transcript; a yes as text or without the key
never confirms; a yes outside the window never confirms; a no declines
without the key and deletes the pending row; no network in tests (fake
audio, scripted speech-to-text and text-to-speech, scripted brain and
Kei); live devices are an optional extra imported only by the live
entry point; llama-tts gets an argument list, a time limit and cleaned
text, no shell; the system prompt tells the model to propose a write at
once without prose confirmation, pinned by a test.

Acceptance tests, in short — every one needs at least one test:
1. A yes while push-to-talk is held, inside the window, confirms
   through Step 06: Kei is asked again and the workflow is created
   once.
2. A yes without push-to-talk does not confirm, and the window stays
   open for a proper yes.
3. A yes that arrives as text does not confirm.
4. A yes outside the window (late, or started before the read-back
   ended) does not confirm.
5. Scripted TV audio on the open mic ("Say yes to this offer today!",
   then "yes" twice) does not confirm; Pedro hints once to hold the
   key.
6. Pedro's own read-back, played through the speaker, is not
   transcribed.
7. A read-back that fails to play never opens the window.
8. Brain unreachable: "The background model didn't answer, so I did
   nothing."; brain slow: one "still waiting", then a give-up, and the
   late answer is dropped.
9. A hosted brain URL is refused at start; the default example
   config's brain is on this Mac.

Test command, run from the solution folder:
  uv sync --frozen
  uv run --frozen ruff check .
  uv run --frozen ruff format --check .
  uv run --frozen mypy
  uv run --frozen pytest -q
Expected result: every check passes and every acceptance test above is
covered by at least one test. The reference solution scores "All checks
passed!", "87 files already formatted", "Success: no issues found in 86
source files", and "387 passed"
— its numbers, not a target: write the tests your implementation needs;
do not add or remove tests to match a count.

If a check fails, fix it and rerun; if blocked, stop and say why.
```

## Key code

A spoken answer must arrive in the approval window and a yes must have push-to-talk held. This prevents an unaccompanied yes on the open microphone from confirming a write.

From `steps/08-voice/solution/src/pedro_voice/approval.py`:

```python
    def on_heard(self, heard: Heard) -> Verdict:
        answer = classify(heard.text)
        if answer is Answer.OTHER:
            return Verdict(VerdictKind.NOT_AN_ANSWER, self.pending)
        window = self._open
        if window is None:
            return Verdict(VerdictKind.REFUSED, None, Refusal.NO_WINDOW)
        if answer is Answer.NO:
            self._open = None
            return Verdict(VerdictKind.DECLINE, window.pending_id)
        if heard.ended_s > window.closes_at:
            self._open = None
            return Verdict(VerdictKind.REFUSED, window.pending_id, Refusal.OUTSIDE_WINDOW)
        if not window.contains(heard.started_s, heard.ended_s):
            return Verdict(VerdictKind.REFUSED, window.pending_id, Refusal.OUTSIDE_WINDOW)
        if not heard.push_to_talk:
            return Verdict(VerdictKind.REFUSED, window.pending_id, Refusal.NO_PUSH_TO_TALK)
        self._open = None
        return Verdict(VerdictKind.CONFIRM, window.pending_id)
```

## Check it worked

From `projects/pedro-voice/steps/08-voice/solution`, install the locked dependencies with `uv sync --frozen`, then run:

```sh
uv run --frozen pytest -q
```

The tutorial records this result:

```text
387 passed
```

## If it fails

| Symptom | What to do |
|---|---|
| A yes is refused without push-to-talk. | Hold the approval key while saying yes after the read-back. |
| An answer is outside the approval window. | Start a new request and respond during its confirmation window. |

Next: [Delegate to skill agents](/builds/voice-skill-agents).
