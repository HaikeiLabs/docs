---
title: Model profiles in Kei
description: "Choose a model endpoint for a configured agent with Kei model profiles, and understand what changes when you switch profiles."
type: reference
product: kei
nav_group: Make and maintain
nav_title: Model profiles
nav_order: 20
---

# Model profiles

A model profile names the model endpoint a configured agent uses. Switching an agent to another profile changes its model connection; its workflow, policies, and connectors stay the same.

## What a profile contains

An administrator creates a profile with a name people recognize, an endpoint URL, a default model name, and the API format supported by that endpoint. Most providers expose an OpenAI-compatible API. Anthropic's native Messages API is the main exception. The model name is sent to the endpoint; it is not a guarantee that every endpoint offers the same model or behavior.

## Assign a profile to an agent

In the console, open **Agents → Model profiles** and create a profile. Choose its endpoint and default model, then assign it to the configured agent that should use it. A configured agent has one active model profile at a time.

## What changes when you switch

The runtime receives model-profile changes from Kei, so a change waits while Kei is unavailable. After the runtime receives the new profile, the agent uses its endpoint, default model, and API format. Its policies, group membership, workflow, and connectors remain the same. Run one allowed and one denied action after switching to check that the same policy rules still apply.

See [What depends on Haikei](/kei/reference/sovereignty-posture#what-depends-on-haikei) for the full dependency picture.

## Provider keys

The console does not save a provider key typed into a model profile. Use `kei model-profiles` to deliver a key: the CLI encrypts it for the runtime, which stores and reads it from your configured credential store. For a key already in your cloud secret manager, Kei sends the secret's location; the runtime reads the key from your store.
