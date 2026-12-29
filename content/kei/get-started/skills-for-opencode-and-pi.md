---
title: Install Haikei Skills in OpenCode or Pi
nav_title: Skills in OpenCode or Pi
description: "One command teaches OpenCode or Pi to build with Agentware and Kei."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 52
nav_parent: skills
---

# Install Haikei Skills in OpenCode or Pi

This is the OpenCode and Pi part of [Install Haikei Skills](/skills/). You need Node.js.

## OpenCode

```sh
npx skills add HaikeiLabs/skills --skill haikei --skill agentware-sdk -a opencode -y
```

## Pi

```sh
npx skills add HaikeiLabs/skills --skill haikei --skill agentware-sdk -a pi -y
```

You can also install the Pi package: `pi install git:github.com/HaikeiLabs/skills`.

## Check it worked

Restart or reload your assistant, then ask it to list its Haikei Skills. It should name the `haikei` router and the skills you installed.

Next: [try a starter prompt](/kei/get-started/choose-skills#try-a-starter-prompt).
