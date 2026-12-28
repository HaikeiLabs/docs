---
title: "Delegate to skill agents"
description: "Add confirmed background delegation and validate its registry."
type: read-and-use
product: agentware
---

Step 9 of [Build a Pedro voice assistant](/builds/pedro-voice). Get the tutorial code at `CODE_REPO_URL`.

## Goal

Add a registry for background agents, including read-only email triage and draft-only social posts. The email-to-assistant lane is optional and cannot be configured together with background agents.

## Copyable prompt

Give this to your coding agent from the tutorial repository root.

```text
Goal: add background-agent delegation to the voice worker: an agents.json
registry (two agents: inbox, read-only email triage; socials, draft-only
posts), a delegate_task tool rendered from that registry, a herdr
backend that prompts agents and reads held results, the confirm rule
and hand-off flow from Step 06, an optional email-to-assistant lane,
and routing eval suites rendered from the registry.

Starting point: your Step 08 solution folder
(projects/pedro-voice/steps/08-voice/solution/). Copy it to
projects/pedro-voice/steps/09-skill-agents/solution/ and build there.
If you skipped Step 08, start from its reference solution instead:
CODE_REPO_URL/projects/pedro-voice/steps/08-voice/solution/README.md

Folder: projects/pedro-voice/steps/09-skill-agents/solution/ — a uv
project with its own copies of the earlier steps' protocol, bridge,
worker and voice packages, plus a new src/pedro_agents/ package.

Files to create or change: registry.py (version, skills repo/commit, backend, agents root, 1-8
agent specs with name/description/skill/kei_group/clis/mcp/model/
confirm/capabilities; fixed failure reasons), render.py (tool
definitions from the registry, model-visible text only),
skillfetch.py (skills from the repo at the pinned commit),
herdr.py (prompt, wait, result reader that validates agent and run id
before any path use; --machine label), opencode.py (password from env,
fixed log when missing), contract.py, openshell.py +
openshell_config.py (the sandbox configs), policycheck.py, __main__.py
and __init__.py. The worker gains src/pedro_worker/delegate.py
(Delegation, load_delegation, the confirm rule, held results, the
hand-off), email_to_assistant in config.py, and an assistant lane in
assistant.py and drafts.py. Protocol v3 in
src/pedro_protocol/events.py (SCHEMA_VERSION 3, Outcome.STARTED — a
delegation answers its utterance twice, started at once then the
result): fixtures/agent_result.v3.jsonl,
fixtures/user_utterance.v3.jsonl and fixtures/notification.v3.jsonl
replace the v2 fixtures, and the copied test_fixture_demo.py goes (the
demo's work moved into the evals). agents.json ships the two agents
with confirm: true.
evals/ carries build_routing_suite.py (renders
suites/pedro-voice.routing.json and pedro-voice.routing-heldout.json
from the registry), voice_cases.json, heldout_cases.json,
voice_hear.py, voice_loop.py, voice_report.py, run-routing.sh,
run-voice.sh, e2e_*.py and e2e_*_cases.json, to_pi/ and to_web/,
model-profiles.yaml. agents/assistant/ next to solution/ is the
reference sandboxed assistant (Go): read it, do not rewrite it — its
contract test pins fixtures with checksums.

Constraints: a bad registry fails closed with a fixed reason and
nothing is offered to the model; the result reader validates agent
name and run id before touching any path; no shell from the model; no
network in tests (scripted backends and results); the committed eval
suites must equal the builder's output; assistant and background
agents are mutually exclusive in one worker config.

Acceptance tests, in short — every one needs at least one test:
1. A bad agents.json (bad version, zero agents, an uppercase name, an
   agent with no capabilities) fails closed with the fixed reason, and
   nothing is offered to the model.
2. The shipped registry loads: two agents, both confirm true; the
   herdr backend is picked without any password.
3. The delegate_task description matches what the registry says.
4. A confirmed delegation: the owner hears "On it, I asked the inbox
   agent.", the backend records exactly one submit with the owner's
   words, and the held result is spoken at a pause.
5. The result reader refuses ../x, ../../e, Podcast-Inbox and /a;id
   before opening anything, and a wrong run id is a protocol error:
   "The inbox agent gave an answer I couldn't read."
6. A confirm false agent on a non-herdr backend fails validation; the
   shipped agents are held for the owner's yes, and the confirm itself
   does not ask Kei again.
7. With an assistant section, read_email_summary is replaced by asking
   the assistant; drafts land in the drafts dir; over the rate limit
   the worker refuses with a fixed message; assistant plus background
   agents is a config error.
8. The committed eval suites are exactly what the builder renders from
   the current registry.
9. Nothing raw from an eval lands in git; published results keep only
   scores and summaries, never transcripts or audio.

Test command, run from the solution folder:
  uv sync --frozen
  uv run --frozen ruff check .
  uv run --frozen ruff format --check .
  uv run --frozen mypy
  uv run --frozen pytest -q
Expected result: every check passes and every acceptance test above is
covered by at least one test. The reference solution scores "All checks
passed!", "228 files already formatted", "Success: no issues found in
209 source files", and "1930 passed, 3 skipped". That suite is much
more than this prompt: 879 of the 1,933 collected tests cover the
delegation lane and evals asked here, 637 cover the extra parts listed
above (Moshi mode alone is 535), and 417 sit in test files shared with
Step 08 (the earlier steps' behavior)
— its numbers, not a target: write the tests your implementation needs;
do not add or remove tests to match a count.

If a check fails, fix it and rerun; if blocked, stop and say why.
```

## Key code

The loader limits the registry size and validates its contents before returning it. A missing, unreadable or invalid registry fails with a fixed reason rather than offering malformed agents.

From `steps/09-skill-agents/solution/src/pedro_agents/registry.py`:

```python
def load_registry(path: Path) -> Registry:
    try:
        raw = path.read_bytes()
    except FileNotFoundError:
        raise RegistryError("not_found") from None
    except OSError:
        raise RegistryError("unreadable") from None
    if len(raw) > MAX_REGISTRY_BYTES:
        raise RegistryError("invalid")
    try:
        # JSON mode: strict still accepts JSON arrays for tuple fields.
        return Registry.model_validate_json(raw)
    except ValidationError:
        raise RegistryError("invalid") from None
```

## Check it worked

From `projects/pedro-voice/steps/09-skill-agents/solution`, install the locked dependencies with `uv sync --frozen`, then run:

```sh
uv run --frozen pytest -q
```

The tutorial records this result: A few tests may be skipped depending on your machine.

```text
1930 passed, 3 skipped
```

## If it fails

| Symptom | What to do |
|---|---|
| The registry reports not_found or unreadable. | Check its path and file permissions. |
| The registry reports invalid. | Check its size, JSON and required agent fields. |

## Build, run, test and fix

```text
Using the prompts for steps 1 through 9 in this Build, build the assistant in order. Run each step's offline checks from its solution folder, then run `uv run --frozen python examples/voice_demo.py` from step 9. Compare the output with the recorded results, investigate and fix failures, and rerun the checks. Do not start a model, microphone, bot or kei-proxy. Report what works, what remains unverified, and any differences from the reference.
```
