// Language lint for the wording contracts C1 and the C1 amendment.
// Scans content/**/*.md and fails on:
// - the whole words governed/governance/governs/ungoverned outside code;
// - product names: "Kei skills" (→ Haikei Skills), "Kei guardrails"
//   (→ Kei policies), lowercase "agentware" in prose (→ Agentware);
// - "harness" in visible copy (→ coding agent). Published papers in research/ keep
//   their wording.
// - "guardrails" for the policy feature in titles and descriptions (→ policies).
// Fenced code blocks and inline code are stripped before matching, so code
// identifiers (governed_call, JSON keys, shipped error strings) are never
// flagged. Lowercase agentware is allowed in URLs and paths: preceded by
// / - _ . or followed by / (haikeilabs.com/agentware, agentware/README.md),
// in the frontmatter product: value (an enum: product: agentware), and in
// the front-matter course id and the
// front-matter agentware: version field (agentware: 0.18.1), front matter only.
// title/description stay checked.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PATTERN = /\b(?:governed|governance|governs|ungoverned)\b/gi;

const PRODUCT_PATTERNS = [
  { pattern: /\bKei\s+skills?\b/gi, fix: 'Haikei Skills' },
  { pattern: /\bKei\s+guardrails?\b/gi, fix: 'Kei policies' },
];

// Visible copy says "coding agent" (or "agent" for one you build), never "harness".
// Link targets, URLs and {#anchors} keep the word: they are addresses, not copy.
const HARNESS_PATTERN = /\bharness(?:es|ed|ing)?\b/gi;
const ADDRESS_PATTERN = /\]\([^)]*\)|https?:\/\/\S+|\{#[\w-]+\}/g;

// Titles and descriptions call the policy feature "policies", never "guardrails". Allowed:
// the playground name, the "deterministic guardrails" category, and Agentware pages, whose
// SDK has guardrails of its own.
const GUARDRAIL_PATTERN = /\bguardrails?\b/gi;
const GUARDRAIL_NAMES = /\b(?:break my|deterministic) guardrails\b/gi;
const TITLE_FIELD = /^(?:title|seo_title|nav_title|description):/;

const AGENTWARE_PATTERN = /\bagentware\b/g; // lowercase only; prose uses Agentware

function isUrlOrPath(line, index, length) {
  const before = index > 0 ? line[index - 1] : '';
  const after = line[index + length] ?? '';
  // '#' covers URL fragments (#agentware-the-sdk-and-engine) — slugs are
  // always lowercase, so they are not prose. "# agentware" (a heading) keeps
  // its space and is still flagged.
  return ['/', '-', '_', '.', '#'].includes(before) || after === '/';
}

const blankValue = (m, key, value) => key + ' '.repeat(value.length);

// Strips fenced code blocks and inline code spans while keeping every input
// line (blanked), so reported line numbers match the source file.
export function stripCode(source) {
  const lines = source.split(/\r?\n/);
  const out = [];
  let fence = null; // { char, len } while inside a fenced block
  let frontMatter = lines[0]?.trim() === '---'; // true until the closing ---
  for (const [i, line] of lines.entries()) {
    if (frontMatter && i > 0 && line.trim() === '---') frontMatter = false;
    const marker = line.match(/^\s{0,3}(`{3,}|~{3,})(.*)$/);
    if (!fence && marker) {
      fence = { char: marker[1][0], len: marker[1].length };
      out.push('');
      continue;
    }
    if (fence && marker && marker[1][0] === fence.char && marker[1].length >= fence.len && marker[2].trim() === '') {
      fence = null;
      out.push('');
      continue;
    }
    if (fence) {
      out.push('');
      continue;
    }
    let stripped = line
      .replace(/`[^`\n]*`/g, (span) => ' '.repeat(span.length))
      // The frontmatter product: value is an enum (product: agentware),
      // not prose. Blank it like code; title/description stay checked.
      .replace(/^(\s*product:\s*)(.*)$/, blankValue);
    // The course hub's course: value is a schema id.
    // Blank it in front matter only; a "course:" line in prose stays checked.
    if (frontMatter) stripped = stripped.replace(/^(\s*course:\s*)(.*)$/, blankValue);
    // The lesson's agentware: field is a schema key holding a release version
    // (agentware: 0.18.1). Blank the whole field in front matter only.
    if (frontMatter) stripped = stripped.replace(/^\s*agentware:.*$/, (field) => ' '.repeat(field.length));
    // nav_parent: is a content path (kei/connect-your-harness/connect-pi), an address like a link target.
    if (frontMatter) stripped = stripped.replace(/^(\s*nav_parent:\s*)(.*)$/, blankValue);
    out.push(stripped);
  }
  return out.join('\n');
}

export function findViolations(source) {
  const stripped = stripCode(source);
  const violations = [];
  const lines = stripped.split('\n');
  const frontMatterEnd = lines[0].trim() === '---' ? lines.findIndex((line, i) => i > 0 && line.trim() === '---') : -1;
  const agentwarePage = /^---\r?\n(?:(?!---).*\r?\n)*product:\s*agentware\s*\r?\n/.test(source);
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    PATTERN.lastIndex = 0;
    let match;
    while ((match = PATTERN.exec(line)) !== null) {
      violations.push({ line: i + 1, word: match[0] });
    }
    for (const { pattern, fix } of PRODUCT_PATTERNS) {
      pattern.lastIndex = 0;
      while ((match = pattern.exec(line)) !== null) {
        violations.push({ line: i + 1, word: match[0], fix });
      }
    }
    for (const found of line.replace(ADDRESS_PATTERN, (address) => ' '.repeat(address.length)).matchAll(HARNESS_PATTERN)) {
      violations.push({ line: i + 1, word: found[0], fix: 'coding agent' });
    }
    if (!agentwarePage && ((i < frontMatterEnd && TITLE_FIELD.test(line)) || /^# /.test(line))) {
      for (const found of line.replace(GUARDRAIL_NAMES, (name) => ' '.repeat(name.length)).matchAll(GUARDRAIL_PATTERN)) {
        if (!violations.some((violation) => violation.line === i + 1 && /guardrail/i.test(violation.word))) violations.push({ line: i + 1, word: found[0], fix: 'policies' });
      }
    }
    AGENTWARE_PATTERN.lastIndex = 0;
    while ((match = AGENTWARE_PATTERN.exec(line)) !== null) {
      if (isUrlOrPath(line, match.index, match[0].length)) continue;
      violations.push({ line: i + 1, word: match[0], fix: 'Agentware' });
    }
  }
  return violations;
}

// Text after a `<!-- verbatim:begin -->` line reproduces a historical document
// (for example an archived white paper version) exactly as it was written, so
// the current wording contract does not apply to it. Text before the marker is
// checked as usual. Lines are kept, so reported line numbers match the file.
export function verbatimMarker(source) {
  const match = source.match(/^\s*<!-- verbatim:begin -->\s*$/m);
  return match ? match.index : -1;
}

function withoutVerbatim(source) {
  const start = verbatimMarker(source);
  return start < 0 ? source : source.slice(0, start);
}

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

export async function checkLanguage(rootDir) {
  const root = path.resolve(rootDir);
  const files = await markdownFiles(root);
  const problems = [];
  for (const file of files) {
    const rel = path.relative(root, file).split(path.sep).join('/');
    if (rel === 'skills.md') continue; // content/skills.md is owned by the doc-skills lane
    const text = await readFile(file, 'utf8');
    for (const violation of findViolations(withoutVerbatim(text))) {
      if (rel.startsWith('research/') && violation.fix === 'coding agent') continue;
      const fix = violation.fix ? ` → ${violation.fix}` : '';
      problems.push(`${rel}:${violation.line}: "${violation.word}"${fix}`);
    }
  }
  return problems;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const root = process.argv[2] ?? 'content';
  const problems = await checkLanguage(root);
  if (problems.length > 0) {
    for (const problem of problems) console.error(problem);
    console.error(
      `check:language failed: ${problems.length} wording violation(s). ` +
        'Use the C1 replacement table: protected tool call, a tool call that Kei checks, Kei policies, operations Kei allows or denies. ' +
        'Product names: Haikei Skills (never Kei skills), Kei policies (never Kei guardrails), Agentware (never lowercase in prose), coding agent (never harness). Titles and descriptions: policies (never guardrails).',
    );
    process.exitCode = 1;
  } else {
    console.log('check:language passed');
  }
}
