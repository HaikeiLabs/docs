---
title: Operation contracts in the specification
description: "The typed proto description of each connector operation: the operation option and the types buf generates from it."
type: reference
product: kei
nav_group: Custom connectors
nav_order: 63
nav_parent: kei/reference/kei-connector-contracts
---

# Operation contracts in the specification

This is part of the specification in [Contracts, Agentware, and how to build a custom connector](/kei/reference/contracts-vs-agentware). [Operation ids and versions](/kei/reference/operation-contract-versions) follow.

An operation contract is the typed description of one connector operation. It
lives in `proto/kei/connectors/<connector>/v1/<resource>.proto`, one file per
resource, with an `<Op>Request` and `<Op>Response` message pair for each
operation. GitHub, Linear, the generic HTTP API, and the generic database
connector ship contracts today; the [connector catalog](/kei/connectors/connector-catalog)
links every shipped operation to its proto file.

Each request message carries the operation option defined in
`proto/kei/contracts/v1/options.proto`:

```protobuf
option (kei.contracts.v1.operation) = {
  id: "github.issues.get"
  connector: "github"
  class: OPERATION_CLASS_READ
  http_method: "GET"
  path_template: "/repos/{owner}/{repository}/issues/{issue_number}"
  scopes: ["issues:read"]
  credential_placement: CREDENTIAL_PLACEMENT_HEADER_BEARER
};
```

The option records the operation id, its connector, whether it is a read or a
write, the HTTP method and path template, the OAuth scopes it needs, and where
the credential is placed. It never records a credential value.

Proto is the **schema language only**:

- buf generates plain Go, Python, TypeScript, and Rust structs and types from
  the same files, so one generated type unmarshals the provider's real payload
  in any supported language.
- There are no gRPC services, no grpc-gateway, and no generated HTTP clients
  that relay calls. The agent makes every provider call.
- The runtime (`kei-proxy`) stays decision-only (ADR-039): it authorizes,
  releases the credential, and audits; it never executes the operation.
