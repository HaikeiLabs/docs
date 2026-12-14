// Old one-page URLs (/agentware/course/#<id>, or #<id>-<step> for a step) map to the
// lesson's own page. The longest matching id wins, so #tool-call-x is tool-call, not tool.
export function lessonUrlForHash(hash, ids, base = '/agentware/course/') {
  let id;
  try { id = decodeURIComponent(hash.replace(/^#/, '')); } catch { return null; }
  if (!id) return null;
  if (ids.includes(id)) return `${base}${id}/`;
  const owner = ids.filter(lessonId => id.startsWith(`${lessonId}-`)).sort((a, b) => b.length - a.length)[0];
  return owner ? `${base}${owner}/#${encodeURIComponent(id)}` : null;
}
// Assets are served from /assets/v/<hash>/ (immutable). Widgets resolve relative to this
// module, so a page, course.js and every widget always come from the same version.
export const widgetUrl = (name, base = import.meta.url) => new URL(`./widgets/${name}.js`, base).href;
export const assetVersion = (url = import.meta.url) => new URL(url).pathname.match(/\/assets\/v\/([0-9a-f]+)\//)?.[1] ?? '';
export const versionedDataUrl = (dataPath, name, version) => `${dataPath}${name}.json${version ? `?v=${version}` : ''}`;
// A tab opened before a deploy points at the old version, which the new deploy may no longer serve.
export const reloadNotice = 'This course was updated. Reload the page.';
export function readProgress(storage) {
  try { const value = JSON.parse(storage.getItem('aw-course-done') || '[]'); return new Set(Array.isArray(value) ? value : []); } catch { return new Set(); }
}
export function saveProgress(storage, done) { try { storage.setItem('aw-course-done', JSON.stringify([...done])); } catch {} }
if (typeof document !== 'undefined') {
  const ids = (document.querySelector('[data-course-lessons]')?.dataset.courseLessons ?? '').split(' ').filter(Boolean);
  const hubTarget = document.querySelector('[data-course-hub]') ? lessonUrlForHash(location.hash, ids, location.pathname) : null;
  if (hubTarget) location.replace(hubTarget);
  else initCourse(ids);
}

function initCourse(ids) {
  // A lesson page holds exactly one lesson; the hub holds none.
  const current = document.querySelector('.lesson');
  let storage;
  try { storage = window.localStorage; } catch { storage = null; }
  const done = readProgress(storage);
  const cleanups = [];
  // course (agentware or evals) comes from the course rail, so each event names its course.
  const course = document.querySelector('[data-course-lessons]')?.dataset.course ?? '';
  const track = (event, id) => window.haikeiAnalytics?.track(event, { course, lesson_id: id });
  const progress = () => {
    document.querySelectorAll('[data-lesson-link]').forEach(link => {
      link.querySelector('[data-check]').textContent = done.has(link.dataset.lessonLink) ? '✓ ' : '';
    });
    const count = ids.filter(id => done.has(id)).length;
    document.querySelectorAll('[data-progress]').forEach(el => { el.textContent = `${count} of ${ids.length}`; });
    document.querySelectorAll('[data-course-complete]').forEach(el => { el.hidden = count < ids.length; });
  };
  // B4: the check-your-understanding block reveals the answer; revealing completes the lesson.
  const markReveal = quiz => {
    quiz.querySelector('[data-feedback]').hidden = false;
    const reveal = quiz.querySelector('[data-quiz-reveal]');
    reveal.hidden = true;
    reveal.setAttribute('aria-expanded', 'true');
  };
  // A completed lesson shows its revealed answer again after a reload.
  const quiz = current?.querySelector('.course-quiz');
  if (quiz && done.has(current.id)) markReveal(quiz);
  const mountWidgets = async lesson => {
    const dataPath = document.querySelector('[data-course-data]')?.dataset.courseData ?? '';
    const version = assetVersion();
    for (const el of lesson.querySelectorAll('[data-widget]')) {
      let module;
      try { module = await import(widgetUrl(el.dataset.widget)); } catch (error) {
        console.warn('Course widget unavailable', error);
        el.textContent = reloadNotice; el.setAttribute('role', 'status');
        continue;
      }
      try {
        const fetchData = async name => { const res = await fetch(versionedDataUrl(dataPath, name, version)); if (!res.ok) throw new Error(`Cannot load ${name}`); return res.json(); };
        let data;
        if (el.dataset.src) { const res = await fetch(el.dataset.src); if (!res.ok) throw new Error('Cannot load widget data'); data = await res.json(); }
        else if (el.dataset.widget === 'debugger') data = { logs: await fetchData('logs'), debugger: await fetchData('debugger') };
        else data = await fetchData(el.dataset.widget === 'cycle' ? 'logs' : el.dataset.widget);
        module.mount(el, data, { reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches, onCleanup: fn => cleanups.push(fn) });
      } catch (error) { console.warn('Course widget unavailable', error); }
    }
  };
  const markHover = (event, active) => {
    const mark = event.target.closest('.mk'); if (!mark) return;
    mark.closest('.course-step').querySelectorAll('.course-mark').forEach(gutter => {
      if (gutter.dataset.mark === mark.dataset.mark) gutter.closest('.course-code-line').classList.toggle('is-highlighted', active);
    });
  };
  document.addEventListener('mouseover', event => markHover(event, true));
  document.addEventListener('mouseout', event => markHover(event, false));
  document.addEventListener('focusin', event => markHover(event, true));
  document.addEventListener('focusout', event => markHover(event, false));
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-quiz-reveal]'); if (!button) return;
    const quiz = button.closest('.course-quiz'), lesson = button.closest('.lesson');
    if (done.has(lesson.id)) return;
    markReveal(quiz);
    done.add(lesson.id);
    saveProgress(storage, done); track('course_lesson_complete', lesson.id); progress();
  });
  progress();
  if (current) {
    // A lesson counts one view, on its first page; its parts send an event of their own.
    const part = current.dataset?.part;
    if (part) window.haikeiAnalytics?.track('course_lesson_part_view', { course, lesson_id: current.id, part_id: part });
    else track('course_lesson_view', current.id);
    mountWidgets(current);
  }
}
