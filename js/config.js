/**
 * config.js — every external/detail-dependent value lives here.
 *
 * All fields below are intentional placeholders. Fill them in and the site
 * activates the corresponding UI automatically (buttons become real links,
 * addresses become copyable, stats replace the "—" slots). Nothing on the
 * site invents payment URLs, wallet addresses, registration numbers or
 * contact details.
 */

const SITE_CONFIG = {
  /* Organization -------------------------------------------------------- */
  /** Official contact email, e.g. 'contact@kazemiom.com' */
  contactEmail: '',
  /** Company / organization registration details (as supplied by the org) */
  registration: '',

  /* Donations ----------------------------------------------------------- */
  /** PayPal.me handle or PayPal checkout URL */
  paypalUrl: '',
  /** Wallet addresses (only publish after internal verification) */
  crypto: {
    btc: '',
    eth: '',
    usdt: '',
  },

  /* HardVPN app listings ------------------------------------------------ */
  stores: {
    /** Official Google Play listing URL */
    googlePlay: '',
    /** Official Apple App Store listing URL */
    appStore: '',
  },

  /* Verified project analytics ----------------------------------------- */
  /** Leave a field empty ('') to keep the "—" placeholder on the site. */
  projectStats: {
    users: '',
    uptime: '',
    bandwidth: '',
  },

  /* Social channels ----------------------------------------------------- */
  social: {
    instagram: '',
    x: '',
    youtube: '',
    telegram: '',
  },

  /* Editorial articles -------------------------------------------------- */
  /**
   * When a story is published, fill in its entry to turn the card's
   * "coming soon" label into a real link with date/source attribution.
   * Example:
   *   '1': { url: 'https://…', date: '2026-01-15', source: '…',
   *          sourceUrl: 'https://…', author: '…' }
   */
  articles: {
    1: { url: '', date: '', source: '', sourceUrl: '', author: '' },
    2: { url: '', date: '', source: '', sourceUrl: '', author: '' },
    3: { url: '', date: '', source: '', sourceUrl: '', author: '' },
    4: { url: '', date: '', source: '', sourceUrl: '', author: '' },
    5: { url: '', date: '', source: '', sourceUrl: '', author: '' },
  },
};

export default SITE_CONFIG;
