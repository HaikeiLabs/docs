---
title: Report a bug from your coding agent
description: "Send a bug report with your session transcript from the terminal with kei feedback, for Claude Code, Codex or OpenCode."
type: read-and-use
product: kei
nav_group: Troubleshooting
nav_order: 40
---

# Report a bug from your coding agent

Send a bug report from your terminal, from any agent you connected in [Set up your coding agent](/kei/connect-your-harness/harness-setup). Use the command for your agent:

```bash title="Claude Code"
kei feedback --export claude --description "<what went wrong>"
```

```bash title="Codex"
kei feedback --export codex --description "<what went wrong>"
```

```bash title="OpenCode"
kei feedback --export opencode --description "<what went wrong>"
```

You see a preview first, and nothing is sent until you confirm. See [what a bug report sends](/kei/connect-your-harness/what-a-bug-report-sends).

## Attach one session or file

By default, Kei finds the transcript for your current working directory. To choose another Claude Code session:

```bash
kei feedback --export claude --session <session-id> --description "<what went wrong>"
```

To attach a transcript file directly:

```bash
kei feedback --session /path/to/transcript.log --description "<what went wrong>"
```

You can also [report a bug from the console](/kei/connect-your-harness/report-a-bug-in-the-console). It goes to the same place.
