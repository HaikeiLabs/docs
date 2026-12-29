---
title: "Build a Research Scout"
description: "Build an offline research reading list with bounded sources, relevance checks, and an audited tool boundary."
type: read-and-use
product: agentware
draft: true
parts:
  - scout-first-run
  - scout-sources
  - scout-relevance
  - scout-run-once
  - scout-agentware-boundary
  - scout-rebuild
---

## What you end up with

A TypeScript command-line application that turns synthetic article records (fixtures: saved example data used for repeatable checks) into a source-linked Markdown reading list. The fixture demo produces two entries, including “A practical guide to agent tools” and “Making workflows observable.”

## How it works

Scout validates and deduplicates article records, reads Hacker News and RSS fixtures through bounded sources (fixed destinations with request limits), and ranks titles by topic. A simulated model adapter and an Agentware tool boundary (a check before a tool runs) show where to validate proposals and audit a read-only tool.

## Time and what you need

Allow time to install dependencies and work through five checks; completion time depends on your setup. You need Node.js 22.18 or later, npm, a terminal, and registry access for `npm ci`; after installation the steps run offline without credentials. The Research Scout reference application and fixtures are not yet publicly available. A coding agent is optional for the steps and needed for the rebuild; use your own credentials for your chosen agent if it requires them.

We ran the offline tests and fixture demo from a temporary copy of the reference application. The commands below use synthetic data, not live sources or a real model.

## Steps

1. [Run an offline research reading list](/builds/scout-first-run)
2. [How do you read bounded sources?](/builds/scout-sources)
3. [How do you rank articles by relevance?](/builds/scout-relevance)
4. [Run your research scout once](/builds/scout-run-once)
5. [Add an audited tool boundary](/builds/scout-agentware-boundary)
6. [Rebuild Research Scout with an agent](/builds/scout-rebuild)

## What it will never do

This fixture walkthrough does not fetch article links, schedule runs, persist history, send reports, or run an agent loop. Its tool boundary exposes no shell, arbitrary file, unrestricted web, or delete tool. The example is not a general-purpose safe URL fetcher.
