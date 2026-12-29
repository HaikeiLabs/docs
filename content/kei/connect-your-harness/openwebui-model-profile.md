---
title: Give Open WebUI a model profile
description: "Step 2 of the Open WebUI setup: create and assign the model profile that lists the models the Kei Pipe offers in Open WebUI."
type: read-and-use
product: kei
nav_group: Roll out to your organization
nav_order: 103
nav_parent: kei/connect-your-harness/openwebui
---

# Give Open WebUI a model profile

This is step 2 of [Set up Open WebUI with Kei](/kei/connect-your-harness/openwebui). The Kei Pipe is Open WebUI's only model provider. It lists the models the agent's model profile gives it, so with no profile Open WebUI shows no models.

```bash
kei model-profiles create --workspace <workspace> --display-name acme-chat-model \
  --endpoint https://models.acme.example/v1 --auth-type none \
  --default-model <model-id> --agent <agent-id>
kei model-profiles assignment --workspace <workspace> --agent <agent-id>
kei model-profiles readiness acme-chat-model --workspace <workspace>
```

- `--endpoint` must be an `https://` URL with no credentials, query or fragment.
- `--auth-type api_key` reads the key from stdin and seals it to a runtime that can receive it. The CLI refuses (`no runtime in this scope can receive the API key; set up a runtime with a credential-sync key first`) when there is none. Credential sync is covered by the `kei-runtime-setup` skill in HaikeiLabs/skills.
- A profile that already exists is assigned with `kei model-profiles assign <profile> --workspace <workspace> --agent <agent-id>`.

Next: [the policies](/kei/connect-your-harness/openwebui-policies).
