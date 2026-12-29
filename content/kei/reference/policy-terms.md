---
title: Policy and audit terms
description: "What Kei policies, dual identity, audit record and related words mean in the Kei docs."
type: reference
product: kei
nav_group: Reference
nav_order: 83
nav_parent: kei/reference/glossary
---

# Policy and audit terms

Part of [Kei terms](/kei/reference/glossary).

## Kei policies

Deterministic guardrails on the tool calls an agent can make, enforced by the Kei runtime (kei-proxy).

## Guardrails

The checks in your agent's own workflow, such as Agentware middleware: policy rules, response validators, step limits. Kei's tool-call permissions are called Kei policies, not guardrails; see [Kei policies](#kei-policies).

## Dual identity

The workload identity of a running service and the delegated identity of the person it acts for. Kei records whose authority was used when a supported action runs on a person's behalf.

## Audit record

The record Kei writes for every protected tool call: who invoked the agent, the call itself, and the decision the runtime made.
