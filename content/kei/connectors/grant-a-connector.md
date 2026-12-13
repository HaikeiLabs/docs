---
title: Grant a connector
nav_title: Grant a data source to a group
description: "Create a connector with the kei CLI and give a group access to use it. Requires the owner or admin role."
type: make-and-maintain
product: kei
validated: 2026-10-22
validated_with: kei v0.2.10
nav_group: Connect data
nav_order: 1
---

# Grant a connector

Create a connector, set its credential, then let a group use it. You need the owner or admin role in the organization.

## Prerequisites

- You are signed in with the `kei` CLI (`kei login`).
- You know which workspace to use (or set `KEI_WORKSPACE`).
- You know which connector template or provider you need.

## Steps {#steps}

1. [Create the connector with the CLI](/kei/connectors/create-a-connector) {#1-create-the-connector}{#with-the-cli}, or [in the console](/kei/connectors/add-a-connector-in-the-console) {#in-the-console}. The [create flags](/kei/connectors/connector-create-flags) are listed separately.
2. Set the credential: [connect your own account](/kei/connectors/connect-your-own-account) {#2-set-the-credential}{#oauth-per-user}, [point to a secret](/kei/connectors/set-a-shared-credential#secret-references) {#opaque-reference-connectors-httpapi-skillsrepo}, or [connect a shared account](/kei/connectors/set-a-shared-credential#shared-oauth) {#shared-oauth-connectors}.
3. [Test the connector](/kei/connectors/test-a-connector) {#3-test-the-connector}.
4. [Allow or deny it for a group](/kei/connectors/allow-or-deny-a-connector) {#4-grant-access-with-a-policy}. If an agent tool needs its credential, [name the connector on the grant](/kei/connectors/name-the-connector-on-a-grant) {#name-the-connector-when-you-grant-a-harness-tool}, [with the CLI](/kei/connectors/name-the-connector-with-the-cli) {#with-the-cli-1} or [in the console](/kei/connectors/name-the-connector-in-the-console) {#in-the-console-1}. Time-bound grants have a [known limitation](/kei/connectors/name-the-connector-on-a-grant#known-limitation-time-bound-access-grants) {#known-limitation-time-bound-access-grants}.
5. [Check who can use it](/kei/connectors/check-connector-access) {#check-it-worked}.

## Learn more

- [Best practices](/kei/connectors/test-a-connector#best-practices) {#best-practices}: broad grants first, then finer ones
- [Connectors, explained](/kei/connectors/connectors-explained): connector kinds, credentials, and how authorization works
- [How Kei decides](/kei/reference/how-kei-decides): policy ordering and precedence
- [Policy file syntax](/kei/reference/policy-file-syntax): source and target pattern reference
