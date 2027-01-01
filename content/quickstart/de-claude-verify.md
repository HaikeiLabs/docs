---
title: Verify the move and retire Claude
description: "Step 4 of moving off Claude: run a smoke check in the new coding agent — allow, deny, connector call, audit log — then retire the Claude setup."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 36
nav_parent: kei/get-started/bring-your-agent
---

# Verify the move and retire Claude

This is step 4 of [Move off Claude to Kei](/quickstart/de-claude). Smoke is the proof: the new coding agent must pass on its own.

## 1. Run the smoke checks

1. **Policies.** Run one allowed and one denied call in the new agent ([Codex or OpenCode](/quickstart/first-policies), [Pi](/quickstart/pi-first-policies)). The denied call never runs.
2. **Connectors.** [Test a tool or a connector](/kei/get-started/test-a-tool-or-connector): one allowed and one denied call for a connector tool.
3. **Audit log.** Both calls appear in **Audit Logs** in the [Kei console](https://app.haikeilabs.com) under the new coding agent's kind.
4. **Memory and skills.** Ask the new agent to list its Haikei Skills, and check it reads your `AGENTS.md`.
5. **Model.** The model comes from the agent's [model profile](/kei/runtime/model-profiles) — a Claude model stays available through it.

Not what you saw? See [Fix a missing deny](/kei/get-started/fix-a-missing-deny). For a moved user skill, run the skill's parity command — `bash skills/de-claude/scripts/de-claude.sh parity <skill-dir> --baseline <profile> --target <profile>`; write its parity spec first (`--init` writes a starter). Parity fails on a policy-deny regression or a pass-rate drop beyond 2 points.

## 2. Retire the Claude side

1. Remove your own permission entries from the new coding agent's settings, once Kei is the only source ([Use Kei as the only permission source](/kei/connect-your-harness/sync-command-policies#use-kei-as-the-only-permission-source)).
2. Remove the rows from `~/.claude/settings.json` last, when the Claude setup itself is retired.
3. Keep the scan JSON with your records: it is the list of what moved and what you reviewed.

When the move is done for a whole team, [Roll out Kei to your company](/kei/guides/roll-out-kei).
