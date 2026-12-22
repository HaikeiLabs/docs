# Discovery audit

An AI-driven discovery audit: a Pi agent, using only bash and a small
headless-Chromium CLI, tries newcomer persona tasks on the Haikei sites and we
record whether it found the answer, how many clicks it took, and what confused
it. The orchestrator runs it before and after the Learn changes, so the diffs
show which changes actually helped discovery.

## Files

- `browse.mjs` — the browse CLI. One command per invocation, session kept in a
  state file so each bash call is one step.
- `prompt.md` — the system prompt for the Pi auditor.
- `tasks/*.md` — persona tasks with a start URL, a goal, a success criterion
  and a step budget.
- `run.sh <task> <base-url-map>` — runs one task with `pi -p` and writes the
  result JSON plus the step log.

## Setup

Run once on a fresh checkout, from the repo root:

```
npm run audit:setup
```

It installs the packages (`npm ci`), downloads Playwright's Chromium and runs
`browse check` to prove the browser starts. On Linux, if `check` says system
libraries are missing, run `npx playwright install --with-deps chromium`.

`browse` exits 3 when it cannot start a browser (no `node_modules`, no
Chromium, missing system libraries) and prints what to run. `run.sh` runs
`browse check` before it starts pi and stops with exit 3 if the browser is not
ready, so a broken setup never costs a whole auditor run. It also needs `pi` on
your `PATH`.

## browse commands

```
node tools/discovery-audit/browse.mjs open <url>   # start a session (only URL you may type)
node tools/discovery-audit/browse.mjs text         # title, h1-h3 outline, first 60 lines of text
node tools/discovery-audit/browse.mjs links        # numbered visible links/buttons (max 80)
node tools/discovery-audit/browse.mjs click 3      # follow link 3
node tools/discovery-audit/browse.mjs click guides # follow the first link matching "guides"
node tools/discovery-audit/browse.mjs back
node tools/discovery-audit/browse.mjs find "Kei"   # exit 1 (normal) when the text is absent
node tools/discovery-audit/browse.mjs where        # current URL + steps used (free)
node tools/discovery-audit/browse.mjs check        # start Chromium and exit (not a step)
```

State lives in `$BROWSE_STATE` (default `./.browse-state.json`); every command
appends `{step, cmd, url, ts}` to `$AUDIT_LOG` (default `./audit-log.jsonl`).
`run.sh` sets both per task, so tasks and runs never share a session or a step
count. Headless Chromium at 1440x900.

`links` and `click` only see elements a person could click: visible, enabled
links, buttons and `<summary>` toggles. A link inside a closed sidebar group or
a hidden mobile nav is not listed, and `click <text>` never picks such a copy
over the visible one. A click that does not navigate (a header menu, a sidebar
group) succeeds, stays on the page, lists the links that appeared, and is
replayed on the next command so those links can be clicked. A click that fails
in the browser exits 1 with the reason and leaves the session where it was.

## Run one task

Base-url-map maps the `{{docs}}`, `{{marketing}}` and `{{playground}}`
placeholders in the task files to base URLs:

```
bash tools/discovery-audit/run.sh what-is-kei \
  'docs=https://docs.haikeilabs.com,marketing=https://haikeilabs.com,playground=https://playground.haikeilabs.com'
```

For local builds:

```
bash tools/discovery-audit/run.sh what-is-kei \
  'docs=http://127.0.0.1:4173,marketing=http://127.0.0.1:5173,playground=http://127.0.0.1:18080'
```

`run.sh` starts `pi` in print mode with `prompt.md` as the system prompt and
only the bash tool enabled, so the auditor cannot do anything except browse.
Optional env:

- `PI_AUDIT_MODEL` — model pattern for `pi --model` (default: pi's default).
- `AUDIT_RESULTS_DIR` — where results go (default `tools/discovery-audit/results`).

Outputs per run, under `results/<date>/`:

| File | What it is |
| --- | --- |
| `<task>.json` | verdict: `{task, found, steps, path, confusion, verified, final_url}` |
| `<task>.output.txt` | the raw pi output |
| `<task>.stderr.txt` | pi stderr |
| `<task>-log.jsonl` | one JSON line per browse step |
| `<task>-state.json` | final browse session state |

`found` is the auditor's own verdict; `verified` is a mechanical check run by
`run.sh` afterwards (final URL matches `success_url`, and `success_text` is on
the final page). The URL match ignores a trailing slash, a query and a
fragment, because the live docs serve many pages without the slash.
`success_text` may list alternatives separated by `|` (for example
`npm install|pip install|go get`); any one of them on the final page is
enough. They can disagree: `verified` only checks the page the auditor
ended on.

## Tasks and personas

Each task names a `persona_id`. The set covers personas A-F plus a rollout and
a deploy task:

| `persona_id` | Persona | Tasks |
| --- | --- | --- |
| A | New to agents, building a first one | `install-sdk`, `find-course-tool-calls` |
| B | Has their own agent or framework and needs guardrails on its tool calls | `add-guardrails-to-agent` |
| C | Runs coding agents and has to limit what they do | `limit-local-agent`, `how-kei-fits-harness` |
| D | Runs evals and wants them in the browser or in CI | `find-playground-eval-builder`, `run-eval-in-ci` |
| E | Has never heard of Kei | `what-is-kei` |
| F | Security reviewer checking the audit trail | `find-audit-records` |
| rollout | Rolls Kei out to a whole company | `rollout-kei-company` |
| deploy | Deploys an agent on their own hardware or cloud | `deploy-own-infra` |

## Run all tasks

```
for task in $(ls tools/discovery-audit/tasks | sed 's/\.md$//'); do
  bash tools/discovery-audit/run.sh "$task" 'docs=http://127.0.0.1:4173,marketing=http://127.0.0.1:5173,playground=http://127.0.0.1:18080'
done
```

This is a public repo: never commit audit results or write-ups. Results are
gitignored; set `AUDIT_RESULTS_DIR` to a folder outside the repo and keep the
report there.

## Tests

```
npm test -- test/discovery-audit.test.mjs
```

The tests serve a local fixture site and drive the real CLI with Chromium; they
skip (rather than fail) when no Chromium binary is installed, because CI runs
`npm test` before `npx playwright install chromium`.
