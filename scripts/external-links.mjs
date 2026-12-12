// One rule for links that leave Haikei: they open in a new tab and show the arrow, as in the header.
// Links to the docs and to haikeilabs.com are not marked.
import { externalArrow, newTab } from './chrome.mjs';
import { docsUrl, siteUrl } from './links.mjs';

export function isExternal(href) {
  return /^https?:\/\//.test(href) && ![docsUrl, siteUrl].includes(new URL(href).origin);
}

// For a link written in a template: the attributes go in its <a> tag, the arrow after its label.
export const externalAttrs = (href) => isExternal(href) ? ` ${newTab}` : '';
export const arrowFor = (href) => isExternal(href) ? externalArrow : '';

// markdown-it renderer rules. Links do not nest, so env can carry the address from open to close.
export function openLink(tokens, index, options, env, self) {
  env.linkHref = tokens[index].attrGet('href') ?? '';
  return self.renderToken(tokens, index, options).replace(/>$/, () => `${externalAttrs(env.linkHref)}>`);
}

export function closeLink(tokens, index, options, env) {
  return `${arrowFor(env.linkHref)}</a>`;
}
