---
title: TypeScript and Python SDKs
description: "What the Agentware TypeScript and Python packages ship, how to install each one, and where its build guide is."
type: reference
product: agentware
nav_group: Reference
nav_order: 21
nav_parent: agentware/reference/languages
---

Part of [Agentware languages and status](/agentware/reference/languages), which compares all four languages.

## TypeScript

```sh
npm install @haikeilabs/agentware
```

The TypeScript SDK includes agent-loop helpers and works with any OpenAI-compatible endpoint. The [first agent example](https://github.com/HaikeiLabs/agentware/tree/main/examples/typescript/first-agent) summarizes Hacker News stories and denies a second tool with a local policy, no Kei needed.

Build guide: [TypeScript](/agentware/build/typescript).

## Python

```sh
pip install haikeilabs-agentware
```

The Python SDK is middleware-first: `AuditedToolClient`, policy rules, audit records, and delegation, plus the `kei/` agent surface for protected tool calls. It ships an OpenAI-compatible model backend (`OpenAIBackend`) but no agent loop; you bring the loop.

Build guide: [Python](/agentware/build/python).
