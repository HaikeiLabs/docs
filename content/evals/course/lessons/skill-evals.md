---
id: skill-evals
num: 4
title: "How do you test an agent skill?"
seo_title: "How do you test an agent skill with evals?"
description: "A skill eval gives the agent a skill and a prompt, then checks the reply's wording. Compare runs with and without the skill to see what it changes."
parts:
  - write-skill-checks
  - compare-two-runs
  - try-a-wrong-answer
mins: 5
updated: 2026-11-27
lede: "A skill eval checks the wording of the reply after the assistant reads a skill. Compare two runs of the same cases to see whether the skill changes the answer."
quiz:
  q: "Two good replies say \"a human will review this\" and \"this needs approval\". Which check accepts both?"
  opts:
    - contains_any with "human" and "approval"
    - contains_all with "human" and "approval"
    - not_contains with "human"
    - An exact match on the first reply
  a: 0
  why: contains_any passes when at least one phrase appears. contains_all would need both words in each reply, and neither reply has both.
---

A **skill** is a set of instructions the assistant reads along with a task. This one is a refund policy, and one rule says refunds over $200 need a person to approve them. A skill eval checks whether the reply follows those instructions.
