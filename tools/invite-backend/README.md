# Invitation backend

Real customer invitations, RSVPs and guest lists run on a free Google Apps Script web app attached to a Google Sheet in thesatinseal@gmail.com.

The website repo is public, so it never holds customer details. It only knows each invitation's random code. The details, the replies and the photos all live in the Google account.

## Links customers get
- Invitation for guests: `https://thesatinseal.co.uk/i/<code>`
- Private guest list for the host: `https://thesatinseal.co.uk/g/<code>/<hostKey>`

`404.html` turns these short links into the site's `#i/…` and `#g/…` routes.

## One-time setup (about 5 minutes; needs Saif's Google sign-in)
1. Signed in as thesatinseal@gmail.com, create a Google Sheet called **The Satin Seal – Invitations**.
2. Open **Extensions → Apps Script**, paste in `Code.gs` and save.
3. Run `setup` once and approve Google's permission screen. Saif does this step. The script asks for access to its own sheet, to send email and to store photos in Drive.
4. Deploy it with **Deploy → New deployment → Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Copy the web-app URL into `source/src/api.js` as `API`, then rebuild and push.
   - The live deployment is "Live – invitations, RSVPs and order form" (set up 1 Dec 2026). Always update it with **Manage deployments → Edit → New version** so the URL stays the same.
   - GET requests pass the invite code as `i`, not `c`: Apps Script reserves the `c` URL parameter and answers "Page not found". (`doGet` still accepts `c` as a fallback, which only works locally.)
6. Under **Triggers**, add a daily time-driven trigger for `tidy`. Once an invitation's `deleteAfter` date has passed, it deletes the guest replies, bins the photos, clears the host's email and the invitation details, and marks it `deleted`. The privacy policy promises this, so always set `deleteAfter` to 3 months after the last event.

The admin key is in **Project Settings → Script properties → ADMIN_KEY**. Keep it out of the repo.

## Making a customer's invitation
POST JSON as `text/plain` to the web-app URL:

```json
{ "a": "save", "key": "<ADMIN_KEY>", "hostEmail": "couple@example.com", "deleteAfter": "2027-10-10",
  "config": { "design": "nikah", "title": ["Sara", "Yusuf"], "mono": "S&Y",
              "date": "2027-07-10T13:00:00", "venue": "Bolton Banqueting Suite, Bolton",
              "schedule": [["13:00", "Nikah", "Bolton Central Mosque", "rings", "Bolton Central Mosque, Bolton"]],
              "story": null, "gifts": null } }
```

It returns the invitation link and the guest-list link. To update an invitation, send `"code"` with the new config; the link stays the same.

How `config` works:
- `design` picks a Grand Scroll base (`wedding`, `nikah`, `christmas`, `eid`, `diwali`, `birthday`, `newyear`, `baby`).
- Only the fields that differ need sending. Nested fields (`c`, `arch`, `dress`, `story`, `gifts`, `rsvp`) are merged with the design's own.
- Set a section to `null` to hide it. On the Essential plan, set `"rsvp": null, "story": null`.
- `story.photos` is a list of image URLs.
- `gifts.url` is the gift-list link.
- A fifth item in a schedule row is that event's own map search.
- `unbranded: true` hides the "Made with The Satin Seal" line. (The "Remove the Made with line" add-on.)
- `guestNames: true` turns on per-guest links (the guest names add-on, included in the Wedding Suite). `https://thesatinseal.co.uk/i/<code>/<guest>` opens with "Specially for <name>" on the doors and the name filled in on the RSVP form; `<guest>` is the name in base64url. The host makes these links on their guest-list page, which shows a "Guest links" box when this is on. `guestLabel` changes the "SPECIALLY FOR" line above the name.
- `thanks` turns the invitation into a thank-you page after the event (the thank-you add-on, included in the Wedding Suite): `{ "text": "…", "title": "Thank you", "from": "2027-07-11T09:00:00" }`. Every field is optional; without `from` it switches over the day after `date`. Send `"on": true` to show it straight away for checking. Put the event photos in `story.photos` and they show under the note.
- `music` is the track that starts as the doors open. Each design has a default; send one of `ivory-waltz`, `golden-hour`, `garden-courtyard`, `snowfall`, `sparkler`, `diya-nights` or `little-star` to change it, or `null` for no music. It can also be an `https://` link to a recording the customer made and owns. Never use chart, film or other copyrighted songs. The tracks are listed in `tools/invite-music/README.md`. On the Essential plan, set `"music": null`.

QR card (add-on): `https://thesatinseal.co.uk/qr/<code>` is a print-ready card with the names, date and a QR code to the invitation. Choose A6 or A5, then Print → Save as PDF and send the PDF to the customer.

Keepsake opening video (add-on): see `tools/keepsake-video/`.

Photos: `{ "a": "photo", "key": "…", "data": "<base64>", "type": "image/jpeg" }` returns a URL to put in `story.photos`.

To switch an invitation off: `{ "a": "off", "key": "…", "code": "…" }`.

## Order details form
Customers fill in their details at `https://thesatinseal.co.uk/order` (the site's `#order` route, in `source/src/Order.jsx`). Links can pre-fill the plan and where they bought it: `/order/signature/etsy`, `/order/bespoke/payhip`.

With `API` set, the form POSTs `{ "a": "order", "ref": "TSS-XXXXX", "order": {…}, "summary": "…" }`. The script:
- adds a row to the **orders** sheet (the full answers are in the `details` column as JSON; `status` starts as `new`)
- emails thesatinseal@gmail.com the summary, with Reply-To set to the customer
- emails the customer a "what happens next" confirmation (`orderEmail_` holds the wording; Saif approves changes to it)
- limits each email address to 5 orders an hour, and 60 an hour overall

Without `API`, the form opens a ready-written email to thesatinseal@gmail.com instead, so it works before the backend is live.

**Updating an existing deployment:** paste the new `Code.gs`, save, run `setup` once (it adds the orders sheet), then **Deploy → Manage deployments → Edit → New version**. The web-app URL stays the same. Google may ask to authorise again because the script now uses CacheService.

## Free guest list and welcome emails
The page at `https://thesatinseal.co.uk/guest-list` (`source/src/Freebie.jsx`) offers a free wedding guest list: a spreadsheet and a printable PDF in `/downloads/`, made by `tools/guest-list-freebie/`. The form POSTs `{ "a": "subscribe", "email", "name", "tips" }`. The script:
- adds a row to the **subscribers** sheet and emails the download straight away (welcome email 1)
- only if they ticked the box (`tips`), sends welcome emails 2, 3 and 4 on days 2, 4 and 8, from the daily `drip` trigger. The `consent` column records the wording they agreed to and when
- deletes download-only addresses after 30 days (also in `drip`)
- limits each address to 3 sign-ups an hour, and 80 an hour overall. Gmail lets the script send about 100 emails a day, and `drip` stops early if fewer than 5 are left
- every email ends with an unsubscribe link, `/unsubscribe/<id>/<token>`, which calls `?a=unsub` and deletes the row

`welcomeEmail_` holds the wording; Saif approves changes to it. The LAUNCH20 lines drop out by themselves after 31 January 2027.

**Turning it on:** paste the new `Code.gs`, save, run `setupDrip` once (it adds the subscribers sheet and a daily 9am trigger for `drip`; Google asks to authorise triggers), then **Manage deployments → Edit → New version**.

## Testing locally
`node mock.js Code.gs` runs this script against in-memory stand-ins for the Sheet, mail and lock services. The harness is `mock.js` in this folder. A Playwright click-through checked:
- the invite opens
- an RSVP is saved and emailed
- the guest list shows the RSVP
- a wrong host key is refused
- a bad code shows a friendly message
- the demos still work
