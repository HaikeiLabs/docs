---
title: "Run your research scout once"
description: "Combine source collection and relevance ranking in one offline command."
type: read-and-use
product: agentware
---

Step 4 of [Build a Research Scout](/builds/research-scout). The Research Scout reference application and fixtures are not yet publicly available. From its root, run `cd projects/research-scout/app` and `npm ci` before the checks.

## Goal

Running collection and ranking separately makes it harder to see what happened in one run. You will combine both operations and see how the report handles partial source failures.

## Copyable prompt

Give this to your coding agent from the repository root. Back up fixtures before the failure exercise.

```text
Work in projects/research-scout/app. Goal: verify the run-once command in
fixture mode, its three failure checks, and explain how partial source
failure reaches the adapter. Read src/run-once.ts and src/run-once-cli.ts
first. Do not edit any file except where the failure exercise below says
to.
Run, in order: npm run typecheck, npm run lint, npm test (expect 43
passing, 0 failing), and npm run run-once --silent -- --fixtures agent
workflows. Expected output: "Model status: accepted [offline simulation]"
on stderr, then the heading "# Research Scout relevant reading list", a
blank line, and three linked entries each at score 0.50 ("Building useful
agent tools", "Reliable workflows", "Notes on agent &amp; feed safety"),
exit 0.
Failure checks: npm run run-once --silent -- --fixtures with no topics
prints "Run once failed: provide 1 to 10 topic words" and exits 1;
npm run run-once --silent -- --live agent without environment variables
prints "Run once failed: SCOUT_MODEL_ENDPOINT and SCOUT_MODEL_NAME are
required for --live" and exits 1. Then replace
fixtures/sources/topstories.json with the single line `{bad`, run npm run
run-once --silent -- --fixtures agent workflows, and expect an "HN:" error,
"Model status: accepted [offline simulation]", two RSS entries, and exit 1.
Restore the file exactly from a backup, then run npm test again.
Constraints: no live calls, no network, no model endpoint, no new
dependencies, no edits to src or tests. If a check fails, stop and report
the output.
```

## Key code

The function checks topics before requesting any sources. It skips the adapter when no articles survive; otherwise it evaluates the available articles and keeps the source errors for the caller.

From `src/run-once.ts` in the reference app:

```typescript
export interface RunResult {
  sourceErrors: string[];
  evaluation: Evaluation | { status: 'skipped'; decisions: [] };
}

export async function runOnce(transport: Transport, adapter: ModelAdapter, topics: readonly string[], fetchedAt: string, timeoutMs = 60000): Promise<RunResult> {
  // Reject invalid topics before any source or model requests.
  rankArticles([], topics);
  const sources = await collectSources(transport, fetchedAt);
  if (sources.articles.length === 0) return { sourceErrors: sources.errors, evaluation: { status: 'skipped', decisions: [] } };
  return { sourceErrors: sources.errors, evaluation: await evaluateWithAdapter(sources.articles, topics, adapter, timeoutMs) };
}
```

## Check it worked

From `projects/research-scout/app` run:

```sh
npm run run-once --silent -- --fixtures agent workflows
```

On stderr:

```text
Model status: accepted [offline simulation]
```

On stdout:

```text
# Research Scout relevant reading list

- [Building useful agent tools](https://example.com/tools) — Hacker News; retrieved 2026-10-30T12:00:00.000Z — Adapter matched topics: agent (score 0.50)
- [Reliable workflows](https://example.org/workflows) — Hacker News; retrieved 2026-10-30T12:00:00.000Z — Adapter matched topics: workflows (score 0.50)
- [Notes on agent &amp; feed safety](https://example.net/safety) — Cloudflare Blog; retrieved 2026-10-30T12:00:00.000Z — Adapter matched topics: agent (score 0.50)
```

## If it fails

| Symptom | Likely cause | Fix |
|---|---|---|
| `Run once failed: provide 1 to 10 topic words` | No topic follows `--fixtures`. | Add topic words, such as `agent workflows`. |
| An `HN:` error and a nonzero exit | The saved top-stories response is malformed. | Restore `fixtures/sources/topstories.json` from your backup and rerun. |

Next: [Add an audited tool boundary](/builds/scout-agentware-boundary).
