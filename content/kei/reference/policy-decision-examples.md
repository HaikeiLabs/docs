---
title: "See how Kei decides: worked examples"
description: "Six example requests and the decision Kei makes for each: both match, only the allow matches, nothing matches, and more."
type: reference
product: kei
nav_title: Policy decision examples
nav_group: Write policies
nav_order: 104
nav_parent: kei/reference/how-kei-decides
---

# See how Kei decides: worked examples

Each example applies the rule from [How Kei decides](/kei/reference/how-kei-decides): any matching deny wins, otherwise a matching allow lets the request run. The examples use these two policies unless stated otherwise. Both name a group, never a person.

| Policy | Source | Destination | Effect |
| ------ | ------ | ----------- | ------ |
| 1 | `group:engineering` | `shell:git` | allow |
| 2 | `group:engineering` | `shell:git push` | deny |

`shell:git` matches any command that starts with the token `git`, so it covers `git status`, `git log`, and `git push`. `shell:git push` matches only commands that start with `git push`.

## Examples

- [A request that matches both](/kei/reference/example-deny-beats-allow) {#a-request-that-matches-both-denied}: `git push origin main` is denied
- [A request that matches only the allow](/kei/reference/example-only-an-allow-matches) {#a-request-that-matches-only-the-allow-allowed}: `git status` is allowed
- [A request that matches nothing](/kei/reference/example-nothing-matches) {#a-request-that-matches-nothing-fails-closed}: a connector call fails closed
- [A deny for one group](/kei/reference/example-deny-for-one-group) {#a-deny-scoped-to-one-group-only-that-group-is-affected}: only that group is affected

## Disabled policies are skipped

Disable policy 2. A disabled policy does not participate, so `git push origin main` now matches only policy 1 and is **allowed**. Re-enable the deny and the same request is denied again.

## Order does not matter

Policies 1 and 2 give the same results whether policy 2 was created first, last, or in between. Reordering, duplicating an allow, or adding more allows never changes a denied request into an allowed one.
