---
title: Policies have no priority
description: "What changed when Kei moved from priority order to deny-overrides, and what older clients and runtimes do."
type: reference
product: kei
nav_group: Write policies
nav_order: 103
nav_parent: kei/reference/how-kei-decides
---

# Policies have no priority

In [How Kei decides](/kei/reference/how-kei-decides), any matching deny wins.

Creation order does not matter, and there is nothing to tune. To make an exception to a broad allow, add a narrower **deny**. To lift a deny, remove or disable it.

## What changed from priority order

Earlier versions ordered matching policies by an integer priority, so a high-priority allow could beat a low-priority deny. An allow can no longer override a deny:

| | Before: priority order | Now: deny-overrides |
| --- | --- | --- |
| What picks the winner | The highest-priority matching policy | Any matching deny |
| Can an allow beat a deny? | Yes, if its priority is higher | No |
| Does creation order matter? | It broke ties between equal policies | No |
| What you maintain | A priority number on every policy | Nothing: just allows and denies |

## If your clients or runtimes still use priority

The Kei policy service no longer reads priority, and the console no longer shows a priority input or column. Existing API and CLI clients that still send `priority` keep working: the value is accepted and ignored. Runtimes decide with deny-overrides starting with the kei-proxy release that ships it; the policy bundle declares it only to runtimes that accept it. Until a runtime is on that release, it keeps its earlier decision code, so update `kei-proxy` to get the new behavior on that machine.
