---
seo_title: "Move off Claude to Kei: quickstart"
title: Move off Claude to Kei
description: "Inventory a Claude Code or Claude Desktop setup with the de-claude skill, map it onto Kei policies and connectors, and land on Codex, OpenCode or Pi."
type: read-and-use
product: kei
nav_title: Move off Claude
nav_group: Get started
nav_order: 26
nav_parent: kei/get-started/bring-your-agent
---

You are moving your setup off Claude — Claude Code or Claude Desktop — to a coding agent Kei checks: [Codex](/quickstart/codex), [OpenCode](/quickstart/opencode) or [Pi](/quickstart/pi-in-sandbox). You finish with:

- your permissions as Kei policies, not a second list inside the new coding agent,
- your remote MCP servers as Kei connectors,
- your memory and skills in the new coding agent,
- one allowed and one denied call in your audit log from it.

Models are not part of the move. A [Kei model profile](/kei/runtime/model-profiles) routes the model, and a Claude model stays available through it: you move your coding agent, your policies and your data, not your model. That is the [de-claude](https://de-claude.net) approach — sovereignty means you can change your coding agent without losing your rules. See [Sovereignty posture](/kei/reference/sovereignty-posture).

You need a Claude setup with permissions, MCP servers, memory or skills, a macOS or Linux machine for the new coding agent, and an owner or admin of your Kei organization to approve the sign-in.

This page uses the [de-claude skill](https://github.com/HaikeiLabs/skills) (`skills/de-claude/` in HaikeiLabs/skills). Its scan command inventories your setup, and its mapping tables say what each piece becomes; the skill also covers Cursor CLI. Paste this into the coding agent you are moving to, or follow the steps yourself:

```text
Read https://docs.haikeilabs.com/quickstart/de-claude.md and follow it.
Stop when I need to approve the sign-in.
Show me the scan inventory and each policy before you create it.
```

## What moves and what it becomes

| Your Claude setup | What it becomes | Notes |
| --- | --- | --- |
| `permissions.allow` and `permissions.deny` in `~/.claude/settings.json` | Kei policy rows (`shell:`, `skill:`, `path:`), synced into the new coding agent | Deny wins over allow. No catch-all `shell:*` deny. Kei becomes the only permission source. |
| `mcpServers` in `~/.claude.json`, a repo `.mcp.json`, or Claude Desktop | Kei connectors, for remote servers (HTTP or SSE) | Local stdio servers are reported for review, never dropped; they stay in the new coding agent's own MCP config. |
| `CLAUDE.md` and `CLAUDE.local.md` | `AGENTS.md` in the repo, plus the new coding agent's global memory file | Merge when a file already exists; personal notes stay uncommitted. |
| `~/.claude/skills/*` and plugins | One shared skills copy in `~/.agents/skills/`, which Codex, OpenCode and Pi all read | A plugin with no equivalent in the new coding agent is a review item. |

Anything without a Kei equivalent — web-domain allows such as `WebFetch(domain:example.com)`, mid-word wildcards, an MCP config the scan cannot classify — becomes an explicit review item, never an approximation or a silent skip.

## 1. Install the kei CLI

Run the one command on [Install the kei CLI](/kei/get-started/install-the-cli). It also installs the Kei runtime, `kei-proxy`.

## 2. Get the de-claude skill

```sh
git clone https://github.com/HaikeiLabs/skills
cd skills
```

The skill lives at `skills/de-claude/`. To also teach your coding agent the flow, install it as a [Haikei Skill](/skills).

## 3. Scan your Claude setup

```sh
bash skills/de-claude/scripts/de-claude.sh scan                 # user-scope config
bash skills/de-claude/scripts/de-claude.sh scan /path/to/repo   # adds .mcp.json, CLAUDE.md, CLAUDE.local.md
```

The scan is read-only. It inventories your permission rules, MCP servers across all four sources, skills, plugins, memory files and the Claude Desktop config, and prints one JSON document (schema `de-claude.scan/v1`) on stdout. Exit codes: `0` inventory produced, `1` no Claude config found at all, `2` usage or environment error. Warnings go to stderr and into the JSON's `warnings` array.

MCP `env` and `headers` values are redacted to `null` because they often hold secrets, so the output is safe to share. A file the scan cannot parse becomes an explicit `null` section plus a warning naming the file. Keep the inventory: it is the plan for the next two steps.

## 4. Convert your setup

Walk the inventory against the skill's mapping tables (`skills/de-claude/references/mappings.md`). The scan ships today; the converter steps arrive with the de-claude skill, so until then you apply the tables by hand with the kei commands below.

### Connect the new coding agent

```sh
kei connect codex --workspace Default    # or opencode; for Pi, see below
```

Use your own workspace name if it is not `Default`. Then run `kei doctor`: every line should start with `PASS`. For Pi, [install the adapter](/kei/connect-your-harness/connect-pi) or [run Pi in a sandbox](/quickstart/pi-in-sandbox); per-agent details are on [Set up your coding agent](/kei/connect-your-harness/harness-setup).

### Permissions become Kei policies

Each allow and deny entry becomes a policy row against your group ([Write a policy](/kei/policies/create-policies)):

```sh
kei policy create --workspace Default --group autogroup:member --allow "shell:kubectl get"
kei policy create --workspace Default --group autogroup:member --deny "shell:git push --force"
kei policy test --as autogroup:member "shell:git push --force" --workspace Default
kei harness sync --dry-run
kei harness sync
```

- Claude rules map closely: `Bash(git status)` becomes `shell:git status`, an `npm run test:*` wildcard becomes the prefix `shell:npm run test`, and a deny rule becomes a `--deny` row. Deny wins over allow; [How Kei decides](/kei/reference/how-kei-decides) has the ordering.
- Calls to connector tools are decided by `kei-proxy` at run time as `tool:` policies; they are not written into the agent's settings ([Where Kei writes your policies](/kei/connect-your-harness/where-policies-are-written)).
- Which rows render into which coding agent, and what a skipped deny does: [Policies a desktop agent receives](/kei/reference/policies-a-desktop-agent-receives).
- When Kei is the only source, remove your own entries from the new agent's settings: [Use Kei as the only permission source](/kei/connect-your-harness/sync-command-policies#use-kei-as-the-only-permission-source).

### MCP servers become Kei connectors

For each remote server (`http` or `sse`), create the connector, connect your account, approve its tool manifest, then sync ([Create a connector](/kei/connectors/create-a-connector), [MCP connectors](/kei/connectors/mcp-connectors)):

```sh
kei connectors create --workspace Default --template custom_mcp --kind mcp \
  --label "Linear (work)" --slug linear --mcp-url https://mcp.linear.app/mcp
kei connectors connect <connector-id> --workspace Default
kei connectors manifests list <connector-id> --workspace Default
kei connectors manifests approve <manifest-id> --workspace Default
kei harness sync
```

Tools fail closed until the manifest is approved ([Approve connector tools](/kei/connectors/approve-connector-tools)). The redacted `env` and `headers` values held secrets: put them in the Kei credential store, not back into a config file ([Where connector credentials live](/kei/connectors/where-connector-credentials-live)).

Local `stdio` servers cannot become connectors. Keep each one in the new coding agent's own MCP config — for Pi, the agent dir's `mcp.json` or the repo's `.pi/mcp.json` — and list it as a review item.

### Memory becomes AGENTS.md

- Repo `CLAUDE.md` → repo `AGENTS.md`: rename it, keep the content, drop the Claude-specific instructions, and merge if an `AGENTS.md` already exists.
- User `~/.claude/CLAUDE.md` → the new coding agent's global memory file: the agent dir's `AGENTS.md` for Pi, the global `AGENTS.md` for Codex and OpenCode. Keep it small — project-specific content belongs in the repo file.
- `CLAUDE.local.md` → a personal file you do not commit.

### Skills and plugins

Move user skills into `~/.agents/skills/` — one copy that Codex, OpenCode and Pi all read — and link it where an agent cannot see the shared directory ([Install Haikei Skills](/skills)). `kei connect <agent>` installs the Haikei skill set and wires the agent in one step.

## 5. Verify with a smoke test

Smoke is the proof: every coding agent you moved to must pass on its own.

1. **Policies.** Run one allowed and one denied call in the new agent ([Codex or OpenCode](/quickstart/first-policies), [Pi](/quickstart/pi-first-policies)). The denied call never runs.
2. **Connectors.** [Test a tool or a connector](/kei/get-started/test-a-tool-or-connector): one allowed and one denied call for a connector tool.
3. **Audit log.** Both calls appear in **Audit Logs** in the [Kei console](https://app.haikeilabs.com) under the new coding agent's kind.
4. **Memory and skills.** Ask the new agent to list its Haikei Skills, and check it reads your `AGENTS.md`.
5. **Model.** The model comes from the agent's [model profile](/kei/runtime/model-profiles), not from the old setup — a Claude model stays available through it.

Checking that a user-authored skill behaves the same in the new coding agent — eval parity — arrives with the de-claude skill's verify layer. Until then, run each moved skill once in the new agent.

Not what you saw? See [Fix a missing deny](/kei/get-started/fix-a-missing-deny).

## 6. Retire the Claude side

1. Remove your own permission entries from the new coding agent's settings, once Kei is the only source ([Use Kei as the only permission source](/kei/connect-your-harness/sync-command-policies#use-kei-as-the-only-permission-source)).
2. Remove the rows from `~/.claude/settings.json` last, when the Claude setup itself is retired.
3. Keep the scan JSON with your records: it is the list of what moved and what you reviewed.

Next: [Roll out Kei to your company](/kei/guides/roll-out-kei), or see [how each coding agent connects](/kei/reference/how-each-agent-connects).
