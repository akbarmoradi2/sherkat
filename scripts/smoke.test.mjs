/**
 * smoke.test.mjs — DOM-level behaviour tests with jsdom.
 *
 * Verifies: default Persian render, full English switch (dir/lang/text/title),
 * language persistence, floating-header class, mobile menu aria state,
 * pending states for empty config values, and the WebGL-less flag fallback.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

let passed = 0;
let failed = 0;
function assert(condition, label) {
  if (condition) {
    passed += 1;
    console.log(`  ✓ ${label}`);
  } else {
    failed += 1;
    console.error(`  ✗ ${label}`);
  }
}

function createDom() {
  const dom = new JSDOM(html, {
    url: 'https://kazemiom.com/',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  // jsdom has no WebGL — exercise the site's documented fallback path.
  w.HTMLCanvasElement.prototype.getContext = () => null;
  if (!w.matchMedia) {
    w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  }
  return dom;
}

function installGlobals(dom) {
  global.window = dom.window;
  global.document = dom.window.document;
  global.localStorage = dom.window.localStorage;
  try {
    global.navigator = dom.window.navigator;
  } catch (e) {
    Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
  }
  global.requestAnimationFrame = dom.window.requestAnimationFrame.bind(dom.window);
  global.cancelAnimationFrame = dom.window.cancelAnimationFrame.bind(dom.window);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ------------------------------------------------------------------ */
console.log('\n[1] Default render (Persian, RTL)');
const dom = createDom();
installGlobals(dom);
await sleep(30); // let JSDOM finish loading
const mod = await import('../js/main.js');
await sleep(60);

const doc = dom.window.document;
assert(doc.documentElement.lang === 'fa', 'html lang defaults to fa');
assert(doc.documentElement.dir === 'rtl', 'html dir defaults to rtl');
assert(
  doc.querySelector('.hero__slogan').textContent === 'متحدیم برای ایرانی آزاد',
  'hero slogan renders in Persian'
);
assert(doc.querySelectorAll('[data-i18n]').length > 60, 'translation hooks present in markup');
assert(
  [...doc.querySelectorAll('[data-i18n]')].every((el) => el.textContent.trim().length > 0),
  'every translated element has non-empty text'
);

/* ------------------------------------------------------------------ */
console.log('\n[1b] Flag fallback without WebGL (poster preserved)');
await sleep(320); // flag init is deferred (requestIdleCallback/timeout)
assert(doc.getElementById('flag-canvas').dataset.flagState === 'fallback', 'flag falls back to poster without WebGL');
assert(!doc.getElementById('hero-poster').classList.contains('is-hidden'), 'poster stays visible on fallback');

/* ------------------------------------------------------------------ */
console.log('\n[2] Config placeholders → honest pending states');
const paypal = doc.querySelector('[data-config="paypalUrl"]');
assert(paypal.classList.contains('is-pending'), 'PayPal button marked pending when url empty');
assert(paypal.getAttribute('aria-disabled') === 'true', 'PayPal button aria-disabled');
assert(!paypal.hasAttribute('href'), 'PayPal button has no fabricated href');
const pendingNote = doc.querySelector('[data-pending-note]');
assert(pendingNote && !pendingNote.hidden, 'payment pending note is shown');
assert([...doc.querySelectorAll('.store-btn')].every((b) => b.classList.contains('is-pending')), 'store buttons pending');
assert([...doc.querySelectorAll('[data-stat]')].every((s) => s.textContent === '—'), 'stats show — placeholders');
assert(doc.getElementById('social-pending') && !doc.getElementById('social-pending').hidden, 'social pending note visible');
assert(doc.getElementById('social-links').children.length === 0, 'no fabricated social links');
assert([...doc.querySelectorAll('.coin__copy')].every((b) => b.disabled), 'copy buttons disabled without addresses');
assert(doc.querySelector('[data-config="contactEmail"]').classList.contains('is-placeholder'), 'contact email placeholder styled');
const storeNote = [...doc.querySelectorAll('.stats-note')].some((n) => n.dataset.i18n === 'hardvpn.storePending');
assert(storeNote, 'app-store pending note inserted');

/* ------------------------------------------------------------------ */
console.log('\n[3] Language switch → English (no reload)');
const enBtn = doc.querySelector('.header-actions .lang-btn[data-lang="en"]');
enBtn.click();
await sleep(30);

assert(doc.documentElement.lang === 'en', 'html lang becomes en');
assert(doc.documentElement.dir === 'ltr', 'html dir becomes ltr');
assert(
  doc.querySelector('.hero__slogan').textContent === 'United for a Free Iran',
  'hero slogan switches to English'
);
assert(doc.title === 'Kazemiom | United for a Free Iran', 'document title switches to English');
assert(dom.window.localStorage.getItem('kazemiom-lang') === 'en', 'language persisted to localStorage');
assert(
  [...doc.querySelectorAll('.lang-btn[data-lang="en"]')].every((b) => b.getAttribute('aria-pressed') === 'true'),
  'all EN toggles report aria-pressed=true'
);
assert(
  [...doc.querySelectorAll('.lang-btn[data-lang="fa"]')].every((b) => b.getAttribute('aria-pressed') === 'false'),
  'all FA toggles report aria-pressed=false'
);
assert(
  [...doc.querySelectorAll('[data-i18n]')].every((el) => el.textContent.trim().length > 0),
  'English pass leaves no empty elements'
);
assert(
  doc.querySelector('[data-config="contactEmail"]').textContent.includes('coming soon'),
  'config placeholders keep their localized text after switch'
);

/* switch back to Persian */
doc.querySelector('.header-actions .lang-btn[data-lang="fa"]').click();
await sleep(20);
assert(doc.documentElement.dir === 'rtl', 'switching back restores RTL');

/* ------------------------------------------------------------------ */
console.log('\n[4] Language persistence across re-init (page reload)');
dom.window.localStorage.setItem('kazemiom-lang', 'en');
mod.initSite();
await sleep(30);
assert(doc.documentElement.lang === 'en', 'stored language applied on load');

/* ------------------------------------------------------------------ */
console.log('\n[5] Header + mobile menu');
dom.window.localStorage.setItem('kazemiom-lang', 'fa');
mod.initSite();
const header = doc.getElementById('site-header');
assert(!header.classList.contains('is-floating'), 'header starts non-floating');
Object.defineProperty(dom.window, 'scrollY', { value: 120, configurable: true });
dom.window.dispatchEvent(new dom.window.Event('scroll'));
await sleep(40);
assert(header.classList.contains('is-floating'), 'header gains floating state on scroll');

const toggle = doc.getElementById('nav-toggle');
const menu = doc.getElementById('mobile-menu');
assert(toggle.getAttribute('aria-expanded') === 'false', 'menu starts collapsed');
toggle.click();
await sleep(40);
assert(toggle.getAttribute('aria-expanded') === 'true', 'menu opens with aria-expanded=true');
assert(!menu.hidden && menu.classList.contains('is-open'), 'menu panel visible');
doc.dispatchEvent(
  new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
);
await sleep(500);
assert(toggle.getAttribute('aria-expanded') === 'false', 'Escape closes the menu');
assert(menu.hidden, 'menu hidden again after close');

/* ------------------------------------------------------------------ */
console.log('\n[6] Anchor navigation targets exist');
for (const link of doc.querySelectorAll('a[href^="#"]')) {
  const id = link.getAttribute('href').slice(1);
  assert(!!doc.getElementById(id), `anchor target #${id} exists`);
}

/* ------------------------------------------------------------------ */
console.log(`\nsmoke tests: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
