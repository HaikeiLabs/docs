---
title: Test a policy decision
description: "Use kei policy test to see whether a group may run a command or use a capability, and which policy decides."
type: make-and-maintain
product: kei
validated: 2026-10-21
validated_with: kei v0.2.5
nav_group: Write policies
nav_order: 81
nav_parent: kei/policies/test-before-you-sync
---

# Test a policy decision

This is step 2 of [Test before you sync](/kei/policies/test-before-you-sync).

Use `kei policy test` to evaluate a specific subject and target against the current policy bundle:

```bash
kei policy test --as group:developers "shell:git push --force" --workspace my-workspace
```

The command returns the decision and the policy that decided it:

```
Decision: deny
Deciding rule: <name of the deny policy>
```

## Test different subjects

```bash
# Test as a specific user
kei policy test --as user:98a1b2c3 "shell:git log"

# Test as an autogroup
kei policy test --as autogroup:member "capability:pull_request.read"

# Test as a group
kei policy test --as group:engineering "shell:deploy"
```

The `--as` flag accepts a subject: `user:<id>`, `sp:<id>` (a service principal), `agent:<id>`, `group:<name>`, `autogroup:member`, or `autogroup:admin`. Testing as a user or service principal uses the groups they belong to.

Next: [Preview a policy sync](/kei/policies/preview-a-policy-sync).
