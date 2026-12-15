---
title: Build the provider call after an allow
description: "Step 4 of the custom connector example: build the provider request from the template after kei-proxy allows the call, then run it."
type: read-and-use
product: kei
nav_group: Reference
nav_order: 1025
---

# Build the provider call after an allow

This is step 4 of the worked example in [Contracts, Agentware, and how to build a custom connector](/kei/reference/contracts-vs-agentware). After the runtime allows the call, the agent builds the provider request from the same template:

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
    if err := injectCredential(tpl, req, credential); err != nil {
        return nil, err
    }

    // Execute the provider call.
    httpReq, _ := http.NewRequest(req.Method, req.URL, req.Body)
    for k, v := range req.Headers {
        httpReq.Header.Set(k, v)
    }

    return http.DefaultClient.Do(httpReq)
}
```

`BuildRequest` returns a `ProviderRequest` with the method, URL, headers (from `in: header` args), and body ready. No credential is present.

Next: [inject the released credential](/kei/reference/inject-a-released-credential).
