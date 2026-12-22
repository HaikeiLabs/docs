// course_lesson_view and course_lesson_complete name the course (agentware or evals)
// the lesson belongs to, read from the lesson page's course rail.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { cp, mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { buildDocs } from '../scripts/build.mjs';

test('both courses mark their lesson pages and hub with the course id', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'course-analytics-'));
  const contentDir = path.join(root, 'content'), outputDir = path.join(root, 'dist');
  try {
    await cp('content', contentDir, { recursive: true });
    for (const id of ['agentware', 'evals']) {
      await mkdir(path.join(contentDir, id), { recursive: true });
      await rm(path.join(contentDir, id, 'course'), { recursive: true, force: true });
      await cp(`test/fixtures/course/${id}`, path.join(contentDir, id, 'course'), { recursive: true });
    }
    await buildDocs({ contentDir, outputDir });
    for (const id of ['agentware', 'evals']) {
      for (const file of ['course/index.html', 'course/api/index.html']) {
        const html = await readFile(path.join(outputDir, id, file), 'utf8');
        assert.match(html, new RegExp(`<nav aria-label="Course lessons" data-course="${id}" `), `${id}/${file}`);
      }
    }
  } finally { await rm(root, { recursive: true, force: true }); }
});

// Run course.js against a minimal lesson page and collect what it sends.
async function runLessonPage(course, key, part) {
  const events = [], listeners = [];
  const nav = { dataset: { course, courseLessons: 'a-case graders', courseData: `/${course}/course/data/` } };
  const quiz = { dataset: { answer: '1' }, querySelector: sel => (sel === '[data-quiz-reveal]' || sel === '[data-feedback]' ? { dataset: {}, hidden: false, setAttribute: () => {} } : null), querySelectorAll: () => [] };
  const lesson = { id: 'a-case', dataset: part ? { part } : {}, querySelector: sel => (sel === '.course-quiz' ? quiz : null), querySelectorAll: () => [] };
  const store = new Map();
  globalThis.window = {
    localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) },
    haikeiAnalytics: { track: (name, params) => events.push([name, { ...params }]) },
  };
  globalThis.location = { hash: '' };
  globalThis.document = {
    querySelector: sel => (sel === '[data-course-lessons]' || sel === '[data-course-data]' ? nav : sel === '.lesson' ? lesson : null),
    querySelectorAll: () => [],
    addEventListener: (type, fn) => { if (type === 'click') listeners.push(fn); },
  };
  try {
    await import(`../assets/course/course.js?${key}`);
    const button = { closest: sel => (sel === '[data-quiz-reveal]' ? button : sel === '.course-quiz' ? quiz : lesson) };
    listeners.forEach(fn => fn({ target: { closest: sel => (sel === '[data-quiz-reveal]' ? button : null) } }));
  } finally {
    delete globalThis.window; delete globalThis.location; delete globalThis.document;
  }
  return events;
}

test('lesson view and newly complete events send course and lesson_id', async () => {
  for (const course of ['agentware', 'evals']) {
    assert.deepEqual(await runLessonPage(course, `case=${course}`), [
      ['course_lesson_view', { course, lesson_id: 'a-case' }],
      ['course_lesson_complete', { course, lesson_id: 'a-case' }],
    ], course);
  }
});

test('a part of a lesson reports its own event, so a lesson still counts one view', async () => {
  assert.deepEqual(await runLessonPage('evals', 'case=part', 'forbid-a-tool'), [
    ['course_lesson_part_view', { course: 'evals', lesson_id: 'a-case', part_id: 'forbid-a-tool' }],
    ['course_lesson_complete', { course: 'evals', lesson_id: 'a-case' }],
  ]);
});
