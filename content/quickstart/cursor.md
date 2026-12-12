---
seo_title: "Add Haikei Skills to Cursor: quickstart"
title: Add Haikei Skills to Cursor
description: "Install Haikei Skills in Cursor with one command, so it knows how to work with Kei and Agentware. Skills do not allow or deny a tool call."
type: read-and-use
product: kei
nav_group: Quickstarts
nav_order: 6
nav_title: Cursor
---

Cursor support here is skills only. Haikei Skills teach Cursor how Kei and Agentware work. They do not allow or deny a tool call, so this quickstart does not end with one.

## 1. Install the skills

You need Node.js. Run this in your project:

```sh
npx skills add HaikeiLabs/skills --skill haikei --skill agentware-sdk -a cursor -y
```

## 2. Check it worked

Start a new Cursor session and ask:

```text
List your Haikei Skills.
```

It should name `haikei` and `agentware-sdk`. To choose other skills, see [Haikei Skills](/skills/#cursor).

## If you use the Cursor CLI

Kei can write command policies into the Cursor CLI's permission settings. See [Connect Cursor](/kei/connect-your-harness/harness-setup#cursor).

For a coding agent that ends in an allow and a deny, pick one from [Connect your coding agent](/kei/get-started/bring-your-agent).
