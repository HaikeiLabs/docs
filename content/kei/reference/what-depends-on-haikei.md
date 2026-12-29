---
title: What depends on Haikei
description: "What keeps working, and what stops, for each Kei control if Haikei is unavailable."
type: reference
product: kei
nav_group: How Kei works
nav_order: 101
nav_parent: kei/reference/sovereignty-posture
---

# What depends on Haikei

Use this table to check the service failures part of your [sovereignty posture](/kei/reference/sovereignty-posture).

| Control | If Haikei is unavailable |
| --- | --- |
| Enforcing cached policies | A runtime keeps deciding with the policy bundle it holds until the bundle expires, 12 hours after it was issued. After expiry, it denies decisions. |
| Changing policies or model profiles | These changes need Kei. Existing settings remain until a runtime receives an update. |
| Acting as a person | Policy decisions use the runtime's local session and cached bundle. A new user session can resolve a linked person from the bundle. Loading that person's credentials, or looking up a connector credential that is not already cached, needs a live call to Kei. |
| Sending audit records | Decision records are kept in a local spool and retried when the runtime can reach Kei. The default spool cap is 100 MiB. When it needs space, the runtime removes the oldest segments, including unsent records. |
