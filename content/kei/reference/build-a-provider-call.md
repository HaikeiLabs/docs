---
title: Build the provider call after an allow
description: "Step 4 of the custom connector example: build the provider request from the template after kei-proxy allows the call, inject the credential, and run it."
type: read-and-use
product: kei
nav_group: Custom connectors
nav_order: 45
nav_parent: kei/reference/write-a-connector-tool-definition
---

# Build the provider call after an allow

This is step 4 of the worked example in [Contracts, Agentware, and how to build a custom connector](/kei/reference/contracts-vs-agentware). After the runtime allows the call, the agent builds the provider request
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

Next: [the key invariants](/kei/reference/provider-call-invariants).
