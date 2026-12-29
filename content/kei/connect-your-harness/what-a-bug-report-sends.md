---
title: What a bug report sends
description: "What kei feedback reads, redacts and shows you before a bug report leaves your machine."
type: read-and-use
product: kei
nav_group: Troubleshooting
nav_order: 41
nav_parent: kei/connect-your-harness/report-a-bug
---

# What a bug report sends

This is what happens when you [report a bug from your coding agent](/kei/connect-your-harness/report-a-bug), after you [set it up](/kei/connect-your-harness/harness-setup).

1. Kei finds the transcript for your current working directory (or uses the session or file you specified).
2. Secrets — API tokens, passwords, private keys — are redacted before anything leaves your machine.
3. You see a preview with redaction counts (never the content) and are asked to confirm.

   ![CLI preview of kei feedback --export claude showing the description, evidence file, redaction counts, and the submission confirmation](/assets/images/report-bug/cli-feedback-preview.png)
4. Answering `no` cancels the report and nothing is sent.
5. If a Kei runtime token is found in the transcript, the CLI warns about the leak: rotate the credential and tell our team where it came from.

> **Note:** Claude Code in the Claude Desktop app works the same way. Plain Claude Desktop (the chat UI) sessions are not yet supported.
