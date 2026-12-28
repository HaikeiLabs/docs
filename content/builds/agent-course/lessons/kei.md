---
id: kei
num: 6
title: "Move the rules to Kei"
parts:
  - ask-kei-proxy
  - run-only-on-allow
mins: 6
lede: "With withPolicy, the rules live in your code. Point the same check at Kei and a policy admin can change them without a code change."
quiz:
  q: After the move to Kei, who can change the rule that denies hn_post_comment?
  opts:
  - Only the model
  - A policy admin, without a code change
  - Nobody
  - The Hacker News API
  a: 1
  why: The rule lives in a Kei policy, so an admin changes it without shipping code.
---

## Install the example

The `minimal-harness` example shows the authorization boundary. It uses an `echo` tool, while its fake proxy allows `echo` and denies `delete_everything`. Your HN agent has different tool names; in a registered setup, Kei evaluates each tool call against the policies an admin manages.

```sh title="terminal"
cd examples/typescript/minimal-harness
npm ci
npm run typecheck
```
