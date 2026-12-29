---
title: How command policies apply
description: "How Kei command policies reach Claude Code, Codex, OpenCode and Pi, and who decides when no policy matches a command."
type: read-and-use
product: kei
nav_group: Manage agents
nav_order: 11
nav_parent: kei/connect-your-harness/harness-setup
---

# How command policies apply

[Set up your coding agent](/kei/connect-your-harness/harness-setup) syncs your policies. This page says what happens to them. Read [How Kei decides](/kei/reference/how-kei-decides) for deny-overrides, matching rules, and worked examples.

## Who decides {#who-decides}

- **Claude Code, Codex, and OpenCode:** Kei writes command policies into the agent's own permission settings, and the agent makes its **native decision** (allow, deny, or ask) from them. `kei-proxy` does not decide these calls. When no Kei policy matches, the agent decides from your existing entries and permission mode, which is usually **ask**.
- **Pi:** it has no native permission file. Its extension asks the local runtime about each built-in call; only an unmatched call defers to Pi's own decision.
- **SDK (Agentware) integrations:** `kei-proxy` evaluates their protected calls. A call with no matching policy is denied.
- **Connector calls:** `kei-proxy` decides each call and, if it is allowed, releases the credential. The agent or its tool then calls the data source directly; the request and response never pass through `kei-proxy`. A call with no matching policy is denied.

## Which policies reach a coding agent

Kei policies can match shell commands (`shell:`), skills (`skill:`), or paths (`path:`). For Claude Code, Codex, and OpenCode, Kei resolves workspace-wide and coding-agent sources (`*`, `harness:*`, `harness:<kind>`, and `harness:<id>`) plus agent-level sources.

A `group:`, `autogroup:`, `user:`, or `email:` source is rendered into their settings when it matches the bundle subject, the person the runtime installation acts for. If it does not match, `kei harness sync` [skips the policy](/kei/reference/harness-rendering). For connector calls and calls from agents you build, the runtime evaluates these sources on each call.

Kei compiles matching policies into a versioned bundle: see [How policy bundles reach a runtime](/kei/reference/how-policy-bundles-reach-a-runtime). Next: [sync command policies](/kei/connect-your-harness/sync-command-policies) and see [where each agent keeps them](/kei/connect-your-harness/where-policies-are-written).
