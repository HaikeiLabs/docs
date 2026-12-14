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

One command teaches your coding assistant to build with Agentware and Kei. Skills are reusable instructions in the [Agent Skills format](https://agentskills.io/home). They do not install a runtime, connect an agent or grant access. You need Node.js.

## Claude Code

```sh
npx skills add HaikeiLabs/skills --skill haikei --skill agentware-sdk -a claude-code -y
```

## Codex

```sh
npx skills add HaikeiLabs/skills --skill haikei --skill agentware-sdk -a codex -y
```

## Cursor

```sh
npx skills add HaikeiLabs/skills --skill haikei --skill agentware-sdk -a cursor -y
```

For another assistant, see [OpenCode](/kei/get-started/skills-for-opencode-and-pi#opencode) {#opencode} or [Pi](/kei/get-started/skills-for-opencode-and-pi#pi) {#pi}.

## Check it worked

Restart or reload your assistant, then ask it to list its Haikei Skills. It should name the `haikei` router and the skills you installed.

You can also [try a starter prompt](/kei/get-started/choose-skills#try-a-starter-prompt) {#try-a-starter-prompt} or [choose other skills, a plugin or a package](/kei/get-started/choose-skills) {#add-the-kei-setup-skill-for-your-assistant}.

Next: [Build your first agent](/agentware/build/overview) or [Connect your coding agent to Kei](/kei/get-started/bring-your-agent).
