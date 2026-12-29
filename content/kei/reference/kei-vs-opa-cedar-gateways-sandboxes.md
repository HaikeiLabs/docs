---
seo_title: Kei compared with OPA, Cedar, MCP gateways and sandboxes
title: Kei compared with OPA, Cedar, MCP gateways and sandboxes
description: "How Kei relates to Open Policy Agent, Cedar, MCP gateways and sandboxes: what each decides, where it runs, and how to use them together."
type: reference
product: kei
nav_group: How Kei works
nav_order: 120
---

# Kei compared with OPA, Cedar, MCP gateways and sandboxes

Kei policies are deterministic guardrails for the tool calls your agent can make. Open Policy Agent (OPA) and Cedar are policy engines that you embed in your own service. Kei is one policy layer, enforced locally: the Kei runtime (`kei-proxy`) runs beside the agent, ties each decision to the person the agent works for, and records it in an audit log. These tools answer different questions, so they often work together.

## At a glance

| | What it decides | Where it runs |
| --- | --- | --- |
| **Kei** | Whether a caller may make one tool call, shell command, skill load, path access, connector call or MCP tool call. Any matching deny wins | `kei-proxy` on the same host or in the same container as the agent, deciding from a cached policy bundle. For Claude Code, Codex and OpenCode, Kei renders rules into the coding agent's own permission settings |
| [OPA](/kei/reference/kei-and-opa) {#open-policy-agent-opa} | Whatever your Rego policy computes from the input you send | A server you query over HTTP, or a Go library in your program |
| [Cedar](/kei/reference/kei-and-cedar) {#cedar} | Allow or deny for a principal, action, resource and context. A matching `forbid` overrides a `permit` | A library in your application, or a managed service such as Amazon Verified Permissions |
| [MCP gateway](/kei/reference/kei-and-mcp-gateways) {#mcp-gateways} | Which MCP tools a client can reach through the gateway, and the credentials each server gets | A proxy between MCP clients and servers, run by you or as a managed service |
| [Sandbox](/kei/reference/kei-and-sandboxes) {#sandboxes} | Which files and network hosts a process may reach | The operating system of the machine or container |

Select a tool for a longer comparison, or read how to [use them together](/kei/reference/use-kei-with-other-tools) {#using-them-together}. Also compare [identity and audit](/kei/reference/compare-identity-and-audit), and [coding-agent support and failure behavior](/kei/reference/compare-agent-support-and-failure).

## Learn more

See [How Kei decides](/kei/reference/how-kei-decides), [Deterministic guardrails](/kei/reference/deterministic-guardrails), and [How policy bundles reach a runtime](/kei/reference/how-policy-bundles-reach-a-runtime).
