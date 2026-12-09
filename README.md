# KAZEMIOM — Organization Website

Bilingual (Persian / English) static website for **KAZEMIOM**, an independent
organization supporting human rights, digital freedom, and free internet access
for people in Iran.

- **Persian-first, fully RTL**, with a one-click English (LTR) switch that
  persists across pages and reloads.
- **Animated WebGL waving flag** in the hero (with poster-image fallback for
  reduced-motion, missing-WebGL, and context-loss cases).
- **Floating pill navigation** with scroll-spy, smooth anchor scrolling, and a
  full-screen mobile menu.
- **Config-driven content** — store links, contact details, donation
  addresses, statistics, and editorial articles are never hard-coded in the
  markup; they come from a single file (`js/config.js`) and render as honest
  "coming soon" placeholders until real values are provided.
- **Zero runtime dependencies** — plain HTML, CSS (logical properties), and
  ES modules. No framework, no bundler.

## Project structure

```
├── index.html            # Home: hero, mission, rights, projects, support, contact
├── privacy.html          # Privacy policy (template draft)
├── terms.html            # Terms of use (template draft)
├── css/
│   ├── base.css          # Design tokens, reset, typography, utilities
│   ├── layout.css        # Header, hero, sections, footer
│   └── components.css    # Buttons, cards, pills, phone mock-up, legal pages
├── js/
│   ├── config.js         # ← fill in real links/addresses here
│   ├── i18n.js           # fa/en dictionaries + language switching
│   ├── flag.js           # WebGL cloth simulation + fallbacks
│   └── main.js           # Header, reveals, config → DOM hydration, i18n glue
├── assets/
│   ├── fonts/            # Inter + Vazirmatn variable woff2 (SIL OFL)
│   ├── img/              # Flag, emblem, icons, OG image, editorial WebPs
│   └── img/editorial/    # AI-generated article imagery (+ prompts.json)
├── scripts/
│   ├── build-assets.mjs  # Regenerates posters, favicons, OG image (resvg)
│   ├── validate.mjs      # HTML lint + i18n parity + link/asset/SEO checks
│   ├── smoke.test.mjs    # jsdom behaviour tests (i18n, config, menu, anchors)
│   └── lighthouse.mjs    # Lighthouse audit (gated categories)
├── tests/visual.mjs      # Real-Chromium responsive/interaction suite
└── .github/workflows/    # ci.yml (validate+test) · pages.yml (deploy)
```

## Quick start

```bash
npm install        # dev tooling only (validation/tests); the site itself needs nothing
npm run serve      # static server on http://localhost:8080
```

Open <http://localhost:8080>. The site is plain static files — any static
host works as-is.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run validate` | HTML-validate all pages, fa/en i18n key parity, internal links & fragments, `srcset`/asset existence, alt text, heading order, SEO essentials, placeholder report. |
| `npm test` | jsdom smoke tests: default Persian render, English switch + persistence, header/menu behaviour, config hydration (links, stats, stores, socials, copy buttons), anchor targets. |
| `npm run check` | `validate` + `test`. |
| `npm run lighthouse` | Lighthouse audit against the running server. Accessibility / best-practices / SEO are gated at ≥ 90; performance is reported only (CI renders on CPU). |
| `npm run build:assets` | Regenerates flag posters, favicons, and the Open Graph image from `assets/img/flag.svg`. |
| `node tests/visual.mjs` | Responsive + interaction suite in headless Chromium (viewports 375–1920, EN switch, WebGL flag state, floating-pill geometry, mobile menu, language persistence, console-error gate). Writes screenshots to `tests/artifacts/`. |

### Headless browser setup (visual tests & Lighthouse)

The bundled Chromium binary needs its runtime libraries. On a bare Linux box:

```bash
npm i puppeteer-core @sparticuz/chromium   # already in devDependencies

# extract NSS/runtime libs once (brotli-compressed tarball inside the package)
node -e "const z=require('zlib'),fs=require('fs'),{pipeline}=require('stream');
fs.createReadStream('node_modules/@sparticuz/chromium/bin/al2023.tar.br')
 .pipe(z.createBrotliDecompress()).pipe(fs.createWriteStream('/tmp/al2023.tar'))"
mkdir -p /tmp/al2023libs && tar -xf /tmp/al2023.tar -C /tmp/al2023libs

LD_LIBRARY_PATH=/tmp/al2023libs/lib node tests/visual.mjs
LD_LIBRARY_PATH=/tmp/al2023libs/lib npm run lighthouse
```

If a system Chrome exists, set `CHROME_PATH=/path/to/chrome` instead.

## Configuration — what to fill in

Everything organization-specific lives in **`js/config.js`**. Until a value is
set, the UI shows a visible "coming soon" state rather than inventing data:

- `paypalUrl`, crypto addresses (`btc`/`eth`/`usdt`) and `contactEmail`
- `registration` (legal registration info), `stores.{ios,android}`
- `projectStats` (traffic / uptime / users — replace the placeholder dashes)
- `socials` (platform → URL), `articles[]` (url / date / source / author)

Never hard-code unverified claims in the HTML: the markup renders `—` and
pending notices by design, and `scripts/validate.mjs` reports any placeholder
still present.

## Internationalisation

- All user-visible strings live in `js/i18n.js` (`fa` and `en` dictionaries,
  key parity enforced by `npm run validate`).
- Markup uses `data-i18n` / `data-i18n-alt` / `data-i18n-aria` attributes; an
  inline pre-paint script applies the stored language before first paint to
  avoid a flash.
- `<html lang>` and `dir` (rtl/ltr) follow the selected language; choice is
  persisted in `localStorage`.
- Legal pages carry `data-doc-title` / `data-doc-desc` on `<body>` so the
  document title/meta update with the language too.

## Deployment

Two GitHub Actions workflows are included:

- **`.github/workflows/ci.yml`** — on push/PR: `npm ci` → `npm run validate`
  → `npm test`.
- **`.github/workflows/pages.yml`** — on push to `main`: stages the static
  files and deploys with `actions/deploy-pages`. Enable
  *Settings → Pages → Source: GitHub Actions* in the repository.

No build step is required — the committed files are the deployable site.

## Credits

See [`CREDITS.md`](CREDITS.md): flag & emblem (public domain, via the Hiddify
panel repository), editorial imagery (AI-generated for this project, prompts
recorded), fonts (Inter & Vazirmatn, SIL OFL 1.1).

## License

All rights reserved unless stated otherwise in `CREDITS.md` for individual
assets.
