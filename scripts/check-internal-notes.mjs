import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const INTERNAL_NOTE = /\bTo confirm\b/;
const INTERNAL_REFERENCE = /\(#\d{2,4}\)/;

async function markdownFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await markdownFiles(full));
    else if (entry.isFile() && entry.name.endsWith('.md')) files.push(full);
  }
  return files.sort();
}

export async function findInternalNotes(rootDir) {
  const root = path.resolve(rootDir);
  const problems = [];
  for (const file of await markdownFiles(root)) {
    const rel = path.relative(root, file).split(path.sep).join('/');
    const lines = (await readFile(file, 'utf8')).split(/\r?\n/);
    for (const [index, line] of lines.entries()) {
      if (INTERNAL_NOTE.test(line)) problems.push(`${rel}:${index + 1}: "To confirm"`);
      if (INTERNAL_REFERENCE.test(line)) problems.push(`${rel}:${index + 1}: internal reference`);
    }
  }
  return problems;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const root = process.argv[2] ?? 'content';
  const problems = await findInternalNotes(root);
  if (problems.length > 0) {
    for (const problem of problems) console.error(problem);
    console.error(`check:internal-notes failed: ${problems.length} internal note/reference violation(s).`);
    process.exitCode = 1;
  } else {
    console.log('check:internal-notes passed');
  }
}
