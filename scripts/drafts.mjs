import path from 'node:path';
import YAML from 'yaml';

// Mark parts before filtering so an overview controls all of its pages.
export function draftPaths(pages) {
  const drafts = new Set(pages.filter(page => page.draft === true).map(page => page.relativePath));
  let changed;
  do {
    changed = false;
    for (const page of pages) {
      if (!drafts.has(page.relativePath) || !Array.isArray(page.parts)) continue;
      for (const slug of page.parts) {
        if (typeof slug !== 'string') continue;
        const lesson = /\/course\/lessons\/[^/]+\.md$/.test(page.relativePath);
        const folder = lesson ? page.relativePath.replace(/\.md$/, '') : path.posix.dirname(page.relativePath);
        const part = path.posix.join(folder, `${slug}.md`);
        if (!drafts.has(part)) { drafts.add(part); changed = true; }
      }
    }
  } while (changed);
  return drafts;
}

export function draftMetadata(relativePath, source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) return { relativePath };
  const data = YAML.parse(match[1]) ?? {};
  return { relativePath, draft: data.draft, parts: data.parts };
}
