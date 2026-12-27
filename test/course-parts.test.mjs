import assert from 'node:assert/strict';
import fs from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test, { after, before } from 'node:test';
import { buildDocs } from '../scripts/build.mjs';
import { validateCourse } from '../scripts/course-validate.mjs';

// R32 batch 7: a long lesson became a short first page plus parts at /<course>/<lesson>/<part>/.
// This is every section id the long lessons and the long tutorial had, and the page that holds it
// now. '' means it is still on the lesson's own page.
const courses = {
  '/agentware/course/': {
    'tool-call': { parts: ['why-another-turn', 'agent-loop'], ids: { 'how-can-a-model-look-up-the-weather': '', 'why-does-the-model-need-another-turn': 'why-another-turn', 'what-makes-this-loop-an-agent': 'agent-loop' } },
    schema: { parts: ['name-to-python-call'], ids: { 'how-does-the-model-know-when-to-call-a-function': '', 'how-does-a-tool-name-become-a-python-call': 'name-to-python-call' } },
    api: { parts: ['compare-the-formats', 'send-the-result'], ids: { 'how-do-openai-and-anthropic-represent-the-same-tool-call': 'compare-the-formats', 'how-do-you-send-the-result-back-to-openai': 'send-the-result', 'full-api-reference': 'send-the-result' } },
    tags: { parts: ['how-models-mark-tool-calls', 'compare-the-tags', 'more-formats', 'server-flags'], ids: { 'how-does-a-chat-template-turn-messages-into-text': '', 'how-do-qwen3-gpt-oss-and-claude-mark-a-tool-call': 'how-models-mark-tool-calls', 'more-formats': 'more-formats', 'server-flags-for-self-hosting': 'server-flags' } },
    reasoning: { parts: ['send-reasoning-back', 'separate-reasoning'], ids: { 'which-reasoning-should-you-send-back-after-a-tool-call': 'send-reasoning-back', 'why-separate-reasoning-before-looking-for-tool-calls': 'separate-reasoning', minimax: 'separate-reasoning' } },
    mcp: { parts: ['find-and-run-a-tool', 'convert-mcp-tools'], ids: { 'how-do-you-find-and-run-a-tool-on-an-mcp-server': 'find-and-run-a-tool', 'how-do-you-describe-an-mcp-tool-to-openai-or-anthropic': 'convert-mcp-tools' } },
    loop: { parts: ['step-through-the-loop', 'how-results-go-back'], ids: { 'step-1': '' } },
    'build-time': { parts: ['prepare-a-tool', 'compare-tool-formats', 'one-call-shape'], ids: { 'how-does-agentware-prepare-a-tool-for-a-model': 'prepare-a-tool', 'what-does-the-weather-tool-look-like-in-each-format': 'compare-tool-formats' } },
    runtime: { parts: ['step-through-the-checks'], ids: { 'step-1': '' } },
    gaps: { parts: ['check-a-model-family'], ids: { 'how-do-you-check-that-agentware-reads-a-models-tool-calls': '' } },
  },
  '/evals/course/': {
    'what-to-evaluate': { parts: ['why-not-ask-a-model-to-grade', 'checks-code-can-grade'], ids: { 'grade-the-decision-not-the-prose': '', 'why-not-ask-a-model-to-grade': 'why-not-ask-a-model-to-grade', 'which-checks-can-code-grade': 'checks-code-can-grade' } },
    'a-case': { parts: ['forbid-a-tool'], ids: { 'a-prompt-and-what-to-expect': '' } },
    graders: { parts: ['grade-three-answers', 'no-tool-or-no-assertion', 'how-an-eval-is-scored'], ids: { 'watch-the-grader-score-three-answers': 'grade-three-answers', 'no-tool-or-no-assertion': 'no-tool-or-no-assertion', 'an-eval-is-a-table-test': 'how-an-eval-is-scored', 'repeats-and-a-pass-rate': 'how-an-eval-is-scored' } },
    'skill-evals': { parts: ['write-skill-checks', 'compare-two-runs', 'try-a-wrong-answer'], ids: { 'expectations-for-people-checks-for-code': 'write-skill-checks', 'two-runs-of-the-same-cases': 'compare-two-runs' } },
    'same-cases-many-models': { parts: ['compare-four-profiles', 'read-per-case-counts'], ids: { 'hold-the-cases-fixed': '', 'one-lookup-can-hide-a-wrong-argument': 'read-per-case-counts' } },
    'reading-a-report': { parts: ['find-what-broke', 'regression-or-flake'], ids: { 'the-score-went-up-what-broke': 'find-what-broke', 'consistent-miss-or-flake': 'regression-or-flake' } },
    'release-gate': { parts: ['read-the-exit-code'], ids: { 'a-quick-check-and-a-nightly-sweep': '', 'pass-fail-or-no-evidence': 'read-the-exit-code' } },
    'build-one': { parts: ['run-your-suite'], ids: { 'write-and-run-a-suite': '' } },
  },
  '/tutorials/build-an-agent-you-can-trust/': {
    setup: { parts: ['set-your-model-key'], ids: { 'clone-and-build': '', 'set-your-model-key': 'set-your-model-key' } },
    'the-tool': { parts: ['register-and-run'], ids: { 'the-client-fetches-the-stories': '', 'register-one-tool': 'register-and-run', 'the-loop': 'register-and-run' } },
    run: { parts: [], ids: { 'start-the-agent': '', 'the-allow': '', 'the-deny': '' } },
    policy: { parts: [], ids: { 'the-evaluate-function': '' } },
    audit: { parts: [], ids: { 'where-records-go': '', 'one-line-per-call': '' } },
    kei: { parts: ['ask-kei-proxy', 'run-only-on-allow'], ids: { 'install-the-example': '', 'ask-kei-proxy-before-every-call': 'ask-kei-proxy', 'the-evaluator-replaces-evaluate': 'run-only-on-allow' } },
    'see-it': { parts: ['run-with-kei'], ids: { 'offline-first': '', 'the-real-run': 'run-with-kei' } },
    'your-tool': { parts: ['allow-your-tool'], ids: { 'copy-the-pattern': '' } },
  },
};
const tutorial = '/tutorials/add-permissions-and-audit';
const tutorialSections = {
  'what-youll-build': '',
  'before-you-start': '',
  '1-add-a-local-policy-that-denies-a-tool': '/tutorials/deny-a-tool-in-your-code',
  '2-read-the-audit-record': '/tutorials/read-your-agents-audit-record',
  '3-connect-to-kei-so-someone-else-manages-the-policy': '/tutorials/connect-your-agent-to-kei-proxy',
  '4-see-an-allowed-and-a-denied-call': '/tutorials/test-an-allowed-and-a-denied-call',
  'next-steps': '/tutorials/run-your-agent-with-kei#next-steps',
};
const tutorialChildren = ['deny-a-tool-in-your-code', 'read-your-agents-audit-record', 'connect-your-agent-to-kei-proxy', 'create-the-kei-evaluator', 'test-an-allowed-and-a-denied-call', 'register-your-agent-with-kei', 'run-your-agent-with-kei'].map((slug) => `/tutorials/${slug}`);

let outputDir;
before(async () => {
  outputDir = await mkdtemp(path.join(os.tmpdir(), 'haikei-docs-parts-'));
  await buildDocs({ outputDir });
});
after(() => rm(outputDir, { recursive: true, force: true }));
const built = (file) => readFile(path.join(outputDir, file), 'utf8');
const pageOf = (url) => built(url.endsWith('/') ? `${url.slice(1)}index.html` : `${url.slice(1)}.html`);
const ids = (html) => [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
const movedTo = (html, id) => html.match(new RegExp(`<span id="${id}" data-moved="([^"]+)"`))?.[1] ?? '';
const noDuplicates = (html, name) => { const all = ids(html); assert.deepEqual(all.filter((id, at) => all.indexOf(id) !== at), [], `${name}: no id is used twice`); };

for (const [base, lessons] of Object.entries(courses)) {
  for (const [lesson, { parts, ids: sections }] of Object.entries(lessons)) {
    test(`every old section link on ${base}${lesson}/ reaches its section`, async () => {
      const html = await pageOf(`${base}${lesson}/`);
      noDuplicates(html, lesson);
      for (const [slug, part] of Object.entries(sections)) {
        const id = `${lesson}-${slug}`;
        assert.ok(ids(html).includes(id), `#${id} is still an anchor`);
        assert.equal(movedTo(html, id), part && `${base}${lesson}/${part}/#${id}`);
        if (part) assert.ok(ids(await pageOf(`${base}${lesson}/${part}/`)).includes(id), `${part} has #${id}`);
      }
    });

    test(`${base}${lesson}/ lists its parts, and the quiz ends the lesson`, async () => {
      const urls = [`${base}${lesson}/`, ...parts.map((part) => `${base}${lesson}/${part}/`)];
      const pages = await Promise.all(urls.map(pageOf));
      const list = pages[0].match(/<nav class="lesson-parts"[\s\S]*?<\/nav>/)?.[0] ?? '';
      assert.deepEqual([...list.matchAll(/<a href="([^"]+)"/g)].map((match) => match[1]), urls.slice(1));
      const [sitemap, llms] = [await built('sitemap.xml'), await built('llms.txt')];
      for (const [at, html] of pages.entries()) {
        noDuplicates(html, urls[at]);
        assert.equal(html.includes('class="course-quiz"'), at === pages.length - 1, `${urls[at]}: the quiz is on the last page only`);
        assert.match(html, new RegExp(`<section class="lesson" id="${lesson}"`));
        assert.ok(sitemap.includes(`<loc>https://docs.haikeilabs.com${urls[at]}</loc>`), `${urls[at]} in sitemap.xml`);
        const markdown = html.match(/href="(\/[^"]+\.md)" data-page-action="view_markdown"/)[1];
        assert.ok(llms.includes(`https://docs.haikeilabs.com${urls[at]}) · Markdown: https://docs.haikeilabs.com${markdown}`), `${urls[at]} in llms.txt`);
        const copy = await built(markdown.slice(1));
        for (const other of at ? [urls[0]] : urls.slice(1)) assert.ok(copy.includes(`](https://docs.haikeilabs.com${other})`), `${markdown} links ${other}`);
        const rail = html.match(/<div class="course-rail">[\s\S]*?<\/nav><\/div>/)[0];
        for (const url of urls.slice(1)) assert.ok(rail.includes(`href="${url}"`), `the rail lists ${url}`);
        assert.equal(rail.match(/aria-current="page"/g).length, 1);
        assert.ok(rail.includes(`href="${urls[at]}"${at ? '' : ` data-lesson-link="${lesson}"`} aria-current="page"`), `the rail marks ${urls[at]}`);
        // One sentence of context and the way back.
        if (at) assert.match(html, new RegExp(`<p>Lesson \\d+ of \\d+: <a href="${urls[0]}">[^<]+</a> · Part ${at} of ${parts.length}</p>`));
      }
    });
  }

  test(`${base}: previous and next walk every page in order`, async () => {
    const order = Object.entries(lessons).flatMap(([lesson, { parts }]) => [`${base}${lesson}/`, ...parts.map((part) => `${base}${lesson}/${part}/`)]);
    for (const [at, url] of order.entries()) {
      const pager = (await pageOf(url)).match(/<nav class="course-pager"[\s\S]*?<\/nav>/)[0];
      // Lesson 1 goes back to the course overview (Lesson mockup).
      assert.equal(pager.match(/href="([^"]+)"/)[1], order[at - 1] ?? base, `${url} previous`);
      assert.equal(pager.match(/href="([^"]+)" rel="next"/)?.[1], order[at + 1], `${url} next`);
    }
  });
}

test('every old section link on the permissions tutorial reaches its new page', async () => {
  const html = await pageOf(tutorial);
  noDuplicates(html, tutorial);
  for (const [id, target] of Object.entries(tutorialSections)) {
    assert.ok(ids(html).includes(id), `#${id} is still an anchor`);
    assert.equal(movedTo(html, id), target);
    if (!target) continue;
    const [page, hash] = target.split('#');
    const targetHtml = await pageOf(page);
    if (hash) assert.ok(ids(targetHtml).includes(hash), target);
  }
});

test('the tutorial steps follow the overview, and stay one entry in the sidebar and on Learn', async () => {
  const manifest = JSON.parse(await built('index.json')).map((entry) => entry.path);
  const at = manifest.indexOf(tutorial);
  assert.deepEqual(manifest.slice(at + 1, at + 1 + tutorialChildren.length), tutorialChildren);
  const [learn, sitemap] = [await pageOf('/tutorials/'), await built('sitemap.xml')];
  for (const child of tutorialChildren) {
    const html = await pageOf(child);
    assert.ok(sitemap.includes(`<loc>https://docs.haikeilabs.com${child}</loc>`), child);
    assert.ok(!learn.includes(`href="${child}"`), `${child} is not a tutorial of its own`);
    const copy = await built(`${child.slice(1)}.md`);
    assert.ok(copy.replace(/^---[\s\S]*?\n---\n/, '').trim().split(/\n\n/)[1].includes(`](${tutorial})`), `${child} opens with a link back`);
    // Analytics: the steps report the tutorial they belong to.
    assert.match(html, /data-tutorial="add-permissions-and-audit"/);
    assert.match(html, /<details class="nav-group" open><summary class="nav-section">Builds/);
    assert.match(html, new RegExp(`<a href="${tutorial}" aria-current="true">`));
  }
});

const fixture = 'test/fixtures/course/agentware';
async function withCourse(change, check) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'course-part-'));
  try {
    fs.cpSync(fixture, dir, { recursive: true });
    const lesson = path.join(dir, 'lessons/steps.md');
    fs.writeFileSync(lesson, fs.readFileSync(lesson, 'utf8').replace('mins:', 'parts: [more]\nmins:'));
    fs.mkdirSync(path.join(dir, 'lessons/steps'));
    fs.writeFileSync(path.join(dir, 'lessons/steps/more.md'), '---\nid: more\ntitle: More\nlede: Context.\n---\n\nOnly text.\n');
    change((file, fn) => { const p = path.join(dir, file); fs.writeFileSync(p, fn(fs.readFileSync(p, 'utf8'))); }, dir);
    check(dir);
  } finally { await rm(dir, { recursive: true, force: true }); }
}

test('a lesson can have parts, and a part can be text only', () => withCourse(() => {}, (dir) => assert.doesNotThrow(() => validateCourse(dir))));
for (const [name, change, message] of [
  ['a part file that is not listed', (edit, dir) => fs.writeFileSync(path.join(dir, 'lessons/steps/extra.md'), ''), /parts and files differ/],
  ['a listed part without a file', (edit, dir) => fs.rmSync(path.join(dir, 'lessons/steps/more.md')), /parts and files differ/],
  ['a part folder without a lesson', (edit, dir) => fs.mkdirSync(path.join(dir, 'lessons/nothing')), /nothing/],
  ['a part id that differs from its file', (edit) => edit('lessons/steps/more.md', (s) => s.replace('id: more', 'id: other')), /id differs/],
  ['a part with its own quiz', (edit) => edit('lessons/steps/more.md', (s) => s.replace('lede:', 'quiz: {}\nlede:')), /must NOT have additional properties/],
  ['a part with two widgets', (edit) => edit('lessons/steps/more.md', (s) => `${s}\n[widget:cycle]\n\n## Again\n\n[widget:cycle]\n`), /too many widgets/],
  ['a section id used twice in one lesson', (edit) => edit('lessons/steps/more.md', (s) => `${s}\n## More\n\nText.\n`), /more than once/],
]) test(`rejects ${name}`, () => withCourse(change, (dir) => assert.throws(() => validateCourse(dir), message)));
