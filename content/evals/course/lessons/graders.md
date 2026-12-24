---
id: graders
num: 3
title: "How does an eval grader score a case?"
seo_title: "How does an eval grader score an agent's answer?"
description: "An eval grader compares the agent's decision and reply with each check in the case. Every mismatch is a failure, and a case passes only when there are none."
parts:
  - grade-three-answers
  - no-tool-or-no-assertion
  - how-an-eval-is-scored
mins: 6
updated: 2026-11-27
lede: "A grader is the code that compares what the assistant did with the case's `expect` block. Each mismatch adds a failure, and a case passes only when there are none."
quiz:
  q: Two checks fail in one case. How many failed cases is that?
  opts:
    - One
    - Two
    - None, the checks cancel out
    - It depends on the pass rate
  a: 0
  why: A case passes only when every check passes. Two failures in the same case still count as one failed case.
---

A grader is plain code. It runs each check under `expect` and adds a message to `failures` for every mismatch. An empty list means the case passed.
