// Reads a Cloudflare Pages _headers file the way Pages applies it. The preview server and
// the tests share it, so both see the headers the deployed site sends.
//
// A rule is a path pattern line, then indented "Name: value" lines. A splat (*) matches
// anything, slashes included; a :placeholder matches one path segment. A value may name
// what they matched as :splat or :placeholder. When several rules set one header on a
// path, Pages joins the values with a comma.
export function parseHeaders(text) {
  const rules = [];
  for (const line of text.split(/\r?\n/)) {
    if (line.startsWith('/')) rules.push({ pattern: line.trim(), headers: {} });
    else if (/^\s+\S/.test(line) && rules.length) {
      const at = line.indexOf(':');
      if (at > 0) rules.at(-1).headers[line.slice(0, at).trim().toLowerCase()] = line.slice(at + 1).trim();
    }
  }
  return rules;
}

const placeholder = /:([A-Za-z]\w*)/g;

// What the pattern's splat and placeholders matched in pathname, or null for no match.
export function matchPattern(pattern, pathname) {
  const source = pattern.replace(/[-/\\^$+?.()|[\]{}]/g, '\\$&').replace('*', '(?<splat>.*)').replace(placeholder, '(?<$1>[^/]+)');
  const match = new RegExp(`^${source}$`).exec(pathname);
  return match && { ...match.groups };
}

export function headersFor(rules, pathname) {
  const applied = {};
  for (const { pattern, headers } of rules) {
    const matched = matchPattern(pattern, pathname);
    if (!matched) continue;
    for (const [name, template] of Object.entries(headers)) {
      const value = template.replace(placeholder, (text, key) => matched[key] ?? text);
      applied[name] = applied[name] ? `${applied[name]}, ${value}` : value;
    }
  }
  return applied;
}
