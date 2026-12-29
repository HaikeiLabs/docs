---
description: Build a custom AI agent with Agentware, coding-agent Skills, and local examples in TypeScript, Python, and Go.
title: Build your first agent
type: read-and-use
product: agentware
nav_group: Get started
nav_order: 20
---

Agentware is an open-source SDK for building your own agent: call typed tools, add guardrails, and record tool decisions. Start with an offline echo example, then adapt the tool to a research, monitoring, or workflow application. [Kei](/kei/overview) is an optional integration that allows or denies operations.

## Start locally

Install the [Haikei Skills](/skills/), instructions for your coding assistant, for Codex (requires Node.js 22.20+ and npx):

```sh
npx skills add HaikeiLabs/skills --skill haikei --skill agentware-sdk -a codex -y
```

Replace `codex` with `claude-code`, `opencode`, or `pi`. Skills guide the assistant; they do not install SDKs, configure Kei, or grant permissions.

## Pick your language

Each guide installs the SDK and runs an offline fake-proxy example that prints an allowed echo and a denied operation. The fake needs no Kei account or runtime: [TypeScript](/agentware/build/typescript), [Python](/agentware/build/python), or [Go](/agentware/build/go).

[Agentware languages and status](/agentware/reference/languages) lists what each SDK ships. The [Agentware README](https://github.com/HaikeiLabs/agentware#start-building) has a local Python echo example, and the repository has a [getting-started guide](https://github.com/HaikeiLabs/agentware/tree/main/docs/getting-started).

## Next steps

- [What Agentware does](/agentware/build/what-agentware-does) {#what-the-middleware-does}, [when to add Kei](/agentware/build/what-agentware-does#add-kei-when-needed) {#add-kei-when-needed}, [what to allow](/agentware/build/what-agentware-does#allow-what-your-agent-needs) {#allow-what-your-agent-needs}, or [build a connector](/agentware/build/what-agentware-does#build-a-connector) {#build-a-connector}.
- [Connect your agent to Kei](/agentware/build/connect-an-agent-to-kei) {#six-step-protected-path}, then [register tools and run it](/agentware/build/connect-an-agent-to-kei#register-tools-and-run-it) {#register-tools-and-run-it}.
- [Agents that connect to Kei](/agentware/build/agents-that-connect-to-kei) {#six-harness-types}: the SDK, coding agents, and Open WebUI.
- [Compatible versions](/agentware/build/compatible-versions) {#compatible-versions} of Agentware, kei-proxy and kei-cli.
- [Add policy and audit to your agent](/agentware/build/policy-and-audit), and the [deny reason codes](/agentware/reference/deny-hints).
