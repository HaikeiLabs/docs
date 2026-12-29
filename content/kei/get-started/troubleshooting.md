---
title: Troubleshoot setup
description: "Fix the most common problems in Kei setup, on your machine or in a runtime container. Find your symptom, its cause, and the fix."
type: read-and-use
product: kei
nav_group: Troubleshooting
nav_order: 10
---

# Troubleshoot setup

Start with `kei doctor`. Then find the symptom you see.

## Install and sign in {#setup}

- [Install problems](/kei/get-started/fix-install-problems) {#install-and-sign-in}: [the installer says "Permission denied"](/kei/get-started/fix-install-problems#permission-denied) {#install-sh-fails-with-permission-denied-writing-to-usr-local-bin}, [`kei.yaml` cannot be opened](/kei/get-started/fix-install-problems#cannot-open-kei-yaml) {#kei-runtime-bootstrap-fails-read-config-open-config-kei-yaml}, or [`kei` prints kubectl output](/kei/get-started/fix-install-problems#kubectl-output)
- [Sign-in problems](/kei/get-started/fix-sign-in-problems): ["invalid OAuth state"](/kei/get-started/fix-sign-in-problems#invalid-oauth-state) {#sign-in-on-a-phone-fails-with-invalid-oauth-state}, [sign-in still fails](/kei/get-started/fix-sign-in-problems#sign-in-still-fails) {#sign-in-still-fails}, or [you are asked for a runtime token](/kei/get-started/fix-sign-in-problems#runtime-token) {#kei-setup-prompts-runtime-installation-token-and-you-do-not-know-where-to-find-it}

## Sync and console

- [Sync and hooks](/kei/get-started/fix-sync-and-hooks) {#sync-and-hooks}: [`kei harness list` is empty](/kei/get-started/fix-sync-and-hooks#empty-list) {#harness-list-is-empty-after-sync}, or [hooks are not active](/kei/get-started/fix-sync-and-hooks#hooks-not-active) {#hooks-are-not-active-after-running-kei-harness-sync}
- [Console setup](/kei/get-started/fix-console-setup) {#console-setup}: [a step does not tick](/kei/get-started/fix-console-setup#step-does-not-tick) {#a-setup-step-does-not-tick}, ["No group grant reaches this agent yet"](/kei/get-started/fix-console-setup#no-group-grant) {#no-group-grant-reaches-this-agent-yet}, ["Something went wrong"](/kei/get-started/fix-console-setup#something-went-wrong) {#policies-page-shows-something-went-wrong-after-changing-the-subject-to-agent}, or [the control-plane URL shows 404](/kei/get-started/fix-console-setup#control-plane-404) {#opening-the-control-plane-url-in-a-browser-shows-404}

## Runtime

- [Missing sessions](/kei/get-started/fix-missing-sessions) {#runtime-and-sessions}: [sessions do not appear](/kei/get-started/fix-missing-sessions#sessions-do-not-appear) {#sessions-do-not-appear-in-the-console}, and [how to read the logs](/kei/get-started/fix-missing-sessions#read-the-runtime-logs) {#read-the-runtime-logs}
- [Runtime status](/kei/get-started/fix-runtime-status): [an installation is not connected](/kei/get-started/fix-runtime-status#not-connected) {#runtime-heartbeat-and-audit-health}, [health tiles show "Unavailable"](/kei/get-started/fix-runtime-status#health-tiles-show-unavailable) {#health-tiles-show-unavailable}, or [an agent or model is not ready](/kei/get-started/fix-runtime-status#agent-and-model-readiness) {#agent-and-model-readiness}
- [Runtime container](/kei/get-started/fix-a-runtime-container) {#runtime-container}: ["certificate signed by unknown authority"](/kei/get-started/fix-a-runtime-container#certificate-error) {#tls-certificate-signed-by-unknown-authority}, [install the CA bundle](/kei/get-started/fix-a-runtime-container#install-the-ca-bundle) {#install-the-ca-bundle}, and [check the fix](/kei/get-started/fix-a-runtime-container#check-the-fix) {#verify}

## Other problems

- [The deny doesn't happen](/kei/get-started/fix-a-missing-deny), or [why was this denied?](/kei/policies/why-was-this-denied)
- [CLI sign-in errors](/kei/reference/cli#sign-in-troubleshooting) and [connector secrets that stay pending](/kei/runtime/secret-manager#troubleshooting)
- Still stuck? Reinstall from [Install the kei CLI](/kei/get-started/install-the-cli), ask in [the developer community](https://discord.gg/g6QaTYWXDa), or [report a bug from your terminal](/kei/connect-your-harness/report-a-bug).
