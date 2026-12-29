---
title: Test Open WebUI calls and the audit
description: "Step 8, continued: one allowed and one denied call from Open WebUI, the audit for both, and a read-only drift check."
type: read-and-use
product: kei
nav_group: Roll out to your organization
nav_order: 111
nav_parent: kei/connect-your-harness/openwebui
---

# Test Open WebUI calls and the audit

This continues step 8 of [Set up Open WebUI with Kei](/kei/connect-your-harness/openwebui), after you [verify the deployment](/kei/connect-your-harness/openwebui-verify).

5. **One allowed call.** Sign in to Open WebUI as a linked user in `group:chat-users`, pick a Kei model, enable the Acme toolkit, and ask something that lists orders. The answer has data.

6. **One denied call.** Ask for a tool with no permit, for example cancelling an order. The model answers with a refusal: `Refused (kei.denied): ...`. The tool body never runs.

7. **The audit.** The Kei console's audit view shows both decisions under the user's Kei user, with the tool and `allow` or `deny`. Before the collector ships them, they're in the spool at `$KEI_PROXY_AUDIT`.

`kei harness sync --harness openwebui --url <open-webui-url>` (admin token in `OPENWEBUI_ADMIN_TOKEN`) checks from outside that the Kei Pipe and `kei_guard` are installed and active. It is read-only and exits 1 on drift.
