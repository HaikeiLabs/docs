---
title: Read your agent's audit record
description: "See the audit record Agentware writes for every allowed and denied tool call: the tool, its arguments and the decision."
type: read-and-use
product: agentware
language: typescript
---

# Read your agent's audit record

Step 2 of [Add permissions and audit to your agent](/tutorials/add-permissions-and-audit). The policy from step 1 decided on each call, and the agent kept a record of it.

Every tool call is audited, allowed or denied. `agent.ts` creates an auditor and hands the client two functions:

```typescript
const auditor = new InMemoryAuditor();
```

```typescript
    record(record) { auditor.record(record); printAudit(record); },
    query(filter) { return auditor.query(filter); },
```

`record` keeps the audit record in memory and prints it. The printer writes one line per call:

```typescript
  printAudit: (record: AuditRecord) => void = (record) => console.log('AUDIT', JSON.stringify(record)),
```

A run prints the allow, then the deny:

```text
AUDIT {"session_id":"","tool_name":"hn_top_stories","args":{},"decision":{"action":"allow","rule":"read-stories","reason":"Reading stories is allowed",...},...,"framework":"first-agent"}
AUDIT {"session_id":"","tool_name":"hn_post_comment","args":{"story_id":1,"text":"Nice post"},"decision":{"action":"deny","rule":"deny-comments","reason":"Only reading stories is allowed",...},...,"framework":"first-agent"}
```

Each record shows the tool name, the arguments, the decision with its rule and reason, and the framework that made the call. `query` reads the stored records back, so your code can review the calls the agent made. The record stays in your process. When the agent talks to Kei in the next steps, every decision is also recorded in the Kei audit log.
