/**
 * validate.mjs — static validation for the whole site.
 *
 * Checks (fails the process on any error):
 *  1. HTML structure via html-validate (semantic/a11y rules).
 *  2. i18n completeness: every key used in any page exists in BOTH
 *     dictionaries, and no dictionary key is unused.
 *  3. Internal links: every anchor target exists (same page or index.html).
 *  4. Assets: every local href/src resolves to a real file.
 *  5. Images carry alt text; new-tab links carry rel="noopener".
 *  6. One h1 per page; no skipped heading levels inside <main>.
 *  7. Config bindings ([data-config]) resolve to real config paths.
 *  8. SEO essentials: title, meta description, canonical, og:image.
 *  9. Reports which config placeholders are still empty (informational).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pages = ['index.html', 'privacy.html', 'terms.html'];
const errors = [];
const warnings = [];
const info = [];

const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

/* ------------------------------------------------------------------ */
/* 1. html-validate                                                     */
/* ------------------------------------------------------------------ */
const { HtmlValidate } = await import('html-validate');
const validator = new HtmlValidate({
  elements: ['html5'],
  extends: ['html-validate:recommended'],
  rules: {
    // stylistic / opinionated rules that don't affect correctness here
    'void-style': 'off',
    'no-inline-style': 'off',
    'require-sri': 'off',
    'strict-loader': 'off',
    // our buttons inside forms-free context & deliberate aria usage
    'no-redundant-roles': 'off',
    'wcag/h37': 'off', // we assert alt attributes ourselves below
  },
});

for (const page of pages) {
  const report = await validator.validateString(read(page), page);
  if (!report.valid) {
    report.results.forEach((r) =>
      r.messages.forEach((m) =>
        errors.push(`${page}:${m.line} [html-validate] ${m.message}`)
      )
    );
  }
}

/* ------------------------------------------------------------------ */
/* 2. i18n completeness                                                 */
/* ------------------------------------------------------------------ */
const { dictionaries } = await import('../js/i18n.js');
const { default: SITE_CONFIG } = await import('../js/config.js');
const fa = dictionaries.fa;
const en = dictionaries.en;

const keyPattern = /data-(?:i18n|i18n-alt|i18n-aria)="([^"]+)"/g;
const docAttrPattern = /data-doc-(?:title|desc)="([^"]+)"/g;
const usedKeys = new Set();

for (const page of pages) {
  const html = read(page);
  for (const m of html.matchAll(keyPattern)) usedKeys.add(m[1]);
  for (const m of html.matchAll(docAttrPattern)) usedKeys.add(m[1]);
}
// keys applied programmatically from JS
['stories.readMore', 'hardvpn.storePending', 'support.copy', 'support.copied',
 'meta.title', 'meta.desc'].forEach((k) => usedKeys.add(k));

for (const key of usedKeys) {
  if (!(key in fa)) errors.push(`i18n: key "${key}" missing in fa`);
  if (!(key in en)) errors.push(`i18n: key "${key}" missing in en`);
}
for (const key of Object.keys(fa)) {
  if (!usedKeys.has(key)) warnings.push(`i18n: fa key "${key}" is defined but never used`);
}
for (const key of Object.keys(en)) {
  if (!usedKeys.has(key)) warnings.push(`i18n: en key "${key}" is defined but never used`);
  if (!(key in fa)) errors.push(`i18n: en key "${key}" missing in fa`);
}
if (Object.keys(fa).length !== Object.keys(en).length) {
  errors.push(
    `i18n: dictionary size mismatch (fa=${Object.keys(fa).length}, en=${Object.keys(en).length})`
  );
}

/* ------------------------------------------------------------------ */
/* 3+4. Links & assets                                                  */
/* ------------------------------------------------------------------ */
const externalLinks = new Set();

function collectIds(html) {
  const ids = new Set();
  for (const m of html.matchAll(/\sid="([^"]+)"/g)) ids.add(m[1]);
  return ids;
}

const idsByPage = Object.fromEntries(pages.map((p) => [p, collectIds(read(p))]));

for (const page of pages) {
  const html = read(page);

  for (const m of html.matchAll(/href="([^"]+)"/g)) {
    const href = m[1];
    if (href.startsWith('#')) {
      const id = href.slice(1);
      if (!id) errors.push(`${page}: empty fragment href="#"`);
      else if (!idsByPage[page].has(id)) errors.push(`${page}: fragment #${id} has no target`);
    } else if (/^(https?:)?\/\//.test(href)) {
      if (href.startsWith('http://') && !href.startsWith('http://kazemiom.com')) {
        warnings.push(`${page}: insecure external link ${href}`);
      }
      externalLinks.add(href.split('#')[0]);
    } else if (href.startsWith('mailto:')) {
      // allowed
    } else {
      const [file, frag] = href.split('#');
      const target = path.join(root, file);
      if (!fs.existsSync(target)) {
        errors.push(`${page}: local link "${href}" — file not found`);
      } else if (frag && file.endsWith('.html') && !idsByPage[file]?.has(frag)) {
        errors.push(`${page}: link "${href}" — fragment not found in ${file}`);
      }
    }
  }

  for (const m of html.matchAll(/\ssrc="([^"]+)"/g)) {
    const src = m[1];
    if (/^(https?:)?\/\//.test(src)) continue;
    if (!fs.existsSync(path.join(root, src.split('?')[0]))) {
      errors.push(`${page}: asset "${src}" not found`);
    }
  }
  for (const m of html.matchAll(/srcset="([^"]+)"/g)) {
    for (const part of m[1].split(',')) {
      const url = part.trim().split(/\s+/)[0];
      if (url && !fs.existsSync(path.join(root, url))) {
        errors.push(`${page}: srcset asset "${url}" not found`);
      }
    }
  }
}

/* ------------------------------------------------------------------ */
/* 5. alt text / rel=noopener                                          */
/* ------------------------------------------------------------------ */
for (const page of pages) {
  const html = read(page);
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\salt="/.test(m[0])) errors.push(`${page}: <img> without alt: ${m[0].slice(0, 90)}`);
  }
  for (const m of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) {
    if (!/rel="[^"]*noopener/.test(m[0])) {
      errors.push(`${page}: target="_blank" without rel=noopener: ${m[0].slice(0, 90)}`);
    }
  }
}

/* ------------------------------------------------------------------ */
/* 6. headings                                                          */
/* ------------------------------------------------------------------ */
for (const page of pages) {
  const html = read(page);
  const h1s = html.match(/<h1\b/g) || [];
  if (h1s.length !== 1) errors.push(`${page}: expected exactly one <h1>, found ${h1s.length}`);

  const main = html.match(/<main[\s\S]*?<\/main>/)?.[0] || '';
  const levels = [...main.matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]));
  let prev = 0;
  for (const level of levels) {
    if (prev && level > prev + 1) {
      errors.push(`${page}: heading level jumps h${prev} -> h${level}`);
    }
    prev = level;
  }
}

/* ------------------------------------------------------------------ */
/* 7. config bindings                                                   */
/* ------------------------------------------------------------------ */
function resolveConfig(p) {
  return p.split('.').reduce((o, k) => (o == null ? undefined : o[k]), SITE_CONFIG);
}

for (const page of pages) {
  const html = read(page);
  for (const m of html.matchAll(/data-config="([^"]+)"/g)) {
    const value = resolveConfig(m[1]);
    if (value === undefined) errors.push(`${page}: data-config "${m[1]}" does not exist in config.js`);
  }
  for (const m of html.matchAll(/data-copy="([^"]+)"/g)) {
    if (resolveConfig(m[1]) === undefined) errors.push(`${page}: data-copy "${m[1]}" not in config.js`);
  }
}

/* ------------------------------------------------------------------ */
/* 8. SEO essentials                                                    */
/* ------------------------------------------------------------------ */
for (const page of pages) {
  const html = read(page);
  if (!/<title>[^<]+<\/title>/.test(html)) errors.push(`${page}: missing <title>`);
  if (!/<meta name="description" content="[^"]{50,}"/.test(html)) {
    errors.push(`${page}: missing or too-short meta description`);
  }
  if (!/<link rel="canonical" href="https:\/\/kazemiom\.com\//.test(html)) {
    errors.push(`${page}: missing canonical URL`);
  }
  if (page === 'index.html' && !/property="og:image"/.test(html)) {
    errors.push(`${page}: missing og:image`);
  }
}

for (const file of ['robots.txt', 'sitemap.xml', 'CREDITS.md', 'assets/img/og-image.jpg']) {
  if (!fs.existsSync(path.join(root, file))) errors.push(`missing required file: ${file}`);
}

/* ------------------------------------------------------------------ */
/* 9. placeholder report (informational)                                */
/* ------------------------------------------------------------------ */
function walk(obj, prefix = '') {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object') walk(v, key);
    else if (v === '') info.push(`placeholder: ${key}`);
  }
}
walk(SITE_CONFIG);
if (!SITE_CONFIG.articles || !Object.keys(SITE_CONFIG.articles).length) {
  info.push('placeholder: articles');
}

/* ------------------------------------------------------------------ */
/* report                                                               */
/* ------------------------------------------------------------------ */
console.log('\n── External links used ──');
[...externalLinks].forEach((l) => console.log('  •', l));

if (info.length) {
  console.log('\n── Config placeholders still empty ──');
  info.forEach((i) => console.log('  •', i));
}
if (warnings.length) {
  console.log('\n── Warnings ──');
  warnings.forEach((w) => console.log('  !', w));
}

if (errors.length) {
  console.error(`\n✗ VALIDATION FAILED — ${errors.length} error(s):`);
  errors.forEach((e) => console.error('  ✗', e));
  process.exit(1);
}

console.log(
  `\n✓ Validation passed — ${pages.length} pages, ${usedKeys.size} i18n keys × 2 languages, ` +
    `${externalLinks.size} external link(s).`
);
