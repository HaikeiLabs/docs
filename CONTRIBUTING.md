# Contributing to Haikei docs

The docs site is built from Markdown in `content/`. Keep pages useful to a public reader: do not include secrets, customer names, internal URLs, or private implementation details.

## Add or edit a page

Put Kei pages under `content/kei/<section>/<slug>.md`, agentware pages under `content/agentware/<section>/<slug>.md`, and cross-product skill guidance in `content/skills.md`. The sidebar is generated from these folders.

Start every page with YAML front matter:

```yaml
---
title: A useful page title
description: One or two short sentences that say what the reader can do with this page.
type: read-and-use
product: kei
---
```

Every page needs a `description`. It becomes the page's meta description and its share text (`og:description`), so write it for someone reading a search result: say what the page helps them do, in plain words. Keep it to 160 characters or fewer; `npm run check:frontmatter` and the build reject a missing, blank, or longer description.

Use one of these `type` values:

- `read-and-use` for an explanation or walkthrough a reader follows.
- `make-and-maintain` for instructions that change or operate a Kei or agentware installation.
- `reference` for a stable lookup page, such as a glossary or field list.

Use `product: kei` or `product: agentware`. Pages of type `make-and-maintain` must also include the date and CLI version you verified against:

```yaml
validated: 2026-10-17
validated_with: kei v0.1.32
```

Use an ISO `YYYY-MM-DD` date. Recheck the documented steps with the named Kei CLI version before changing these values. The build rejects missing or malformed validation metadata on `make-and-maintain` pages.

## Preview and check

```sh
npm ci
npm test
npm run build
npm run preview
```

`npm run measure:pages` builds the site and writes the height of every page at desktop and mobile size to `reports/page-heights.csv`. Aim for at most 1,350 px at 1440 × 900, with reference tables closed. The report does not fail CI. It needs Chromium (`npx playwright install chromium`).

The preview server serves the generated site at <http://localhost:4173>. Each rendered page has a sibling raw Markdown file for editing, review, and agent consumption.

## Search metadata

The build writes the search and share metadata; you do not add it by hand:

- Each page's `<head>` has a canonical URL (`https://docs.haikeilabs.com/<path>`, no `.html`), the meta description from front matter, Open Graph tags, and `twitter:card` `summary_large_image`. The share image is `/assets/social/share-docs-1200x627.png`, copied from the design system into `assets/social/`.
- `dist/sitemap.xml` lists the home and every page in `dist/index.json`. `dist/robots.txt` allows all crawlers and names the sitemap.
- The raw Markdown copies are served with a `Link: <page URL>; rel="canonical"` header from `dist/_headers`, so search engines index the HTML page instead of the copy. Cloudflare Pages allows 100 `_headers` rules; the build fails before that limit so the copies can move to one `X-Robots-Tag: noindex` rule.

## Agentware versions

The Agentware compatibility table in `content/agentware/build/overview.md` is generated between `<!-- compat:begin -->` and `<!-- compat:end -->` from agentware's `VERSION` file and README table. Don't edit it by hand. After an agentware release, run `npm run sync:compat` (or `npm run sync:compat -- --from ../agentware` for a local checkout). It refreshes the vendored copy in `scripts/data/agentware-compat.json` and the block.

`npm test` and `npm run check:compat` run offline against the vendored copy. They fail when the block is stale, when a page keeps its own "Compatible versions:" line, or when a page names an Agentware version other than the current one without writing it as a floor. Write feature floors as "from Agentware 0.11.0" or "Agentware 0.11.0 or later", and link to the shared block for the versions that work together.

## Page conventions

- The page `title` is rendered in the header row; a leading `# Title` in the body is dropped.
- Callouts: start a blockquote with `**Note:**` or `**Warning:**` (`> **Warning:** this deletes the installation.`). Other blockquotes stay plain.
- Long reference tables: put `**Reference table:** What the table lists {#anchor}` on its own line directly above a table that readers scan. The table starts closed behind that label, and a link to `#anchor` opens it. Do not use it for walkthrough steps.
- Fenced code shows its language as a label. Use `title="file.json"` in the info string to show a filename instead (` ```json title="policy.json" `). Highlighted languages: sh/bash, json, python, dockerfile.
- Headings get anchors and an "On this page" entry (h2/h3). `{#custom-id}` after a heading sets its id.
- Prev/next follow the sidebar order.
- Sidebar: one tree per product, with groups named by task. `nav_group` is one of the product's groups in `navGroups` (`scripts/build.mjs`): `Get started`, `Add permissions and audit` or `Reference` for Agentware; `Overview`, `Get started`, `Roll out to your organization`, `Write policies`, `Connect data`, `See what happened`, `Manage agents`, `Workspaces`, `Runtime`, `Troubleshooting`, `Guides`, `How Kei works`, `Custom connectors` or `Reference` for Kei. `Reference` is the default. A group in `hiddenNavGroups` (now `Connect data` and `Custom connectors`, while connectors are behind a feature flag) stays out of the sidebar, search, `sitemap.xml` and `llms.txt`; its pages still open at their addresses. Courses and guides are grouped by path. Two pages never share a title: use `nav_title` for a shorter or clearer sidebar name.
- Nesting: a group should open to a handful of links. Put a detail page under its overview with `nav_parent`, the overview's content path without `.md` (`nav_parent: kei/workspaces`). Both pages need the same `nav_group`, and nesting is one level deep. The page then shows when a reader opens its parent in the sidebar, and the parent's next link skips to the next step.
- Merging pages: delete the old file and add its address and new home to `mergedPages` in `scripts/redirects.mjs`. The build then redirects the page, its trailing-slash form and its Markdown copy.
- Splitting a long page: keep the old page as a short overview and put each section on a page of its own, with one sentence of context and a link back. On the overview, write the old section ids after the link to the new page: `[Postgres](/kei/connectors/connect-postgres) {#postgres}`. The build keeps the id as an anchor on that link and follows an old `#postgres` link to the new page. `test/connector-split.test.mjs` shows how to list and check them.
- Splitting a guide or tutorial: do the same, and list the new pages in reading order as `parts` in its front matter (`parts: [run-your-first-eval, how-an-eval-is-scored]`). The guide or tutorial stays one entry in the sidebar and on the Learn page, and previous/next links follow the list.
- Splitting a course lesson: list the extra pages under `parts:` in the lesson's front matter and write each one at `lessons/<lesson>/<part>.md` with `id`, `title` and a one-sentence `lede` (`seo_title` and `description` are optional). Split only at a finished step. The lesson stays the unit of progress: the build puts the question on the last page, lists the parts on the first page and in the course rail, and adds the link back. A section keeps its id when it moves, and the first page forwards an old `#section` link. A part's opening text takes its id from the part title, so keep the old heading as the title.
- Header, footer and the "Build it with us" band: `scripts/chrome.mjs`. The Quickstart link opens the docs home; the Documentation, Build and Learn menus are the `menus` list there; an entry names its content file and is left out while that file does not exist.
- Order: add `nav_order: <non-negative integer>` to place a page in its sidebar group (the legacy `order` field still works). Ordered pages come first, ascending; pages without one follow by path. Each `nav_order` is used once per group: the build fails on a duplicate. The sidebar, prev/next links and `index.json` all use this order.
- Tutorial checkpoints: set `language: typescript`, `go`, or `python` in front matter, then place `[checkpoint:run]` on its own line after the run step and, only in tutorials that have an add-your-own-tool step, `[checkpoint:tool]` after that step. They render buttons that report only the tutorial slug and language.
- Tutorials: `content/tutorials/<slug>.md` is served at `/tutorials/<slug>`, and `content/tutorials/index.md` at `/tutorials/`, which lists every tutorial page. `seo_title` (optional) replaces the `<title>` and `og:title` when the page title and the search title differ.
- Research: `content/research/<slug>.md` is served at `/research/<slug>`, and `content/research/index.md` at `/research/`. The Research entry in the Learn menu and the Research sidebar tree appear once that index exists; the papers never join the Kei reference group. White papers live here. Each version of a paper gets its own page with its date and source commit.
- Verbatim copies: put a line `<!-- verbatim:begin -->` above text that reproduces a historical document exactly as written. `check:language` and `check:links` skip everything after the marker and still check everything above it. The marker line is dropped from the HTML.

## Draft pages

Set `draft: true` in a page's front matter to omit it and its `parts` from the default build. To preview drafts locally, run `DOCS_INCLUDE_DRAFTS=1 npm run build`; draft pages display a notice and request no indexing. Published pages must not link to drafts. To launch a draft guide or Build, remove `draft: true` from its overview.
