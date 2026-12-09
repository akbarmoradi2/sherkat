/**
 * tests/visual.mjs — real-browser test suite (puppeteer-core).
 *
 * Covers: responsive widths (375–1920) in both languages, horizontal
 * overflow, console/page errors, floating pill navigation, WebGL flag
 * activation, language persistence, mobile menu, and both legal pages.
 *
 * Usage:  CHROME_PATH=/path/to/chrome node tests/visual.mjs [baseUrl]
 * Screenshots land in tests/artifacts/ (git-ignored).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const artifacts = path.join(here, 'artifacts');
fs.mkdirSync(artifacts, { recursive: true });

const BASE = process.argv[2] || 'http://localhost:8080';
const WIDTHS = [375, 390, 430, 768, 1024, 1440, 1920];

let passed = 0;
let failed = 0;
const failures = [];
function assert(condition, label) {
  if (condition) {
    passed += 1;
    console.log(`  ✓ ${label}`);
  } else {
    failed += 1;
    failures.push(label);
    console.error(`  ✗ ${label}`);
  }
}

async function resolveChrome() {
  if (process.env.CHROME_PATH) return { exec: process.env.CHROME_PATH, args: [] };
  try {
    const { default: chromium } = await import('@sparticuz/chromium');
    return { exec: await chromium.executablePath(), args: chromium.args };
  } catch (e) {
    throw new Error('No Chrome found. Set CHROME_PATH to a Chrome/Chromium binary.');
  }
}

const { exec, args: baseArgs } = await resolveChrome();
const puppeteer = await import('puppeteer-core');

const browser = await puppeteer.launch({
  executablePath: exec,
  headless: 'shell',
  args: [
    ...baseArgs,
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--enable-unsafe-swiftshader', // software WebGL for the flag
    '--hide-scrollbars',
    '--mute-audio',
  ],
});

const consoleErrors = [];
async function newPage(width, height = 900) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(`[${width}px] console: ${msg.text()}`);
  });
  page.on('pageerror', (err) => consoleErrors.push(`[${width}px] pageerror: ${err.message}`));
  return page;
}

const shot = (page, name, fullPage = false) =>
  page.screenshot({ path: path.join(artifacts, `${name}.png`), fullPage });

/** Navigate and let first paint + font/flag init settle before interacting. */
async function gotoAndSettle(page, url) {
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 45000 });
  await new Promise((r) => setTimeout(r, 650));
}

async function overflowOf(page) {
  return page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
}

/** Force reveals + wait until every image is fetched and decoded. */
async function revealAllAndDecode(page) {
  await page.evaluate(async () => {
    document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-visible'));
    document.querySelectorAll('img').forEach((img) => {
      img.loading = 'eager';
    });
    await Promise.all(
      [...document.images].map((img) => (img.complete && img.naturalWidth ? Promise.resolve() : img.decode().catch(() => {})))
    );
    await new Promise((r) => setTimeout(r, 700));
  });
}

/* ------------------------------------------------------------------ */
console.log('\n[1] Responsive matrix — Persian (default)');
for (const w of WIDTHS) {
  const page = await newPage(w, w < 700 ? 844 : 950);
  await gotoAndSettle(page, BASE + '/');
  const { scroll, client } = await overflowOf(page);
  assert(scroll <= client + 1, `${w}px — no horizontal overflow (${scroll} ≤ ${client})`);
  assert(
    (await page.evaluate(() => document.documentElement.dir)) === 'rtl',
    `${w}px — RTL direction`
  );
  await shot(page, `fa-${w}`);
  await page.close();
}

/* ------------------------------------------------------------------ */
console.log('\n[2] English at key widths');
for (const w of [390, 1440]) {
  const page = await newPage(w, w < 700 ? 844 : 950);
  await gotoAndSettle(page, BASE + '/');
  if (w < 480) {
    // the compact header hides its own toggle below 480px — use the menu
    await page.click('#nav-toggle');
    await new Promise((r) => setTimeout(r, 350));
    await page.click('#mobile-menu .lang-btn[data-lang="en"]');
  } else {
    await page.click('.header-actions .lang-btn[data-lang="en"]');
  }
  await new Promise((r) => setTimeout(r, 400));
  const { scroll, client } = await overflowOf(page);
  assert(scroll <= client + 1, `${w}px EN — no horizontal overflow`);
  assert(
    (await page.evaluate(() => document.documentElement.dir)) === 'ltr',
    `${w}px EN — LTR direction`
  );
  assert(
    (await page.evaluate(() => document.querySelector('.hero__slogan').textContent)) ===
      'United for a Free Iran',
    `${w}px EN — slogan translated`
  );
  await shot(page, `en-${w}`);
  await page.close();
}

/* ------------------------------------------------------------------ */
console.log('\n[3] WebGL flag activation (1440px)');
{
  const page = await newPage(1440, 950);
  await gotoAndSettle(page, BASE + '/');
  await page.waitForFunction(
    () => {
      const c = document.getElementById('flag-canvas');
      return c && (c.dataset.flagState === 'running' || c.dataset.flagState === 'fallback');
    },
    { timeout: 8000 }
  ).catch(() => {});
  const state = await page.evaluate(() => document.getElementById('flag-canvas').dataset.flagState);
  assert(state === 'running', `flag canvas running (state=${state})`);
  const ready = await page.evaluate(() =>
    document.getElementById('flag-canvas').classList.contains('is-ready')
  );
  assert(ready, 'flag canvas handed over from poster (is-ready)');
  await new Promise((r) => setTimeout(r, 900));
  await shot(page, 'flag-running');
  await page.close();
}

/* ------------------------------------------------------------------ */
console.log('\n[4] Floating pill navigation (1440px)');
{
  const page = await newPage(1440, 950);
  await gotoAndSettle(page, BASE + '/');
  await page.evaluate(() => window.scrollTo({ top: 0 }));
  await new Promise((r) => setTimeout(r, 300));
  const before = await page.evaluate(() => {
    const bar = document.getElementById('header-bar');
    return {
      floating: document.getElementById('site-header').classList.contains('is-floating'),
      bg: getComputedStyle(bar).backgroundColor,
      radius: getComputedStyle(bar).borderRadius,
    };
  });
  assert(!before.floating, 'header starts in normal (non-floating) state');

  await page.evaluate(() => window.scrollTo({ top: 700 }));
  await new Promise((r) => setTimeout(r, 900));
  const after = await page.evaluate(() => {
    const bar = document.getElementById('header-bar');
    const r = bar.getBoundingClientRect();
    return {
      floating: document.getElementById('site-header').classList.contains('is-floating'),
      bg: getComputedStyle(bar).backgroundColor,
      radius: parseFloat(getComputedStyle(bar).borderRadius),
      shadow: getComputedStyle(bar).boxShadow,
      centerX: r.left + r.width / 2,
      headerRect: (() => {
        const h = document.getElementById('site-header').getBoundingClientRect();
        return h.left + h.width / 2;
      })(),
      width: r.width,
      blur: getComputedStyle(bar).backdropFilter || getComputedStyle(bar).webkitBackdropFilter,
    };
  });
  assert(after.floating, 'header gains .is-floating after scroll');
  assert(
    Math.abs(after.centerX - after.headerRect) < 2,
    `pill is horizontally centered in the header (${after.centerX.toFixed(1)} vs ${after.headerRect.toFixed(1)})`
  );
  assert(after.width < 1200, `pill narrows on scroll (${Math.round(after.width)}px)`);
  assert(/rgba?\(255,\s*255,\s*255/.test(after.bg), `pill has white translucent bg (${after.bg})`);
  assert(after.radius > 200, `pill has rounded corners (${after.radius}px)`);
  assert(after.shadow !== 'none', 'pill has an elegant shadow');
  assert(/blur/.test(after.blur), `pill uses backdrop blur (${after.blur})`);
  await shot(page, 'floating-nav');
  await page.close();
}

/* ------------------------------------------------------------------ */
console.log('\n[5] Language switch persistence (reload)');
{
  const page = await newPage(1440, 950);
  await gotoAndSettle(page, BASE + '/');
  await page.click('.header-actions .lang-btn[data-lang="en"]');
  await new Promise((r) => setTimeout(r, 250));
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 650));
  await new Promise((r) => setTimeout(r, 350));
  assert(
    (await page.evaluate(() => document.documentElement.lang)) === 'en',
    'EN survives a full page reload'
  );
  const consoleAfter = consoleErrors.length;
  await page.click('.header-actions .lang-btn[data-lang="fa"]');
  await new Promise((r) => setTimeout(r, 250));
  assert(
    (await page.evaluate(() => document.documentElement.lang)) === 'fa',
    'switch back to FA works after reload'
  );
  assert(consoleErrors.length === consoleAfter, 'no console errors during language switches');
  await page.close();
}

/* ------------------------------------------------------------------ */
console.log('\n[6] Internal navigation');
{
  const page = await newPage(1440, 950);
  await gotoAndSettle(page, BASE + '/');
  await page.evaluate(() => document.querySelector('.nav-link[href="#projects"]').click());
  await new Promise((r) => setTimeout(r, 1400));
  const y = await page.evaluate(() => window.scrollY);
  assert(y > 500, `anchor click scrolls the page (scrollY=${y})`);
  const inView = await page.evaluate(() => {
    const r = document.getElementById('projects').getBoundingClientRect();
    return r.top < window.innerHeight && r.bottom > 0;
  });
  assert(inView, 'projects section is in view after navigation');
  await page.close();
}

/* ------------------------------------------------------------------ */
console.log('\n[7] Mobile menu (390px)');
{
  const page = await newPage(390, 844);
  await gotoAndSettle(page, BASE + '/');
  await page.click('#nav-toggle');
  await new Promise((r) => setTimeout(r, 500));
  const open = await page.evaluate(() => ({
    expanded: document.getElementById('nav-toggle').getAttribute('aria-expanded'),
    visible: !document.getElementById('mobile-menu').hidden,
    links: document.querySelectorAll('#mobile-menu .mobile-menu__link').length,
  }));
  assert(open.expanded === 'true' && open.visible, 'mobile menu opens');
  assert(open.links === 5, 'mobile menu lists all 5 sections');
  await shot(page, 'mobile-menu');
  await page.evaluate(() => document.querySelector('#mobile-menu a[href="#support"]').click());
  await new Promise((r) => setTimeout(r, 1200));
  const closed = await page.evaluate(() =>
    document.getElementById('nav-toggle').getAttribute('aria-expanded')
  );
  assert(closed === 'false', 'menu closes after choosing a link');
  await shot(page, 'mobile-support');
  await page.close();
}

/* ------------------------------------------------------------------ */
console.log('\n[8] Full-page captures + legal pages');
{
  const page = await newPage(1440, 950);
  await gotoAndSettle(page, BASE + '/');
  await revealAllAndDecode(page);
  await shot(page, 'full-fa-1440', true);
  await page.close();

  const page2 = await newPage(1440, 950);
  await gotoAndSettle(page2, BASE + '/');
  await page2.click('.header-actions .lang-btn[data-lang="en"]');
  await revealAllAndDecode(page2);
  await shot(page2, 'full-en-1440', true);
  await page2.close();

  const page3 = await newPage(390, 844);
  await gotoAndSettle(page3, BASE + '/');
  await revealAllAndDecode(page3);
  await shot(page3, 'full-fa-390', true);
  await page3.close();

  for (const file of ['privacy.html', 'terms.html']) {
    const p = await newPage(1440, 950);
    await p.goto(`${BASE}/${file}`, { waitUntil: 'networkidle0', timeout: 45000 });
    await new Promise((r) => setTimeout(r, 400));
    const h1 = await p.evaluate(() => document.querySelector('h1')?.textContent.trim());
    assert(h1 && h1.length > 3, `${file} renders its h1 ("${h1}")`);
    const { scroll, client } = await overflowOf(p);
    assert(scroll <= client + 1, `${file} — no horizontal overflow`);
    await shot(p, file.replace('.html', ''));
    await p.close();
  }
}

/* ------------------------------------------------------------------ */
console.log('\n[9] Console / page errors');
assert(consoleErrors.length === 0, `no console or page errors (${consoleErrors.length})`);
consoleErrors.slice(0, 12).forEach((e) => console.error('   ', e));

await browser.close();

console.log(`\nvisual tests: ${passed} passed, ${failed} failed`);
console.log(`screenshots: tests/artifacts/`);
if (failed) process.exit(1);
