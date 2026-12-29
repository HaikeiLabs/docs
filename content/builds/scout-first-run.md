---
title: "Run an offline research reading list"
description: "Run a fixture-based research reading list and inspect its input validation."
type: read-and-use
product: agentware
---

Step 1 of [Build a Research Scout](/builds/research-scout). The Research Scout reference application and fixtures are not yet publicly available. From its root, run `cd projects/research-scout/app` and `npm ci` before the checks.

## Goal

A fixture is saved example data used for repeatable checks. Article data can be malformed or repeated, so a reading list needs to check each record before displaying it. You will run a command that keeps valid articles, removes duplicates, and prints links with their sources.

## Copyable prompt

Give this to your coding agent from the repository root. Back up fixtures before the failure exercise.

```text
Work in projects/research-scout/app. Goal: verify the offline reading-list
command and its failure behavior, and explain how the input boundary is
validated. Read fixtures/articles.json and src/scout.ts first. Do not edit
any file except where the failure exercise below says to.
Run, in order: npm run typecheck, npm run lint, npm test (expect 43 passing,
0 failing), and npm run scout --silent. Expected scout output: the heading
"# Research Scout reading list", a blank line, then two linked entries —
"A practical guide to agent tools" (Hacker News) and "Making workflows
observable" (Example Engineering Blog), both retrieved
2026-10-30T12:00:00.000Z — exit 0.
Failure exercise: change the first record's url in fixtures/articles.json to
javascript:alert(1), run npm run scout --silent, and expect
"Item 1: invalid article" on stderr, two entries with the first attributed
to Example Engineering Blog, and exit 1. Restore the file exactly, then run
npm test again.
Constraints: no live calls, no network, no new dependencies, no edits to src
or tests. If a check fails, stop and report the output.
```

## Key code

This loop validates each saved record and reports invalid entries without losing the others. It keeps the first accepted ID or URL, so the reading list does not repeat a link.

From `src/scout.ts` in the reference app:

```typescript
export function processFixtures(input: unknown): Result {
  if (!Array.isArray(input)) throw new Error('Fixture must be an array');
  const articles: Article[] = [];
  const errors: string[] = [];
  const ids = new Set<string>();
  const urls = new Set<string>();
  let duplicates = 0;
  for (const [index, value] of input.entries()) {
    const parsed = article(value);
    if (!parsed) { errors.push(`Item ${index + 1}: invalid article`); continue; }
    if (ids.has(parsed.id) || urls.has(parsed.url)) { duplicates++; continue; }
    ids.add(parsed.id); urls.add(parsed.url); articles.push(parsed);
  }
  return { articles, errors, duplicates };
}
```

## Check it worked

From `projects/research-scout/app` run:

```sh
npm run scout --silent
```

Expected output:

```text
# Research Scout reading list

- [A practical guide to agent tools](https://example.com/agent-tools) — Hacker News; retrieved 2026-10-30T12:00:00.000Z
- [Making workflows observable](https://example.org/workflows) — Example Engineering Blog; retrieved 2026-10-30T12:00:00.000Z
```

## If it fails

| Symptom | Likely cause | Fix |
|---|---|---|
| `Item 1: invalid article` | The first record has an invalid URL or field. | Restore the fixture or correct the record, then rerun. |
| `Research Scout failed: This demo accepts no arguments` | An argument was passed to the demo. | Run `npm run scout --silent` with no arguments. |

Next: [How do you read bounded sources?](/builds/scout-sources).
