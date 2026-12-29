---
seo_title: "Connect Open WebUI to Kei: quickstart"
title: Connect Open WebUI to Kei
description: "Run Open WebUI with the openwebui-kei image, allow one model and one tool, and finish with one allowed and one denied call."
type: read-and-use
product: kei
nav_title: Open WebUI
nav_group: Get started
nav_order: 25
nav_parent: kei/get-started/bring-your-agent
---

Open WebUI connects through the `openwebui-kei` image, not `kei connect`. You finish with one allowed and one denied tool call in your audit log. You need a container platform, a secret manager, an OpenAI-compatible model endpoint, and a Kei owner or admin.

## 1. Deploy the image

Follow [Set up Open WebUI with Kei](/kei/connect-your-harness/openwebui) and come back when Open WebUI loads and your tools are registered.

## 2. Allow the model and one tool

Put your chat users in a group, such as `chat-users`. Then allow model calls and one tool by its exact name:

```sh
kei policy create --workspace <workspace> --group chat-users --allow model:invoke
kei policy create --workspace <workspace> --group chat-users --allow "tool:<name>"
```

Leave a second tool without a policy. Kei refuses a tool that no policy allows.

## 3. Run one allowed and one denied call

Sign in to Open WebUI as a member of `chat-users`. The first tool call shows that person a one-time link to connect their Kei account; open it, then ask again.

1. Ask for something the allowed tool does. The tool runs and the answer uses its result.
2. Ask for something the second tool does. The chat shows `Refused (kei.denied)` and the tool does not run.

Open **Audit Logs** in the [Kei console](https://app.haikeilabs.com) to see both calls. Next: [Roll out Kei to your company](/kei/guides/roll-out-kei).
