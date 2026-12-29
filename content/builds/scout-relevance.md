---
title: "How do you rank articles by relevance?"
description: "Rank validated articles and inspect a model response boundary."
type: read-and-use
product: agentware
---

Step 3 of [Build a Research Scout](/builds/research-scout). The Research Scout reference application and fixtures are not yet publicly available. From its root, run `cd projects/research-scout/app` and `npm ci` before the checks.

## Goal

A long reading list needs a way to put relevant titles first. You will rank the saved articles by topic and see how Scout checks a simulated model response before using it.

## Copyable prompt

Give this to your coding agent from the repository root. Back up fixtures before the failure exercise.

```text
Work in projects/research-scout/app. Goal: verify the deterministic relevance
baseline, the offline model-adapter boundary, and the local-adapter safe
failure, and explain how each boundary is validated. Read src/relevance.ts,
src/model.ts and src/openai-compatible.ts, plus fixtures/articles.json and
fixtures/eval/model.json, first. Do not edit any file except where the
failure exercise below says to.
Run, in order: npm run typecheck, npm run lint, npm test (expect 43 passing,
0 failing), npm run relevance --silent -- agent workflows (two entries at
score 0.50, exit 0), npm run relevance --silent (expect "Relevance failed:
provide 1 to 10 topic words" on stderr, exit 1), npm run relevance --silent
-- gardening (expect "No matching articles.", exit 0), npm run
model-fixture --silent (expect "Fake adapter status: accepted" on stderr and
one entry "Agent tools for research" at score 0.90, exit 0), and npm run
model-local --silent with no variables set (expect "Local adapter demo
failed: SCOUT_MODEL_ENDPOINT and SCOUT_MODEL_NAME are required", exit 1).
Failure exercise: change the first proposal's articleId in
fixtures/eval/model.json to invented, run npm run model-fixture --silent,
and expect "Fake adapter status: fallback (invalid_output)" on stderr, the
title-match result at score 1.00, and exit 1. Restore the file exactly, then
run npm test again.
Constraints: no live calls, no network, no model endpoint, no new
dependencies, no edits to src or tests. If a check fails, stop and report
the output.
```

## Key code

The function validates the topics, compares whole words in each title, and ranks matches by score. Stable ordering keeps ties in their original order, so the same input produces the same list.

From `src/relevance.ts` in the reference app:

```typescript
export function rankArticles(articles: readonly Article[], inputTopics: readonly string[]): RelevanceDecision[] {
  if (inputTopics.length < 1 || inputTopics.length > 10) throw new Error('provide 1 to 10 topic words');
  const topics = inputTopics.map(topic => {
    if (!/^[A-Za-z0-9]{1,40}$/.test(topic)) throw new Error('topics must be 1 to 40 ASCII letters or digits');
    return topic.toLowerCase();
  });
  if (new Set(topics).size !== topics.length) throw new Error('topics must be unique, ignoring case');
  return articles.map((article, index) => {
    const words = new Set(article.title.toLowerCase().match(/[a-z0-9]+/g) ?? []);
    const matches = topics.filter(topic => words.has(topic));
    return { article, score: matches.length / topics.length, topics: matches, reason: `Title matches: ${matches.join(', ')}`, index };
  }).filter(result => result.topics.length > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map(({ index: _index, ...result }) => result);
}
```

## Check it worked

From `projects/research-scout/app` run:

```sh
npm run relevance --silent -- agent workflows
```

Expected output:

```text
# Research Scout relevant reading list

- [A practical guide to agent tools](https://example.com/agent-tools) — Hacker News; retrieved 2026-10-30T12:00:00.000Z — Title matches: agent (score 0.50)
- [Making workflows observable](https://example.org/workflows) — Example Engineering Blog; retrieved 2026-10-30T12:00:00.000Z — Title matches: workflows (score 0.50)
```

## If it fails

| Symptom | Likely cause | Fix |
|---|---|---|
| `Relevance failed: provide 1 to 10 topic words` | No topics were supplied. | Add one to ten distinct topic words after `--`. |
| `Fake adapter status: fallback (invalid_output)` | The saved proposal has an unknown article ID or another invalid field. | Restore `fixtures/eval/model.json`, then rerun `npm run model-fixture --silent`. |

Next: [Run your research scout once](/builds/scout-run-once).
