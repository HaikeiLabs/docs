---
title: Choose other Haikei Skills
description: "Install the skill for your task next to the haikei router, use a plugin or package instead, and try a starter prompt."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 51
nav_parent: skills
---

# Choose other Haikei Skills

The commands on [Install Haikei Skills](/skills/) install the `haikei` router and `agentware-sdk`. Change the `--skill` names to install others.

## Add the Kei setup skill {#kei-setup}

Always install the `haikei` router with the skill for your task. To set up Kei, add `kei-harness-setup`:

```sh
npx skills add HaikeiLabs/skills --skill haikei --skill kei-harness-setup -a claude-code -y
```

Replace `claude-code` with `codex`, `opencode`, or `pi`.

## Use a plugin or package {#plugins}

- **Claude Code:** `/plugin marketplace add HaikeiLabs/skills`, then `/plugin install haikei@haikei`.
- **Codex:** use the [plugin marketplace instructions](https://github.com/HaikeiLabs/skills#installing).
- **Pi:** `pi install git:github.com/HaikeiLabs/skills`.

## Try a starter prompt

```text
Use the Haikei Skills to build a small Agentware agent in TypeScript with one tool that reads the Hacker News top stories. Add a test and run it.
```
