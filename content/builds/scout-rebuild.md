---
title: "Rebuild Research Scout with an agent"
description: "Rebuild the offline research scout with your own coding agent."
type: read-and-use
product: agentware
---

Follow the five checks in [Build a Research Scout](/builds/research-scout) first. The Research Scout reference application and fixtures are not yet publicly available. You need Node.js 22.18 or later, npm, registry access to install dependencies, and a coding agent you can review and stop. Use your own credentials if your agent requires them.

The prompt builds in a separate directory and compares its output with the reference. Review the changes and results before accepting them. From the repository root, paste this entire prompt into your coding agent:

````text
Build Research Scout in projects/research-scout/my-scout. You are the coding assistant, not the application. Do not edit the reference app or copy its source. Explain your plan, write tests, and report commands, results, a happy path, a failure path, and remaining gaps. Use synthetic data. Do not make live calls or add secrets. Work through the following stages in order, running each check and fixing failures before continuing. If blocked, say why.

Setup: From the repository root, run npm ci and npm test in projects/research-scout/app (43 tests should pass). Create projects/research-scout/my-scout and copy projects/research-scout/app/fixtures into it. Run npm ci when dependencies are added.

Stage 1
Goal: build a first command that prints a small, deterministic reading list
from local fixture files, offline, no network, no model.
Folder: projects/research-scout/my-scout. Read the fixture file
fixtures/articles.json.
Create package.json (private, ESM, TypeScript, Node 22.18+ engine, no
runtime dependencies; devDependencies typescript 5.9.3 and @types/node
22.20.3, pinned), tsconfig.json, src/main.ts, and tests (Node built-in
`node:test`, no test framework package). A record has source
('hacker-news' or 'rss'), sourceName, id, title, url, and fetchedAt (an
ISO timestamp with milliseconds that round-trips through Date). Validation:
every field present and non-empty after trimming (at most 500 characters,
no control characters); url must parse as http or https with no userinfo,
and its fragment is stripped. Reject invalid records individually, printing
`Item <n>: invalid article` for record n to stderr, deduplicate the rest by
id and by fragment-stripped
url keeping the first valid record, keep input order (no sorting), and
render Markdown linking the validated fragment-stripped url (escape per
Markdown inline-link rules: a title containing & is written as &amp; in
the output). Exit 1 if any record is invalid or none remain, otherwise 0.
Add npm scripts: build (tsc), test (npm run build && node --test
dist/tests/*.test.js), scout (npm run build --silent then node
dist/src/main.js), typecheck (tsc --noEmit), lint (tsc --noEmit). Add
.gitignore containing dist/. Fixtures may be corrected if provably wrong;
otherwise they are fixed data.
No live calls, no network, no new dependencies.
Expected output of `npm run scout --silent` is exactly:

# Research Scout reading list

- [A practical guide to agent tools](https://example.com/agent-tools) — Hacker News; retrieved 2026-10-30T12:00:00.000Z
- [Making workflows observable](https://example.org/workflows) — Example Engineering Blog; retrieved 2026-10-30T12:00:00.000Z

(a blank line between the heading and the list). Write a test for the
deduplication and one for rejecting a record. Then run npm run typecheck,
npm run lint, npm test, and npm run scout --silent.

Stage 2
Goal: add two source adapters behind one CLI, with saved fixtures, no
network by default.
Folder: projects/research-scout/my-scout. Keep stage 1 files. The saved
fixtures are already in fixtures/sources/ from the setup step:
topstories.json (Hacker News list response shape), 101.json and 102.json
(item responses), feed.xml (a static RSS feed).
Add the npm script sources (npm run build --silent then node
dist/src/sources-cli.js), create src/sources.ts, src/sax-xml.ts,
src/sources-cli.ts, and tests, and add the dependency sax pinned to
1.6.1 (sax ships no types; declare them in src/sax.d.ts).
Both adapters take an injected transport: fixture mode supplies the
saved files, live mode would supply fetch. The HN adapter fetches the
saved topstories list, then item lookups for the first `limit` unique ids,
sequentially, with a three-second timeout per request, a 1 MiB response
limit, and no redirects; the per-source item cap is 5 and the CLI passes
limit 3 for each source. The RSS adapter parses the saved XML with sax
(XML entities must decode: `&amp;` becomes `&`), keeps at most `limit`
items, and uses sourceName "Cloudflare Blog", giving each item the id
`rss:` plus the SHA-256 hex digest of the item's link as it appears in
the feed. Fixture fetchedAt is
2026-10-30T12:00:00.000Z. Both adapters return the same
accepted/deduplicated article shape as stage 1 (run through the same
normalizer). Source errors are prefixed `HN: ` (or `HN item <id>: ` for
one item) and `RSS cloudflare: `; one failed source does not stop the
other: collect both, keep the valid results, print the errors to stderr,
and exit 1. The CLI takes exactly one argument: `npm run sources
--silent -- --fixtures` parses the saved fixtures and prints the reading
list. No live calls, no network.
Expected output of `npm run sources --silent -- --fixtures` is:

# Research Scout reading list

- [Building useful agent tools](https://example.com/tools) — Hacker News; retrieved 2026-10-30T12:00:00.000Z
- [Reliable workflows](https://example.org/workflows) — Hacker News; retrieved 2026-10-30T12:00:00.000Z
- [Notes on agent &amp; feed safety](https://example.net/safety) — Cloudflare Blog; retrieved 2026-10-30T12:00:00.000Z

(the list is deduplicated: the RSS link `https://example.org/workflows#comments`
and the HN item's `https://example.org/workflows` normalize to the same URL
(the fragment is stripped), and the Hacker News item wins). `&amp;` stays
escaped because it is rendered as Markdown inline text. Write a test that
the combined run contains three entries and one that a malformed fixture
prints a source-prefixed error to stderr. Then run npm run typecheck,
npm run lint, npm test, and npm run sources --silent -- --fixtures.

Stage 3a
Goal: add a second command that ranks articles by title-word matches, no
model. Folder: projects/research-scout/my-scout. Keep stages 1–2. Add
src/relevance.ts, src/relevance-cli.ts, tests, and the npm script
relevance (build then node dist/src/relevance-cli.js).
Validation: 1 to 10 topic words, each 1–40 ASCII letters or digits,
compared case-insensitively, duplicates and interior spaces rejected.
Tokenize each title the same way (whole words only), score matched topics
/ total topics, keep only positive scores, highest first, ties in fixture
order. The CLI reads fixtures/articles.json (the stage 1 fixture), not
the sources fixtures. Render the source-linked list with the matched
words and the score rounded to two decimals. Exit 0 with results; exit 0
with "No matching articles." when none match; exit 1 with
`Relevance failed: provide 1 to 10 topic words` on stderr for invalid
topics. No live calls, no network, no new dependencies.
Expected output of `npm run relevance --silent -- agent workflows` is:

# Research Scout relevant reading list

- [A practical guide to agent tools](https://example.com/agent-tools) — Hacker News; retrieved 2026-10-30T12:00:00.000Z — Title matches: agent (score 0.50)
- [Making workflows observable](https://example.org/workflows) — Example Engineering Blog; retrieved 2026-10-30T12:00:00.000Z — Title matches: workflows (score 0.50)

and `npm run relevance --silent -- gardening` prints exactly the heading
`# Research Scout relevant reading list`, a blank line, and `No matching
articles.`, then exits 0. Write one test per branch. Then run npm run
typecheck, npm run lint, npm test, npm run relevance --silent -- agent
workflows, and npm run relevance --silent -- gardening.

Stage 3b
Goal: add a ModelAdapter boundary with a replayed fake, validated offline,
and a fallback to the 3a baseline. Folder:
projects/research-scout/my-scout. Keep stages 1–3a. Add src/model.ts,
src/model-cli.ts, tests, and the npm script model-fixture (npm run build
--silent then node dist/src/model-cli.js). fixtures/eval/model.json is
already there from the setup copy; use it unchanged.
The adapter interface receives frozen IDs and titles, normalized topic
words, and an abort signal; it returns unknown and is validated: exactly
one response per input article, fields exactly articleId, score, topics,
reason, needsFollowUp; IDs must exist in the input and be unique; scores
finite in [0,1]; topics unique members of the requested topics; reason
nonempty, at most 200 characters; needsFollowUp boolean. Reject extra
fields, including proposed URLs. Accepted results keep only positive
scores, highest first (ties in proposal order), each joined to the
original validated article by ID; its link is never taken from the
proposal. The fake adapter replays responses from fixtures/eval/model.json (three
cases: one relevant, one gardening, one hostile-instruction title). Cap
articles at 20, one adapter call per run, a two-second deadline by
default. On invalid output, adapter error, or timeout, fall back to the
3a title-match ranking, print `Fake adapter status: fallback
(invalid_output)` on stderr — the categories are invalid_output,
adapter_error and timeout, never raw error text — and exit 1.
No live calls, no network, no new dependencies.
Expected output of `npm run model-fixture --silent` is: stderr
"Fake adapter status: accepted", then the heading "# Research Scout
relevant reading list", a blank line, and one entry:
- [Agent tools for research](https://example.com/agent) — Hacker News; retrieved 2026-10-30T12:00:00.000Z — Adapter matched topics: agent (score 0.90)

Write a test for schema rejection (unknown articleId), one for fallback,
one that the adapter is not called on empty input. Then run
npm run typecheck, npm run lint, npm test, and npm run model-fixture
--silent.

Stage 4
Goal: one command that collects sources, passes them to the selected
adapter, and prints one report. Folder: projects/research-scout/my-scout.
Keep stages 1–3. Add src/run-once.ts, src/run-once-cli.ts, tests, and the
npm script run-once (npm run build --silent then node
dist/src/run-once-cli.js).
Topic validation first (same rules as 3a). The CLI takes one mode flag,
`--fixtures` or `--live`, followed by topic words, and rejects anything
else with `Run once failed: use --fixtures or --live followed
by topic words`. Fixture mode: collect from the saved sources fixtures,
deduplicate, and if at least one valid article survives, evaluate with
the simulated adapter — deterministic and offline: it lowercases each
title, tokenizes whole words, and scores matched topics / total topics
with reason "Simulated title match" — then print the source-linked
list. Live mode (`--live`) reads the network (fetch for both sources and
model) and is an optional, separate change, only if you built the stage
3 HTTP adapter. It requires SCOUT_MODEL_ENDPOINT and SCOUT_MODEL_NAME
and rejects `--live` without them with `Run once failed:
SCOUT_MODEL_ENDPOINT and SCOUT_MODEL_NAME are required for --live`;
with both variables set but no HTTP adapter built, print `Run once
failed: live mode is not built` and exit 1 (that message is for your
build; the finished app sends the real request). One model request, no
retries, safe fallback with a fixed diagnostic category on stderr; no
persistence, no delivery, article URLs are never fetched. If a source
fails, print an `HN: ` or `RSS cloudflare: ` prefixed error on stderr,
keep valid results from the other source, and exit 1. If no articles
survive, skip the model and exit 1. Invalid model output falls back to
the 3a baseline and exits 1. No new dependencies.
Expected output of `npm run run-once --silent -- --fixtures agent
workflows` is: stderr "Model status: accepted [offline simulation]", then
the heading "# Research Scout relevant reading list", a blank line, and
three entries at score 0.50:
- [Building useful agent tools](https://example.com/tools) — Hacker News; retrieved 2026-10-30T12:00:00.000Z — Adapter matched topics: agent (score 0.50)
- [Reliable workflows](https://example.org/workflows) — Hacker News; retrieved 2026-10-30T12:00:00.000Z — Adapter matched topics: workflows (score 0.50)
- [Notes on agent &amp; feed safety](https://example.net/safety) — Cloudflare Blog; retrieved 2026-10-30T12:00:00.000Z — Adapter matched topics: agent (score 0.50)

Write a test for partial source failure, one for no-topics rejection
(`Run once failed: provide 1 to 10 topic words`), and one for `--live`
without the environment variables. Then run npm run
typecheck, npm run lint, npm test, and npm run run-once --silent --
--fixtures agent workflows.

Stage 5 research
Goal: research, do not build yet. Folder: projects/research-scout/my-scout.
Install the package at exactly version 0.15.0 (the
published package ships only dist/ and a README — no source or tests in
the tarball) and read dist/*.d.ts and dist/*.js for AuditedToolClient,
Action, Auditor, CallerContext, and LocalPolicyEvaluator. Report: (1) what the SDK decides vs what the application
must decide itself; (2) how InMemoryAuditor stores arguments, and why a
demo must not hand it raw tool arguments; (3) whether a policy decision
of ALLOW implies the handler succeeded; (4) exact types of
AuditedToolClient.execute and withPolicy. Cite file paths from what you
read. Do not write application code yet. Do not claim
behavior you did not read in source, types, or tests.

Stage 5 build
Goal: wrap one narrowly scoped read tool in an Agentware
AuditedToolClient with a local policy and an in-memory auditor, offline.
Folder: projects/research-scout/my-scout. Pin the dependency already
installed in the previous prompt exactly at version 0.15.0,
and add an npm overrides entry
pinning minimatch to ^11.0.1. Add src/agentware-boundary.ts,
src/agentware-cli.ts, fixtures (two synthetic article IDs in a fixed
catalogue), tests, and the npm script agentware-fixture.
The wrapper validates a single allowed tool name, the fixed ID catalogue,
exact arguments, and the runtime caller before invoking the local policy;
it turns policy exceptions and anything not explicitly Action.ALLOW into
Action.DENY. The auditor stores only fixed metadata (empty args, empty
session id), never raw tool arguments, because this pinned SDK version passes
arguments to the auditor unchanged. The CLI loops over the pair
['scout.read_fixture', 'scout.delete'] as const, calling the boundary
once per name. Both calls pass the arguments { id: 'hn:101' } and the
synthetic caller, which stays separate from tool arguments. Print `Read:
<status>` for the first name and `Unknown tool: <status>` for the second;
a rejected call is recorded as deny. Then print one final line of
decision actions joined by commas. No network, no Kei connection, no
other tools.
Expected output of `npm run agentware-fixture --silent` is exactly:
Read: success
Title: A practical guide to agent tools
Unknown tool: denied
Local Agentware decision records: allow, deny

Write tests: handler not invoked on deny; unknown tool denied; malformed
arguments denied; missing identity denied; throwing evaluator denied;
unknown policy action denied; handler_error reported separately from the
policy decision. Then run npm run typecheck, npm run lint, npm test, and
npm run agentware-fixture --silent.

After each stage run its typecheck, lint, tests and demo as specified above. Compare its demo output byte for byte against the corresponding command in projects/research-scout/app using temporary files and diff; explain any difference. Test these failure paths, restoring changed files after each and rerunning tests:
- Stage 1: set the first fixture URL to javascript:alert(1); expect Item 1: invalid article and exit 1, with valid records retained.
- Stage 2: replace fixtures/sources/topstories.json with {bad; expect an HN: error, RSS results and exit 1.
- Stage 3a: run relevance without topics; expect Relevance failed: provide 1 to 10 topic words and exit 1.
- Stage 3b: change the first model proposal articleId to invented; expect fallback (invalid_output), a title-match result at 1.00 and exit 1.
- Stage 4: run --fixtures without topics and --live agent without model variables; expect the documented missing-topic and missing-configuration errors. Corrupt topstories.json as in stage 2 and confirm the two RSS articles remain, the simulated model runs, and exit is 1.
- Stage 5: change both the tool name and the matching comparison in src/agentware-cli.ts to scout.fetch; expect Read: denied and deny, deny. Restore, then set the synthetic caller trusted to false and expect both calls denied.

Write my-scout/README.md with the stages, verification commands, and any deviations. Run the complete offline suite and fixture demos again; fix failures and rerun. Report what you built, the exact commands and results, and any remaining gaps. Do not connect to Kei or call live sources or a model.
````
