---
title: Operation contracts
description: "How proto contracts describe each connector operation, and why the agent, not Kei, calls the external service."
type: reference
product: kei
nav_group: Connect data
nav_order: 82
---

# Operation contracts

This page covers the typed contracts behind [Connectors, explained](/kei/connectors/connectors-explained).

Each shipped connector has an **operation contract**: a proto definition of every operation the connector exposes, under `proto/kei/connectors/<connector>/v1/` in [`kei-connector-contracts`](https://github.com/HaikeiLabs/kei-connector-contracts). An operation id is a dotted name such as `github.issues.get` or `database.query.run`, and it is also the policy target (`connector:github.*` matches every GitHub operation).

Proto is the schema language. buf generates plain Go, Python, TypeScript, and Rust types from the same files — there are no gRPC services, no grpc-gateway, and no generated HTTP clients that relay calls. The generated types describe the request the agent sends and the response it unmarshals; the agent still makes the provider call, and the runtime stays decision-only. Operation contracts carry no provider payloads, results, customer content, or credential values.

The contracts shipped today cover GitHub, Linear, the generic HTTP API, and the generic database connector; the [Connector catalog](/kei/connectors/connector-catalog) lists each operation and links to its proto file. Contracts are additive within a version, and `buf breaking` enforces it.

## Who writes {#who-writes}

Kei authorizes; agents perform. When an agent requests a connector operation:

1. The agent sends the request to `kei-proxy authorize`.
2. Kei checks the workspace policy bundle and returns allow or deny.
3. On allow, the agent performs the operation using the connector's credential.
4. The audit hook reports a redacted summary — no payloads, no secret values.

Kei never initiates a connection to an external service, never stores data from a connector operation, and never modifies data on a connector's service. All data flows directly between the agent and the external service.
