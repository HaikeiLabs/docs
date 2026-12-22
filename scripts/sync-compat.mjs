// Refreshes the vendored Agentware compatibility data and the generated block in
// content/agentware/build/compatible-versions.md from agentware's VERSION file and the README
// table between <!-- compat:begin --> and <!-- compat:end -->.
//
// VERSION and the table come from different refs. VERSION comes from --ref (a
// release tag such as agentware-v0.18.1, since main's VERSION can trail a patch
// release cut from a release branch). The table always comes from --table-ref,
// agentware main by default: a release tag is immutable, so a correction to its
// table (for example the kei-cli minimum for 0.18.0 and 0.18.1, which a tag lists
// as the never-released kei-cli 0.9.1) only ever lands on main. Main's table keeps
// a row for every released version, so the sync fails if VERSION has no row there.
//
//   npm run sync:compat                                   # VERSION and table from main
//   npm run sync:compat -- --ref agentware-v0.18.1        # VERSION from the tag, table from main
//   npm run sync:compat -- --ref v0.16.0 --table-ref v0.16.0   # both from one ref
//   npm run sync:compat -- --from ../agentware            # read a local checkout (offline)
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COMPAT_BEGIN, COMPAT_END, DATA_FILE, COMPAT_PAGE_FILE, renderCompatBlock, replaceCompatBlock } from './check-compat.mjs';

const REPO = 'HaikeiLabs/agentware';

export function parseCompatTable(readme) {
  const start = readme.indexOf(COMPAT_BEGIN);
  const end = readme.indexOf(COMPAT_END);
  if (start < 0 || end < start) throw new Error(`agentware README has no ${COMPAT_BEGIN} … ${COMPAT_END} table`);
  const lines = readme.slice(start + COMPAT_BEGIN.length, end).split('\n').map((line) => line.trim()).filter((line) => line.startsWith('|'));
  const cells = (line) => line.replace(/^\||\|$/g, '').split('|').map((cell) => cell.trim());
  const header = cells(lines[0] ?? '').join(' ').toLowerCase();
  if (!/agentware/.test(header) || !/kei-proxy/.test(header) || !/kei-cli/.test(header)) {
    throw new Error(`unexpected compat table header: ${lines[0]}`);
  }
  const rows = lines.slice(1).filter((line) => !/^\|[\s|:-]+\|$/.test(line)).map((line) => {
    const [sdk, keiProxy, keiCli] = cells(line);
    if (!sdk || !keiProxy || !keiCli) throw new Error(`malformed compat row: ${line}`);
    return { sdk, keiProxy, keiCli };
  });
  if (!rows.length) throw new Error('compat table has no rows');
  return rows;
}

async function fetchText(ref, file) {
  const url = `https://raw.githubusercontent.com/${REPO}/${ref}/${file}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`GET ${url}: HTTP ${response.status}`);
  return response.text();
}

function parseArgs(argv) {
  const args = { ref: 'main', tableRef: 'main', from: null };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--ref') args.ref = argv[++i];
    else if (argv[i] === '--table-ref') args.tableRef = argv[++i];
    else if (argv[i] === '--from') args.from = argv[++i];
    else throw new Error(`unknown argument: ${argv[i]}`);
  }
  return args;
}

// Returns the compat data without writing anything. fetchText(ref, file) is
// injectable for tests.
export async function loadCompatData({ ref = 'main', tableRef = 'main', from = null, fetchText: fetchFile = fetchText } = {}) {
  const readVersion = from ? () => readFile(path.join(from, 'VERSION'), 'utf8') : () => fetchFile(ref, 'VERSION');
  const readTable = from ? () => readFile(path.join(from, 'README.md'), 'utf8') : () => fetchFile(tableRef, 'README.md');
  const version = (await readVersion()).trim();
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error(`unexpected agentware VERSION: ${version}`);
  const data = {
    source: from ? 'local agentware checkout' : `${REPO}@${ref}`,
    tableSource: from ? 'local agentware checkout' : `${REPO}@${tableRef}`,
    version,
    rows: parseCompatTable(await readTable()),
  };
  if (!data.rows.some((row) => row.sdk === version)) {
    throw new Error(`agentware VERSION ${version} has no row in the compatibility table at ${data.tableSource}`);
  }
  return data;
}

export async function syncCompat(options = {}) {
  const data = await loadCompatData(options);
  const block = renderCompatBlock(data);
  await writeFile(DATA_FILE, `${JSON.stringify(data, null, 2)}\n`);
  await writeFile(COMPAT_PAGE_FILE, replaceCompatBlock(await readFile(COMPAT_PAGE_FILE, 'utf8'), block));
  return data;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const data = await syncCompat(parseArgs(process.argv.slice(2)));
  console.log(`Synced agentware ${data.version} from ${data.source} (${data.rows.length} compat rows from ${data.tableSource}).`);
}
