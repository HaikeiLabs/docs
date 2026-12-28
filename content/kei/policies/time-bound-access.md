---
title: Time-bound access
description: "Grant a user or group temporary access to a workspace or capability from the Kei console or CLI, for incidents or short tasks."
type: make-and-maintain
product: kei
validated: 2026-10-21
validated_with: kei v0.2.5
nav_group: Write policies
nav_order: 120
---

# Time-bound access

Time-bound (just-in-time) access lets you grant a user or group temporary access to a workspace or capability. This is useful for short-term collaboration, incident response, or limited-scope tasks.

> **Warning:** Time-bound access is in beta. It has not been tested end to end, and how it works may change. In particular, we have not tested that a grant stops working when its TTL runs out. Each step has its own automated tests, run against test servers and fixtures:
>
> - `kei access grant create` turns `--ttl` into an expiry time and sends it.
> - Kei rejects a grant with no expiry, an expiry in the past, or a TTL longer than the maximum (7 days by default).
> - Policy bundles sent to a runtime leave out expired and revoked grants.
> - `kei-proxy` denies a call that matches only an expired grant, with reason `access_grant_expired`.
>
> Before you rely on expiry, check it yourself: after the TTL passes, run the call again and confirm it is denied. If you use time-bound access or it doesn't behave as described here, tell us in [the developer community](https://discord.gg/g6QaTYWXDa).

## Steps

1. Read [what a grant does and its limits](/kei/policies/time-bound-access-limits) {#what-time-bound-access-does}. It cannot release connector credentials.
2. Grant access [with the CLI](/kei/policies/grant-time-bound-access#with-the-cli) {#grant-time-bound-access-with-the-cli} or [in the console](/kei/policies/grant-time-bound-access#in-the-console) {#grant-time-bound-access-in-the-console}.
3. [Check it worked](/kei/policies/check-time-bound-access) {#check-it-worked}.

## Learn more

- [How Kei decides](/kei/reference/how-kei-decides) — policy ordering and precedence
- [Ask for access](/kei/policies/ask-for-access) — requesting access as a user
- [Read the audit log](/kei/audit/logs) — reviewing audit events
