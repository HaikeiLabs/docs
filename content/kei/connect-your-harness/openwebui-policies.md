---
title: Write the Open WebUI policies
description: "Step 3 of the Open WebUI setup: the two kinds of permit a working chat needs, model calls and each tool Kei checks."
type: read-and-use
product: kei
nav_group: Roll out to your organization
nav_order: 104
nav_parent: kei/connect-your-harness/openwebui
---

# Write the Open WebUI policies

This is step 3 of [Set up Open WebUI with Kei](/kei/connect-your-harness/openwebui). Two kinds of permit make a working chat. Both are evaluated by the `kei-proxy` daemon in the container, against the user the agent session resolved to. Policies apply to groups: `--group` names the group whose members the permit covers.

| Controls | `--allow <target>` |
| --- | --- |
| Model calls through the Kei Pipe | `model:invoke` |
| One tool Kei checks | `tool:<name>`, the tool's declared name exactly |

```bash
kei policy create --workspace <workspace> --group chat-users --allow model:invoke
kei policy create --workspace <workspace> --group chat-users --allow tool:acme.orders.list_orders
kei policy list --workspace <workspace>
```

- From v0.5.0, the image runs `kei-proxy` 0.18.0, which evaluates v2 policy bundles. In v2 bundles a `model:invoke` permit decides model calls. Keep the model profile assignment from [step 2](/kei/connect-your-harness/openwebui-model-profile) too.
- Put the chat agent in the group the permits name (`chat-users`) so it is covered like any member: `kei groups members add chat-users <user> --workspace <workspace>` (use `--service-principal <name>` instead of a user for a principal). `--agent-id` is deprecated and ignored: kei-cli v0.3.2 and later accept it but print a warning, and the catalog rejects an `agent_id` scope on a policy, so an agent gets access by being a member of a group the policy names.
- Kei policy alone decides. There is no confirmation step: a write tool runs as soon as a permit allows it.
- A policy only applies to a tool that is registered for the installation. The image registers its pack's tools at boot ([step 7](/kei/connect-your-harness/openwebui-tools-file)). Until then a call is refused `tool_not_registered` whatever the policies say.
- Read/write isn't part of the request, so a policy that separates reads from writes names the read and write tools themselves.

Next: [link your users](/kei/connect-your-harness/openwebui-link-users).
