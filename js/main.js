/**
 * main.js — site entry point.
 *
 * Responsibilities: floating header + mobile menu, language switching
 * (persisted, no reload), section reveals, scroll spy, and applying every
 * value from config.js to the DOM (payments, stores, stats, socials,
 * article metadata) with honest "coming soon" states for empty values.
 */

import SITE_CONFIG from './config.js';
import { applyI18n, dictionaries, LANGS } from './i18n.js';
import { initFlag } from './flag.js';

const STORAGE_KEY = 'kazemiom-lang';
const SOCIAL_LABELS = { instagram: 'Instagram', x: 'X', youtube: 'YouTube', telegram: 'Telegram' };

let currentLang = 'fa';

/* ------------------------------- helpers -------------------------------- */

function getStoredLang() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (LANGS.includes(value)) return value;
  } catch (e) { /* private mode */ }
  return 'fa';
}

function resolvePath(path) {
  return path.split('.').reduce((obj, key) => (obj == null ? undefined : obj[key]), SITE_CONFIG);
}

function setLang(lang) {
  if (!LANGS.includes(lang)) return;
  currentLang = lang;
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch (e) { /* private mode */ }
  applyI18n(lang);
}

/* --------------------------- config → the DOM --------------------------- */

function applyDynamic() {
  const dict = dictionaries[currentLang];

  /* Generic bindings: [data-config="path"] */
  document.querySelectorAll('[data-config]').forEach((el) => {
    const value = resolvePath(el.dataset.config);
    if (value) {
      if (el.tagName === 'A') {
        el.setAttribute('href', value);
        if (/^https?:/i.test(value)) {
          el.setAttribute('target', '_blank');
          el.setAttribute('rel', 'noopener noreferrer');
        }
      } else {
        // Language-neutral concrete value (address / e-mail / registration):
        // remove the translation hook so language switches can't overwrite it.
        el.textContent = value;
        el.removeAttribute('data-i18n');
        el.classList.remove('is-placeholder');
        if (el.hasAttribute('data-i18n-alt')) el.removeAttribute('data-i18n-alt');
      }
      return;
    }

    /* Empty placeholder → honest pending state */
    if (el.tagName === 'A') {
      el.classList.add('is-pending');
      el.setAttribute('aria-disabled', 'true');
      el.removeAttribute('href');
      const note = el.parentElement && el.parentElement.querySelector('[data-pending-note]');
      if (note) note.hidden = false;
    }
  });

  /* Contact e-mail becomes a real mailto link when configured */
  const emailEl = document.querySelector('[data-config="contactEmail"]');
  if (emailEl && SITE_CONFIG.contactEmail && emailEl.tagName !== 'A') {
    const link = document.createElement('a');
    link.href = `mailto:${SITE_CONFIG.contactEmail}`;
    link.textContent = SITE_CONFIG.contactEmail;
    link.className = 'contact__value';
    emailEl.replaceWith(link);
  }

  /* App-store buttons: show one shared pending note when links are missing */
  const storeBtns = document.querySelectorAll('.store-btn[data-config]');
  const missingStore = [...storeBtns].some((btn) => !resolvePath(btn.dataset.config));
  if (missingStore && storeBtns.length && !document.querySelector('[data-store-note]')) {
    const note = document.createElement('p');
    note.className = 'stats-note';
    note.dataset.storeNote = '';
    note.dataset.i18n = 'hardvpn.storePending';
    note.textContent = dict['hardvpn.storePending'];
    storeBtns[0].closest('.project__actions').insertAdjacentElement('afterend', note);
  }

  /* Verified analytics (kept as "—" until supplied) */
  document.querySelectorAll('[data-stat]').forEach((el) => {
    const value = SITE_CONFIG.projectStats && SITE_CONFIG.projectStats[el.dataset.stat];
    if (value) el.textContent = value;
  });

  /* Social channels */
  const socialList = document.getElementById('social-links');
  const socialPending = document.getElementById('social-pending');
  if (socialList) {
    const entries = Object.entries(SITE_CONFIG.social || {}).filter(([, url]) => url);
    entries.forEach(([key, url]) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = SOCIAL_LABELS[key] || key;
      li.appendChild(a);
      socialList.appendChild(li);
    });
    if (entries.length && socialPending) socialPending.hidden = true;
  }

  /* Editorial metadata: fills cards as soon as config entries exist */
  Object.entries(SITE_CONFIG.articles || {}).forEach(([id, article]) => {
    if (!article || !article.url) return;
    const meta = document.querySelector(`[data-article-meta="${id}"]`);
    const cta = document.querySelector(`[data-article-cta="${id}"]`);
    if (meta) {
      meta.replaceChildren();
      if (article.date) {
        const time = document.createElement('time');
        time.dateTime = article.date;
        time.textContent = article.date;
        meta.appendChild(time);
      }
      if (article.author) {
        const author = document.createElement('span');
        author.textContent = article.author;
        meta.appendChild(author);
      }
      if (article.source) {
        const src = document.createElement('span');
        if (article.sourceUrl) {
          const a = document.createElement('a');
          a.href = article.sourceUrl;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.textContent = article.source;
          src.appendChild(a);
        } else {
          src.textContent = article.source;
        }
        meta.appendChild(src);
      }
      if (meta.childNodes.length) meta.hidden = false;
    }
    if (cta) {
      const a = document.createElement('a');
      a.href = article.url;
      a.className = 'story__link';
      a.dataset.i18n = 'stories.readMore';
      a.textContent = dictionaries[currentLang]['stories.readMore'];
      cta.replaceWith(a);
    }
  });

  /* Copy-to-clipboard for configured wallet addresses */
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    const value = resolvePath(btn.dataset.copy);
    if (!value) return;
    btn.disabled = false;
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(value);
        btn.classList.add('copied');
        btn.setAttribute('aria-label', dictionaries[currentLang]['support.copied']);
        setTimeout(() => {
          btn.classList.remove('copied');
          btn.setAttribute('aria-label', dictionaries[currentLang]['support.copy']);
        }, 1600);
      } catch (e) {
        /* clipboard unavailable — the address stays visible and selectable */
      }
    });
  });

  /* Copyright year */
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
}

/* ------------------------------ header / nav ---------------------------- */

function initHeader() {
  const header = document.getElementById('site-header');
  const toggle = document.getElementById('nav-toggle');
  const menu = document.getElementById('mobile-menu');
  if (!header || !toggle || !menu) return;
  if (header.dataset.bound === 'true') return; // re-init safe (tests / hot reload)
  header.dataset.bound = 'true';

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      header.classList.toggle('is-floating', window.scrollY > 24);
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setMenu = (open) => {
    header.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(() => menu.classList.add('is-open'));
      document.body.style.overflow = 'hidden';
    } else {
      menu.classList.remove('is-open');
      document.body.style.overflow = '';
      const finish = () => {
        if (!header.classList.contains('menu-open')) menu.hidden = true;
      };
      menu.addEventListener('transitionend', finish, { once: true });
      setTimeout(finish, 450); // safety for reduced-motion / no transition
    }
  };

  toggle.addEventListener('click', () => {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });

  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) setMenu(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      toggle.focus();
    }
  });

  document.addEventListener('click', (e) => {
    if (
      toggle.getAttribute('aria-expanded') === 'true' &&
      !e.target.closest('#site-header')
    ) {
      setMenu(false);
    }
  });

  window.addEventListener(
    'resize',
    () => {
      if (window.innerWidth > 1080 && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
      }
    },
    { passive: true }
  );

  /* Language buttons (header + mobile menu stay in sync) */
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => setLang(btn.dataset.lang));
  });
}

/* ----------------------------- reveals / spy ---------------------------- */

function initReveal() {
  const items = document.querySelectorAll('[data-reveal]');
  if (!items.length) return;

  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
  );
  items.forEach((el) => io.observe(el));
}

function initScrollSpy() {
  if (!('IntersectionObserver' in window)) return;
  const links = [...document.querySelectorAll('.nav-link')];
  const sections = links
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);
  if (!sections.length) return;

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => {
          const active = link.getAttribute('href') === `#${entry.target.id}`;
          if (active) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      });
    },
    { rootMargin: '-40% 0px -55% 0px' }
  );
  sections.forEach((section) => io.observe(section));
}

/* --------------------------------- init --------------------------------- */

export function initSite() {
  currentLang = getStoredLang();
  applyI18n(currentLang);
  applyDynamic();
  initHeader(); // idempotent: listeners are bound only once
  initReveal();
  initScrollSpy();

  const poster = document.getElementById('hero-poster');
  const canvas = document.getElementById('flag-canvas');
  if (canvas && poster) {
    // Defer the WebGL setup until after first paint so the LCP poster wins.
    const start = () => initFlag(canvas, poster);
    if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 1200 });
    else setTimeout(start, 200);
  }
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSite, { once: true });
  } else {
    initSite();
  }
}
