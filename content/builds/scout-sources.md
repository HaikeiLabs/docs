---
title: "How do you read bounded sources?"
description: "Read synthetic Hacker News and RSS data with bounded source adapters."
type: read-and-use
product: agentware
---

Step 2 of [Build a Research Scout](/builds/research-scout). The Research Scout reference application and fixtures are not yet publicly available. From its root, run `cd projects/research-scout/app` and `npm ci` before the checks.

## Goal

An article feed can fail or return data you did not expect. A bounded source uses fixed destinations and limits on requests. You will use saved responses to see how Scout limits requests and keeps results from the other source when one fails.

## Copyable prompt

Give this to your coding agent from the repository root. Back up fixtures before the failure exercise.

```text
Work in projects/research-scout/app. Goal: verify the bounded source adapters
in fixture mode and their partial-failure behavior, and explain how request
destinations are bounded. Read fixtures/sources/ and src/sources.ts first.
Do not edit any file except where the failure exercise below says to.
Run, in order: npm run typecheck, npm run lint, npm test (expect 43 passing,
0 failing), and npm run sources --silent -- --fixtures. Expected output: the
heading "# Research Scout reading list", a blank line, then three linked
entries — "Building useful agent tools" and "Reliable workflows" (Hacker
News) and "Notes on agent &amp; feed safety" (Cloudflare Blog), all retrieved
2026-10-30T12:00:00.000Z — exit 0.
Failure exercise: replace fixtures/sources/topstories.json with the single
line `{bad`, run npm run sources --silent -- --fixtures, and expect an "HN:"
JSON error on stderr, the two RSS entries still printed, and exit 1. Restore the
file exactly from a backup, then run
npm test again.
Constraints: no live calls, no network, no --live flag, no new dependencies,
no edits to src or tests. If a check fails, stop and report the output.
```

## Key code

This check allows only the configured feed and specific Hacker News paths over HTTPS. It rejects credentials and extra URL components, so source data cannot choose an arbitrary request destination.

From `src/sources.ts` in the reference app:

```typescript
function permitted(url: string): boolean {
  try {
    const u = new URL(url);
    if (u.protocol !== 'https:' || u.username || u.password || u.port || u.search || u.hash) return false;
    return (u.origin === HN && (/^\/v0\/topstories\.json$/.test(u.pathname) || /^\/v0\/item\/[1-9]\d{0,15}\.json$/.test(u.pathname))) ||
      Object.values(FEEDS).some(feed => url === feed.url);
  } catch { return false; }
}
```

## Check it worked

From `projects/research-scout/app` run:

```sh
npm run sources --silent -- --fixtures
```

Expected output:

```text
# Research Scout reading list

- [Building useful agent tools](https://example.com/tools) — Hacker News; retrieved 2026-10-30T12:00:00.000Z
- [Reliable workflows](https://example.org/workflows) — Hacker News; retrieved 2026-10-30T12:00:00.000Z
- [Notes on agent &amp; feed safety](https://example.net/safety) — Cloudflare Blog; retrieved 2026-10-30T12:00:00.000Z
```

## If it fails

| Symptom | Likely cause | Fix |
|---|---|---|
| An `HN:` JSON error and RSS results | The saved top-stories response is malformed. | Restore `fixtures/sources/topstories.json` from your backup and rerun. |
| `redirect rejected` in a source error | A source returned a redirect; the adapter refuses it. | Check the configured source and its response; do not follow redirects silently. |

Next: [How do you rank articles by relevance?](/builds/scout-relevance).
