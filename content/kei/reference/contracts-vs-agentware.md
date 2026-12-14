---
seo_title: Contracts, Agentware, and custom connectors
title: Contracts, Agentware, and how to build a custom connector
description: "How kei-connector-contracts, Agentware, and connectors fit together, and how to build a custom connector."
type: reference
product: kei
nav_group: Reference
nav_order: 10
---

# Contracts, Agentware, and how to build a custom connector

Kei checks agent tool calls through three layers that serve different roles:

- **kei-connector-contracts** is the platform specification — the canonical
  operation contracts (proto), schemas, and validators that define what a tool
  definition looks like, which operations a connector exposes, and what a
  agent must send to get an allow or deny from the runtime.
- **Agentware** is the SDK that implements the specification — it imports
  contracts, validates tool call templates, registers tools in one sync, and
  builds the provider HTTP call after the runtime allows it.
- **The runtime (`kei-proxy`)** is decision-only: it authorizes, passes
  credentials through, and audits. It never executes a provider call or stores
  provider data (ADR-039).

This page explains the split, where each layer lives, when you use one versus
the other, and walks through a complete custom-connector example.

For the full list of connectors and their status, see the
[Connector catalog](/kei/connectors/connector-catalog), and for how each
credential model works, see [Connector authentication](/kei/connectors/connector-auth).

## Contents

- [Contract vs SDK vs runtime](#contract-vs-sdk-vs-runtime)
- [kei-connector-contracts: the platform specification](#kei-connector-contracts-the-platform-specification)
- [Operation contracts](#operation-contracts)
- [Agentware: the SDK and engine](#agentware-the-sdk-and-engine)
- [The runtime is decision-only](#the-runtime-is-decision-only)
- [The providers package: when to use it versus a template](#the-providers-package-when-to-use-it-versus-a-template)
- [Worked example: a custom connector end to end](#worked-example-a-custom-connector-end-to-end)

## Contract vs SDK vs runtime

| Layer | Repository | What it is | Who uses it |
|-------|-----------|------------|-------------|
| **Contracts** | `github.com/HaikeiLabs/kei-connector-contracts` | Platform spec: operation contracts (proto), tool definition schemas, call template validator, capability declarations, provider client interfaces, conformance tests | Every agent that goes through the runtime must meet this contract. The catalog uses it as a spec library. |
| **Agentware** | `github.com/HaikeiLabs/agentware` | SDK and generic engine: imports contracts, validates templates, converts them to tool registrations, builds provider requests after an allow, syncs tool manifests | Agent developers who add Kei policies to a custom agent. |
| **Runtime** | `github.com/HaikeiLabs/kei-connector-runtime` | `kei-proxy` — the local decision point (authorize, credential pass-through, audit). No provider calls, no data storage. | Every agent installation on a developer machine or server. |

## kei-connector-contracts: the platform specification

The contracts repository (`kei-connector-contracts`) is the authoritative
definition of **what a protected tool call looks like**. It contains:

- **JSON Schemas** for tool definitions
  (`schemas/tool-definition.v1.schema.json`) and the stricter tool-call
  template profile (`schemas/tool-call-template.v1.schema.json`).
- **Shipped tool definitions** for every built-in connector
  (`schemas/*.tool-definition.v1.json`) — Linear, GitHub, Google Drive,
  Notion, Discord, Grafana, `http_api`, and more.
- **The `calltemplate` package** — a Go validator that reads a template file
  and returns every problem in one joined error. It checks for valid names,
  closed parameter schemas, correct transport metadata, and — critically —
  that no secret value or placeholder-impersonating credential has been
  embedded in the template.
- **The `schemas` package** — embeds all shipped schemas and tool definitions
  in an `embed.FS` so agents can load them without filesystem paths:

  ```go
  import "github.com/HaikeiLabs/kei-connector-contracts/schemas"

  data, _ := schemas.FS.ReadFile("github.tool-definition.v1.json")
  templates, err := calltemplate.Parse(data)
  ```

- **Capability declarations** — every connector operation maps to a named
  capability such as `issue.read`, `pull_request.write`, or `file.search`.
  The `contract` package defines the capability structure and the
  `ValidateCall` gate.
- **The `providers` package** — a stable, agent-consumable Go library of
  connector clients (see [its own section below](#the-providers-package-when-to-use-it-versus-a-template)).
- **Conformance tests** — `calltemplate/calltemplate_test.go` and
  `conformance/tool_call_templates_test.go` pin the schemas, permissions,
  and transport fields against the hand-written definitions they replace.

An agent pins a contracts version into its image at build time (the same way
it pins `kei-proxy.version`). At startup it reads the template files it needs,
validates them, and either proceeds or aborts loudly. A template that fails
validation is a startup error — the agent must not register a partial set.

### Tool call template profile {#tool-call-template-profile}

A **tool call template** is a `kei.tool-definition/v1` entry read under the
stricter `tool-call-template.v1.schema.json` profile. Every template must:

1. Carry a tool schema in `parameters` — either a list of named parameters or
   a JSON Schema object with `type: object`, `additionalProperties: false`,
   and every `required` name present in `properties`.
2. Have a `permission`, `description`, a unique `name`, and no unknown fields.
3. If `binding.transport` is present: a valid HTTP method, a `url_template`,
   valid `auth.placement`, and every `{placeholder}` in the URL template
   covered by an `args` entry with `in: path`.
4. Contain **no secret** — no token-shaped values, no literal `Bearer`/`Basic`
   credential, no `user:pass@` in a URL, no secret-named key holding a literal
   value.

The Go validator (`calltemplate.Parse` or `calltemplate.LoadFile`) enforces
all of this plus the secret checks that JSON Schema cannot express.

### How an agent imports and uses templates {#how-a-harness-imports-and-uses-templates}

1. **Build time:** pin a contracts version (a git tag) in the image, for
   example a `kei-connector-contracts.version` file next to `kei-proxy.version`,
   and copy `schemas/` from that tag into the image.
2. **Startup:** for each function the agent runs, name the tools it needs.
   Read the matching `schemas/<connector>.tool-definition.v1.json` files and
   select entries by `name`. A missing name is a startup error.
3. **Validate:** call `calltemplate.Parse(data)` or
   `calltemplate.LoadFile(path)`. Every problem is reported in one joined
   error — fix all of them before proceeding.
4. **Register:** convert the validated templates to tool specifications and
   sync them to Kei in **one** registration. Any validation or sync error
   aborts startup loudly.
5. **After an allow:** look up the template by tool name, fill `url_template`
   placeholders and `args` from the tool arguments, apply any encoding
   (for example `base64`), then inject the credential that the runtime
   released at the `auth.placement` / `auth.name` / `auth.scheme` the
   template declares. The template itself never holds a credential.

## Operation contracts {#operation-contracts}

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

Operation ids are policy targets under the existing dot-segment matching:
`connector:github.*` matches `github.issues.get`, and `connector:github.contents.*`
matches only the contents operations. No policy schema change is needed.

Contracts are additive within a version and `buf breaking` enforces it; a
breaking change takes a v2. Runtime unmarshal discards unknown fields so a
provider can add a key without breaking a release, while a strict drift check
uses the same synthetic fixtures to catch a payload that no longer fits the
declared shape. Fixtures are synthetic or sanitized only — never customer data
and never a credential value.

## Agentware: the SDK and engine

The [Agentware SDK](https://github.com/HaikeiLabs/agentware) wraps
kei-connector-contracts so that agents import only Agentware types and
never depend on contracts directly. It provides the generic engine that:

1. **Validates and loads tool call templates** — `calltemplate.Parse`,
   `LoadFile`, and `ParseFS` are thin wrappers over the contracts package.
   The public API exposes only Agentware types (`calltemplate.Template`,
   `calltemplate.Binding`, etc.):

   ```go
   import "github.com/haikeilabs/agentware/go/kei/calltemplate"

   tpls, err := calltemplate.Parse(data)
   // or from an fs.FS:
   tpls, err := calltemplate.ParseFS(schemas.FS, "linear.tool-definition.v1.json")
   ```

2. **Converts templates to tool registrations in one sync** —
   `calltemplate.ToToolSpecs` converts validated templates to
   `[]toolspec.ToolSpec`, ready for one-shot manifest registration through
   `toolsync.Sync` or `SocketRegistrar.Send`. Each template becomes a
   connector-bound tool with the required capabilities derived from its
   `permission` field:

   ```go
   specs, err := calltemplate.ToToolSpecs(tpls, "my-agent-id")
   // specs is []toolspec.ToolSpec. Set a Plan on each spec, then build the
   // manifest with toolspec.MarshalManifestV4 and send it with toolsync.Sync.
   ```

3. **Builds the provider call after an allow** — `calltemplate.BuildRequest`
   takes a validated template and the tool call arguments (as the LLM
   provided them) and returns a `ProviderRequest` with placeholders filled,
   query parameters set, headers populated, and the body constructed with any
   required encoding. The credential is **never** included — it is injected
   by the agent after the allow decision:

   ```go
   req, err := calltemplate.BuildRequest(tpl, args)
   // req.Method, req.URL, req.Headers, req.Body are ready.
   // The agent adds the credential header from the released token.
   ```

4. **Syncs the tool manifest** — `toolsync.Sync` sends the tool manifest to
   the Kei control plane (`PUT /api/v1/runtime/tools`). It retries with
   exponential backoff and fails closed if registration fails:

   ```go
   import "github.com/haikeilabs/agentware/go/kei/toolsync"

   cfg, _ := toolsync.ConfigFromEnv(nil) // reads KEI_RUNTIME_* variables
   result, err := toolsync.Sync(ctx, manifest, cfg, true)
   ```

   The `SocketRegistrar` does the same over a local runtime socket
   (`POST /v1/tools:register`).

Agentware ships in **Go**, **Python**, and **TypeScript**. Each language
provides a `KeiProxyEvaluator` over `kei-proxy authorize`. The language
guides are at [Build your first agent](/agentware/build/overview).

### Why not import contracts directly? {#why-not-import-contracts-directly}

Agentware re-exports the contracts types so that a custom connector author
needs **only the Agentware dependency**. The Agentware API must not expose
contracts types as required imports — nothing generic may mention a specific
connector. An agent that uses Agentware never adds
`github.com/HaikeiLabs/kei-connector-contracts` to its `go.mod`. The type
aliases are transparent: `calltemplate.Template` is literally
`contracts.Template`, but the import path stays `agentware`.

## The runtime is decision-only

The `kei-proxy` binary (kei-connector-runtime) implements ADR-039: it is a
**decision-only enforcement point**. It:

- **Authorizes** tool calls via `kei-proxy authorize` — evaluating the local
  policy bundle against the caller identity, requested tool, action, and
  resource. Returns allow or deny with a `reason_code` and optional `hint`.
- **Passes credentials through** — for OAuth connectors the catalog proxies
  the access token to the runtime (in memory, for one call). For
  secret-backed connectors the runtime resolves the credential from the
  configured secret manager. The credential is released to the agent only
  after an allow.
- **Audits** — emits redacted audit records (digests only, no payloads, no
  credentials) to the `KEI_PROXY_AUDIT` JSONL file for collection and upload.

The runtime **never** executes a provider call, stores provider data, or
routes MCP calls (the runtime no longer routes `/mcp`). Provider execution is the
agent's responsibility — Agentware's `BuildRequest` helps the agent build
the call, but the runtime itself only decides.

### The authorize flow

```mermaid
sequenceDiagram
    participant H as Agent (agentware)
    participant R as kei-proxy (runtime)
    participant C as Kei control plane
    participant P as Provider API

    H->>R: POST /v1/authorize (tool, user, args-digest)
    R->>R: Evaluate local policy bundle
    alt allow
        R->>H: {decision: allow, credential_hint, ...}
        H->>H: BuildRequest from template + args
        H->>H: Inject released credential
        H->>P: Provider call (credential in header)
        P->>H: Response
    else deny
        R->>H: {decision: deny, reason_code, hint}
    end
    R->>C: Audit event (digests only)
```

The runtime evaluates policy **locally** — it caches the signed, versioned
policy bundle and never calls the control plane for the hot-path decision.
Only credential release and audit upload are online operations.

## The providers package: when to use it versus a template

The `providers` package in `kei-connector-contracts` is a **stable,
agent-consumable Go library** of protected connector clients (ADR-036
section 9.2). It is **kept, not retired** — the owner confirmed this on
2026-10-24. The runtime no longer runs the executors that imported it, but the
package itself and its two `kei` CLI users stay.

### What the providers package is

Each provider constructor takes a `CredentialResolver` and an `*http.Client`
and returns a client bound to the provider's fixed base endpoint. The client
resolves no credential on its own and never imports `kei-connector-runtime`:

```go
import "github.com/HaikeiLabs/kei-connector-contracts/providers"

client, _ := providers.New(contract.ProviderGitHub)
result, err := client.Invoke(ctx, meta, inv, payload)
```

The `providers.Client` interface is the provider-neutral seam. Every
connector — GitHub, Linear, Google Drive, Gmail, Discord, Grafana, Notion,
Tito, CRM, `http_api`, `skills_repo` — implements it.

### When to use providers versus a template

| Use case | Recommended approach |
|----------|---------------------|
| Your agent is written in **Go** and needs a full typed client with structured results and typed errors | Use `providers` directly. Import `github.com/HaikeiLabs/kei-connector-contracts/providers`. |
| Your agent needs to describe a provider call as **HTTP transport metadata** (method, URL template, auth placement, args mapping) | Use a **tool call template**. The same file registers the tool and drives the call. Works in Go, Python, TypeScript. |
| You are writing a **custom connector** for a REST API that has no built-in provider client | Write a **tool call template**. No Go client code needed. |
| You need a **language other than Go** | Templates work everywhere. `providers` is Go-only. |
| You need **fine-grained redaction** or **capability-specific result shaping** that the built-in provider clients handle | Use `providers` — the redaction is built into each client. For a template, the agent does the redaction. |

Both approaches are valid. Templates are **additive** — they do not deprecate
or replace `providers`. The Agentware template engine (`BuildRequest`) is an
alternative path that does not require a Go client per provider.

### How templates and providers relate

For a provider that already has a `providers` client (like Linear), a template
describes the same operation as HTTP metadata. The template says "send a POST
to `https://api.linear.app/graphql` with these body fields"; the `providers`
package says "call `linear.New(...)` then `client.Invoke(...)`". Both hit the
same API — one through a generic HTTP builder, the other through a typed Go
client. An agent can use either, or both for different operations.

## Worked example: a custom connector end to end

This example builds a **custom connector** for a fictional
`statuspage.io`-style API. It defines one tool (`statuspage.list_incidents`),
validates it, registers it, and builds the provider call after an allow. Every
command shown below has been verified against the real Agentware and contracts
code.

### 1. Write the tool definition

Create a file `schemas/statuspage.tool-definition.v1.json`:

```json title="schemas/statuspage.tool-definition.v1.json"
[
  {
    "schema": "kei.tool-definition/v1",
    "name": "statuspage.list_incidents",
    "description": "List current incidents from the governed Statuspage",
    "parameters": [
      {
        "name": "page_id",
        "description": "ID of the Statuspage page",
        "type": "string",
        "required": true
      },
      {
        "name": "page",
        "description": "Page number (starts at 1)",
        "type": "integer",
        "required": false,
        "default": 1
      },
      {
        "name": "per_page",
        "description": "Incidents per page",
        "type": "integer",
        "required": false,
        "default": 25
      }
    ],
    "permission": "statuspage.read",
    "category": "statuspage",
    "service": "statuspage",
    "version": "1.0.0",
    "tags": ["incidents-read", "governed-connector"],
    "binding": {
      "connector_id": "conn_statuspage_1",
      "transport": {
        "method": "GET",
        "url_template": "https://api.statuspage.io/v1/pages/{page_id}/incidents",
        "auth": {
          "placement": "header",
          "name": "Authorization",
          "scheme": "OAuth"
        },
        "args": {
          "page_id": {
            "in": "path"
          },
          "page": {
            "in": "query",
            "name": "page"
          },
          "per_page": {
            "in": "query",
            "name": "per_page"
          }
        }
      }
    }
  }
]
```

The template declares:

- A permission gate (`statuspage.read`) that the policy bundle checks
- An HTTP GET to `https://api.statuspage.io/v1/pages/{page_id}/incidents`
- Two query parameters (`page`, `per_page`) mapped from tool arguments
- An auth placement — the agent injects the credential into the
  `Authorization: OAuth <token>` header after the allow. The template
  holds only the placement metadata, never the credential value.

### 2. Validate the template

With the Agentware Go SDK:

```go
package main

import (
    "fmt"
    "os"

    "github.com/haikeilabs/agentware/go/kei/calltemplate"
)

func main() {
    data, err := os.ReadFile("schemas/statuspage.tool-definition.v1.json")
    if err != nil {
        fmt.Fprintf(os.Stderr, "error reading file: %v\n", err)
        os.Exit(1)
    }

    tpls, err := calltemplate.Parse(data)
    if err != nil {
        // Every problem is reported in one joined error.
        fmt.Fprintf(os.Stderr, "validation failed:\n%v\n", err)
        os.Exit(1)
    }

    fmt.Printf("Validated %d templates:\n", len(tpls))
    for _, t := range tpls {
        fmt.Printf("  - %s (%s)\n", t.Name, t.Description)
    }
}
```

Output:

```
Validated 1 templates:
  - statuspage.list_incidents (List current incidents from the governed Statuspage)
```

If the template has problems — a missing `permission`, an open parameter
schema, a URL placeholder without a matching `args` entry — `Parse` returns
them all at once. Fix every problem before proceeding.

### 3. Register the tool with Kei

Convert the validated template to a `ToolSpec`, add a plan, and sync it. The
tool uses a connector, so it must have a `plan`: it tells Kei which connector
operation each call is. For the registration, the agent ID and the
`connector_id` in the template must be the UUIDs Kei gave them. This code needs
Agentware 0.21.0 or later.

> **Warning:** `replace` removes every tool this runtime installation registered that is not in the manifest. To keep them, use `toolspec.SyncModeMerge`.

```go
import (
    "context"
    "fmt"

    "github.com/haikeilabs/agentware/go/kei/calltemplate"
    "github.com/haikeilabs/agentware/go/kei/toolsync"
    "github.com/haikeilabs/agentware/go/toolspec"
)

// Convert templates to tool specifications for one-shot registration.
specs, err := calltemplate.ToToolSpecs(tpls, agentID)
if err != nil {
    // Missing name, permission, or connector_id is a startup error.
    panic(err)
}

// The plan: one operation that needs the statuspage.read capability.
specs[0].Plan = map[string]any{
    "args_schema": map[string]any{
        "type": "object",
        "properties": map[string]any{
            "page_id":  map[string]any{"type": "string"},
            "page":     map[string]any{"type": "integer"},
            "per_page": map[string]any{"type": "integer"},
        },
        "required":             []any{"page_id"},
        "additionalProperties": false,
    },
    "context_schema": map[string]any{
        "type": "object", "properties": map[string]any{}, "additionalProperties": false,
    },
    "operations": []any{map[string]any{
        "id":                         "list-incidents",
        "capability":                 "statuspage.read",
        "provider_resource_template": "incidents",
        "provider_input":             map[string]any{},
    }},
}

// Build the kei.tool-manifest/v4 document.
manifest, err := toolspec.MarshalManifestV4(specs, toolspec.SyncModeReplace)
if err != nil {
    panic(err)
}

// Sync to Kei (reads KEI_RUNTIME_CONTROL_PLANE_URL and KEI_RUNTIME_TOKEN
// from the environment).
cfg, err := toolsync.ConfigFromEnv(nil)
if err != nil {
    panic(err)
}

result, err := toolsync.Sync(context.Background(), manifest, cfg, true)
if err != nil {
    // Retries with exponential backoff; if it still fails the agent
    // must refuse to serve (fail closed).
    panic(err)
}
fmt.Printf("Registered %d tools with Kei\n", result.ToolCount)
```

The sync sends a `PUT /api/v1/runtime/tools` with the
[`kei.tool-manifest/v4`](https://github.com/HaikeiLabs/agentware/blob/main/docs/tool-manifest-versions.md)
document. A network failure or non-2xx answer is retried up to 5 times with
exponential backoff. If all attempts fail, the agent must refuse to serve.

### 4. Authorize and build the provider call

After the runtime allows the call, the agent builds the provider request
from the same template:

```go
import (
    "net/http"
    "net/url"

    "github.com/haikeilabs/agentware/go/kei/calltemplate"
)

// This runs after kei-proxy returns allow.
// `tpl` is the validated template (statuspage.list_incidents).
// `args` is the tool call arguments from the LLM.
func executeAfterAllow(tpl calltemplate.Template, args map[string]any, credential string) (*http.Response, error) {
    // Build the provider request — placeholders filled, query params set,
    // headers populated. Credential is NOT injected yet.
    req, err := calltemplate.BuildRequest(tpl, args)
    if err != nil {
        return nil, err
    }

    // Inject the credential that the runtime released after the allow.
    // The template's auth placement tells us where: header, query, or none.
    if tpl.Binding != nil && tpl.Binding.Transport != nil && tpl.Binding.Transport.Auth != nil {
        auth := tpl.Binding.Transport.Auth
        switch auth.Placement {
        case "header":
            scheme := auth.Scheme // e.g. "OAuth", "Bearer"
            if scheme != "" {
                req.Headers[auth.Name] = scheme + " " + credential
            } else {
                req.Headers[auth.Name] = credential
            }
        case "query":
            // For query placement, add it to the query string.
            u, err := url.Parse(req.URL)
            if err != nil {
                return nil, err
            }
            q := u.Query()
            q.Set(auth.Name, credential)
            u.RawQuery = q.Encode()
            req.URL = u.String()
        // case "none": no injection needed
        }
    }

    // Execute the provider call.
    httpReq, _ := http.NewRequest(req.Method, req.URL, req.Body)
    for k, v := range req.Headers {
        httpReq.Header.Set(k, v)
    }

    return http.DefaultClient.Do(httpReq)
}
```

Key invariants:

- The **template never holds the credential**. The `auth` block describes
  placement only (`header`, `query`, `none`) — the value comes from the
  runtime's credential release.
- The credential is injected **after** the allow decision, per ADR-039.
- `BuildRequest` returns a `ProviderRequest` with the method, URL, headers
  (from `in: header` args), and body ready. No credential is present.

### 5. The full startup flow

```mermaid
flowchart TD
    A["Build time: pin contracts version<br/>copy schemas/ into image"] --> B
    B["Startup: read template files<br/>select entries by name"] --> C["calltemplate.Parse()<br/>validate every entry"]
    C -- "error" --> D["Fail loudly<br/>do not register partial set"]
    C -- "ok" --> E["calltemplate.ToToolSpecs()<br/>convert to ToolSpec"]
    E --> F["toolsync.Sync()<br/>register in ONE call"]
    F -- "error" --> D
    F -- "ok" --> G["Serve: accept tool calls"]
    G --> H["LLM calls tool → agent sends<br/>kei-proxy authorize"]
    H -- "deny" --> I["Return deny to LLM"]
    H -- "allow" --> J["(1) BuildRequest from template + args<br/>(2) Inject credential from runtime<br/>(3) Execute provider call<br/>(4) Return response to LLM"]
```

### Complete example directory structure

```
my-agent/
├── schemas/
│   ├── statuspage.tool-definition.v1.json   # custom connector
│   └── ...                                   # other connectors
├── main.go                                   # startup and serve
├── go.mod
└── go.sum
```

The `go.mod` depends only on Agentware:

```
require github.com/haikeilabs/agentware/go v0.21.0
```

No direct dependency on `kei-connector-contracts` is needed — Agentware wraps
it transparently.

## Learn more

- [Build your first agent](/agentware/build/overview) — language-specific setup guides
- [How Kei decides](/kei/reference/how-kei-decides) — policy ordering and precedence
- [Connectors, explained](/kei/connectors/connectors-explained) — how connectors work
- [Tools and capabilities](/kei/reference/tools-and-capabilities) — capability target semantics
- [Agentware SDK repository](https://github.com/HaikeiLabs/agentware)
- [kei-connector-contracts repository](https://github.com/HaikeiLabs/kei-connector-contracts)
- [Tool call templates design](https://github.com/HaikeiLabs/kei-connector-contracts/blob/main/docs/tool-call-templates.md)
