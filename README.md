# KAZEMIOM — کازمیم / KAZEMIOM

**United for a Free Iran — متحدیم برای ایرانی آزاد**

A premium, cinematic, fully bilingual (Persian RTL default / English LTR) website for
**KAZEMIOM** — a Canada-based organization working for the human rights of the Iranian
people, digital freedom, freedom of expression, and unrestricted access to information.

The design follows a Kling.ai-level cinematic benchmark: a full-viewport video hero,
a transparent-to-floating navigation, restrained premium motion, and an editorial
section system — without borrowing any Kling AI branding or assets.

---

## Structure

```
index.html               Homepage (hero, mission, stories, HardVPN, support, contact)
privacy.html             Privacy Policy (bilingual draft — requires legal review)
terms.html               Terms of Use (bilingual draft — requires legal review)
css/styles.css           Complete design system (RTL/LTR via logical properties)
js/config.js             ← All configuration: contact, donations, stores, socials, stats
js/i18n.js               Full Persian + English translation dictionary
js/main.js               Language switching, floating nav, mobile menu, reveals,
 config-driven rendering
assets/videos/           Hero videos (desktop / portrait mobile / lightweight)
assets/images/           Hero posters, editorial images, Lion & Sun emblem
assets/fonts/            Self-hosted Vazirmatn (Persian + Latin), no external CDNs
```

No build system, no runtime dependencies — plain HTML, CSS, and vanilla JavaScript.
Deployable as-is on GitHub Pages.

## Configuration

Everything editable lives in **`js/config.js`**:

| Key | Purpose |
|---|---|
| `contact.*` | email, phone, city, address, form endpoint |
| `donations.*` | PayPal URL, BTC / ETH / USDT wallet addresses |
| `hardvpn.*` | HardVPN website, Google Play / App Store / APK URLs |
| `stats.*` | Verified statistics (null → rendered as a placeholder) |
| `socials.*` | Social profiles (empty → not rendered; never invented) |

Any destination that is still empty renders as a clearly identified **Coming Soon**
state — there are no fake functional buttons.

## Hero assets

| Viewport | WebM (preferred) | MP4 fallback | Poster |
|---|---|---|---|
| Desktop | `kazemiom-desktop-hero.webm` | `kazemiom-desktop-hero.mp4` | `kazemiom-hero-poster.webp` |
| Mobile (portrait) | `kazemiom-mobile-hero.webm` | `kazemiom-mobile-hero-cropped.mp4` | `kazemiom-mobile-hero-poster.webp` |
| Slow connection (desktop) | `kazemiom-light-hero.webm` | `kazemiom-light-hero.mp4` | `kazemiom-hero-poster.webp` |

Exactly **one** video is selected at runtime (portrait video on mobile, landscape on
desktop, lightweight on data-saving connections). With JavaScript disabled the browser
falls back to `<source media>` selection. `prefers-reduced-motion` shows the poster only.

The **Lion and Sun (Shir-o-Khorshid)** emblem is the historical Iranian flag symbol,
extracted as vector artwork from the public-domain 1964–1980 state flag
(Wikimedia Commons) — `assets/images/lion-and-sun.svg`.

## Language

- Persian is the default (`lang="fa" dir="rtl"`), English is `lang="en" dir="ltr"`.
- The switcher (فارسی | English) is available in the navigation on desktop **and** mobile.
- Switching updates every string, `<html lang>` / `<dir>`, `<title>` and meta tags,
  without reloading, and persists in `localStorage` (`kazemiom-lang`).

## Running locally

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

## Known placeholders (by design)

- PayPal URL, BTC/ETH/USDT addresses → Coming Soon until configured.
- Google Play / App Store / APK links → Coming Soon until configured.
- Contact email / phone / city → Coming Soon until verified.
- Social accounts → hidden until real URLs are configured.
- HardVPN numeric statistics → `—` placeholders (only the qualitative project
  statement about millions of Iranian users is shown).
- Privacy Policy & Terms are drafts clearly marked as requiring legal review.

© KAZEMIOM. All rights reserved.
