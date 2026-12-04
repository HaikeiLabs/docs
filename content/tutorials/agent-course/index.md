---
title: "Build an agent you can trust"
seo_title: "Build an AI agent with permissions and audit: a hands-on course"
description: "Build a Hacker News research agent in TypeScript, block a tool before it runs, read the audit record, then hand the rules to Kei, in eight short lessons."
type: read-and-use
product: agentware
nav_group: Start here
nav_order: 11
course: agent
lessons:
  - setup
  - the-tool
  - run
  - policy
  - audit
  - kei
  - see-it
  - your-tool
groups:
  - label: Build the agent
    from: setup
  - label: Rules and records
    from: policy
  - label: Hand the rules to Kei
    from: kei
finish:
  primary:
    label: Bring the agent you use
    href: /kei/get-started/bring-your-agent
  secondary:
    label: Playground
    href: https://playground.haikeilabs.com
---

The model can ask for any tool. Your code decides whether it runs, and every call leaves a record. In this course you build a small TypeScript agent that reads today's top Hacker News stories, watch a local policy block a tool before it runs, read the audit record, and then move the rules to Kei so someone else can manage them.

You need Node 22.18 or later and an OpenAI-compatible API key. Lessons 1 to 5 need no Kei account; lesson 7 starts with an offline run.
