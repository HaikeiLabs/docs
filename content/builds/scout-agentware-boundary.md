---
title: "Add an audited tool boundary"
description: "Check a read-only tool call with a local policy and audit records."
type: read-and-use
product: agentware
---

Step 5 of [Build a Research Scout](/builds/research-scout). The Research Scout reference application and fixtures are not yet publicly available. From its root, run `cd projects/research-scout/app` and `npm ci` before the checks.

## Goal

A tool can do more than a caller should be allowed to do. A tool boundary is the check that decides whether a requested tool may run. You will run a read-only tool through a check that decides whether it may run and records the decision.

## Copyable prompt

Give this to your coding agent from the repository root.

```text
Work in projects/research-scout/app. Goal: verify the offline Agentware tool
boundary demo, run the rename experiment, and explain the fail-closed path.
Read src/agentware-cli.ts, src/agentware-boundary.ts and
tests/agentware-boundary.test.ts first. Do not edit any file except where
the experiment below says to.
Run, in order: npm run typecheck, npm run lint, npm test (expect 43 passing,
0 failing), and npm run agentware-fixture --silent. Expected output, exactly:
Read: success
Title: A practical guide to agent tools
Unknown tool: denied
Local Agentware decision records: allow, deny
Rename experiment: in src/agentware-cli.ts, rename the tool call in the for
line from scout.read_fixture to scout.fetch, and change the comparison on
line 8 to scout.fetch to match — changing only one fails typecheck with
error TS2367 on line 8. With both changed, run npm run agentware-fixture
--silent and expect Read: denied, Unknown tool: denied, and "Local Agentware
decision records: deny, deny", because the boundary still guards the
original name. Restore src/agentware-cli.ts exactly, then run npm test
again.
Constraints: no live calls, no network beyond the pinned npm install, no Kei
connection, no new dependencies, no edits to src or tests beyond the
experiment. If a check fails, stop and report the output.
```

## Key code

The client checks the tool name, arguments, and caller before asking the policy. An exception or anything other than an explicit allow becomes a denial. This is called failing closed: uncertainty stops the handler rather than granting access.

From `src/agentware-boundary.ts` in the reference app:

```typescript
      const client = new AuditedToolClient('scout-demo', async (toolName, toolArgs) => {
        if (toolName !== TOOL || !validArgs(toolArgs)) return [null, false, 'invalid'];
        try { return [handler(toolArgs.id), true, '']; } catch { return [null, false, 'handler failed']; }
      }, audit).withPolicy({ async evaluate(toolName, toolArgs, runtimeCaller) {
        if (toolName !== TOOL || !validArgs(toolArgs) || !runtimeCaller.trusted || runtimeCaller.user_id !== 'demo-reader' || runtimeCaller.invoking_subject !== 'demo-reader') return decision(Action.DENY);
        try { return decision((await policy.evaluate(toolName, toolArgs, runtimeCaller)).action === Action.ALLOW ? Action.ALLOW : Action.DENY); }
        catch { return decision(Action.DENY); }
      } });
      // Caller is supplied by the application runtime, never by tool arguments.
      const runtimeCaller: CallerContext = caller ?? { trusted: false };
      const safeArgs = typeof args === 'object' && args !== null && !Array.isArray(args) ? args as Record<string, unknown> : {};
      try {
```

## Check it worked

From `projects/research-scout/app` run:

```sh
npm run agentware-fixture --silent
```

Expected output:

```text
Read: success
Title: A practical guide to agent tools
Unknown tool: denied
Local Agentware decision records: allow, deny
```

## If it fails

| Symptom | Likely cause | Fix |
|---|---|---|
| `Read: denied` after the rename experiment | The boundary still allows only `scout.read_fixture`. | Restore `src/agentware-cli.ts` and rerun the demo. |
| `Read: denied` with an untrusted caller | The runtime caller has `trusted: false`. | Restore the synthetic caller in `src/agentware-cli.ts` and rerun. |

Next: [Rebuild Research Scout with an agent](/builds/scout-rebuild).
