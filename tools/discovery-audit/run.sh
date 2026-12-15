#!/usr/bin/env bash
# Run one discovery-audit persona task with pi in print mode.
#
# Usage: run.sh <task> <base-url-map>
#   <task>          task name: the file tasks/<task>.md (without .md)
#   <base-url-map>  comma-separated key=url pairs, e.g.
#                   docs=http://127.0.0.1:4173,marketing=http://127.0.0.1:5173,playground=http://127.0.0.1:18080
#
# Optional env:
#   PI_AUDIT_MODEL      model pattern passed to pi --model (default: pi's default model)
#   AUDIT_RESULTS_DIR   output directory (default: tools/discovery-audit/results)
#
# Outputs (under the results dir, one folder per date):
#   <task>.json         verdict: {task, found, steps, path, confusion, verified, final_url}
#   <task>.output.txt   the raw pi output
#   <task>.stderr.txt   pi stderr
#   <task>-log.jsonl    the browse step log (one JSON line per step)
#   <task>-state.json   final browse session state

set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"

if [ "$#" -ne 2 ]; then
  echo "usage: run.sh <task> <base-url-map>" >&2
  echo "tasks: $(ls "$here/tasks" | sed 's/\.md$//' | tr '\n' ' ')" >&2
  exit 1
fi

task="$1"
base_map="$2"
task_file="$here/tasks/$task.md"

if [ ! -f "$task_file" ]; then
  echo "no task file: $task_file" >&2
  exit 1
fi

# --- preflight ----------------------------------------------------------------

# A browser that cannot start would make every browse step fail and waste a
# whole pi run, so stop here with the setup hint (browse exits 3).
if ! node "$here/browse.mjs" check >/dev/null; then
  echo "run.sh: Chromium is not ready; nothing was run." >&2
  exit 3
fi
if ! command -v pi >/dev/null 2>&1; then
  echo "run.sh: pi is not on PATH; install the Pi coding agent first." >&2
  exit 3
fi

# --- front matter ------------------------------------------------------------

fm() {
  awk 'NR==1 && $0=="---" { infm=1; next } infm && $0=="---" { exit } infm { print }' "$task_file" \
    | sed -n "s/^$1: //p" | head -1 \
    | sed -e 's/^"\(.*\)"$/\1/' -e "s/^'\\(.*\\)'\$/\\1/"
}

task_body="$(awk '/^---$/{c++; next} c>=2 {print}' "$task_file")"

# --- {{key}} substitution ----------------------------------------------------

sub() {
  node -e '
const [text, map] = process.argv.slice(1);
let out = text;
for (const pair of map.split(",")) {
  const eq = pair.indexOf("=");
  if (eq < 0) continue;
  out = out.split("{{" + pair.slice(0, eq) + "}}").join(pair.slice(eq + 1));
}
process.stdout.write(out);
' "$1" "$base_map"
}

start="$(sub "$(fm start)")"
success_url="$(sub "$(fm success_url)")"
success_text="$(fm success_text)"
goal="$(fm goal)"
max_steps="$(fm max_steps)"
max_steps="${max_steps:-15}"

# --- run dir -----------------------------------------------------------------

results_dir="${AUDIT_RESULTS_DIR:-$here/results}"
date_dir="$results_dir/$(date +%F)"
mkdir -p "$date_dir"
log="$date_dir/$task-log.jsonl"
state="$date_dir/$task-state.json"
output="$date_dir/$task.output.txt"
stderr_out="$date_dir/$task.stderr.txt"
verdict="$date_dir/$task.verdict.json"
result="$date_dir/$task.json"
verify_state="$date_dir/$task-verify-state.json"
rm -f "$log" "$state" "$output" "$stderr_out" "$verdict" "$result" "$verify_state"

# --- success criterion text --------------------------------------------------

criterion=""
if [ -n "$success_url" ]; then
  criterion="the final URL contains one of: $success_url"
fi
if [ -n "$success_url" ] && [ -n "$success_text" ]; then
  criterion+=" and"
fi
if [ -n "$success_text" ]; then
  # success_text may list alternatives separated by |; any one of them is enough.
  criterion+=" the page text contains one of: $(printf '%s' "$success_text" | sed 's/|/; /g')"
fi

message="$(printf 'Task: %s\n\nPersona:\n%s\n\nStart URL (the only URL you may open): %s\nGoal: %s\nSuccess: %s\nStep budget: %s browse steps (where is free).\nBrowse CLI: node %s/browse.mjs <command>\nBROWSE_STATE and AUDIT_LOG are already set; do not change them.\n' "$task" "$task_body" "$start" "$goal" "$criterion" "$max_steps" "$here")"

# --- run the auditor ---------------------------------------------------------

# Each task gets its own browse session and step log. Without these, browse
# falls back to ./.browse-state.json in the working directory, shared by every
# task and run.
export BROWSE_STATE="$state"
export AUDIT_LOG="$log"

echo "running task $task (start: $start, budget: $max_steps steps)"
set +e
pi -p "$message" \
  --system-prompt "$(cat "$here/prompt.md")" \
  --tools bash \
  --no-extensions --no-skills --no-mcp --no-prompt-templates --no-themes \
  --no-context-files --no-session --no-approve \
  ${PI_AUDIT_MODEL:+--model "$PI_AUDIT_MODEL"} \
  >"$output" 2>"$stderr_out"
pi_status=$?
set -e
echo "pi exited with status $pi_status; output: $output"

# --- extract the verdict JSON ------------------------------------------------

set +e
node -e '
const fs = require("fs");
const text = fs.readFileSync(process.argv[1], "utf8");
const fence = text.match(/\x60{3}json([\s\S]*?)\x60{3}/) || text.match(/\x60{3}([\s\S]*?)\x60{3}/);
let candidate = null;
if (fence) candidate = fence[1].trim();
if (!candidate) { const m = text.match(/\{[\s\S]*\}/); if (m) candidate = m[0]; }
if (!candidate) process.exit(2);
const parsed = JSON.parse(candidate);
fs.writeFileSync(process.argv[2], JSON.stringify(parsed, null, 2) + "\n");
' "$output" "$verdict"
verdict_status=$?
set -e
if [ "$verdict_status" -ne 0 ]; then
  echo "warning: no JSON verdict found in pi output" >&2
fi

# --- mechanical verification (does not touch the recorded run) ---------------

final_url=""
if [ -f "$state" ]; then
  final_url="$(node -e '
const fs = require("fs");
try { console.log(JSON.parse(fs.readFileSync(process.argv[1], "utf8")).url || ""); }
catch { console.log(""); }
' "$state")"
fi

url_ok=false
if [ -z "$success_url" ]; then
  url_ok=true
else
  oldIFS="$IFS"
  IFS=","
  # Match with or without a trailing slash: the live docs serve many pages
  # without one, and links on the site use both forms.
  for target in $success_url; do
    target="${target%/}"
    page_url="${final_url%%[?#]*}"
    case "${page_url%/}/" in
      *"$target/"*) url_ok=true ;;
    esac
  done
  IFS="$oldIFS"
fi

text_ok=false
if [ -z "$success_text" ]; then
  text_ok=true
elif [ -n "$final_url" ]; then
  oldIFS="$IFS"
  IFS="|"
  for wanted in $success_text; do
    cp "$state" "$verify_state"
    if BROWSE_STATE="$verify_state" AUDIT_LOG=/dev/null node "$here/browse.mjs" find "$wanted" >/dev/null 2>&1; then
      text_ok=true
      break
    fi
  done
  IFS="$oldIFS"
fi

verified=false
if [ "$url_ok" = true ] && [ "$text_ok" = true ]; then
  verified=true
fi
rm -f "$verify_state"

# --- result JSON --------------------------------------------------------------

node -e '
const fs = require("fs");
const [verdictPath, resultPath, taskName, verified, finalUrl] = process.argv.slice(1);
let parsed = {};
try { parsed = JSON.parse(fs.readFileSync(verdictPath, "utf8")); } catch {}
const result = {
  task: taskName,
  found: parsed.found === undefined ? null : parsed.found,
  steps: parsed.steps === undefined ? null : parsed.steps,
  path: Array.isArray(parsed.path) ? parsed.path : [],
  confusion: Array.isArray(parsed.confusion) ? parsed.confusion : [],
  verified: verified === "true",
  final_url: finalUrl,
  generated_at: new Date().toISOString(),
};
fs.writeFileSync(resultPath, JSON.stringify(result, null, 2) + "\n");
console.log("task=" + result.task + " found=" + result.found + " verified=" + result.verified + " steps=" + result.steps + " final_url=" + result.final_url);
' "$verdict" "$result" "$task" "$verified" "$final_url"

echo "result: $result"
