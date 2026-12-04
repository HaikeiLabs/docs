---
id: audit
num: 5
title: "Read the audit record"
mins: 4
lede: "Every call is recorded, allowed or denied: the tool, the arguments, the decision with its rule and reason, and the framework that made the call."
quiz:
  q: Which of these is not in the audit record?
  opts:
  - The tool name
  - The arguments
  - The decision, with its rule and reason
  - Your API key
  a: 3
  why: The record holds the call and the decision. Credentials stay out of it.
---

## Where records go

An in-memory auditor keeps the records [[1]]. The client's `record` stores each one and prints it [[2]]; `query` reads them back so your code can review what the agent did [[3]].

```typescript title="agent.ts" marks="1=1;3=2;4=3"
  const auditor = new InMemoryAuditor();
  // …
    record(record) { auditor.record(record); printAudit(record); },
    query(filter) { return auditor.query(filter); },
```

## One line per call

The printer writes the whole record as JSON [[1]].

```typescript title="agent.ts" marks="1=1"
  printAudit: (record: AuditRecord) => void = (record) => console.log('AUDIT', JSON.stringify(record)),
```

The record stays in your process for now. When the agent talks to Kei in the next lessons, every decision is also recorded in the Kei audit log, with the person the call ran for.
