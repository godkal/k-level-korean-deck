/* ==========================================================================
   K-Level: Korean Deck — configuration
   --------------------------------------------------------------------------
   Edit this file → commit → push. No build step, no server.
   ========================================================================== */
window.KLEVEL_CONFIG = {
  /* Live checkout link for the $19 Founder's Pass.
     Paste your Lemon Squeezy / Gumroad / Stripe Payment Link here, e.g.
       "https://klevel.lemonsqueezy.com/buy/xxxxxxxx-xxxx-xxxx"
     While this is empty, the Buy buttons open an honest early-access
     reservation modal instead (no payment, no card fields). */
  checkoutUrl: "",

  /* Optional reservation endpoint (e.g. a Formspree / Google Apps Script URL).
     When set, "Reserve my Founder's Pass" POSTs JSON:
       { email, code, plan: "founder-pass", createdAt }
     When empty, the reservation stays in this browser only. */
  waitlistEndpoint: "",

  /* Public contact shown in the footer and legal section.
     PLACEHOLDER — replace with a real address before you promote the site. */
  contactEmail: "hello@klevel.example",

  /* Display price on buttons and copy (your checkout link sets the real charge). */
  founderPrice: "$19",

  /* Where share captions point. Update if you attach a custom domain. */
  siteUrl: "https://godkal.github.io/k-level-korean-deck/"
};
