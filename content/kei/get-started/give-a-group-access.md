---
title: Give a group access
description: "Add your agent's user to a Kei group, then write a policy that allows only the operations your workflow needs."
type: read-and-use
product: kei
nav_group: Roll out to your organization
nav_order: 5
---

# Give a group access

In the selected workspace, open **Groups** and add the agent's user to the group that should use Kei. Then open **Policies** and grant that group only the operations and resources the workflow needs.

Keep access narrow. An agent being connected to a runtime does not give it permission to use a connector or perform a protected operation. Ask an organization owner or workspace admin to make these changes if your role does not allow them.

## Check it worked

Confirm the agent is listed in the intended group and that the group's policy covers the operation you plan to try. For a policy example, see [Write a policy](/kei/policies/create-policies). For policy behavior, see [How Kei decides](/kei/reference/how-kei-decides). To create groups and use autogroups, see [Set policies by group](/kei/policies/groups-and-autogroups).

Stuck? See [Troubleshoot setup](/kei/get-started/troubleshooting).
