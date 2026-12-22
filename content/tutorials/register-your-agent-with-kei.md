---
title: Register your agent with Kei
description: "Create a Kei runtime installation on a server or container, register your agent there and start kei-proxy."
type: read-and-use
product: agentware
language: typescript
---

# Register your agent with Kei

Step 6 of [Add permissions and audit to your agent](/tutorials/add-permissions-and-audit). Both decisions work offline. Now prepare the machine where the agent will run with Kei.

## What you need

You need a server or container with a Kei runtime installation, a Kei organization where you are an owner or admin, and the kei CLI signed in there with `kei login` (`kei login --no-browser` on a machine without a browser). See [Bring the agent you use](/kei/get-started/bring-your-agent) for the sign-in steps.

## Set up the runtime

To run the check for real, the agent runs where it is deployed: a server or a container with a Kei runtime installation, not your laptop. Create the runtime installation in the console under **Agents → Add Agent**, put the credential it shows once in your secret manager, and note the installation ID. Then, on that machine, register the example:

```sh
kei harness add --kind custom --installation INSTALLATION_ID
kei-proxy serve
```

If the CLI reports no assigned agent for the installation, run `kei bot agents add --installation INSTALLATION_ID --agent AGENT_ID --default` first. Register each tool so the policy bundle lists it. [Runtime setup](/agentware/build/runtime-setup) covers ToolSpec registration, group policies and audit entries. Then write the policies that allow and deny your tools; see [Write a policy](/kei/policies/create-policies).
