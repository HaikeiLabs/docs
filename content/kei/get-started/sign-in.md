---
title: Sign in to Kei
description: "Sign in to the Kei web app, then choose the organization and workspace where you will connect an agent."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 14
---

# Sign in to Kei

Sign in to the Kei web app with your work account. Choose the organization and workspace where you will connect an agent. If you do not have access yet, ask an organization owner to invite you.

> **Beta:** Microsoft (Entra) sign-in is for Kei administrators. The Microsoft button appears at [the Microsoft sign-in page](https://app.haikeilabs.com/login?provider=microsoft). Contact us to enable Microsoft sign-in for your tenant; the tenant must be on the Kei allow-list. An Entra administrator grants one-time tenant admin consent for the Kei app. The Microsoft authorization request includes `openid`, `profile`, `email`, and `User.Read`. Your tenant's Conditional Access policies can still block sign-in.

Administrators are invited by email and must belong to the Kei organization to access it. Signing in alone does not grant organization membership.

You need an organization owner or admin to complete setup that creates a runtime installation or changes group access. A member can continue with steps that their workspace role allows.

## Check it worked

The web app opens to your organization and the intended workspace. Confirm the workspace name before continuing.

For kei CLI sign-in errors, see [CLI sign-in troubleshooting](/kei/reference/cli#sign-in-troubleshooting).

Stuck? See [Troubleshoot setup](/kei/get-started/troubleshooting).
