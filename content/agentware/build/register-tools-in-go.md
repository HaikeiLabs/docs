---
title: Register tools from a Go agent
description: "Register the tools of a Go agent with Kei over the runtime socket, so your policies can allow or deny each one by name."
type: read-and-use
product: agentware
nav_group: Get started
nav_order: 62
nav_parent: agentware/build/go
---

This is step 2 of [Set up a Go agent](/agentware/build/go). Use `ToolSpec` with a `harness_executor` route. The tool name must match the name your agent authorizes:

```go
import (
	"context"

	"github.com/haikeilabs/agentware/go/kei/runtimesocket"
	"github.com/haikeilabs/agentware/go/kei/toolsync"
	"github.com/haikeilabs/agentware/go/toolspec"
)

func register(ctx context.Context) error {
	specs := []toolspec.ToolSpec{
		{Name: "echo", Description: "Echo a message", Service: "minimal_harness", Source: "minimal_harness", OperationClass: "read",
			Route: &toolspec.Route{HarnessExecutor: &toolspec.HarnessExecutor{Executor: "minimal_harness", Registration: "echo"}}},
		{Name: "delete_everything", Description: "Delete everything", Service: "minimal_harness", Source: "minimal_harness", OperationClass: "write",
			Route: &toolspec.Route{HarnessExecutor: &toolspec.HarnessExecutor{Executor: "minimal_harness", Registration: "delete_everything"}}},
	}
	return (toolsync.SocketRegistrar{Client: &runtimesocket.Client{}}).Send(ctx, specs)
}
```

Next: [try the agent without Kei](/agentware/build/try-a-go-agent-locally).
