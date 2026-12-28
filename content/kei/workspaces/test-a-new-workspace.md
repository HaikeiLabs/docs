---
title: Test a new workspace before real use
description: "Build a separate Kei test workspace, then check one allowed call and one denied call in it."
type: read-and-use
product: kei
nav_group: Workspaces
nav_order: 13
nav_parent: kei/workspaces
---

# Test a new workspace before real use

Do this before your team uses the workspace you built in [Set up a workspace](/kei/workspaces). Build the workspace twice: once as a test workspace, once as the real one. Test first, then promote the same shape.

## 1. Use a separate test workspace {#use-a-separate-test-workspace}

Create a second workspace and keep production data out of it:

```bash
kei workspaces create --name payments-team-test
kei workspaces use payments-team-test
```

Give the test workspace its own groups, policies, and connectors. A connector belongs to one workspace, so point the test connector at a sandbox account or a test repository rather than the production service.

## 2. Make one allowed call and one denied call {#make-one-allowed-call-and-one-denied-call}

Create one allow policy and one deny policy for the test group:

```bash
kei policy create --workspace payments-team-test --group developers --allow "tool:web_search"
kei policy create --workspace payments-team-test --group developers --deny "shell:git push --force"
```

Test the decisions before you make real calls:

```bash
kei policy test --as group:developers "tool:web_search" --workspace payments-team-test
kei policy test --as group:developers "shell:git push --force" --workspace payments-team-test
```

Then make one call the policy allows and one it denies, and check both decisions. See [Test before you sync](/kei/policies/test-before-you-sync) for the full test-then-sync sequence, including `kei harness sync --dry-run`.

Next: [read the audit records and promote the workspace](/kei/workspaces/promote-a-workspace).
