---
title: Test before you sync
description: "Test policy changes with kei policy test and preview the sync with a dry run before they reach your coding agents."
type: make-and-maintain
product: kei
validated: 2026-10-21
validated_with: kei v0.2.5
nav_group: Write policies
nav_order: 60
---

# Test before you sync

Before applying policy changes to your coding agents, test them with `kei policy test` and preview the sync with `kei harness sync --dry-run`.

## Full workflow

1. **Create** or update policies in the console or with `kei policy create`.
2. **Test** decisions with `kei policy test --as <subject> <target>`. See [Test a policy decision](/kei/policies/test-a-policy-decision) {#test-individual-policy-decisions} and [test different subjects](/kei/policies/test-a-policy-decision#test-different-subjects) {#test-different-subjects}.
3. **Preview** the coding agent sync with `kei harness sync --dry-run`. See [Preview a policy sync](/kei/policies/preview-a-policy-sync) {#preview-harness-sync-changes}, or [one coding agent](/kei/policies/preview-a-policy-sync#per-harness-dry-run) {#per-harness-dry-run}.
4. **Apply** the sync with `kei harness sync`.
5. **Verify** with `kei harness sync --check`. See [Check for drift](/kei/policies/check-for-policy-drift) {#check-for-drift}.

## Check it worked

Run the following sequence to verify your policies and sync are correct:

```bash
kei policy test --as group:developers "shell:git push" --workspace my-workspace
kei harness sync --dry-run
kei harness sync
kei harness sync --check
```

All commands should exit with code `0` and show the expected decisions and rendered rules.

## Learn more

See [How Kei decides](/kei/reference/how-kei-decides), [Write a policy](/kei/policies/create-policies), [Govern coding agent commands](/kei/policies/govern-harness-commands), and [How policies render into coding agents](/kei/reference/harness-rendering).
