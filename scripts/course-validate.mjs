import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';
import YAML from 'yaml';
import { slugify } from './render.mjs';
import { compareVersions, isRealDate, readLatestAgentware } from './course-version.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ajv = new Ajv2020({ allErrors: true, allowUnionTypes: true });
const validators = Object.fromEntries(['hub', 'lesson-front-matter', 'lesson-part', 'compare', 'api', 'logs', 'debugger', 'runtime-trace', 'gaps', 'manifest'].map(name => [name, ajv.compile(JSON.parse(fs.readFileSync(path.join(root, 'schemas/course', `${name}.schema.json`))))]));
const anchors = {
  debugger: ['build_request(', 'call_model(', 'return final_text(', 'run_tool(', 'tool_results('],
  'runtime-trace': ['backend.complete(', 'reasoning.strip(', 'validator.validate(', 'check.nudge', 'policy.evaluate(', 'auditor.record(', 'denied by policy', 'tool(**call.args)', 'tool_message(', 'return answer'],
};
const widgets = { cycle: ['logs'], compare: null, api: null, debugger: ['logs', 'debugger'], rtdebugger: null, gaps: ['gaps'] };
const schemaFor = { cycle: 'logs', compare: 'compare', api: 'api', debugger: 'debugger', rtdebugger: 'runtime-trace', gaps: 'gaps' };
export function parseFrontMatter(text, file = 'lesson') {
  const match = text.match(/^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/);
  if (!match) throw new Error(`${file}: missing front matter`);
  return [YAML.parse(match[1]), match[2]];
}
function frontmatter(file) { return parseFrontMatter(fs.readFileSync(file, 'utf8'), file); }
const directivePattern = /^\[widget:([a-z-]+)(?: data=([a-z0-9-]+))?\]\s*$/gm;
// The data stems a lesson body reads: each directive's data= stem, or the data an
// implicit widget always loads (cycle: logs; debugger: logs and debugger; gaps: gaps).
// One grammar for the validator, check:updated and generate.py (--data-for).
export function lessonDataStems(body) {
  return [...body.matchAll(directivePattern)].flatMap(([, name, stem]) => stem ? [stem] : widgets[name] ?? []);
}
// A page body as [heading, text] pairs; text above the first ## has an empty heading.
export function splitItems(text) {
  const chunks = text.split(/^##\s+(.+)\s*$/m);
  const items = chunks[0].trim() ? [['', chunks[0]]] : [];
  for (let i = 1; i < chunks.length; i += 2) items.push([chunks[i], chunks[i + 1]]);
  return items;
}
// The id of a section. Every page of a lesson uses the lesson id as the prefix, so a section
// keeps its id when it moves to a part. A part's opening text takes its id from the part title.
export function stepId(lesson, part, heading, index) {
  return `${lesson.id}-${slugify(heading || (part && index === 0 ? part.title : `step-${index + 1}`))}`;
}
// The ids of every section on one page of a lesson, its # Reference included.
export function sectionIds(lesson, part, body) {
  return body.split(/^# Reference\s*$/m).flatMap(text => splitItems(text).map(([heading], index) => stepId(lesson, part, heading, index)));
}
// The files of one lesson, relative to the course: the lesson, then its parts in order.
export function lessonFiles(id, lesson) {
  return [`lessons/${id}.md`, ...(lesson.parts ?? []).map(part => `lessons/${id}/${part}.md`)];
}
function checkSchema(name, value, file) {
  if (!validators[name](value)) throw new Error(`${file}: ${ajv.errorsText(validators[name].errors)}`);
}
// Only contract fields marked as inline Markdown are checked here. Verbatim
// source fields can legitimately contain HTML-like tokens and entities.
// Inline code spans are skipped: the compare widget and the lede renderer escape
// them, so `<think>` or `&amp;` inside backticks shows as literal text. The span
// pattern matches the compare widget's inlineMarkdown (single backticks, one line).
function checkInlineMarkdown(raw, field) {
  const value = raw.replace(/`[^`\n]+`/g, '');
  if (/<\/?[a-z][a-z0-9:-]*(?:\s[^<>]*?)?\s*\/?>/i.test(value) || /&(?:#[xX][0-9a-f]+|#\d+|[a-z][a-z0-9]+);/i.test(value)) {
    throw new Error(`${field}: use inline Markdown instead of HTML tags or entities`);
  }
}
// Content versioning (updated, agentware, change_note, data/manifest.json). Errors
// are internal inconsistencies and fail the build. Being behind (or ahead of) the
// vendored latest Agentware release is only a warning: a new SDK release must
// never block the docs deploy. The manifest rules apply only once the manifest exists.
function checkVersioning(dir, hub, { latest, today }) {
  const manifestFile = path.join(dir, 'data', 'manifest.json');
  const manifest = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, 'utf8')) : null;
  if (manifest) {
    checkSchema('manifest', manifest, manifestFile);
    const onDisk = fs.readdirSync(path.join(dir, 'data')).filter(f => f.endsWith('.json') && f !== 'manifest.json');
    for (const file of onDisk) if (!manifest.files[file]) throw new Error(`data/${file} has no entry in data/manifest.json; regenerate it with tools/course-data/generate.py`);
    for (const file of Object.keys(manifest.files)) if (!onDisk.includes(file)) throw new Error(`data/manifest.json: ${file} names no such data file`);
  }
  const warnings = [];
  for (const id of hub.lessons) {
    const file = path.join(dir, 'lessons', `${id}.md`); const [lesson] = frontmatter(file);
    const body = lessonFiles(id, lesson).map(name => frontmatter(path.join(dir, name))[1]).join('\n');
    if (lesson.updated !== undefined) {
      if (!isRealDate(lesson.updated)) throw new Error(`${file}: updated ${lesson.updated} is not a real date`);
      if (lesson.updated > today) throw new Error(`${file}: updated ${lesson.updated} is after the build date ${today}`);
    }
    if (lesson.change_note !== undefined) checkInlineMarkdown(lesson.change_note, `${file}: change_note`);
    if (manifest) {
      const sdk = [...new Set(lessonDataStems(body))].map(stem => [`${stem}.json`, manifest.files[`${stem}.json`]?.generated_with.agentware]).filter(([, version]) => version);
      if (sdk.length && !lesson.agentware) throw new Error(`${file}: shows SDK-derived data (${sdk.map(([f]) => f).join(', ')}); add agentware: ${sdk[0][1]} to the front matter`);
      for (const [data, version] of sdk) if (version !== lesson.agentware) throw new Error(`${file}: agentware ${lesson.agentware} but ${data} was generated with ${version}; regenerate the data or change the lesson`);
    }
    if (latest && lesson.agentware) {
      const order = compareVersions(lesson.agentware, latest);
      if (order < 0) warnings.push({ lesson: id, file, message: `${id}: written for Agentware ${lesson.agentware}; the latest release is ${latest}. Review the lesson, regenerate its data and bump agentware and updated.` });
      if (order > 0) warnings.push({ lesson: id, file, message: `${id}: Agentware ${lesson.agentware} is newer than the vendored latest ${latest}; run npm run sync:compat` });
    }
  }
  return warnings;
}
export function validateCourse(dir) { return checkCourse(dir).hub; }
// Full check: throws on an error and returns { hub, warnings }. latest is the vendored
// current Agentware release (no freshness warnings without it); today is the build date.
export function checkCourse(dir, { latest, today = new Date().toISOString().slice(0, 10) } = {}) {
  const [hub] = frontmatter(path.join(dir, 'index.md')); checkSchema('hub', hub, 'index.md');
  const files = fs.readdirSync(path.join(dir, 'lessons')).filter(f => f.endsWith('.md')).map(f => f.slice(0, -3));
  if (files.length !== hub.lessons.length || files.some(f => !hub.lessons.includes(f))) throw new Error('lessons and files differ');
  const folders = fs.readdirSync(path.join(dir, 'lessons'), { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => entry.name);
  for (const folder of folders) if (!hub.lessons.includes(folder)) throw new Error(`lessons/${folder}: no lesson has this id`);
  if (hub.groups.some(g => !hub.lessons.includes(g.from))) throw new Error('group references unknown lesson');
  const checked = new Set();
  function data(stem, schema) {
    const file = path.join(dir, 'data', `${stem}.json`); const key = `${stem}:${schema}`;
    if (checked.has(key)) return;
    const value = JSON.parse(fs.readFileSync(file, 'utf8')); checkSchema(schema, value, file);
    if (schema === 'compare') {
      if (new Set(value.tabs.map(t => t.id)).size !== value.tabs.length) throw new Error(`${file}: duplicate tab id`);
      value.tabs.forEach((tab, i) => checkInlineMarkdown(tab.note, `${file}: tabs[${i}].note`));
    }
    for (const anchor of anchors[schema] ?? []) if (value.code.split('\n').filter(line => line.includes(anchor)).length !== 1) throw new Error(`${file}: anchor ${anchor} must appear exactly once`);
    checked.add(key);
  }
  for (const file of fs.readdirSync(path.join(dir, 'data'))) {
    if (/^compare-[a-z0-9-]+\.json$/.test(file)) data(file.slice(0, -5), 'compare');
  }
  hub.lessons.forEach((id, index) => {
    const file = path.join(dir, 'lessons', `${id}.md`); const [lesson, body] = frontmatter(file); checkSchema('lesson-front-matter', lesson, file);
    checkInlineMarkdown(lesson.lede, `${file}: lede`);
    if (lesson.id !== id || lesson.num !== index + 1) throw new Error(`${file}: id or number differs`);
    if (lesson.quiz.a >= lesson.quiz.opts.length) throw new Error(`${file}: quiz answer out of range`);
    if (lesson.finish && index !== hub.lessons.length - 1) throw new Error(`${file}: finish must be last`);
    const partDir = path.join(dir, 'lessons', id);
    const partFiles = fs.existsSync(partDir) ? fs.readdirSync(partDir).map(name => name.replace(/\.md$/, '')) : [];
    const parts = lesson.parts ?? [];
    if (partFiles.length !== parts.length || partFiles.some(name => !parts.includes(name))) throw new Error(`${file}: parts and files differ`);
    checkPage(file, body, lesson);
    const ids = sectionIds(lesson, null, body);
    for (const partId of parts) {
      const partFile = path.join(partDir, `${partId}.md`); const [part, partBody] = frontmatter(partFile); checkSchema('lesson-part', part, partFile);
      checkInlineMarkdown(part.lede, `${partFile}: lede`);
      if (part.id !== partId) throw new Error(`${partFile}: id differs`);
      checkPage(partFile, partBody, lesson);
      ids.push(...sectionIds(lesson, part, partBody));
    }
    // The first page keeps an anchor for every section in its parts, so ids are unique in a lesson.
    const repeated = ids.find((sectionId, at) => ids.indexOf(sectionId) !== at);
    if (repeated) throw new Error(`${file}: the section id ${repeated} is used more than once`);
  });
  function checkPage(file, body, lesson) {
    // A lesson with parts can open with text, and a part can be text only.
    const textSteps = Boolean(lesson.parts);
    const sections = body.split(/^# Reference\s*$/m); if (sections.length > 2) throw new Error(`${file}: duplicate reference`);
    function items(text, reference) {
      const steps = splitItems(text).map(([, step]) => step.trim());
      if (!reference && (steps.length < 1 || steps.length > 3)) throw new Error(`${file}: expected 1 to 3 steps`);
      let count = 0;
      for (const step of steps) {
        const fences = [...step.matchAll(/^```([^\n]*)\n([\s\S]*?)^```\s*$/gm)];
        const directives = [...step.matchAll(directivePattern)];
        if (fences.length + directives.length !== 1 && !(textSteps && !reference && fences.length + directives.length === 0)) throw new Error(`${file}: step requires one code block or widget`);
        count += directives.length;
        for (const match of directives) {
          const [, name, stem] = match; if (!(name in widgets)) throw new Error(`${file}: unknown widget ${name}`);
          if ((widgets[name] === null) !== Boolean(stem)) throw new Error(`${file}: incorrect widget data`);
          if (stem) data(stem, schemaFor[name]); else for (const dependency of widgets[name]) data(dependency, dependency);
        }
        const prose = step.replace(/^```[^\n]*\n[\s\S]*?^```\s*$/gm, '');
        const marks = fences[0]?.[1].match(/\bmarks="([^"]*)"/)?.[1]?.split(';').map(x => x.split('=')[1]) ?? [];
        for (const marker of prose.matchAll(/\[\[(\d+)\]\]/g)) if (!marks.includes(marker[1])) throw new Error(`${file}: marker ${marker[1]} missing mark`);
      }
      if (count > 1) throw new Error(`${file}: too many widgets in ${reference ? 'reference' : 'steps'}`);
    }
    items(sections[0], false); if (sections[1]) items(sections[1], true);
  }
  return { hub, warnings: checkVersioning(dir, hub, { latest, today }) };
}
// A warning as a line for a terminal, or as a GitHub Actions annotation in CI.
export function formatWarning({ file, message }) {
  return process.env.GITHUB_ACTIONS === 'true' ? `::warning file=${path.relative(process.cwd(), file).split(path.sep).join('/')}::${message}` : `warning: ${message}`;
}
export const defaultCompatFile = path.join(root, 'scripts/data/agentware-compat.json');
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2); const flag = name => { const at = args.indexOf(name); return at < 0 ? undefined : args.splice(at, 2)[1]; };
  const compatFile = flag('--compat') ?? defaultCompatFile; const dataFor = flag('--data-for');
  const dir = args[0] ?? process.env.COURSE_DIR ?? 'content/agentware/course';
  if (dataFor) {
    // Used by tools/course-data/generate.py --lesson <id>: the data stems that lesson reads, one per line.
    const file = path.join(dir, 'lessons', `${dataFor}.md`);
    if (!fs.existsSync(file)) throw new Error(`No lesson ${dataFor} at ${file}`);
    const body = lessonFiles(dataFor, frontmatter(file)[0]).map(name => frontmatter(path.join(dir, name))[1]).join('\n');
    for (const stem of new Set(lessonDataStems(body))) console.log(stem);
  // Same rule as the build: without a hub page the course is skipped, so there is nothing to validate.
  } else if (fs.existsSync(dir) && !fs.existsSync(path.join(dir, 'index.md'))) console.log(`No hub page at ${path.join(dir, 'index.md')}; course not built, nothing to validate.`);
  else if (fs.existsSync(dir)) {
    // Warnings go to stderr locally; annotations go to stdout, where GitHub Actions reads them.
    const { warnings } = checkCourse(dir, { latest: readLatestAgentware(compatFile) });
    for (const warning of warnings) (process.env.GITHUB_ACTIONS === 'true' ? console.log : console.error)(formatWarning(warning));
    console.log(`Course valid: ${dir}${warnings.length ? ` (${warnings.length} warning${warnings.length === 1 ? '' : 's'})` : ''}`);
  } else if (args[0]) { throw new Error(`Course directory not found: ${dir}`); }
}
