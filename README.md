# K-Level: Korean Deck

**Understand real Korean without subtitles.** A collectible card deck & weekly league for everyday Korean nuance — built as a zero-backend, mobile-first static web app (plain HTML/CSS/JS, no build step, no dependencies).

Live: https://godkal.github.io/k-level-korean-deck/

## What's inside

- **5-question K-Level placement check** — starting badge (Bronze / Silver / Gold) with an unofficial TOPIK 1–6 feel guide.
- **Season 1 deck — 12 handcrafted cards** (`진짜?`, `아깝다`, `눈치`, `답답해`, `설렌다`, `수고했어`, `괜찮아`, `대박`, `밥 먹었어?`, `헐`, `화이팅`, `정`). Each card has Korean + romanization toggle, literal vs. real meaning, an original 2-line situational dialogue, a **Listen** button (Web Speech API, `ko-KR`, with a graceful notice when no Korean voice exists), a 1-question mastery check, a deterministic unlock animation and a rarity tag (`Starter` / `Nuance` / `Culture`).
- **Progress, streak & weekly league preview** — saved in `localStorage` (`x/12`, XP, daily streak, sample leaderboard with promotion/demotion zones).
- **Season 2 teaser tiles** to show deck depth.
- **Shareable result card** — HTML5 `<canvas>` builds a 1080×1350 PNG from your real progress with one-click download + a ready-made share caption.
- **Pricing** — Free (`$0`), Pro (`$9.99/mo` or `$59.99/yr`, coming soon), Founder's Pass (`$19` lifetime, limited to the first 100 founders).
- **Legal & FAQ** — Terms summary, Privacy notice, unofficial TOPIK disclaimer, 14+ notice, no-gambling promise.

## Honest by design

- **Zero RNG / zero paid loot boxes.** Cards unlock only by completing their check.
- **No fake payments.** While `checkoutUrl` is empty, the Buy buttons open an early-access reservation modal: optional email, a copyable reservation code (`KLV-XXXX-XXXX`), no card fields, no charge.
- **100% original content.** No drama scripts, song lyrics, or celebrity photos.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Single page, semantic sections and modals |
| `styles.css` | Mobile-first editorial design system |
| `data.js` | Season 1 cards, dialogue, quizzes, placement questions, sample league data |
| `app.js` | State (`localStorage`), placement test, deck, modal lessons, league, canvas share card, checkout modal, speech |
| `config.js` | `checkoutUrl`, `waitlistEndpoint`, `contactEmail`, `founderPrice`, `siteUrl` |

## Turning on live checkout (takes ~2 minutes)

1. Create a **$19 one-time** product or Payment Link in Lemon Squeezy, Gumroad, or Stripe Payment Links.
2. Open `config.js` and paste the link into `checkoutUrl`.
3. Optionally paste a form endpoint (Formspree, Google Apps Script, etc.) into `waitlistEndpoint` — reservations will POST `{ email, code, plan, createdAt }`.
4. Replace the `contactEmail` placeholder with a real address.
5. Commit and push to `main`. GitHub Pages redeploys automatically; every **Buy Founder's Pass** button now opens real checkout.

## Local preview

Open `index.html` directly in any modern browser, or run a tiny static server:

```bash
python3 -m http.server 8080
```

## Deploy (GitHub Pages)

This repo's `main` branch root is served by GitHub Pages. No build step required.

---

© 2026 K-Level Studio. K-Level is an independent learning project and is not affiliated with, sponsored by, or endorsed by NIIED or the TOPIK examination. Original content; no drama scripts, lyrics, or celebrity photos. Ages 14+. No paid random items.
