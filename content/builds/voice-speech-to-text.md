---
title: "Turn audio into words"
description: "Split copied audio into phrases for local speech-to-text."
type: read-and-use
product: agentware
---

Step 4 of [Build a Pedro voice assistant](/builds/pedro-voice). Get the tutorial code at `CODE_REPO_URL`.

## Goal

The bridge separates copied microphone audio into phrases. The speech-to-text path runs separately so a slow transcription does not stop audio forwarding.

## Copyable prompt

Give this to your coding agent from the tutorial repository root.

```text
Goal: replace the scripted transcript with a speech-to-text option for
the bridge: decode the copy of the microphone audio (Ogg/Opus pages),
cut it into phrases with an energy VAD, and send each phrase to
LFM3-Audio-2B on loopback, returning the recognized words in the
UserUtterance format the worker already understands.

Starting point: your Step 03 solution folder
(projects/pedro-voice/steps/03-agents/solution/). Copy it to
projects/pedro-voice/steps/04-live-stt/solution/ and build there. If
you skipped Step 03, start from its reference solution instead:
CODE_REPO_URL/projects/pedro-voice/steps/03-agents/solution/README.md

Folder: projects/pedro-voice/steps/04-live-stt/solution/ — the Step 03
uv project with the speech-to-text seam added to the bridge.

Files to create or change: src/pedro_bridge/vad.py (an energy VAD:
20 ms frames, threshold_dbfs -45, silence_gap_ms 700, max_utterance_ms
15000, min_speech_ms 200), src/pedro_bridge/asr.py (a loopback
transcription client for POST /v1/audio/transcriptions: multipart file
(WAV, 16 kHz mono 16-bit) and model, a 10 s default timeout and at
most 60, a 64 KiB response cap, follow_redirects=False, fixed error
categories), src/pedro_protocol/events.py (the UserUtterance source
enum gains lfm3_audio), src/pedro_bridge/stt.py (the seam becomes two
stages: push returns a list of work and transcribe is a separate step;
the fixture engine follows), src/pedro_bridge/proxy.py (decode and
cut, then transcribe), counters.py (new stt counters), the
speech-to-text settings in config.py and __main__.py (--stt
none|fixture|lfm, default none; lfm replaces Step 03's kyutai and
whisper placeholders; --stt-url defaulting to the local speech server on port 8080, loopback
only, lfm only; --stt-model default lfm3-audio-2b; --segment-queue 4,
the phrase queue a phrase that cannot be queued is dropped and
counted), pyproject.toml (pin sphn>=0.2.1,<0.3 and numpy>=2,<3 — sphn
is the decoder Kyutai's own client uses; give sphn a mypy override
with ignore_missing_imports = true: it ships a .pyi without a
py.typed marker and its stubs are older than its API), and new
tests/test_live_stt.py with tests/asr_fakes.py (tones and silence,
never personal audio) and examples/live_stt_demo.py. Copied tests
change shape: test_units.py and test_bridge.py follow the two-stage
seam, and test_binary.py's unsafe-argument cases follow the new --stt
choices. Wiring in __init__.py changes too; change what you need and
keep the copied tests passing.

Constraints: transcripts are untrusted and never logged; speech-to-text
runs off the forwarding path — a phrase that cannot be queued in the
bounded transcription queue is dropped and counted, and the audio path
never waits; only the user's track is transcribed (Moshi's voice goes
to the client and nowhere else); counters only — no transcript, audio
or response body in logs, counters or test fixtures; no network in
tests (a fake transcription server on loopback); pin the decoder in
the lockfile and check its installed API (its type stubs may not
match).

Acceptance tests, in short — every one needs at least one test:
1. Tone, silence, tone, silence becomes exactly two phrases with the
   expected timings.
2. The request is multipart with file (16 kHz mono 16-bit WAV,
   audio/wav) and model, to /v1/audio/transcriptions.
3. Non-loopback hosts, https, credentials, paths and queries in
   --stt-url are refused, and the binary exits 2.
4. A slow server times out; an oversized reply is refused; a redirect
   is not followed; a bad reply fails with a category.
5. Through the bridge, two user phrases become two UserUtterances with
   source "lfm3_audio"; Moshi's audio sends nothing to the server; the
   canary text is not in the logs or counters.
6. A transcription server slower than speech drops phrases and counts
   them, and audio forwarding still keeps up.
7. Audio that does not decode turns speech-to-text off for that
   session, and audio keeps flowing.

Test command, run from the solution folder:
  uv sync --frozen
  uv run --frozen ruff check .
  uv run --frozen ruff format --check .
  uv run --frozen mypy
  uv run --frozen pytest -q
Expected result: every check passes and every acceptance test above is
covered by at least one test. The reference solution scores "126 passed", "40 files already formatted", "Success: no issues found in 39 source files"
— its numbers, not a target: write the tests your implementation needs;
do not add or remove tests to match a count.

If a check fails, fix it and rerun; if blocked, stop and say why.
```

## Key code

This collects incomplete samples until a whole frame is available, then passes each frame to the phrase detector. Keeping the remainder prevents samples from being lost at chunk boundaries.

From `steps/04-live-stt/solution/src/pedro_bridge/vad.py`:

```python
    def feed(self, pcm: Pcm) -> list[Segment]:
        data = np.concatenate((self._carry, pcm.astype(np.float32, copy=False)))
        whole = len(data) - len(data) % FRAME_SAMPLES
        self._carry = data[whole:].copy()
        out: list[Segment] = []
        for start in range(0, whole, FRAME_SAMPLES):
            segment = self._frame(data[start : start + FRAME_SAMPLES])
            if segment is not None:
                out.append(segment)
        return out
```

## Check it worked

From `projects/pedro-voice/steps/04-live-stt/solution`, install the locked dependencies with `uv sync --frozen`, then run:

```sh
uv run --frozen pytest -q
```

The tutorial records this result:

```text
126 passed
```

## If it fails

| Symptom | What to do |
|---|---|
| Audio does not decode. | Speech-to-text stops for that session while audio continues; check the audio format. |
| Phrases are dropped. | A slow transcription service can fill the bounded queue; inspect the drop counter. |

Next: [Handle tool calls](/builds/voice-tool-calls).
