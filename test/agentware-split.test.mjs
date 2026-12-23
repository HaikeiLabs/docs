import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test, { after, before } from 'node:test';
import YAML from 'yaml';
import { attachGuideParts, buildDocs } from '../scripts/build.mjs';

// R32 batch 6: the long Agentware pages and guides became short overviews. This is every heading
// id each long page had, and the page (and section) that holds it now. '' means it is still there.
const sections = {
  '/agentware/build/go': {
    install: '',
    prerequisites: '',
    'authorize-a-tool': '/agentware/build/authorize-a-tool-in-go',
    'register-tools-over-the-socket': '/agentware/build/register-tools-in-go',
    'try-locally-with-the-fake-socket': '/agentware/build/try-a-go-agent-locally',
    'next-steps': '',
  },
  '/agentware/build/python': {
    install: '',
    'prerequisites-for-a-real-runtime': '',
    'run-the-allow-and-deny-example': '/agentware/build/run-the-python-example',
    'register-tools-over-the-socket': '/agentware/build/register-tools-in-python',
    'python-helpers': '/agentware/build/register-tools-in-python#python-helpers',
    'try-against-a-real-kei-proxy': '/agentware/build/run-the-python-example#try-against-a-real-kei-proxy',
    'next-steps': '',
  },
  '/agentware/build/typescript': {
    install: '',
    'prerequisites-for-a-real-runtime': '',
    'run-the-allow-and-deny-example': '/agentware/build/run-the-typescript-example',
    'register-tools-over-the-socket': '/agentware/build/register-tools-in-typescript',
    'try-against-a-real-kei-proxy': '/agentware/build/run-the-typescript-example#try-against-a-real-kei-proxy',
    'next-steps': '',
  },
  '/agentware/build/describe-a-tool': {
    'parameter-types': '/agentware/build/tool-schema-types#parameter-types',
    'guide-the-model': '',
    example: '',
    'provider-field-names': '/agentware/build/tool-schema-types#provider-field-names',
  },
  '/agentware/build/policy-and-audit': {
    'how-policy-evaluation-works': '',
    'exit-codes': '/agentware/build/handle-an-authorize-result',
    'audit-lineage-and-data-boundaries': '/agentware/build/audit-agent-tool-calls#audit-lineage-and-data-boundaries',
    'view-audit-entries': '/agentware/build/audit-agent-tool-calls#view-audit-entries',
    'sessions-and-delegation': '/agentware/build/sessions-and-delegation',
    'deny-responses': '/agentware/build/handle-an-authorize-result#deny-responses',
    'using-agentware-as-a-team': '/agentware/build/agentware-for-teams',
    'developer-machines': '/agentware/build/agentware-for-teams#developer-machines',
    'staging-and-production': '/agentware/build/agentware-for-teams#staging-and-production',
    ci: '/agentware/build/agentware-for-teams#ci',
    'next-steps': '',
  },
  '/agentware/reference/deny-hints': {
    'reason-codes': '',
    'next-steps': '',
  },
  '/agentware/reference/how-haikei-evals-work': {
    'skill-evals': '/agentware/reference/skill-and-agentware-evals#skill-evals',
    'agentware-evals': '/agentware/reference/skill-and-agentware-evals#agentware-evals',
    'models-and-determinism': '/agentware/reference/eval-models-and-repeats',
    'the-ci-gate': '/agentware/reference/eval-ci-gate',
    'long-cases': '/agentware/reference/eval-ci-gate#long-cases',
    'run-your-own': '',
  },
  '/agentware/reference/languages': {
    typescript: '/agentware/reference/typescript-and-python-sdks#typescript',
    python: '/agentware/reference/typescript-and-python-sdks#python',
    go: '/agentware/reference/go-and-rust-sdks#go',
    rust: '/agentware/reference/go-and-rust-sdks#rust',
    'model-providers': '/agentware/reference/openai-compatible-endpoints',
    'openai-compatible-endpoints': '/agentware/reference/openai-compatible-endpoints',
    'native-anthropic-messages': '/agentware/reference/anthropic-messages',
    versions: '/agentware/build/compatible-versions',
  },
  '/agentware/guides/why-deterministic-evals': {
    quickstart: '/agentware/guides/run-your-first-eval',
    'an-eval-is-a-table-test': '/agentware/guides/how-an-eval-is-scored#an-eval-is-a-table-test',
    'why-not-ask-a-model-to-grade': '/agentware/guides/why-not-ask-a-model-to-grade',
    'what-a-case-can-check': '/agentware/guides/what-an-eval-case-can-check',
    'example-a-code-review-agent': '/agentware/guides/code-review-eval-suite',
    'repeats-and-a-pass-rate': '/agentware/guides/how-an-eval-is-scored#repeats-and-a-pass-rate',
    'next-steps': '',
  },
  '/agentware/guides/catch-skill-regressions': {
    quickstart: '/agentware/guides/rerun-evals-on-every-model',
    'when-to-rerun-your-evals': '/agentware/guides/when-to-rerun-evals',
    'profiles-for-each-model': '/agentware/guides/eval-model-profiles',
    'a-workflow-with-a-model-matrix': '/agentware/guides/eval-workflow-model-matrix',
    'choose-where-it-runs': '/agentware/guides/where-to-run-evals',
    'read-a-drop': '/agentware/guides/read-an-eval-drop',
    'next-steps': '',
  },
  '/agentware/guides/run-exported-evals': {
    quickstart: '',
    'what-the-export-contains': '/agentware/guides/eval-export-files',
    'run-it-on-your-machine': '/agentware/guides/run-an-eval-suite-locally',
    'use-a-kei-model-profile': '/agentware/guides/evals-with-a-kei-model-profile',
    'run-it-from-pi': '/agentware/guides/run-evals-from-pi',
    'run-it-in-ci': '/agentware/guides/run-an-eval-suite-in-ci',
    'next-steps': '',
  },
  '/agentware/guides/tool-call-middleware': {
    quickstart: '/agentware/guides/parse-tool-calls-from-two-models',
    'every-family-writes-tool-calls-differently': '/agentware/guides/tool-call-formats-by-model',
    'write-the-tool-once': '/agentware/guides/write-tools-once#write-the-tool-once',
    'pick-a-formatter-once': '/agentware/guides/write-tools-once#pick-a-formatter-once',
    'every-call-comes-back-in-one-shape': '/agentware/guides/read-tool-calls-in-one-shape',
    'reasoning-is-kept-apart-from-the-answer': '/agentware/guides/separate-reasoning-from-answers',
    'why-one-shape-matters': '/agentware/guides/read-tool-calls-in-one-shape#why-one-shape-matters',
    'next-steps': '',
  },
  '/kei/guides/how-kei-fits-your-harness': {
    'harness-agent-and-kei': '',
    'what-kei-adds': '/kei/guides/what-kei-adds#what-kei-adds',
    'where-kei-sits-in-the-loop': '/kei/guides/where-kei-sits-in-the-loop',
    'how-each-harness-connects': '/kei/guides/how-coding-agents-connect#how-each-coding-agent-connects',
    'what-stays-in-your-environment': '/kei/guides/what-kei-adds#what-stays-in-your-environment',
    'do-you-need-kei-to-start': '/kei/guides/how-coding-agents-connect#do-you-need-kei-to-start',
    'next-steps': '',
  },
  '/agentware/guides/why-build-your-own-harness': {
    'fewer-tools-less-room-to-go-wrong': '',
    'saved-functions-run-the-same-way-every-time': '/agentware/guides/saved-tools-vs-scripts#saved-functions-run-the-same-way-every-time',
    'fewer-tokens-on-every-turn': '/agentware/guides/saved-tools-vs-scripts#fewer-tokens-on-every-turn',
    'why-mcp-and-a-shell-are-hard-to-limit': '/agentware/guides/why-mcp-and-a-shell-are-hard-to-limit',
    'pi-or-a-blank-file': '/agentware/guides/pi-or-a-blank-file',
    'next-steps': '',
  },
};

let outputDir;
let manifest;
before(async () => {
  outputDir = await mkdtemp(path.join(os.tmpdir(), 'haikei-docs-agentware-'));
  await buildDocs({ outputDir });
  manifest = JSON.parse(await readFile(path.join(outputDir, 'index.json'), 'utf8'));
});
after(() => rm(outputDir, { recursive: true, force: true }));
const built = (file) => readFile(path.join(outputDir, file), 'utf8');
const html = (pathname) => built(pathname.endsWith('/') ? `${pathname.slice(1)}index.html` : `${pathname.slice(1)}.html`);
const markdown = (pathname) => built(`${pathname.slice(1).replace(/\/$/, '')}.md`);
const ids = (text) => [...text.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
// The version list moved off the overview in the last split (test/last-split.test.mjs); every other target is a page this split made.
const children = (map) => [...new Set(Object.values(map).filter(Boolean).map((target) => target.split('#')[0]))].filter((target) => target !== '/agentware/build/compatible-versions');
const fenced = (text, lang) => [...text.matchAll(new RegExp(`^\`\`\`${lang}[^\\n]*\\n([\\s\\S]*?)^\`\`\``, 'gm'))].map((match) => match[1]);

for (const [page, fragments] of Object.entries(sections)) {
  test(`every old section link on ${page} reaches its new page`, async () => {
    const overview = await html(page);
    const all = ids(overview);
    assert.deepEqual(all.filter((id, at) => all.indexOf(id) !== at), [], 'no id is used twice');
    for (const [id, target] of Object.entries(fragments)) {
      assert.ok(all.includes(id), `${page}#${id} is still an anchor`);
      const moved = overview.match(new RegExp(`<span id="${id}" data-moved="([^"]+)"`))?.[1] ?? '';
      assert.equal(moved, target, `${page}#${id}`);
      if (!target) continue;
      const [pathname, hash] = target.split('#');
      const targetHtml = await html(pathname);
      if (hash) assert.ok(ids(targetHtml).includes(hash), `${target} has that section`);
    }
  });

  test(`the pages split from ${page} are in search, the sitemap and llms.txt, and link back`, async () => {
    const [sitemap, llms, redirects] = [await built('sitemap.xml'), await built('llms.txt'), await built('_redirects')];
    assert.ok(!redirects.split('\n').some((line) => line.split(/\s+/)[0].replace(/\/$/, '') === page.replace(/\/$/, '')), `${page} keeps its address`);
    for (const child of children(fragments)) {
      assert.ok(manifest.some((entry) => entry.path === child), `${child} in index.json`);
      assert.ok(sitemap.includes(`<loc>https://docs.haikeilabs.com${child}</loc>`), `${child} in sitemap.xml`);
      assert.ok(llms.includes(`https://docs.haikeilabs.com${child.replace(/\/$/, '')}.md`), `${child} in llms.txt`);
      const opening = (await markdown(child)).replace(/^---[\s\S]*?\n---\n/, '').trim().split(/\n\n/)[0];
      assert.ok(opening.includes(`](${page})`), `${child} opens with a link to ${page}`);
    }
  });
}

test('the connector deny codes are one link from the deny hints, and no code is lost', async () => {
  const codes = (text) => [...text.matchAll(/^\| `(\w+)` \|/gm)].map((match) => match[1]);
  const [main, connector] = [await markdown('/agentware/reference/deny-hints'), await markdown('/agentware/reference/connector-deny-hints')];
  assert.ok(main.includes('](/agentware/reference/connector-deny-hints)'));
  assert.equal(new Set([...codes(main), ...codes(connector)]).size, 14);
  for (const code of codes(connector)) assert.ok(main.includes(`\`${code}\``), `${code} is named on the overview`);
});

test('a guide and its parts are one sidebar entry, and read in order', async () => {
  const learn = await built('tutorials/index.html');
  for (const guide of Object.keys(sections).filter((page) => page.startsWith('/agentware/guides/') || page.startsWith('/kei/guides/'))) {
    const { parts } = YAML.parse((await markdown(guide)).match(/^---\n([\s\S]*?)\n---/)[1]);
    const folder = guide.slice(0, guide.lastIndexOf('/'));
    const paths = parts.map((slug) => `${folder}/${slug}`);
    const start = manifest.findIndex((entry) => entry.path === guide);
    assert.deepEqual(manifest.slice(start + 1, start + 1 + parts.length).map((entry) => entry.path), paths, guide);
    // The Learn page still links each how-to from its course copy.
    assert.ok(learn.includes(`href="${guide}"`), guide);
    const overview = await markdown(guide);
    for (const part of paths) {
      assert.ok(!learn.includes(`href="${part}"`), `${part} stays out of the Learn index`);
      assert.ok(overview.includes(`](${part}`), `${guide} links ${part}`);
      // The sidebar group stays open on a part.
      assert.match(await html(part), /<details class="nav-group" open><summary class="nav-section">Guides</, part);
    }
  }
});

test('the build stops when a guide part is missing, shared or outside content/guides/', () => {
  const page = (relativePath, parts) => ({ relativePath, parts });
  const a = page('guides/a.md', ['c']);
  assert.throws(() => attachGuideParts([a]), /guides\/a\.md: part "c"/);
  assert.throws(() => attachGuideParts([a, page('guides/b.md', ['c']), page('guides/c.md')]), /guides\/b\.md: part "c"/);
  assert.throws(() => attachGuideParts([page('kei/a.md', ['c']), page('guides/c.md')]), /kei\/a\.md: parts/);
  assert.deepEqual(attachGuideParts([a, page('guides/c.md')]).map((entry) => entry.sections.map((part) => part.relativePath)), [['guides/c.md']]);
});

test('every eval suite, profile and workflow on the split pages still parses', async () => {
  const suites = { 'run-your-first-eval': [1, 2], 'code-review-eval-suite': [3, 3] };
  for (const [slug, [tools, cases]] of Object.entries(suites)) {
    const suite = JSON.parse(fenced(await markdown(`/agentware/guides/${slug}`), 'json')[0]);
    assert.equal(suite.tools.length, tools, slug);
    assert.equal(suite.cases.length, cases, slug);
  }
  for (const slug of ['eval-workflow-model-matrix', 'run-an-eval-suite-in-ci']) {
    const workflow = YAML.parse(fenced(await markdown(`/agentware/guides/${slug}`), 'yaml')[0]);
    assert.deepEqual(workflow.permissions, { contents: 'read' }, slug);
    assert.equal(workflow.jobs.evals.steps.length, 4, slug);
  }
});
