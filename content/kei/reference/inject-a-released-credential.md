---
title: Inject the released credential
description: "Step 4, continued: put the credential kei-proxy released into the provider request at the place the template declares."
type: read-and-use
product: kei
nav_group: Reference
nav_order: 1026
---

# Inject the released credential

This continues step 4 of the worked example in [Contracts, Agentware, and how to build a custom connector](/kei/reference/contracts-vs-agentware), after you [build the provider call](/kei/reference/build-a-provider-call). `injectCredential` uses the template's auth placement:

```go
// The template's auth placement tells us where: header, query, or none.
func injectCredential(tpl calltemplate.Template, req *calltemplate.ProviderRequest, credential string) error {
    if tpl.Binding == nil || tpl.Binding.Transport == nil || tpl.Binding.Transport.Auth == nil {
        return nil
    }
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
            return err
        }
        q := u.Query()
        q.Set(auth.Name, credential)
        u.RawQuery = q.Encode()
        req.URL = u.String()
    // case "none": no injection needed
    }
    return nil
}
```

Key invariants:

- The **template never holds the credential**. The `auth` block describes
  placement only (`header`, `query`, `none`) — the value comes from the
  runtime's credential release.
- The credential is injected **after** the allow decision, per ADR-039.
