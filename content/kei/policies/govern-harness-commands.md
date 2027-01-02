---
title: Govern coding agent commands
nav_title: Limit what an agent can run
description: "Control which shell commands, skills, and file paths Claude Code, Codex, and OpenCode may use, written into their own settings when you sync."
type: make-and-maintain
product: kei
validated: 2026-10-22
validated_with: kei v0.2.11
nav_group: Write policies
nav_order: 60
---

# Govern coding agent commands

Kei can control which shell commands, skills, and file paths each desktop coding agent (Claude Code, Codex, OpenCode) may access. These policies are written into each coding agent's native permission settings by `kei harness sync`.

## Command policies

Command policies use `shell:`, `skill:`, or `path:` destinations.

| Destination | What it controls | Example |
| ----------- | ---------------- | ------- |
| `shell:<prefix>` | Shell commands matching a whole-token argv prefix | `shell:git push`, `shell:npm install` |
| `skill:<name>` | Skills by exact name | `skill:wiki`, `skill:linear` |
| `path:<glob>` | File paths matching a glob pattern | `path:/repo/**`, `path:/etc/config` |

Matching rules: [shell commands](/kei/reference/command-and-path-patterns#shell-commands) {#shell-matching}, [skills](/kei/reference/command-and-path-patterns#skills) {#skill-matching}, and [file paths](/kei/reference/command-and-path-patterns#file-paths) {#path-matching}.

## Check and troubleshoot {#check-and-troubleshoot}

- [How Kei writes command policies](/kei/policies/how-command-policies-are-written) {#how-policies-render-into-each-harness}: where each coding agent keeps them
- [Check your command policies](/kei/policies/check-command-policies) {#check-it-worked}, and the [best practices](/kei/policies/check-command-policies#best-practices) {#best-practices}
- [Block files and folders](/kei/policies/block-file-paths) {#block-files}: deny a path, and what each coding agent does with it
- [What Codex enforces](/kei/policies/codex-policy-limits) {#codex-rendering-limits}: only `shell:` policies
- [When a deny is skipped](/kei/policies/when-a-deny-is-skipped) {#skipped-deny-behavior}: why an agent asks instead

## Learn more

See [How Kei decides](/kei/reference/how-kei-decides), [How policies render into coding agents](/kei/reference/harness-rendering), [Write a policy](/kei/policies/create-policies), [Test before you sync](/kei/policies/test-before-you-sync), and [Policy file syntax](/kei/reference/policy-file-syntax).
