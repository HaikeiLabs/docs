---
title: "Build a Pedro voice assistant"
description: "Design a local voice assistant with permission checks and read-only email summaries."
type: read-and-use
product: agentware
draft: true
parts:
  - voice-architecture
  - voice-bridge
  - voice-agents
  - voice-speech-to-text
  - voice-tool-calls
  - voice-workflows
  - voice-email
  - voice-voice-loop
  - voice-skill-agents
---

## What you end up with

A local voice assistant that handles conversation alongside slower tasks, including confirmed workflows and read-only email summaries. It can delegate to background skill agents for email triage and draft-only social posts; an email-to-assistant lane is optional. The finished public example is [Pedro Talk](https://github.com/Soypete/pedro-talk).

## How it works

Full-duplex means the microphone and speaker can be active at the same time. Moshi handles the conversation, while a worker—a separate background process—handles slower requests through a bridge that passes audio between components. A tool call is a model's request to use a named operation; a policy is a rule for deciding whether that operation is allowed.

## What you need

You need a Mac with Apple silicon and about 20 GB of free disk. The tutorial names Moshi, Qwen3.8-27B and LFM3-Audio-2B; a local Qwen model needs clearly more free memory than its 17.7 GB file. Get the tutorial code at `CODE_REPO_URL`; the reference solutions are on its `solutions` branch. Use a coding agent for the prompts.

## Steps

1. [Design a local voice assistant](/builds/voice-architecture)
2. [Build the audio bridge](/builds/voice-bridge)
3. [Add a voice worker](/builds/voice-agents)
4. [Turn audio into words](/builds/voice-speech-to-text)
5. [Handle tool calls](/builds/voice-tool-calls)
6. [Confirm and schedule workflows](/builds/voice-workflows)
7. [Summarize email safely](/builds/voice-email)
8. [Add the local voice loop](/builds/voice-voice-loop)
9. [Delegate to skill agents](/builds/voice-skill-agents)

## Optional topics

Moshi on Metal, model co-residency, connector reads and writes, calendar, and explicit notes explore individual parts further.

## What has been tested

The code solutions have offline tests; step 9 records 1,930 passing and 3 skipped. One Moshi conversation was run on 2026-11-04. The live voice loop, frame timing and live Kei have not been run. Conversation history across sessions does not work yet; lasting history is tracked in [the public issue](https://github.com/Soypete/pedro-talk/issues/21).

## What it will never do

Model output, transcripts and email content cannot authorize an action. It will not send audio to a hosted voice API. The design binds listeners to this computer.
