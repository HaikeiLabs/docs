---
title: Why was this denied?
description: "Find out why Kei denied a tool call or command, using the audit log and kei policy test."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 10
---

# Why was this denied?

When a tool call or command is denied, you can investigate the reason using Kei's audit logs and the `kei policy test` command.

## Check the audit log

The audit log records every policy decision. Each entry includes:

![Audit decision details showing a force push denied by autogroup:member and the overlapping engineering grant](/assets/images/policy-docs/audit-denied-decision.png)

*The audit record names the deciding policy and why it applied.*

- **Decided by** — the policy that made the decision
- **Outranked** — other matching policies that lost or were disabled
- **Decision** — allow or deny
- **Target** — the tool, command, or capability that was requested

Open the **Audit Logs** in the console or use the `kei` CLI to review recent decisions.

## Test with the CLI

Use `kei policy test` to check what decision a policy bundle would make for a specific subject and target:

```bash
kei policy test --as user:<id> "shell:git push --force"
kei policy test --as group:developers "capability:pull_request.read"
```

The command returns the decision and the policy that decided it:

```
Decision: deny
Decided by: Deny force-push for developers (id: abc123)
```

This lets you verify a denial without making the actual call.

## Common reasons for denials

| Symptom | Likely cause |
| ------- | ------------ |
| A command you expect to work is denied | A deny policy matches the request. A matching deny wins over every allow. Check the audit log for the **Decided by** policy. |
| A tool call is denied on a connector | The connector capability is not allowed by any policy for your user or group. Ask an admin to add a policy. |
| The tool call is allowed, but its connector credential is denied with `connector_not_named` | The grant on the tool names no connector, names a different one, or is a time-bound access grant, which cannot name a connector yet. An admin can re-create the tool grant with `--connector`, or pick the connector in the console's **Connector** picker. See [Name the connector when you grant a coding agent tool](/kei/connectors/grant-a-connector#name-the-connector-when-you-grant-a-harness-tool). |
| A command is denied for a teammate but works for you | A group- or user-specific policy applies to them. Check if you are in the same group. |
| A command asks for confirmation instead of running | No matching deny; no matching allow either. The coding agent used its default (ask) mode. An admin can add an allow policy. |
| Everything is denied on a new coding agent | The policy bundle may not be synced yet. Run `kei harness sync`. |

For a Pi built-in tool denied with `no_matching_policy`, the runtime returns an `unmatched` decision so Pi defers to its own native decision: run `kei upgrade` (`kei` 0.2.16 or later, with `kei-proxy` 0.3.7 or later), restart the `kei-proxy serve` daemon so it uses the new binary, [update the Pi adapter](/kei/connect-your-harness/harness-setup#pi), then restart Pi or run `/reload`. On macOS, if the daemon was installed with launchd, restart it with `launchctl kickstart -k gui/$(id -u)/com.haikeilabs.kei-proxy-serve`; otherwise restart `kei-proxy serve`. A Pi session started before the extension update still has the old extension. After updating, an unmatched built-in call defers to Pi's native decision. With `kei-proxy` 0.4.0 or later, commands joined with `&&`, `||`, `;`, or `|`, such as `ls && whoami`, are checked one by one. If any of them is denied, the whole line is blocked with `policy_deny`. If none is denied but one matches no policy, the whole line defers to Pi. Syntax that Kei cannot check, such as `$(...)`, globs, and redirects to files, remains blocked with `unsupported_shell_syntax`.

`preflight_required` no longer names a Pi built-in tool: it is a tool registered with a connector binding. A v2 connector operation requires complete-plan preflight, which the decision-only authorize endpoint cannot serve, so the call is denied. Register the tool so the active policy bundle lists it (`POST /v1/tools:register` on the runtime socket, or `kei harness sync --harness custom --manifest tools.json`), then wait for the next bundle refresh.

## What to do next

- If you need access, see [Ask for access](/kei/policies/ask-for-access).
- If you are an admin and the denial is unexpected, review the matching policies in the console or with `kei policy list`. See [How Kei decides](/kei/reference/how-kei-decides) for the precedence model.
- If the denial is from a disabled policy, the admin can enable it in the console.

## Learn more

- [How Kei decides](/kei/reference/how-kei-decides) — policy ordering and precedence
- [Ask for access](/kei/policies/ask-for-access) — request access to a workspace or capability
- [Test before you sync](/kei/policies/test-before-you-sync) — validate policies before syncing
- [Audit logs](/kei/audit/logs) — reviewing audit events
