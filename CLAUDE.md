# The Satin Seal – notes for Claude

The Satin Seal sells interactive digital invitations that guests open on their phone: they break a wax seal, untie a ribbon or open two doors, then see the details, a countdown, maps and an RSVP form. The owner is Saif, a sole trader in Bolton, UK. Live site: https://thesatinseal.co.uk. Write in UK English.

## Repo map
- `index.html`: the built site, served by GitHub Pages. Don't edit it by hand; rebuild it from `source/`.
- `source/src/`: React and Tailwind source.
  - `App.jsx`: the marketing site and routes.
  - `Scroll.jsx`: The Grand Scroll, the long scrolling invitation. It has 8 occasion configs in `SCROLLS`.
  - `InviteScene.jsx` and `themes.js`: the original envelope designs.
  - `Designer.jsx`: the "design your own" studio at `#design`.
  - `Live.jsx`: real customer invitations at `#i/<code>`, and the host's guest list at `#g/<code>/<hostKey>`.
  - `api.js`: the backend URL (`API`).
  - `content.js`: plans, prices, add-ons and FAQs, shared by the app and the plain pages.
- `source/pages.js`: the plain HTML pages for Google and AI assistants (`/wedding-invitations/`, `/nikah-invitations/`, `/party-invitations/`, `/pricing/`, `/faq/`, `/about/`), the homepage's title, structured data and `<noscript>` copy, and the sitemap. Change `UPDATED` when you change the wording.
- `images/`: demo screenshots for those pages and `share.jpg`, the link preview picture.
- `404.html`: turns the short links `/i/<code>` and `/g/<code>/<key>` into the hash routes above.
- `tools/invite-backend/`: the Google Apps Script backend (invitations, RSVPs, guest lists, photos). The README there covers setup and the invitation config format.
- `tools/laptop-ad/`: the template for the weekly "laptop on a desk" social videos (Playwright frames, then ffmpeg, plus original music).

## Building
The build bundles with esbuild, compiles Tailwind v4 and inlines everything into one `index.html`; `source/build.mjs` does it. Run it from `source/`. After building, copy everything in `dist/` to the repo root (`cp -r dist/. ..`), delete `dist/`, commit and push. GitHub Pages updates in about a minute.

## Privacy
This repo is public. Never commit customer names, dates, venues, photos, emails, guest replies or admin keys. Customer data lives only in the Google Sheet and Drive behind the Apps Script backend. The site only knows random invitation codes.

## Standing rules
- **Accounts:** use only The Satin Seal's own accounts. Never touch any of Saif's other businesses' accounts.
- **Passwords:** never type them. Saif signs in himself.
- **Approval:** posts, listings, price changes and messages to customers need Saif's approval first.
- **Honesty:** no made-up testimonials, reviews, sales counts or "only X left" claims.
- **Music:** every social video has original music, never copyrighted songs.
- **Competitors:** don't copy their wording, artwork or photos.
- **Inclusive content:** it covers every celebration. Faith-specific occasions should be at most 1–2 of the 7 weekly videos, and only when timely.
- **Islamic dates:** follow Saudi Arabia's Umm al-Qura calendar.
