#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const outRoot = path.join(root, 'out');
const docsRoot = path.join(root, 'content', 'docs');
const canonicalOrigin = process.env.CANONICAL_ORIGIN;
const parsedCanonicalOrigin = (() => {
  if (!canonicalOrigin) return null;
  try {
    return new URL(canonicalOrigin).origin;
  } catch {
    return null;
  }
})();
const productionOrigin = 'https://tidas.tiangong.earth';
const linkOrigin = parsedCanonicalOrigin ?? 'https://tidas.invalid';
const internalOrigins = new Set([linkOrigin, productionOrigin]);
const errors = [];
const passed = [];

function walk(directory, predicate) {
  const result = [];
  if (!fs.existsSync(directory)) return result;
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) result.push(...walk(full, predicate));
    else if (predicate(full)) result.push(full);
  }
  return result;
}

function decodeHtml(value) {
  return value.replace(
    /&(?:#(\d+)|#x([\da-f]+)|(amp|apos|gt|lt|quot));/gi,
    (entity, decimal, hexadecimal, named) => {
      if (decimal) return String.fromCodePoint(Number.parseInt(decimal, 10));
      if (hexadecimal) return String.fromCodePoint(Number.parseInt(hexadecimal, 16));
      return { amp: '&', apos: "'", gt: '>', lt: '<', quot: '"' }[named.toLowerCase()];
    },
  );
}

function routeForHtml(htmlFile) {
  const relative = path.relative(outRoot, htmlFile).split(path.sep).join('/');
  if (relative === 'index.html') return '/';
  if (relative.endsWith('/index.html')) return `/${relative.slice(0, -'index.html'.length)}`;
  return `/${relative}`;
}

function decodeUrlComponent(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}

function resolveOutputFile(pathname) {
  const decodedPath = decodeUrlComponent(pathname);
  if (decodedPath === null) return { error: 'invalid percent-encoding in URL path' };

  const relative = decodedPath.replace(/^\/+/, '');
  const candidates = decodedPath.endsWith('/')
    ? [path.join(relative, 'index.html')]
    : [relative, `${relative}.html`, path.join(relative, 'index.html')];

  for (const candidate of candidates) {
    const absolute = path.resolve(outRoot, candidate);
    const relativeToOut = path.relative(outRoot, absolute);
    if (relativeToOut.startsWith('..') || path.isAbsolute(relativeToOut)) continue;
    if (fs.existsSync(absolute) && fs.statSync(absolute).isFile()) return { absolute };
  }

  return { error: `target does not exist (${decodedPath})` };
}

function collectAnchors(html) {
  const anchors = new Set();
  const attribute = /(?<![\w:-])\bid\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
  let match;
  while ((match = attribute.exec(html)) !== null) anchors.add(decodeHtml(match[1] ?? match[2]));
  for (const anchor of html.matchAll(/<a\b[^>]*>/gi)) {
    const name = anchor[0].match(/(?<![\w:-])\bname\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    if (name) anchors.add(decodeHtml(name[1] ?? name[2]));
  }
  return anchors;
}

function blankNonNewlines(value) {
  return value.replace(/[^\r\n]/g, ' ');
}

function maskMdxCode(source) {
  let masked = source.replace(/<!--[\s\S]*?-->/g, (value) => blankNonNewlines(value));
  const lines = masked.match(/.*(?:\r?\n|$)/g) ?? [];
  let fence = null;
  masked = lines.map((line) => {
    const marker = line.match(/^[ \t]{0,3}(`{3,}|~{3,})/);
    if (!fence && marker) {
      fence = { character: marker[1][0], length: marker[1].length };
      return blankNonNewlines(line);
    }
    if (fence) {
      const closing = new RegExp(`^[ \\t]{0,3}${fence.character}{${fence.length},}[ \\t]*(?:\\r?\\n)?$`);
      if (closing.test(line)) fence = null;
      return blankNonNewlines(line);
    }
    return line;
  }).join('');
  return masked.replace(/(`+)([^`\n]*?)\1/g, (value) => blankNonNewlines(value));
}

function sourceLine(source, offset) {
  return source.slice(0, offset).split('\n').length;
}

function extractMdxDestinations(source) {
  const links = [];
  const masked = maskMdxCode(source);
  const pattern = /(?<!!)\[[^\]]+\]\(\s*/g;
  let match;
  while ((match = pattern.exec(masked)) !== null) {
    let cursor = pattern.lastIndex;
    let value = '';
    if (masked[cursor] === '<') {
      const end = masked.indexOf('>', cursor + 1);
      if (end === -1) continue;
      value = masked.slice(cursor + 1, end);
      pattern.lastIndex = end + 1;
    } else {
      let nested = 0;
      const start = cursor;
      for (; cursor < masked.length; cursor += 1) {
        const character = masked[cursor];
        if (/\s/.test(character) && nested === 0) break;
        if (character === '(' && masked[cursor - 1] !== '\\') nested += 1;
        if (character === ')' && masked[cursor - 1] !== '\\') {
          if (nested === 0) break;
          nested -= 1;
        }
      }
      value = masked.slice(start, cursor);
      pattern.lastIndex = cursor;
    }
    if (value) links.push({ value, line: sourceLine(source, match.index) });
  }

  const reference = /^[ \t]{0,3}\[[^\]\n]+\]:[ \t]*(?:<([^>\n]+)>|([^\s]+))/gm;
  while ((match = reference.exec(masked)) !== null) {
    links.push({ value: match[1] ?? match[2], line: sourceLine(source, match.index) });
  }

  const jsxHref = /(?<![\w:-])\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
  while ((match = jsxHref.exec(masked)) !== null) {
    links.push({ value: match[1] ?? match[2], line: sourceLine(source, match.index) });
  }
  return links;
}

function isPathRelative(value) {
  return value !== ''
    && !/^(?:[a-z][a-z\d+.-]*:|\/|#|\?|\{|\\)/i.test(value);
}

function extract(html, pattern) {
  return [...html.matchAll(pattern)].map((match) => decodeHtml(match[1]));
}

if (!fs.existsSync(outRoot)) {
  console.error('[verify-site] FAIL out/ does not exist');
  process.exit(1);
}

const parserFixture = [
  '```md', '[ignored](inside/fence/)', '```',
  '[bare](integration/foo/)', '[angle](<./angle/>)', '[multi\nline](multiline/)', '[reference]: ../reference/',
  '<Link href="nested/jsx/" />',
].join('\n');
const fixtureRelative = extractMdxDestinations(parserFixture).filter((item) => isPathRelative(item.value)).map((item) => item.value);
if (JSON.stringify(fixtureRelative) !== JSON.stringify(['integration/foo/', './angle/', 'multiline/', '../reference/', 'nested/jsx/'])) {
  errors.push(`internal source-link parser regression: ${JSON.stringify(fixtureRelative)}`);
}
const anchorFixture = collectAnchors('<meta name="viewport"><div id="real"></div><a name="legacy"></a>');
if (anchorFixture.has('viewport') || !anchorFixture.has('real') || !anchorFixture.has('legacy')) {
  errors.push('internal fragment-anchor parser regression');
}
passed.push('link verifier adversarial fixtures');

const htmlFiles = walk(outRoot, (file) => file.endsWith('.html'));
if (fs.existsSync(path.join(outRoot, 'static'))) {
  errors.push('retired /static compatibility tree leaked into the export');
}
for (const file of walk(outRoot, (candidate) => candidate.endsWith('.md') || candidate.endsWith('.mdx'))) {
  errors.push(`source Markdown leaked into the export: ${path.relative(outRoot, file)}`);
}
passed.push('no retired /static tree or source Markdown leak');

const sitemapPath = path.join(outRoot, 'sitemap.xml');
if (!parsedCanonicalOrigin || !fs.existsSync(sitemapPath)) {
  errors.push('canonical origin or sitemap.xml is unavailable for alternate-link validation');
} else {
  const sitemap = fs.readFileSync(sitemapPath, 'utf8');
  const alternateUrls = extract(sitemap, /<xhtml:link\b[^>]*\bhref=["']([^"']+)["'][^>]*\/>/gi);
  if (alternateUrls.length === 0) errors.push('sitemap.xml has no hreflang alternate URLs');
  for (const href of alternateUrls) {
    try {
      if (new URL(href).origin !== parsedCanonicalOrigin) errors.push(`sitemap alternate has wrong origin: ${href}`);
    } catch {
      errors.push(`sitemap alternate is not absolute: ${href}`);
    }
  }
  passed.push(`${alternateUrls.length} sitemap alternate URLs are absolute and canonical`);
}

// --- hreflang: HTML and XML must name the same real counterparts ---
// The declared alternates are compared per page between the built HTML and the sitemap, and every
// target must resolve to an exported file. The explicit `/zh/` home shares canonical `/`, so it is
// excluded from hreflang targets even though it remains valid navigation.
const aliasPaths = new Set(['/zh', '/zh/']);
const sitemapByUrl = new Map();
if (fs.existsSync(sitemapPath)) {
  const sitemap = fs.readFileSync(sitemapPath, 'utf8');
  for (const entry of sitemap.matchAll(/<url>([\s\S]*?)<\/url>/gu)) {
    const loc = decodeHtml(/<loc>([^<]+)<\/loc>/u.exec(entry[1])?.[1] ?? '');
    if (!loc) continue;
    const languages = {};
    for (const link of entry[1].matchAll(/<xhtml:link\b[^>]*>/gu)) {
      const language = /hreflang=["']([^"']+)["']/iu.exec(link[0])?.[1];
      const href = /href=["']([^"']+)["']/u.exec(link[0])?.[1];
      if (language && href) languages[language.toLowerCase()] = decodeHtml(href);
    }
    sitemapByUrl.set(loc, languages);
  }
}
let alternatePageCount = 0;
let alternateMismatch = null;
let aliasAlternate = null;
for (const htmlFile of walk(outRoot, (file) => file.endsWith('.html'))) {
  const html = fs.readFileSync(htmlFile, 'utf8');
  const relative = path.relative(outRoot, htmlFile).split(path.sep).join('/');
  const declared = {};
  for (const link of html.matchAll(/<link\b[^>]*>/gu)) {
    if (!/rel=["']alternate["']/iu.test(link[0])) continue;
    // Next renders the attribute as hrefLang in HTML; sitemap XML uses hrefLang-free lowercase.
    const language = /hreflang=["']([^"']+)["']/iu.exec(link[0])?.[1];
    const href = /href=["']([^"']+)["']/u.exec(link[0])?.[1];
    if (language && href) declared[language.toLowerCase()] = decodeHtml(href);
  }
  if (Object.keys(declared).length === 0) continue;
  alternatePageCount += 1;
  for (const href of Object.values(declared)) {
    let pathname;
    try {
      const url = new URL(href);
      if (parsedCanonicalOrigin && url.origin !== parsedCanonicalOrigin) {
        aliasAlternate ??= `${relative} declares a foreign alternate ${href}`;
        continue;
      }
      pathname = url.pathname;
    } catch {
      aliasAlternate ??= `${relative} declares a non-absolute alternate ${href}`;
      continue;
    }
    if (aliasPaths.has(pathname)) aliasAlternate ??= `${relative} declares the /zh alias as ${pathname}`;
    const target = resolveOutputFile(pathname);
    if (target.error) aliasAlternate ??= `${relative} alternate ${pathname} has ${target.error}`;
  }
  if (parsedCanonicalOrigin) {
    const loc = new URL(routeForHtml(htmlFile), parsedCanonicalOrigin).href;
    const inSitemap = sitemapByUrl.get(loc);
    if (inSitemap && JSON.stringify(inSitemap) !== JSON.stringify(declared)) {
      alternateMismatch ??= `${relative} HTML ${JSON.stringify(declared)} != sitemap ${JSON.stringify(inSitemap)}`;
    }
  }
}
if (alternatePageCount === 0) errors.push('no page declared an hreflang alternate; the HTML check would be vacuous');
if (aliasAlternate) errors.push(`hreflang target: ${aliasAlternate}`);
if (alternateMismatch) errors.push(`hreflang disagreement between HTML and sitemap: ${alternateMismatch}`);
if (!aliasAlternate && !alternateMismatch && parsedCanonicalOrigin) {
  passed.push(`${alternatePageCount} pages agree between HTML and sitemap hreflang with real targets`);
}

// --- Structured data: WebSite on homes, TechArticle + truthful BreadcrumbList on docs ---
const expectedOrgId = 'https://www.tiangong.earth/#organization';
const jsonLdEntries = [];
for (const file of walk(outRoot, (candidate) => candidate.endsWith('.html'))) {
  const html = fs.readFileSync(file, 'utf8');
  const relative = path.relative(outRoot, file).split(path.sep).join('/');
  for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gu)) {
    try {
      const parsed = JSON.parse(decodeHtml(match[1]));
      jsonLdEntries.push({ relative, parsed });
    } catch {
      jsonLdEntries.push({ relative, invalid: true });
    }
  }
}
const invalidJsonLd = jsonLdEntries.find((entry) => entry.invalid);
const websiteSchemas = jsonLdEntries.filter((entry) => entry.parsed?.['@type'] === 'WebSite');
const techArticles = jsonLdEntries.filter((entry) => entry.parsed?.['@type'] === 'TechArticle');
const breadcrumbLists = jsonLdEntries.filter((entry) => entry.parsed?.['@type'] === 'BreadcrumbList');

const expectedHomes = ['index.html', 'zh/index.html', 'en/index.html', 'de/index.html', 'fr/index.html'];
let websiteError = null;
for (const homeFile of expectedHomes) {
  const found = websiteSchemas.find((entry) => entry.relative === homeFile);
  if (!found) {
    websiteError ??= `${homeFile} is missing WebSite JSON-LD`;
    continue;
  }
  if (found.parsed.publisher?.['@id'] !== expectedOrgId) {
    websiteError ??= `${homeFile} WebSite publisher @id is ${JSON.stringify(found.parsed.publisher?.['@id'])}, expected ${expectedOrgId}`;
  }
  try {
    const url = new URL(found.parsed.url);
    if (parsedCanonicalOrigin && url.origin !== parsedCanonicalOrigin) {
      websiteError ??= `${homeFile} WebSite url ${found.parsed.url} has a foreign origin`;
    }
    const target = resolveOutputFile(url.pathname);
    if (target.error) websiteError ??= `${homeFile} WebSite url ${url.pathname} has ${target.error}`;
  } catch {
    websiteError ??= `${homeFile} WebSite url ${JSON.stringify(found.parsed.url)} is not absolute`;
  }
}

let techArticleError = null;
for (const { relative, parsed } of techArticles) {
  if (typeof parsed.headline !== 'string' || parsed.headline.trim().length === 0) {
    techArticleError ??= `${relative} TechArticle is missing headline`;
  }
  if (parsed.publisher?.['@id'] !== expectedOrgId) {
    techArticleError ??= `${relative} TechArticle publisher @id is ${JSON.stringify(parsed.publisher?.['@id'])}, expected ${expectedOrgId}`;
  }
  try {
    const url = new URL(parsed.url);
    if (parsedCanonicalOrigin && url.origin !== parsedCanonicalOrigin) {
      techArticleError ??= `${relative} TechArticle url ${parsed.url} has a foreign origin`;
    }
    const target = resolveOutputFile(url.pathname);
    if (target.error) techArticleError ??= `${relative} TechArticle url ${url.pathname} has ${target.error}`;
  } catch {
    techArticleError ??= `${relative} TechArticle url ${JSON.stringify(parsed.url)} is not absolute`;
  }
}

let breadcrumbError = null;
for (const { relative, parsed } of breadcrumbLists) {
  const items = parsed.itemListElement;
  if (!Array.isArray(items) || items.length < 2) {
    breadcrumbError ??= `${relative} BreadcrumbList has ${items?.length ?? 0} items`;
    continue;
  }
  const positions = items.map((item) => item.position);
  if (positions.some((position, index) => position !== index + 1)) {
    breadcrumbError ??= `${relative} BreadcrumbList positions are not sequential`;
  }
  if (items.some((item) => item['@type'] !== 'ListItem' || !item.name)) {
    breadcrumbError ??= `${relative} BreadcrumbList item is malformed`;
  }
  for (const item of items) {
    let pathname;
    try {
      const url = new URL(item.item);
      if (parsedCanonicalOrigin && url.origin !== parsedCanonicalOrigin) {
        breadcrumbError ??= `${relative} crumb ${item.item} has a foreign origin`;
        continue;
      }
      pathname = url.pathname;
    } catch {
      breadcrumbError ??= `${relative} crumb ${item.item} is not absolute`;
      continue;
    }
    const target = resolveOutputFile(pathname);
    if (target.error) breadcrumbError ??= `${relative} crumb ${pathname} has ${target.error}`;
  }
}
if (websiteSchemas.length === 0) errors.push('no WebSite JSON-LD was found; the homepage schema check would be vacuous');
if (techArticles.length === 0) errors.push('no TechArticle JSON-LD was found; the doc-article schema check would be vacuous');
if (breadcrumbLists.length === 0) errors.push('no BreadcrumbList was found; the breadcrumb check would be vacuous');
if (invalidJsonLd) errors.push(`JSON-LD is not valid JSON: ${invalidJsonLd.relative}`);
if (websiteError) errors.push(`WebSite JSON-LD: ${websiteError}`);
if (techArticleError) errors.push(`TechArticle JSON-LD: ${techArticleError}`);
if (breadcrumbError) errors.push(`breadcrumb trail: ${breadcrumbError}`);
if (!invalidJsonLd && !websiteError && !techArticleError && !breadcrumbError) {
  passed.push(
    `${websiteSchemas.length} WebSite, ${techArticles.length} TechArticle, and ${breadcrumbLists.length} BreadcrumbList JSON-LD payloads verified`,
  );
}

// --- Required static SSR sibling links & canonical Chinese targets ---
const requiredSiblingOrigins = [
  'https://www.tiangong.earth',
  'https://prism.tiangong.earth',
  'https://docs.tiangong.earth',
  'https://pcr.tiangong.earth',
  'https://lcdn.tiangong.earth',
];
const forbiddenSiblingAliases = new Set([
  'https://docs.tiangong.earth/zh',
  'https://docs.tiangong.earth/zh/',
  'https://pcr.tiangong.earth/zh',
  'https://pcr.tiangong.earth/zh/',
  'https://prism.tiangong.earth/zh',
  'https://prism.tiangong.earth/zh/',
]);
let siblingError = null;
for (const homeFile of expectedHomes) {
  const html = fs.readFileSync(path.join(outRoot, homeFile), 'utf8');
  const hrefs = extract(html, /<a\b[^>]*\bhref=["']([^"']+)["'][^>]*>/gi);
  const origins = new Set(
    hrefs
      .map((href) => {
        try {
          return new URL(href, linkOrigin).origin;
        } catch {
          return null;
        }
      })
      .filter(Boolean),
  );
  for (const requiredOrigin of requiredSiblingOrigins) {
    if (!origins.has(requiredOrigin)) {
      siblingError ??= `${homeFile} is missing required static SSR sibling link to ${requiredOrigin}`;
    }
  }
}
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const relative = path.relative(outRoot, file).split(path.sep).join('/');
  for (const href of extract(html, /<a\b[^>]*\bhref=["']([^"']+)["'][^>]*>/gi)) {
    if (forbiddenSiblingAliases.has(href)) {
      siblingError ??= `${relative} links to non-canonical Chinese sibling alias ${href}`;
    }
  }
}
if (siblingError) errors.push(`sibling links: ${siblingError}`);
else passed.push(`${expectedHomes.length} locale homes expose all 5 canonical sibling links without /zh/ aliases`);

let linkCount = 0;
let imageCount = 0;
let fragmentCount = 0;
const anchorCache = new Map();
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const relative = path.relative(outRoot, file);
  const pageUrl = new URL(routeForHtml(file), linkOrigin);
  for (const href of extract(html, /<a\b[^>]*\bhref=["']([^"']+)["'][^>]*>/gi)) {
    let resolved;
    try {
      resolved = new URL(href, pageUrl);
    } catch {
      errors.push(`invalid link ${href} in ${relative}`);
      continue;
    }
    if (!internalOrigins.has(resolved.origin)) continue;
    linkCount += 1;
    if (/^\/(?:zh|en|de|fr)\/docs\/intro\/(?:integration|use-case)(?:\/|$)/.test(resolved.pathname)) {
      errors.push(`retired route shape ${resolved.pathname} from ${href} in ${relative}`);
      continue;
    }
    const target = resolveOutputFile(resolved.pathname);
    if (target.error) {
      errors.push(`broken internal link ${href} in ${relative}: ${target.error}`);
      continue;
    }
    if (resolved.hash.length <= 1 || !target.absolute.endsWith('.html')) continue;
    fragmentCount += 1;
    const fragment = decodeUrlComponent(resolved.hash.slice(1));
    if (fragment === null) {
      errors.push(`invalid fragment encoding ${href} in ${relative}`);
      continue;
    }
    let anchors = anchorCache.get(target.absolute);
    if (!anchors) {
      anchors = collectAnchors(fs.readFileSync(target.absolute, 'utf8'));
      anchorCache.set(target.absolute, anchors);
    }
    if (!anchors.has(fragment)) errors.push(`missing fragment #${fragment} from ${href} in ${relative}`);
  }
  for (const src of extract(html, /<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)) {
    let resolved;
    try {
      resolved = new URL(src, pageUrl);
    } catch {
      errors.push(`invalid image URL ${src} in ${relative}`);
      continue;
    }
    if (!internalOrigins.has(resolved.origin)) continue;
    imageCount += 1;
    const target = resolveOutputFile(resolved.pathname);
    if (target.error) errors.push(`missing image ${src} in ${relative}: ${target.error}`);
  }

  if (relative.includes(`${path.sep}schema-content${path.sep}`)) {
    const bytes = Buffer.byteLength(html);
    const buttons = (html.match(/<button\b/g) ?? []).length;
    const elements = (html.match(/<[a-z][^>]*>/gi) ?? []).length;
    if (bytes > 300_000) errors.push(`schema HTML budget exceeded: ${relative} = ${bytes} bytes`);
    if (buttons >= 500) errors.push(`schema button budget exceeded: ${relative} = ${buttons}`);
    if (elements >= 6_000) errors.push(`schema element budget exceeded: ${relative} = ${elements}`);
    if (/\boneOf\s+\d+\b/.test(html)) errors.push(`anonymous oneOf labels leaked into ${relative}`);
  }
}
passed.push(`${linkCount} internal link references resolve with browser URL semantics`);
passed.push(`${fragmentCount} internal fragments resolve to real anchors`);
passed.push(`${imageCount} rendered image references resolve`);
passed.push('schema HTML, element, button, and semantic-label budgets');

const mdxFiles = walk(docsRoot, (file) => file.endsWith('.mdx'));
const metaFiles = walk(docsRoot, (file) => /^meta(?:\.(?:en|de|fr))?\.json$/.test(path.basename(file)));
if (metaFiles.length === 0) {
  errors.push('no localized folder meta*.json files were found; navigation check would be vacuous');
}
let declaredNavigationPages = 0;
for (const file of metaFiles) {
  const relative = path.relative(root, file);
  const directory = path.dirname(file);
  const locale = path.basename(file).match(/^meta\.(en|de|fr)\.json$/)?.[1] ?? null;
  const meta = JSON.parse(fs.readFileSync(file, 'utf8'));
  const pages = Array.isArray(meta.pages) ? meta.pages.filter((entry) => typeof entry === 'string') : [];
  const declared = new Set(pages.filter((entry) => !/^(?:---|\.\.\.)/.test(entry)));
  for (const entry of declared) {
    declaredNavigationPages += 1;
    if (entry.includes('/')) errors.push(`folder meta entries must be relative child slugs: ${relative} -> ${entry}`);
    const pageFile = path.join(directory, `${entry}${locale ? `.${locale}` : ''}.mdx`);
    const childDirectory = path.join(directory, entry);
    if (!fs.existsSync(pageFile) && !fs.existsSync(childDirectory)) {
      errors.push(`folder meta entry has no matching localized page or directory: ${relative} -> ${entry}`);
    }
  }
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const match = locale
      ? entry.name.match(new RegExp(`^(.+)\\.${locale}\\.mdx$`))
      : entry.name.match(/^(.+)\.mdx$/);
    if (!match || (!locale && /\.(?:en|de|fr)$/.test(match[1]))) continue;
    if (match[1] !== 'index' && !declared.has(match[1])) {
      errors.push(`localized page is missing from folder meta navigation: ${relative} -> ${match[1]}`);
    }
  }
}
passed.push(`${declaredNavigationPages} localized folder-meta entries are relative and complete`);

const credentialSample = /(?:token|令牌|jeton|prüftoken|verification token)[^\n`]{0,32}[A-Za-z0-9+/=]{48,}/iu;
for (const file of mdxFiles) {
  const source = fs.readFileSync(file, 'utf8');
  const relative = path.relative(root, file);
  if (/<a(?:\s|>)/i.test(source)) errors.push(`raw <a> is forbidden in MDX (use Markdown links): ${relative}`);
  if (/<p(?:\s|>)/i.test(source)) errors.push(`raw <p> is forbidden in MDX (prevents nested paragraph hydration): ${relative}`);
  if (/https:\/\/github\.com\/user-attachments\//i.test(source)) {
    errors.push(`GitHub user-attachment media must be vendored for deterministic builds: ${relative}`);
  }
  for (const link of extractMdxDestinations(source)) {
    if (isPathRelative(link.value)) {
      errors.push(`relative internal Markdown link is forbidden; use a locale-absolute route: ${relative}:${link.line} -> ${link.value}`);
    }
  }
  if (credentialSample.test(source)) errors.push(`credential-shaped token example is forbidden in public MDX: ${relative}`);
}
passed.push(`${mdxFiles.length} MDX files pass hydration, locale-absolute-link, deterministic-media, and credential-sample guards`);

const schemaViewerPath = path.join(root, 'components', 'json-schema-viewer.tsx');
const schemaViewerSource = fs.readFileSync(schemaViewerPath, 'utf8');
for (const keyword of [
  'minLength', 'maxLength', 'uniqueItems', 'additionalProperties',
  "'if'", "'then'", "'else'", "'not'", "'propertyNames'",
]) {
  if (!schemaViewerSource.includes(keyword)) errors.push(`Schema Viewer omits governed keyword ${keyword}`);
}
passed.push('Schema Viewer source covers governed scalar and conditional keywords');

for (const marker of [
  'data-schema-taxonomy',
  'data-taxonomy-row',
  'data-taxonomy-id',
  'data-taxonomy-label',
  'schema-data-table',
  'not-prose',
]) {
  if (!schemaViewerSource.includes(marker)) errors.push(`Schema Viewer omits visual-test marker ${marker}`);
}
if (schemaViewerSource.includes('function TaxonomyNode')) {
  errors.push('Schema taxonomy regressed to recursively nested rows instead of the governed flat table');
}
passed.push('Schema Viewer retains flat-table and visual-test contracts');

const homeSource = fs.readFileSync(path.join(root, 'components', 'docs-home.tsx'), 'utf8');
const portalSource = fs.readFileSync(path.join(root, 'components', 'docs-portal.tsx'), 'utf8');
const brandSource = fs.readFileSync(path.join(root, 'components', 'site-brand.tsx'), 'utf8');
const metadataSource = fs.readFileSync(path.join(root, 'lib', 'metadata.ts'), 'utf8');
const identitySource = `${homeSource}\n${brandSource}\n${metadataSource}`;
if (!homeSource.includes('data-hero-signature="tidas-system-map"')) {
  errors.push('TIDAS homepage omits the governed system-map signature');
}
if (!homeSource.includes('data-primary-action')) {
  errors.push('TIDAS homepage omits primary-action visual-test markers');
}
if (!homeSource.includes("fumadocs-ui/components/card")) {
  errors.push('TIDAS task routes must use the shared Fumadocs Card primitives');
}
if (homeSource.includes('<main')) {
  errors.push('TIDAS homepage must not nest a second main landmark inside HomeLayout');
}
for (const retiredLabel of ['TIDAS Data Specification', 'TianGong Data Atlas', 'Data Contract']) {
  if (identitySource.includes(retiredLabel)) errors.push(`retired TIDAS identity remains in public UI source: ${retiredLabel}`);
}
if (!identitySource.includes('TianGong Data System')) errors.push('TianGong Data System identity is missing');
passed.push('TIDAS system identity, homepage signature, Fumadocs cards, and landmark composition are governed');

if (!portalSource.includes('data-docs-portal="tidas-system-hub"')) {
  errors.push('TIDAS documentation root omits the governed system-hub source marker');
}
if (!portalSource.includes('data-docs-portal-map="tidas-system-matrix"')) {
  errors.push('TIDAS documentation root omits the governed system-matrix source marker');
}
let docsPortalCount = 0;
for (const lang of ['zh', 'en', 'de', 'fr']) {
  const html = fs.readFileSync(path.join(outRoot, lang, 'docs', 'index.html'), 'utf8');
  if (!html.includes('data-docs-portal="tidas-system-hub"')) {
    errors.push(`${lang} docs root omits the TIDAS system-hub marker`);
    continue;
  }
  if (!html.includes('data-docs-portal-map="tidas-system-matrix"')) {
    errors.push(`${lang} docs root omits the TIDAS system-matrix marker`);
    continue;
  }
  docsPortalCount += 1;
}
if (docsPortalCount === 4) passed.push('four-locale TIDAS docs system hubs');

const globalCssSource = fs.readFileSync(path.join(root, 'app', 'global.css'), 'utf8');
if (/\b(?:linear|radial|conic|repeating-linear|repeating-radial)-gradient\s*\(/i.test(globalCssSource)) {
  errors.push('custom site CSS contains a prohibited decorative gradient');
}
if (/\bbox-shadow\s*:/i.test(globalCssSource)) {
  errors.push('custom site CSS contains a prohibited decorative box shadow');
}
passed.push('custom site CSS stays gradient- and shadow-free');

if (errors.length > 0) {
  console.error(`\n[verify-site] ${errors.length} FAILURES:`);
  for (const error of errors.slice(0, 80)) console.error(`  ✗ ${error}`);
  process.exit(1);
}

console.log(`\n[verify-site] ${passed.length} checks passed:`);
for (const item of passed) console.log(`  ✓ ${item}`);
console.log('\n[verify-site] ALL GREEN');
