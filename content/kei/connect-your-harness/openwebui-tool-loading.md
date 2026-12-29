---
title: How the Open WebUI container loads tools
description: "How the openwebui-kei container reads tool definitions with and without a tools file, and when it fails boot closed."
type: read-and-use
product: kei
nav_group: Roll out to your organization
nav_order: 109
nav_parent: kei/connect-your-harness/openwebui
---

# How the Open WebUI container loads tools

This continues step 7 of [Set up Open WebUI with Kei](/kei/connect-your-harness/openwebui), after you [provide the tools file](/kei/connect-your-harness/openwebui-tools-file). The [Acme example](https://github.com/HaikeiLabs/kei-openwebui/blob/main/examples/tools.example.yaml) shows two tools. v0.5.0 installs `haikeilabs-agentware` from Agentware commit `3ba92fd2`, not from a release. That build reports version 0.20.0 and already sends v4. A tool pack that requires another Agentware version can't be installed beside it.

When `KEI_OPENWEBUI_TOOLS_FILE` is set, this file is the only definition source; the generated
catalog and `tool_definitions` entry points are ignored. When unset, existing behavior is unchanged.
The loader fails boot on a missing or unreadable file, invalid YAML or manifest, an empty or duplicate
tool list, an unavailable service implementation, or an unknown `method`. It safe-loads exactly one
document, rejects anchors, aliases, merge keys, custom tags and duplicate mapping keys, and refuses
files over 256 KiB. A tool-file update requires a restart.

When the variable is unset, the base image uses the tool catalog generated from the contracts
checkout's `schemas/*.tool-definition.v1.json` at image build. A definition change in this mode takes
effect after rebuilding and redeploying the image. In either mode, execution remains in separately
installed Python packages. Each service package exposes its `Tools` class as a
`kei_openwebui.tool_implementations` entry point named for the definition's `service`. Boot resolves
the implementation, seeds the tools, and syncs their names to Kei. Missing or invalid implementations
stop the container before Open WebUI serves. Missing implementations or a failed tool sync fail boot
closed, so Open WebUI never serves tools Kei cannot check.

Next: [verify the deployment](/kei/connect-your-harness/openwebui-verify).
