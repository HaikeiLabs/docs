import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { createMarkdown, escapeHtml, highlight, renderKeiIntroduction, slugify } from './render.mjs';
import { arrowFor, closeLink, externalAttrs, openLink } from './external-links.mjs';
import { playgroundHref } from './links.mjs';
import { checkCourse } from './course-validate.mjs';
import { compareVersions, formatDate, newestUpdated } from './course-version.mjs';

export { playgroundHref };

export const courseConfigs = {
  agentware: { id: 'agentware', base: '/agentware/course/', titleSuffix: 'Agentware course', dataPath: '/agentware/course/data/' },
  evals: { id: 'evals', base: '/evals/course/', titleSuffix: 'Evals course', dataPath: '/evals/course/data/' },
  agent: { id: 'agent', contentPath: 'tutorials/agent-course', base: '/tutorials/build-an-agent-you-can-trust/', titleSuffix: 'Agent course', dataPath: '/tutorials/build-an-agent-you-can-trust/data/' },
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
    const raw = fs.readFileSync(path.join(dir, 'lessons', `${id}.md`), 'utf8');
    const match = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/);
    return { ...YAML.parse(match[1]), body: match[2] };
  });
  return { hub, lessons, latest, warnings, config: courseConfigs[hub.course] };
}
function renderItems(text, lesson, config, assetVersion = '') {
  const md = lessonMarkdown();
  const chunks = text.split(/^##\s+(.+)\s*$/m);
  const items = [];
  if (chunks[0].trim()) items.push(['', chunks[0]]);
  for (let i = 1; i < chunks.length; i += 2) items.push([chunks[i], chunks[i + 1]]);
  return items.map(([heading, body], index) => {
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
    const id = `${lesson.id}-${slugify(heading || `step-${index + 1}`)}`;
    return `<section class="course-step${widget ? ' has-widget' : ''}" id="${escapeHtml(id)}"><div class="course-step-text">${heading ? `<h2>${escapeHtml(heading)}</h2>` : ''}${textHtml}</div>${visual}</section>`;
  }).join('');
}
export const lessonHref = (id, config = courseConfigs.agentware) => `${config.base}${id}/`;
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

// The course rail on the hub and every lesson page. currentId is null on the hub.
// data-course-lessons lists every lesson id, so progress counts lessons that are not on this page.
// data-course-data names the course's data folder, for widgets without a data= file.
// data-course is the course id (agentware, evals or agent) that lesson events send.
export function renderCourseRail(course, currentId = null) {
  const current = id => (id === currentId ? ' aria-current="page"' : '');
  const groups = course.hub.groups.map((group, index) => {
    const from = course.lessons.findIndex(lesson => lesson.id === group.from);
    const to = course.hub.groups[index + 1] ? course.lessons.findIndex(lesson => lesson.id === course.hub.groups[index + 1].from) : course.lessons.length;
    const items = course.lessons.slice(from, to).map(lesson => `<li><a href="${lessonHref(lesson.id, course.config)}" data-lesson-link="${escapeHtml(lesson.id)}"${current(lesson.id)}><span data-check></span>${escapeHtml(lesson.title)}</a></li>`).join('');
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
    const items = course.lessons.slice(from, to).map(lesson => `<li><a href="${lessonHref(lesson.id, course.config)}" data-lesson-link="${escapeHtml(lesson.id)}"><strong><span data-check></span>${lesson.num}. ${escapeHtml(lesson.title)}</strong><span>${escapeHtml(plainText(lesson.lede))} · ${lesson.mins} min</span></a></li>`).join('');
    // Numbered lesson groups are ordered lists (D3); the visible number stays in the
    // title so the card layout is unchanged.
    return `<h2>${escapeHtml(group.label)}</h2><ol class="tutorial-list" start="${course.lessons[from].num}">${items}</ol>`;
  }).join('');
  return `<div class="course-hub" data-course-hub><p class="eyebrow"><span>Course · ${course.lessons.length} lessons · ${minutes} min${newestUpdated(course.lessons) ? ` · Updated ${time(newestUpdated(course.lessons))}` : ''}</span></p>${titleActions}${keiIntroductionFor(course)}<article class="prose">${introHtml}</article><p><a class="button-primary" href="${lessonHref(course.lessons[0].id, course.config)}">Start lesson 1</a></p><div class="prose">${groups}</div></div>`;
}

// Only the agent course is about Kei; the Agentware and evals courses leave its
// introduction out (HAI-1367).
function keiIntroductionFor(course) {
  return course.config.id === 'agent' ? renderKeiIntroduction() : '';
}

// One lesson page: the lesson server-rendered and visible, prev/next as real links.
// assetVersion: the build's asset hash. Widget data URLs carry it as ?v=, so each
// deploy gets a fresh browser cache key and new widget code never reads old JSON.
export function renderLesson(course, lesson, { assetVersion = '', titleActions = `<h1>${escapeHtml(lesson.title)}</h1>` } = {}) {
  const index = course.lessons.indexOf(lesson);
  const [steps, reference] = lesson.body.split(/^# Reference\s*$/m);
  const complete = `<p class="course-complete" data-course-complete role="status" hidden>Course complete: you finished all ${course.lessons.length} lessons.</p>`;
  // B4: a check-your-understanding block replaces the multiple-choice quiz. The
  // answer and why stay server-rendered but hidden until the learner reveals them.
  const quiz = `<fieldset class="course-quiz"><legend>Check your understanding</legend><p class="course-quiz-question">${escapeHtml(lesson.quiz.q)}</p><button type="button" class="button-secondary" data-quiz-reveal aria-expanded="false" aria-controls="${escapeHtml(lesson.id)}-quiz-answer">Reveal</button><p data-feedback id="${escapeHtml(lesson.id)}-quiz-answer" aria-live="polite" hidden><strong>${escapeHtml(lesson.quiz.opts[lesson.quiz.a])}</strong>. ${escapeHtml(lesson.quiz.why)}</p>${complete}</fieldset>`;
  const previous = course.lessons[index - 1], next = course.lessons[index + 1];
  const nav = `<nav class="course-pager" aria-label="Lesson navigation">${previous ? `<a class="button-secondary" href="${lessonHref(previous.id, course.config)}" rel="prev">Previous: ${escapeHtml(previous.title)}</a>` : '<span></span>'}${next ? `<a class="button-secondary" href="${lessonHref(next.id, course.config)}" rel="next">Next: ${escapeHtml(next.title)}</a>` : ''}</nav>`;
  const finishLink = (item, index) => {
    const isPlayground = item.href.startsWith('https://playground.haikeilabs.com/');
    const placement = 'docs-lesson-last-playground';
    const href = isPlayground ? playgroundHref(new URL(item.href).pathname, placement) : item.href;
    return `<a${index === 0 ? ' class="button-primary"' : ''} href="${escapeHtml(href)}"${isPlayground ? ` data-placement="${placement}"` : ''}${externalAttrs(href)}>${escapeHtml(item.label)}${arrowFor(href)}</a>`;
  };
  const finish = lesson.finish ? `<div class="course-finish">${[course.hub.finish.primary, course.hub.finish.secondary].map(finishLink).join('')}</div>` : '';
  // D2b: the "Try it in the playground" card belongs at the end of the course only.
  const playground = index === course.lessons.length - 1 ? renderPlaygroundCard({ ...lessonPlaygrounds[course.config.id], placement: 'docs-lesson-playground' }) : '';
  return `<section class="lesson" id="${escapeHtml(lesson.id)}"><p>Lesson ${lesson.num} of ${course.lessons.length} · ${lesson.mins} min</p>${renderLessonVersion(lesson, course.latest)}${titleActions}${keiIntroductionFor(course)}<p>${lessonMarkdown().renderInline(lesson.lede)}</p><article class="prose">${renderItems(steps, lesson, course.config, assetVersion)}${reference ? `<details class="course-reference"><summary>Reference</summary>${renderItems(reference, lesson, course.config, assetVersion)}</details>` : ''}${quiz}${finish}${playground}${nav}</article></section>`;
}
