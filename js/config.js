/* =========================================================================
   KAZEMIOM — Site configuration
   -------------------------------------------------------------------------
   All externally-configurable values live here. Empty strings are rendered
   as a tasteful, clearly identified "Coming Soon" state — never as a fake
   functional link. Edit the values below once the real destinations exist.
   ========================================================================= */

window.KAZEMIOM_CONFIG = {
  /* ---- Organization -------------------------------------------------- */
  organization: {
    name: "KAZEMIOM",
    website: "https://kazemiom.com",
    country: "Canada",
    countryFa: "کانادا"
  },

  /* ---- Contact -------------------------------------------------------
     Leave "" for anything that is not yet verified/published.            */
  contact: {
    email: "",          // e.g. "contact@kazemiom.com" once confirmed
    phone: "",          // e.g. "+1 000 000 0000" once confirmed
    city: "",           // e.g. "Toronto" once confirmed
    address: "",        // postal address once confirmed
    formEndpoint: ""    // optional form handler URL (Formspree, etc.)
  },

  /* ---- Donations ------------------------------------------------------
     paypal.url      : full PayPal donation URL
     bitcoin.address : BTC wallet address
     ethereum.address: ETH wallet address
     usdt.address    : USDT wallet address (+ network label)             */
  donations: {
    paypal:   { url: "" },
    bitcoin:  { address: "" },
    ethereum: { address: "" },
    usdt:     { address: "", network: "TRC-20" }
  },

  /* ---- HardVPN project (https://hardvpn.net) --------------------------
     Only the official website URL is supplied. Store links must be
     configured before they become active.                               */
  hardvpn: {
    website: "https://hardvpn.net",
    googlePlayUrl: "",   // e.g. "https://play.google.com/store/apps/details?id=..."
    appStoreUrl: "",     // e.g. "https://apps.apple.com/app/id..."
    apkUrl: ""           // direct download URL, if published
  },

  /* ---- Verified project statistics ------------------------------------
     null  -> rendered as a placeholder ("—" / awaiting verification).
     Qualitative, project-supplied statements may be written as strings.  */
  stats: {
    hardvpnUsers: null,        // e.g. 1200000 once verified
    hardvpnUptime: null,       // e.g. "99.9%" once verified
    hardvpnCountries: null     // e.g. 30 once verified
  },

  /* ---- Social media ----------------------------------------------------
     Only non-empty entries are rendered. Never invent URLs.              */
  socials: {
    x:         "",
    instagram: "",
    telegram:  "",
    youtube:   "",
    github:    "",
    linkedin:  ""
  }
};
