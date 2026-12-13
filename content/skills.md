---
seo_title: Install Haikei Skills for your coding assistant
description: One command teaches your coding assistant to build with Agentware and Kei. Pick your assistant, copy the command, and try a starter prompt.
title: Install Haikei Skills
type: reference
product: kei
nav_group: Get started
nav_order: 11
---

# Install Haikei Skills

One command teaches your coding assistant to build with Agentware and Kei. Skills are reusable instructions in the [Agent Skills format](https://agentskills.io/home). They do not install a runtime, connect an agent or grant access.

You need Node.js. Pick your assistant and run its command.

## Claude Code

```sh
npx skills add HaikeiLabs/skills --skill haikei --skill agentware-sdk -a claude-code -y
```

You can also use the Claude Code plugin: `/plugin marketplace add HaikeiLabs/skills`, then `/plugin install haikei@haikei`.

## Codex

```sh
npx skills add HaikeiLabs/skills --skill haikei --skill agentware-sdk -a codex -y
```

Codex can also use the [plugin marketplace instructions](https://github.com/HaikeiLabs/skills#installing).

## Cursor

```sh
npx skills add HaikeiLabs/skills --skill haikei --skill agentware-sdk -a cursor -y
```

## OpenCode

```sh
npx skills add HaikeiLabs/skills --skill haikei --skill agentware-sdk -a opencode -y
```

## Pi

```sh
npx skills add HaikeiLabs/skills --skill haikei --skill agentware-sdk -a pi -y
```

You can also install the Pi package: `pi install git:github.com/HaikeiLabs/skills`.

## Choose other skills {#add-the-kei-setup-skill-for-your-assistant}

Always install the `haikei` router with the skill for your task. To set up Kei, add `kei-harness-setup`:

```sh
npx skills add HaikeiLabs/skills --skill haikei --skill kei-harness-setup -a claude-code -y
```

Replace `claude-code` with `codex`, `cursor`, `opencode`, or `pi`.

## Check it worked

Restart or reload your assistant, then ask it to list its Haikei Skills. It should name the `haikei` router and the skills you installed.

## Try a starter prompt

```text
Use the Haikei Skills to build a small Agentware agent in TypeScript with one tool that reads the Hacker News top stories. Add a test and run it.
```

Next: [Build your first agent](/agentware/build/overview) or [Connect your coding agent to Kei](/kei/get-started/bring-your-agent).
