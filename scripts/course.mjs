import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { createMarkdown, escapeHtml, highlight, movedScript, renderKeiIntroduction } from './render.mjs';
import { arrowFor, closeLink, externalAttrs, openLink } from './external-links.mjs';
import { playgroundHref } from './links.mjs';
import { checkCourse, parseFrontMatter, sectionIds, splitItems, stepId } from './course-validate.mjs';
import { compareVersions, formatDate, newestUpdated } from './course-version.mjs';

export { playgroundHref };

export const courseConfigs = {
  agentware: { id: 'agentware', base: '/agentware/course/', titleSuffix: 'Agentware course', dataPath: '/agentware/course/data/' },
  evals: { id: 'evals', base: '/evals/course/', titleSuffix: 'Evals course', dataPath: '/evals/course/data/' },
  agent: { id: 'agent', contentPath: 'builds/agent-course', base: '/builds/build-an-agent-you-can-trust/', titleSuffix: 'Agent walkthrough', dataPath: '/builds/build-an-agent-you-can-trust/data/' },
};

// TODO(learn-dallin): confirm /loop is live.
const lessonPlaygrounds = {
  agentware: { path: '/loop', tool: 'agent loop visualizer', description: 'Explore an agent loop in the Playground.' },
  evals: { path: '/evals', tool: 'eval builder', description: 'Try an evaluation in the Playground.' },
  agent: { path: '/builder', tool: 'agent builder', description: 'Build an agent in the Playground.' },
};

// Lesson text, with the same external-link marks as the docs pages.
function lessonMarkdown() {
  const md = createMarkdown();
  md.renderer.rules.link_open = openLink;
  md.renderer.rules.link_close = closeLink;
  return md;
}

export function renderPlaygroundCard({ path, tool, placement, description }) {
  const toolHref = playgroundHref(path, placement);
  const homePlacement = `${placement}-home`;
  const homeHref = playgroundHref('/', homePlacement);
  return `<section class="playground-card" aria-labelledby="playground-card-title"><p class="playground-eyebrow">Playground</p><h2 id="playground-card-title">Try it in the Playground</h2><p>${escapeHtml(description)}</p><div class="playground-card-links"><a class="button-primary" href="${escapeHtml(toolHref)}" data-placement="${escapeHtml(placement)}"${externalAttrs(toolHref)}>Open the ${escapeHtml(tool)}${arrowFor(toolHref)}</a><a href="${escapeHtml(homeHref)}" data-placement="${escapeHtml(homePlacement)}"${externalAttrs(homeHref)}>Playground home${arrowFor(homeHref)}</a></div></section>`;
}

// latest: the vendored current Agentware release, for the behind-latest note and warnings.
export function loadCourse(dir, { latest } = {}) {
  const { hub, warnings } = checkCourse(dir, { latest });
  const lessons = hub.lessons.map(id => {
    const read = file => { const [data, body] = parseFrontMatter(fs.readFileSync(path.join(dir, 'lessons', file), 'utf8'), file); return { ...data, body, file }; };
    const lesson = read(`${id}.md`);
    return { ...lesson, parts: (lesson.parts ?? []).map(part => read(`${id}/${part}.md`)) };
  });
  return { hub, lessons, latest, warnings, config: courseConfigs[hub.course] };
}
// part is null on the lesson's first page.
function renderItems(text, lesson, part, config, assetVersion = '') {
  const md = lessonMarkdown();
  return splitItems(text).map(([heading, body], index) => {
    const fence = body.match(/^```([^\n]*)\n([\s\S]*?)^```\s*$/m);
    const widget = body.match(/^\[widget:([a-z-]+)(?: data=([a-z0-9-]+))?\]\s*$/m);
    const prose = body.replace(fence?.[0] ?? widget?.[0] ?? '', '').trim();
    const textHtml = md.render(prose).replace(/\[\[([1-9])\]\]/g, '<span class="mk" tabindex="0" data-mark="$1">$1</span>');
    let visual = '';
    if (fence) {
      const lang = fence[1].trim().split(/\s+/)[0];
      const title = fence[1].match(/\btitle="([^"]*)"/)?.[1] ?? lang;
      const marks = Object.fromEntries((fence[1].match(/\bmarks="([^"]*)"/)?.[1] ?? '').split(';').filter(Boolean).map(entry => { const at = entry.indexOf('='); return [entry.slice(0, at), entry.slice(at + 1)]; }));
      const sourceLines = fence[2].replace(/\n$/, '').split('\n');
      const indent = Math.min(...sourceLines.filter(line => line.trim()).map(line => line.match(/^\s*/)[0].length));
      const lines = sourceLines.map((line, i) => `<span class="course-code-line">${marks[i + 1] ? `<span class="course-mark" data-mark="${escapeHtml(marks[i + 1])}">${escapeHtml(marks[i + 1])}</span>` : '<span class="course-mark-empty"></span>'}<span>${highlight(line.slice(indent), lang)}</span></span>`).join('');
      visual = `<div class="code-block"><div class="code-head"><span class="code-label is-file">${escapeHtml(title)}</span><button class="copy" type="button" aria-label="Copy ${escapeHtml(title)} code">Copy</button></div><pre tabindex="0"><code class="language-${escapeHtml(lang)}">${lines}</code></pre></div>`;
    } else if (widget) {
      const [, name, data] = widget; visual = `<div class="widget" data-widget="${name}" data-src="${data ? `${config.dataPath}${data}.json${assetVersion ? `?v=${assetVersion}` : ''}` : ''}">Interactive ${name} widget</div>`;
    }
    const id = stepId(lesson, part, heading, index);
    return `<section class="course-step${widget ? ' has-widget' : fence ? '' : ' is-text'}" id="${escapeHtml(id)}"><div class="course-step-text">${heading ? `<h2>${escapeHtml(heading)}</h2>` : ''}${textHtml}</div>${visual}</section>`;
  }).join('');
}
export const lessonHref = (id, config = courseConfigs.agentware) => `${config.base}${id}/`;
export const partHref = (lesson, part, config) => `${lessonHref(lesson.id, config)}${part ? `${part.id}/` : ''}`;
// Every page of a course in reading order: each lesson, then its parts.
const coursePages = course => course.lessons.flatMap(lesson => [{ lesson, part: null }, ...lesson.parts.map(part => ({ lesson, part }))]);
const docsOrigin = 'https://docs.haikeilabs.com';
const provider = { '@type': 'Organization', name: 'Haikei Labs', url: 'https://haikeilabs.com' };
const maxDescription = 160;

// Inline Markdown (a lede) as plain text: what a search snippet or share card shows.
export function plainText(markdown, max = Infinity) {
  const text = createMarkdown().renderInline(markdown).replace(/<[^>]*>/g, '')
    .replace(/&(lt|gt|quot|#39|amp);/g, (_, entity) => ({ lt: '<', gt: '>', quot: '"', '#39': "'", amp: '&' })[entity])
    .replace(/\s+/g, ' ').trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 0 ? cut.lastIndexOf(' ') : cut.length).replace(/[\s,;:.]+$/, '')}…`;
}

// Head fields for one lesson page: optional seo_title and description, else title and lede.
export function lessonMeta(lesson, config = courseConfigs.agentware) {
  return {
    path: lessonHref(lesson.id, config),
    fullTitle: lesson.seo_title ?? `${lesson.title} · ${config.titleSuffix}`,
    description: lesson.description ?? plainText(lesson.lede, maxDescription),
  };
}

// Head fields for one part: the same fields, read from the part's own front matter.
export function partMeta(lesson, part, config) {
  return {
    path: partHref(lesson, part, config),
    fullTitle: part.seo_title ?? `${part.title} · ${config.titleSuffix}`,
    description: part.description ?? plainText(part.lede, maxDescription),
  };
}

// The published Markdown copies link the pages of a lesson, which the source files do not:
// the first page lists its parts, and each part names its lesson.
export function lessonMarkdownCopy(source, lesson, part, config) {
  const url = entry => `${docsOrigin}${partHref(lesson, entry, config)}`;
  if (!part) return lesson.parts.length ? `${source.trimEnd()}\n\n## In this lesson\n\n${lesson.parts.map(entry => `- [${entry.title}](${url(entry)})`).join('\n')}\n` : source;
  const [frontMatter] = source.match(/^---\s*\n[\s\S]*?\n---\s*\n/);
  return `${frontMatter.trimEnd()}\n\nPart ${lesson.parts.indexOf(part) + 1} of ${lesson.parts.length} of the lesson [${lesson.title}](${url(null)}).\n\n${source.slice(frontMatter.length).trimStart()}`;
}

// dateModified only: no datePublished (there is no first-publish date) and no softwareVersion.
const dateModified = date => (date ? { dateModified: date } : {});
const time = date => `<time datetime="${escapeHtml(date)}">${formatDate(date)}</time>`;

// Under the lesson line: "Updated <date> · Agentware <version>", each part only when
// the front matter has it, then the change note and a note when the lesson is behind
// the latest release. Versions come from front matter, never from lesson prose.
export function renderLessonVersion(lesson, latest) {
  const parts = [lesson.updated && `<span>Updated ${time(lesson.updated)}</span>`, lesson.agentware && `<span>Agentware ${escapeHtml(lesson.agentware)}</span>`].filter(Boolean);
  const line = parts.length ? `<p class="course-version">${parts.join(' · ')}</p>` : '';
  const note = lesson.change_note ? `<p class="course-change-note">What changed: ${lessonMarkdown().renderInline(lesson.change_note)}</p>` : '';
  const behind = lesson.agentware && latest && compareVersions(lesson.agentware, latest) < 0 ? `<p class="course-behind">Written for Agentware ${escapeHtml(lesson.agentware)}. The current release is ${escapeHtml(latest)}.</p>` : '';
  return line + note + behind;
}

function courseRef(course) {
  return { '@type': 'Course', name: course.hub.title, url: `${docsOrigin}${course.config.base}` };
}

// schema.org Course for the hub page; each lesson is one LearningResource part.
export function courseJsonLd(course) {
  return {
    '@context': 'https://schema.org',
    ...courseRef(course),
    description: course.hub.description,
    provider,
    educationalLevel: 'Beginner',
    inLanguage: 'en',
    isAccessibleForFree: true,
    ...dateModified(newestUpdated(course.lessons)),
    hasPart: course.lessons.map(lesson => ({ '@type': 'LearningResource', name: lesson.title, url: `${docsOrigin}${lessonHref(lesson.id, course.config)}` })),
  };
}

export function lessonJsonLd(course, lesson) {
  return {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: lesson.title,
    description: lessonMeta(lesson, course.config).description,
    url: `${docsOrigin}${lessonHref(lesson.id, course.config)}`,
    provider,
    educationalLevel: 'Beginner',
    learningResourceType: 'Lesson',
    inLanguage: 'en',
    isAccessibleForFree: true,
    position: lesson.num,
    timeRequired: `PT${lesson.mins}M`,
    ...dateModified(lesson.updated),
    isPartOf: courseRef(course),
  };
}

export function partJsonLd(course, lesson, part) {
  const { num, title, url, isPartOf, timeRequired, position, ...shared } = lessonJsonLd(course, lesson);
  const meta = partMeta(lesson, part, course.config);
  return {
    ...shared,
    name: part.title,
    description: meta.description,
    url: `${docsOrigin}${meta.path}`,
    position: lesson.parts.indexOf(part) + 1,
    isPartOf: { '@type': 'LearningResource', name: lesson.title, url, isPartOf },
  };
}

// The course rail on the hub and every lesson page. currentId is null on the hub, and
// currentPart is null on a lesson's first page. Only the open lesson lists its parts.
// data-course-lessons lists every lesson id, so progress counts lessons that are not on this page.
// data-course-data names the course's data folder, for widgets without a data= file.
// data-course is the course id (agentware, evals or agent) that lesson events send.
export function renderCourseRail(course, currentId = null, currentPart = null) {
  const current = id => (id !== currentId ? '' : currentPart ? ' aria-current="true"' : ' aria-current="page"');
  // A bulleted list: the numbers count lessons.
  const parts = lesson => (lesson.id === currentId && lesson.parts.length ? `<ul class="course-parts">${lesson.parts.map(part => `<li><a href="${partHref(lesson, part, course.config)}"${part.id === currentPart ? ' aria-current="page"' : ''}>${escapeHtml(part.title)}</a></li>`).join('')}</ul>` : '');
  const groups = course.hub.groups.map((group, index) => {
    const from = course.lessons.findIndex(lesson => lesson.id === group.from);
    const to = course.hub.groups[index + 1] ? course.lessons.findIndex(lesson => lesson.id === course.hub.groups[index + 1].from) : course.lessons.length;
    const items = course.lessons.slice(from, to).map(lesson => `<li><a href="${lessonHref(lesson.id, course.config)}" data-lesson-link="${escapeHtml(lesson.id)}"${current(lesson.id)}><span data-check></span>${escapeHtml(lesson.title)}</a>${parts(lesson)}</li>`).join('');
    return `<h2>${escapeHtml(group.label)}</h2><ol start="${course.lessons[from].num}">${items}</ol>`;
  }).join('');
  return `<div class="course-rail"><nav aria-label="Course lessons" data-course="${escapeHtml(course.config.id)}" data-course-lessons="${escapeHtml(course.lessons.map(l => l.id).join(' '))}" data-course-data="${escapeHtml(course.config.dataPath)}"><p>Course progress: <span data-progress>0 of ${course.lessons.length}</span></p><p class="course-complete" data-course-complete hidden>Course complete</p><details class="course-outline" open><summary>Course lessons</summary><a href="${course.config.base}"${currentId ? '' : ' aria-current="page"'}>Course overview</a>${groups}</details></nav></div>`;
}

// The hub: course intro, a start link and every lesson grouped as in the rail. No lesson bodies.
export function renderCourseHub(course, introHtml, titleActions = `<h1>${escapeHtml(course.hub.title)}</h1>`) {
  const minutes = course.lessons.reduce((sum, lesson) => sum + lesson.mins, 0);
  const groups = course.hub.groups.map((group, index) => {
    const from = course.lessons.findIndex(l => l.id === group.from);
    const to = course.hub.groups[index + 1] ? course.lessons.findIndex(l => l.id === course.hub.groups[index + 1].from) : course.lessons.length;
    const items = course.lessons.slice(from, to).map(lesson => `<li><a href="${lessonHref(lesson.id, course.config)}" data-lesson-link="${escapeHtml(lesson.id)}"><strong><span data-check></span>${lesson.num}. ${escapeHtml(lesson.title)}</strong><span>${lesson.mins} min</span></a></li>`).join('');
    // Numbered lesson groups are ordered lists (D3); the visible number stays in the
    // title so the card layout is unchanged.
    return `<h2>${escapeHtml(group.label)}</h2><ol class="tutorial-list" start="${course.lessons[from].num}">${items}</ol>`;
  }).join('');
  return `<div class="course-hub" data-course-hub><p class="eyebrow"><span>${course.config.id === 'agent' ? 'Walkthrough' : 'Course'} · ${course.lessons.length} lessons · ${minutes} min${newestUpdated(course.lessons) ? ` · Updated ${time(newestUpdated(course.lessons))}` : ''}</span></p>${titleActions}${keiIntroductionFor(course)}<article class="prose">${introHtml}</article><p><a class="button-primary" href="${lessonHref(course.lessons[0].id, course.config)}">Start lesson 1</a></p><div class="prose">${groups}</div></div>`;
}

// Only the agent course is about Kei; the Agentware and evals courses leave its
// introduction out (HAI-1367).
function keiIntroductionFor(course) {
  return course.config.id === 'agent' ? renderKeiIntroduction() : '';
}

// The parts of a lesson on its first page. Each section that moved to a part keeps its old id
// here, and movedScript follows an old #fragment to the part.
function renderPartList(lesson, config) {
  if (!lesson.parts.length) return '';
  const items = lesson.parts.map(part => {
    const href = partHref(lesson, part, config);
    return `<li>${sectionIds(lesson, part, part.body).map(id => `<span id="${escapeHtml(id)}" data-moved="${escapeHtml(`${href}#${id}`)}"></span>`).join('')}<a href="${href}">${escapeHtml(part.title)}</a></li>`;
  }).join('');
  return `<nav class="lesson-parts" aria-labelledby="lesson-parts-title"><p id="lesson-parts-title">In this lesson</p><ol>${items}</ol></nav>${movedScript}`;
}

// Previous and Next, in the same place on every page (B5, Lesson mockup).
function renderPager(course, lesson, part) {
  const pages = coursePages(course);
  const at = pages.findIndex(page => page.lesson === lesson && page.part === part);
  const [previous, next] = [pages[at - 1], pages[at + 1]];
  const link = (label, title, href, rel) => `<a href="${href}"${rel ? ` rel="${rel}"` : ''}><span class="pager-label">${label}</span> <span class="pager-title">${escapeHtml(title)}</span></a>`;
  const to = (page, label, rel) => link(label, (page.part ?? page.lesson).title, partHref(page.lesson, page.part, course.config), rel);
  return `<nav class="course-pager" aria-label="Lesson navigation">${previous ? to(previous, 'Previous', 'prev') : link('Previous', 'Course overview', course.config.base)}${next ? to(next, 'Next', 'next') : ''}</nav>`;
}

// One page of a lesson: its first page (part is null) or one of its parts. The text is
// server-rendered and visible, with prev/next as real links. The section id is the lesson id on
// every page, so progress counts lessons. The question, the finish links and the Playground
// card close the lesson, so they are on its last page only.
// assetVersion: the build's asset hash. Widget data URLs carry it as ?v=, so each
// deploy gets a fresh browser cache key and new widget code never reads old JSON.
export function renderLesson(course, lesson, { part = null, assetVersion = '', titleActions = `<h1>${escapeHtml((part ?? lesson).title)}</h1>` } = {}) {
  const page = part ?? lesson;
  const closes = part === (lesson.parts.at(-1) ?? null);
  const [steps, reference] = page.body.split(/^# Reference\s*$/m);
  const complete = `<p class="course-complete" data-course-complete role="status" hidden>Course complete: you finished all ${course.lessons.length} lessons.</p>`;
  // B4: a check-your-understanding block replaces the multiple-choice quiz. The
  // answer and why stay server-rendered but hidden until the learner reveals them.
  const quiz = closes ? `<fieldset class="course-quiz"><legend>Check your understanding</legend><p class="course-quiz-question">${escapeHtml(lesson.quiz.q)}</p><button type="button" class="button-secondary" data-quiz-reveal aria-expanded="false" aria-controls="${escapeHtml(lesson.id)}-quiz-answer">Reveal</button><p data-feedback id="${escapeHtml(lesson.id)}-quiz-answer" aria-live="polite" hidden><strong>${escapeHtml(lesson.quiz.opts[lesson.quiz.a])}</strong>. ${escapeHtml(lesson.quiz.why)}</p>${complete}</fieldset>` : '';
  const finishLink = (item, index) => {
    const isPlayground = item.href.startsWith('https://playground.haikeilabs.com/');
    const placement = 'docs-lesson-last-playground';
    const href = isPlayground ? playgroundHref(new URL(item.href).pathname, placement) : item.href;
    return `<a${index === 0 ? ' class="button-primary"' : ''} href="${escapeHtml(href)}"${isPlayground ? ` data-placement="${placement}"` : ''}${externalAttrs(href)}>${escapeHtml(item.label)}${arrowFor(href)}</a>`;
  };
  const finish = closes && lesson.finish ? `<div class="course-finish">${[course.hub.finish.primary, course.hub.finish.secondary].map(finishLink).join('')}</div>` : '';
  // D2b: the "Try it in the playground" card belongs at the end of the course only.
  const playground = closes && lesson === course.lessons.at(-1) ? renderPlaygroundCard({ ...lessonPlaygrounds[course.config.id], placement: 'docs-lesson-playground' }) : '';
  const place = `Lesson ${lesson.num} of ${course.lessons.length}`;
  const intro = part
    ? `<p>${place}: <a href="${lessonHref(lesson.id, course.config)}">${escapeHtml(lesson.title)}</a> · Part ${lesson.parts.indexOf(part) + 1} of ${lesson.parts.length}</p>${titleActions}`
    : `<p>${place} · ${lesson.mins} min</p>${renderLessonVersion(lesson, course.latest)}${titleActions}${keiIntroductionFor(course)}`;
  return `<section class="lesson" id="${escapeHtml(lesson.id)}"${part ? ` data-part="${escapeHtml(part.id)}"` : ''}>${intro}<p>${lessonMarkdown().renderInline(page.lede)}</p><article class="prose">${part ? '' : renderPartList(lesson, course.config)}${renderItems(steps, lesson, part, course.config, assetVersion)}${reference ? `<details class="course-reference disclosure"><summary>Reference</summary>${renderItems(reference, lesson, part, course.config, assetVersion)}</details>` : ''}${quiz}${finish}${playground}${renderPager(course, lesson, part)}</article></section>`;
}
