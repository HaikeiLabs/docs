---
title: Authorize a tool call in Go
description: "Open a runtime session from a Go agent, ask kei-proxy for a decision on each tool call, and run the tool only on an explicit allow."
type: read-and-use
product: agentware
nav_group: Get started
nav_order: 61
nav_parent: agentware/build/go
---

This is step 1 of [Set up a Go agent](/agentware/build/go). Open a session for the caller, make authorization requests, and execute the tool only after an explicit allow:

```go
package main

import (
	"context"
	"fmt"
	"log"

	"github.com/haikeilabs/agentware/go/kei/evaluator"
	"github.com/haikeilabs/agentware/go/kei/runtimesocket"
)

func main() {
	ctx := context.Background()
	runtime := &runtimesocket.Client{}
	session, err := runtime.OpenSession(ctx, runtimesocket.Identity{
		Source: "minimal_harness", ExternalID: "user-123",
	})
	if err != nil {
		log.Fatal(err)
	}
	defer runtime.CloseSession(ctx, session)

	for _, tool := range []string{"echo", "delete_everything"} {
		answer, err := runtime.Authorize(ctx, session, evaluator.AuthorizeRequest{
			Tool: tool, Action: "execute",
		})
		if err != nil {
			log.Fatal(err)
		}
		fmt.Printf("tool=%s decision=%v reason_code=%v hint=%v\n",
			tool, answer["decision"], answer["reason_code"], answer["hint"])
	}
}
```

A deny response carries `reason_code` and `hint`. A socket or protocol failure returns an error and fails closed. Proceed to the tool handler only after an explicit allow.
