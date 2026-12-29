---
title: Test a tool or a connector
description: "See one allowed and one denied call for a tool or a connector, and check a decision without making the call."
type: read-and-use
product: kei
nav_group: Write policies
nav_order: 84
nav_parent: kei/policies/test-before-you-sync
---

# Test a tool or a connector

Do this after [Connect your coding agent](/kei/get-started/bring-your-agent). The quickstarts test shell commands. To test a tool or a connector, you need one call your group's policy allows and one it does not.

> **Note:** Connectors are behind a feature flag and may not be on for your organization.

## Ask for both calls

1. Ask the agent for the allowed call, such as `Read the list of open issues from the <connector-name> connector.` It runs.
2. Ask for the other call, such as `Search the web for "Kei documentation".` The agent reports the deny.
3. Open **Audit Logs** in the [Kei console](https://app.haikeilabs.com). Check the actor, operation, resource and decision of both records. They hold redacted metadata, not credentials or payloads.

You never export or type the runtime credential for this.

## Check a decision without making the call

`kei policy test` is read-only:

```sh
kei policy test --as group:Engineering --workspace <workspace-name> tool:web_search
```

Not what you expected? See [If the deny doesn't happen](/kei/get-started/fix-a-missing-deny).
