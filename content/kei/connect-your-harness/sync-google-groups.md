---
title: Sync Google Groups
description: "Import Google Groups and the members you choose into a Kei workspace, so you can set policies by group. One import, run again when you need it."
type: read-and-use
product: kei
nav_group: Make and maintain
nav_order: 21
---

<!-- TODO(confirm): the console shows this page only when a setting is on for the organization, and its own text says Google consent and app verification are still being validated. Confirm both are done for every customer before this page is promoted. -->

Import the Google Groups you already have into a Kei workspace, then set policies by group. It is a one-time import, not a scheduled sync.

You need to be a Kei owner or admin, and able to authorize read-only access to your Google Workspace groups and members. If **Settings** has no **Google Groups** page, the import is not turned on for your organization.

## Import your groups

1. In the [Kei console](https://app.haikeilabs.com), open **Settings → Google Groups**.
2. Pick the workspace and select **Continue to Google authorization**. Approve the read-only access in Google.
3. Select the groups you want and select **Load selected members**.
4. Open **Edit member selection** to leave anyone out.
5. Select **Review and apply selected memberships**. Check the final summary, choose whether to send invitation emails, then confirm.

## What it imports

- **Groups:** each Google Group you select becomes a Kei group. If the name is already taken in Kei, choose another one.
- **Members:** people who are direct members. Groups inside a group are not expanded.
- **New people:** they have no access until they accept an invitation, which also adds them to their groups. Find pending invitations under **Users**.

## Run it again

Select **Start another one-time import** to bring in new groups or members. Running it again adds people. It never removes them: if someone leaves a Google Group, remove them from the Kei group yourself.

Next: [Create policies](/kei/policies/create-policies) for the groups you imported.
