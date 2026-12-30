---
id: run-with-kei
title: "The real run"
description: "Run the example with Kei policies and inspect the decisions in the audit log."
lede: "You saw both decisions offline. Now let the policies in your workspace decide."
---

On the server or container with a Kei runtime installation, set the socket path [[1]] and the runtime token [[2]], then start. The decisions now come from the policy bundle in your workspace.

```sh title="terminal" marks="1=1;2=2"
export KEI_RUNTIME_SOCKET_PATH="/path/to/kei-proxy.sock"
export KEI_RUNTIME_TOKEN="your-runtime-token"
npm start
```

Open Audit logs in the Kei console. Each record shows the time, the person who started the call, the agent, the tool, permit or deny, the policy that matched and, on a denial, the reason code and hint.
