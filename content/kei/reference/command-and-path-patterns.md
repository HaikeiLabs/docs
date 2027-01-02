---
title: Command and path patterns
description: "How shell:, skill: and path: targets match in a Kei policy, with examples of what matches and what does not."
type: reference
product: kei
nav_group: Reference
nav_order: 44
nav_parent: kei/reference/policy-file-syntax
---

# Command and path patterns

These patterns go in the target field of [Policy file syntax](/kei/reference/policy-file-syntax). Use them to [govern coding agent commands](/kei/policies/govern-harness-commands).

## Shell commands

`shell:` matches a whole-token argv **prefix**. Each policy token must match the corresponding command token exactly.

| Policy `shell:` | Matches | Does not match |
| --------------- | ------- | -------------- |
| `shell:git` | `git push`, `git log`, `git` | `gitx`, `gitt` |
| `shell:git push` | `git push`, `git push --force` | `git`, `git pushed` |
| `shell:docker compose` | `docker compose up`, `docker compose` | `docker-compose` |

There is no quoting, escaping, or partial-token match. A `shell:*` policy allows or denies every shell command.

## Skills

Skills are matched by exact name. `skill:wiki` matches `wiki`, not `wiki-admin`.

## File paths

`path:` uses glob patterns for absolute, lexically cleaned paths:

| Policy `path:` | Matches | Does not match |
| -------------- | ------- | -------------- |
| `path:/repo/**` | `/repo/file.txt`, `/repo/src/main.go`, `/repo` | `/other/file.txt` |
| `path:/repo/*.go` | `/repo/main.go` | `/repo/src/main.go` |

- `*` matches within one path segment.
- `**` as a whole segment matches zero or more path segments.
- To work in Claude Code, a target starts with `/`, `~/` or `**`. There, a deny for a folder also covers everything below it. See [Block files and folders](/kei/policies/block-file-paths).
