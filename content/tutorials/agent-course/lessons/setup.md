---
id: setup
num: 1
title: "Set up the project"
mins: 4
lede: "Clone the Agentware repository, build the SDK, and set your model key. The example agent lives in examples/typescript/first-agent."
quiz:
  q: What does this agent need besides Node?
  opts:
  - A Kei account
  - An OpenAI-compatible API key
  - A GPU
  - A Docker install
  a: 1
  why: Lessons 1 to 5 need only a model key. Kei comes in at lesson 6.
---

## Clone and build

The example lives in the Agentware repository. Clone it [[1]], build the TypeScript SDK [[2]], then install the example [[3]].

```sh title="terminal" marks="1=1;4=2;6=3"
git clone https://github.com/HaikeiLabs/agentware.git
cd agentware/typescript
npm ci
npm run build
cd ../examples/typescript/first-agent
npm ci
```

## Set your model key

The agent talks to any OpenAI-compatible endpoint. Set your key [[1]]. The default model is `gpt-4o-mini`; to use another model or endpoint, set `MODEL` and `OPENAI_BASE_URL` [[2]].

```sh title="terminal" marks="1=1;2=2"
export OPENAI_API_KEY="your-api-key"
export MODEL="your-model"
export OPENAI_BASE_URL="https://your-endpoint.example/v1"
```

Haikei Skills teach your coding assistant how to work with Agentware and Kei, so it can answer questions while you build. Install them from the [Skills page](/skills/), or skip this and follow along on your own.
