// Business settings, plans, add-ons and FAQs. One source for the app (App.jsx) and the
// plain pages Google and AI assistants read (source/pages.js), so they never disagree.
// FAQ answers may contain links written as [text](#route).
import { PROMO, promoOn } from './promo.jsx';

export const BRAND = 'The Satin Seal';
export const EMAIL = 'thesatinseal@gmail.com';
export const SOCIALS = [['Instagram', 'https://www.instagram.com/thesatinseal/'], ['TikTok', 'https://www.tiktok.com/@thesatinseal'], ['Facebook', 'https://www.facebook.com/profile.php?id=61597002560660'], ['Pinterest', 'https://uk.pinterest.com/thesatinseal/']];
export const TURNAROUND = '3–5 working days';   // ← your real turnaround
// Wedding Suite's Payhip product.
export const SUITE_URL = 'https://payhip.com/b/za04N';
export const PLANS = [
  { name: 'Essential', price: 35, url: 'https://payhip.com/b/23orf', note: 'A collection design, made yours', features: ['Any design from the collection', 'Your names, wording & date', 'Live countdown, map & add-to-calendar', 'One private link to share anywhere', '2 rounds of changes'] },
  { name: 'Signature', price: 69, url: 'https://payhip.com/b/VJmTW', note: 'Our most loved', popular: true, features: ['Everything in Essential', 'RSVP with guest list', 'Your photos & original music as it opens',
    'Scratch-to-reveal date or secret message', 'English + one more language', 'Matching Save the Date', '4 rounds of changes'] },
  { name: 'Wedding Suite', price: 99, url: SUITE_URL, cta: 'Choose the Suite', note: 'For weddings, Nikah and Walima', features: ['Everything in Signature', 'Every guest’s name on their own invitation', 'A keepsake video of your invitation opening', 'A thank-you page with your photos after the day', 'Save £15 on buying these separately'] },
  { name: 'Bespoke', price: 149, url: 'https://payhip.com/b/nK0XB', note: 'Designed from scratch', features: ['Everything in Signature', 'Custom monogram wax seal', 'Colours matched to your outfits or décor', 'Every part of the day in one invite (ceremony, reception, after-party…)', 'Unlimited languages', 'Priority delivery'] },
];
// Each add-on is its own unlisted Payhip product.
export const ADDONS = [['Guest’s name on their invitation', '+£15', 'f9hvr'], ['Keepsake opening video', '+£15', 'RCmbz'], ['Thank-you page after the event', '+£15', '9w2QY'], ['Express 48-hour delivery', '+£15', 'g7S2P'], ['Extra event or day', '+£20', 'BmI8i'], ['Custom monogram seal', '+£10', 'swDZT'], ['Remove the “Made with” line', '+£10', 't3Oon'], ['QR card for older guests', '+£5', 'IEClM']];
export const FAQS = [
  ['What do my guests actually receive?', 'One private link. When they open it on their phone they break the wax seal and untie the ribbon (or, with The Grand Scroll, open the doors) and see your invitation, with the countdown, map, schedule and RSVP all inside.'],
  ['Do guests need to download anything?', 'No. It opens straight in their phone’s browser from WhatsApp, text, email or social media.'],
  ['Can one invite cover several events?', 'Yes. Ceremony and reception, a welcome dinner, a Christmas Eve party and Boxing Day, or a Mehndi, Nikah and Walima: each gets its own section with its own time and venue. Choose Bespoke and we’ll design the whole celebration as one invitation.'],
  ['Can it be in another language?', 'Yes. Signature includes a second language and Bespoke includes as many as you need, from Polish and Spanish to Urdu and Arabic, including right-to-left scripts.'],
  ['How do RSVPs work?', 'Guests reply inside the invitation with their name, whether they’re coming, how many are in their party and an answer to a question you choose, such as dietary needs. You get an email for every reply, plus a private guest list with totals that you can download as a spreadsheet. RSVP comes with Signature and Bespoke.'],
  ['Can each guest see their own name?', 'Yes. With the guest names add-on, or the Wedding Suite, every guest gets their own link that opens with their name on the invitation, like “Aisha & family”, and their name is already filled in when they RSVP. You paste in your guest list and send each link on WhatsApp in a tap.'],
  ['Can older guests open it without a link?', 'Add a QR card for £5. It’s a print-ready card with your names, date and a code they scan with their phone camera to open the invitation. Print it at home or tuck it into a card.'],
  ['How long does my link stay live?', 'Until 3 months after your celebration, so guests can look back at it. Then we switch it off and delete your guests’ replies. Want it kept longer? Just ask.'],
  ['What happens to my guests’ details?', 'Replies are stored privately and shared only with you. We don’t sell anything, and there are no trackers or adverts in your invitation. Read our [privacy policy](#privacy).'],
  ...(promoOn() ? [['How does the launch offer work?', `Every invitation plan is ${PROMO.salePct}% off until 11:59pm on Sunday 31 January 2027 (UK time). Enter code ${PROMO.code} at checkout. Add-ons are full price. You still get the full service: your private preview and rounds of changes.`]] : []),
  ['Can our invitation play our song?', 'We can’t use chart, film or other well-known songs: they’re protected by copyright and can’t be played inside an invitation without a licence. Instead, Signature and Bespoke invitations play a track from our own original library, written for The Satin Seal: a piano waltz, warm piano and strings, festive bells, party pop, drone and hand drums, a music-box lullaby, or a peaceful fountain and birdsong with no instruments at all. You can also choose no music. If you’ve recorded something yourselves, we can use that instead.'],
  ['How do I order?', `Choose your plan and check out securely. Straight after you pay, you'll get a link to a short form for your names, dates, venues and wording. It takes about five minutes. Questions first? Email us at ${EMAIL} any time.`],
  ['How long does it take?', `You’ll get a private draft to approve within ${TURNAROUND}. Need it sooner? Add express delivery.`],
  ['What if I change my mind?', 'You can cancel for a full refund until we send your first draft. After that, see our [refunds policy](#refunds). If anything we make isn’t right, we fix it free.'],
  ['Is it only for weddings?', 'Not at all: birthdays, Christmas, New Year, engagements, christenings, baby showers, anniversaries, Eid, Diwali and more. If you’re celebrating it, we can seal it.'],
];

// The plain pages built by source/pages.js, linked from the footer.
export const GUIDES = [['Wedding invitations', '/wedding-invitations/'], ['Nikah, Mehndi & Walima', '/nikah-invitations/'], ['Party invitations', '/party-invitations/'], ['Prices explained', '/pricing/'], ['All questions', '/faq/'], ['About us', '/about/']];
