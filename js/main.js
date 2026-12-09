/* =========================================================================
   KAZEMIOM — main.js
   Language switching (Persian default / English), floating navigation,
   mobile menu, reveal animations and config-driven content rendering.
   ========================================================================= */
(function () {
  "use strict";

  var CFG = window.KAZEMIOM_CONFIG || {};
  var I18N = window.KAZEMIOM_I18N || {};
  var lang = document.documentElement.getAttribute("data-lang") === "en" ? "en" : "fa";
  var reduceMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------------- i18n */
  function t(key) {
    var d = I18N[lang] || I18N.fa || {};
    if (d[key] != null) return d[key];
    if (I18N.fa && I18N.fa[key] != null) return I18N.fa[key];
    return key;
  }

  function applyLanguage() {
    var root = document.documentElement;
    root.lang = lang;
    root.dir = lang === "en" ? "ltr" : "rtl";
    root.setAttribute("data-lang", lang);

    var titleEl = document.querySelector('meta[property="og:title"]');
    if (titleEl) titleEl.content = t("meta.title");
    var descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.content = t("meta.description");
    var ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.content = t("meta.description");
    document.title = t("meta.title");

    var nodes = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < nodes.length; i++) {
      var key = nodes[i].getAttribute("data-i18n");
      var val = t(key);
      if (val != null) nodes[i].innerHTML = val;
    }

    var attrNodes = document.querySelectorAll("[data-i18n-attr]");
    for (var j = 0; j < attrNodes.length; j++) {
      var spec = attrNodes[j].getAttribute("data-i18n-attr") || "";
      spec.split(";").forEach(function (pair) {
        if (!pair) return;
        var idx = pair.indexOf(":");
        if (idx < 0) return;
        var attr = pair.slice(0, idx).trim();
        var k = pair.slice(idx + 1).trim();
        var v = t(k);
        if (attr && v && v !== k) attrNodes[j].setAttribute(attr, v);
      });
    }

    var langBtns = document.querySelectorAll("[data-set-lang]");
    for (var b = 0; b < langBtns.length; b++) {
      var active = langBtns[b].getAttribute("data-set-lang") === lang;
      langBtns[b].classList.toggle("is-active", active);
      langBtns[b].setAttribute("aria-pressed", active ? "true" : "false");
    }

    try { localStorage.setItem("kazemiom-lang", lang); } catch (e) {}

    renderDynamic();
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ------------------------------------------------- config-driven parts */
  var ICONS = {
    location: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-5.6-7-11a7 7 0 1 1 14 0c0 5.4-7 11-7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>',
    email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3.5h3l1.5 4.5-2 1.5a13 13 0 0 0 5.5 5.5l1.5-2 4.5 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7 2 2 0 0 1 6.5 3.5z"/></svg>',
    web: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.4 4.5 6.4 4.5 9S15 17.6 12 21c-3-3.4-4.5-6.4-4.5-9S9 6.4 12 3z"/></svg>',
    social: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2.6"/><circle cx="17.5" cy="6.5" r="2.6"/><circle cx="17.5" cy="17.5" r="2.6"/><path d="M8.4 10.8 15.2 7.7M8.4 13.2l6.8 3.1"/></svg>',
    card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5.5" width="19" height="13" rx="2.5"/><path d="M2.5 10h19"/></svg>',
    eth: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 5.5 12.3 12 16l6.5-3.7L12 2z" opacity=".9"/><path d="M12 17.4 5.5 13.7 12 22l6.5-8.3L12 17.4z" opacity=".65"/></svg>'
  };

  var SOCIAL_NAMES = {
    x: "X", instagram: "Instagram", telegram: "Telegram",
    youtube: "YouTube", github: "GitHub", linkedin: "LinkedIn"
  };

  function renderDonations() {
    var grid = document.getElementById("donationGrid");
    if (!grid) return;
    var defs = CFG.donations || {};
    var order = ["paypal", "bitcoin", "ethereum", "usdt"];
    var html = "";

    order.forEach(function (key) {
      var d = defs[key] || {};
      var mapKey = key === "bitcoin" ? "btc" : key === "ethereum" ? "eth" : key;
      var name = t("support." + mapKey);
      var desc = t("support." + mapKey + "Desc");
      var ready = key === "paypal" ? !!d.url : !!d.address;
      var value, actions, icon;

      if (key === "paypal") icon = ICONS.card;
      else if (key === "ethereum") icon = ICONS.eth;
      else if (key === "bitcoin") icon = '<span aria-hidden="true">₿</span>';
      else icon = '<span aria-hidden="true">₮</span>';

      if (ready && key === "paypal") {
        value = esc(d.url);
        actions = '<a class="btn btn--gold" href="' + esc(d.url) + '" target="_blank" rel="noopener noopener">' +
                  esc(t("support.open")) + "</a>";
      } else if (ready) {
        value = esc(d.address);
        actions = '<button type="button" class="btn btn--gold" data-copy="' + esc(d.address) + '">' +
                  esc(t("support.copy")) + "</button>";
      } else {
        value = esc(t("support.comingSoonDesc"));
        actions = '<span class="btn btn--ghost" aria-disabled="true" style="opacity:.55;cursor:default">' +
                  esc(t("support.comingSoon")) + "</span>";
      }

      html += '<article class="donation' + (ready ? "" : " is-coming-soon") + '">' +
        (ready ? "" : '<span class="donation__soon">' + esc(t("support.comingSoon")) + "</span>") +
        '<span class="donation__icon" aria-hidden="true">' + icon + "</span>" +
        "<h3>" + esc(name) + "</h3>" +
        '<p class="donation__desc">' + esc(desc) + "</p>" +
        '<div class="donation__value">' + value + "</div>" +
        '<div class="donation__actions">' + actions + "</div>" +
        "</article>";
    });

    grid.innerHTML = html;
  }

  function renderStats() {
    var el = document.getElementById("hardvpnStats");
    if (!el) return;
    var s = CFG.stats || {};
    function val(v) {
      if (v == null) return "—";
      if (typeof v === "number") return v.toLocaleString(lang === "fa" ? "fa-IR" : "en-CA");
      return esc(String(v));
    }
    el.innerHTML =
      '<div class="stat"><span class="stat__value">' + val(s.hardvpnUsers) + '</span>' +
      '<span class="stat__label">' + esc(t("hardvpn.stat1")) + "</span></div>" +
      '<div class="stat"><span class="stat__value">' + val(s.hardvpnUptime) + "</span>" +
      '<span class="stat__label">' + esc(t("hardvpn.stat2")) + "</span></div>" +
      '<div class="stat"><span class="stat__value">' + val(s.hardvpnCountries) + "</span>" +
      '<span class="stat__label">' + esc(t("hardvpn.stat3")) + "</span></div>";
  }

  function renderStores() {
    var row = document.getElementById("storeRow");
    if (!row) return;
    var hv = CFG.hardvpn || {};
    var stores = [
      { label: "Google Play", url: hv.googlePlayUrl },
      { label: "App Store", url: hv.appStoreUrl },
      { label: "APK", url: hv.apkUrl }
    ];
    row.innerHTML = stores.map(function (s) {
      if (s.url) {
        return '<a class="store-btn" href="' + esc(s.url) + '" target="_blank" rel="noopener noopener">' +
               esc(s.label) + "</a>";
      }
      return '<span class="store-btn is-pending" aria-disabled="true">' + esc(s.label) +
             ' <span class="badge">' + esc(t("support.comingSoon")) + "</span></span>";
    }).join("");

    /* Official website CTA (falls back to Coming Soon if unconfigured) */
    var visit = document.getElementById("hardvpnVisit");
    if (visit) {
      if (hv.website) {
        visit.setAttribute("href", hv.website);
        visit.setAttribute("target", "_blank");
        visit.setAttribute("rel", "noopener noopener");
      } else {
        var span = document.createElement("span");
        span.className = "btn btn--gold";
        span.setAttribute("aria-disabled", "true");
        span.style.opacity = "0.55";
        span.style.cursor = "default";
        span.textContent = t("support.comingSoon");
        visit.parentNode.replaceChild(span, visit);
      }
    }
  }

  function contactCard(icon, label, valueHtml, soon) {
    return '<article class="contact-card">' +
      '<span class="contact-card__icon" aria-hidden="true">' + icon + "</span>" +
      '<div class="contact-card__label">' + esc(label) + "</div>" +
      '<div class="contact-card__value' + (soon ? " is-soon" : "") + '">' + valueHtml + "</div>" +
      "</article>";
  }

  function renderContact() {
    var el = document.getElementById("contactGrid");
    if (!el) return;
    var c = CFG.contact || {};
    var org = CFG.organization || {};
    var html = "";

    var city = c.city ? esc(c.city) + ", " : "";
    html += contactCard(ICONS.location, t("contact.location"),
      city + esc(t("contact.locationValue")), false);

    if (c.email) {
      html += contactCard(ICONS.email, t("contact.email"),
        '<a href="mailto:' + esc(c.email) + '">' + esc(c.email) + "</a>", false);
    } else {
      html += contactCard(ICONS.email, t("contact.email"),
        esc(t("contact.comingSoon")), true);
    }

    if (org.website) {
      html += contactCard(ICONS.web, t("contact.website"),
        '<a href="' + esc(org.website) + '" target="_blank" rel="noopener">' +
        esc(org.website.replace(/^https?:\/\//, "")) + "</a>", false);
    }

    if (c.phone) {
      html += contactCard(ICONS.phone, t("contact.phone"),
        '<a href="tel:' + esc(c.phone.replace(/\s/g, "")) + '">' + esc(c.phone) + "</a>", false);
    }

    /* Social accounts — only rendered when verified URLs exist */
    var socials = CFG.socials || {};
    var links = Object.keys(socials).filter(function (k) { return socials[k]; });
    var socialInner;
    if (links.length) {
      socialInner = '<div class="contact-socials">' + links.map(function (k) {
        return '<a href="' + esc(socials[k]) + '" target="_blank" rel="noopener">' +
               esc(SOCIAL_NAMES[k] || k) + "</a>";
      }).join("") + "</div>";
    } else {
      socialInner = '<span class="is-soon" style="font-size:.95rem">' +
        esc(t("contact.socialsNote")) + "</span>";
    }
    html += contactCard(ICONS.social, t("contact.socials"), socialInner, !links.length);

    el.innerHTML = html;
  }

  function renderFooterSocials() {
    var el = document.getElementById("footerSocials");
    if (!el) return;
    var socials = CFG.socials || {};
    var links = Object.keys(socials).filter(function (k) { return socials[k]; });
    if (!links.length) { el.innerHTML = ""; return; }
    el.innerHTML = links.map(function (k) {
      return '<a href="' + esc(socials[k]) + '" target="_blank" rel="noopener">' +
             esc(SOCIAL_NAMES[k] || k) + "</a>";
    }).join("");
  }

  function renderDynamic() {
    renderDonations();
    renderStats();
    renderStores();
    renderContact();
    renderFooterSocials();
  }

  /* ------------------------------------------------------- copy to clipboard */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest("[data-copy]") : null;
    if (!btn) return;
    var text = btn.getAttribute("data-copy");
    var live = document.getElementById("copyLive");
    function done() {
      var old = btn.textContent;
      btn.textContent = t("support.copied");
      if (live) live.textContent = t("support.copied");
      setTimeout(function () {
        btn.textContent = old;
        if (live) live.textContent = "";
      }, 1800);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () {});
    } else {
      var ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch (err) {}
      document.body.removeChild(ta);
    }
  });

  /* --------------------------------------------------------- language switch */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest("[data-set-lang]") : null;
    if (!btn) return;
    var next = btn.getAttribute("data-set-lang");
    if (next && next !== lang) { lang = next; applyLanguage(); }
  });

  /* --------------------------------------------------------- floating nav */
  var nav = document.getElementById("nav");
  var ticking = false;
  var raf = window.requestAnimationFrame
    ? window.requestAnimationFrame.bind(window)
    : function (fn) { setTimeout(fn, 16); };
  function onScroll() {
    if (ticking) return;
    ticking = true;
    raf(function () {
      if (nav) nav.classList.toggle("is-scrolled", window.scrollY > 40);
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* --------------------------------------------------------- mobile menu */
  var burger = document.getElementById("burger");
  var menu = document.getElementById("mobileMenu");
  function setMenu(open) {
    if (!burger || !menu) return;
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", open ? "false" : "true");
    document.body.classList.toggle("menu-open", open);
    if (open) {
      var first = menu.querySelector("a");
      if (first) setTimeout(function () { first.focus(); }, 120);
    } else {
      burger.focus();
    }
  }
  if (burger && menu) {
    burger.addEventListener("click", function () {
      setMenu(burger.getAttribute("aria-expanded") !== "true");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.tagName === "A") setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && burger.getAttribute("aria-expanded") === "true") setMenu(false);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 960 && burger.getAttribute("aria-expanded") === "true") setMenu(false);
    });
  }

  /* --------------------------------------------------------- reveal on scroll */
  var revealEls = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    for (var r = 0; r < revealEls.length; r++) revealEls[r].classList.add("is-visible");
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

    /* gentle stagger inside each section */
    var sections = document.querySelectorAll("main section, footer");
    sections.forEach(function (sec) {
      var items = sec.querySelectorAll(".reveal");
      items.forEach(function (item, i) {
        item.style.transitionDelay = Math.min(i, 4) * 80 + "ms";
      });
    });
    for (var q = 0; q < revealEls.length; q++) io.observe(revealEls[q]);
  }

  /* --------------------------------------------------------- misc */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* --------------------------------------------------------- go */
  applyLanguage();
})();
