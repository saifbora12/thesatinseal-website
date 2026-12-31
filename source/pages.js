// The plain pages Google and AI assistants read. build.mjs turns each entry of PAGES into
// dist/<slug>/index.html, and HOME into the <noscript> copy on the homepage.
// They're real HTML with no JavaScript needed, because most AI tools don't run it.
// Prices, plans, add-ons and FAQs come from src/content.js. Keep every claim true.
import { BRAND, EMAIL, SOCIALS, TURNAROUND, PLANS, ADDONS, FAQS, GUIDES } from './src/content.js';
import { PROMO, promoOn } from './src/promo.jsx';

export const SITE = 'https://thesatinseal.co.uk';
const UPDATED = '2026-12-31'; // change when the wording below changes
const price = n => PLANS.find(p => p.name === n).price;
const extra = n => ADDONS.find(a => a[0].startsWith(n))[1].replace('+', '');
const FROM = Math.min(...PLANS.map(p => p.price));

const esc = s => s.replace(/&(?!\w+;)/g, '&amp;').replace(/</g, '&lt;');
const links = s => esc(s).replace(/\[([^\]]+)\]\(([^)]+)\)/g, (m, t, h) => `<a href="${h.startsWith('#') ? '/' + h : h}">${t}</a>`);
const p = s => `<p>${links(s)}</p>`;
const ul = a => `<ul>${a.map(x => `<li>${links(x)}</li>`).join('')}</ul>`;
const h2 = s => `<h2>${esc(s)}</h2>`;
const h3 = s => `<h3>${esc(s)}</h3>`;
const quote = s => `<blockquote>${links(s)}</blockquote>`;
const table = (head, rows) => `<div class="scroll"><table><thead><tr>${head.map(x => `<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => i ? `<td>${links(x)}</td>` : `<th scope="row">${links(x)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const faq = qs => qs.map(q => { const f = FAQS.find(x => x[0] === q); if (!f) throw new Error('No FAQ: ' + q); return h3(f[0]) + p(f[1]); }).join('');
const cta = (demo, label) => `<p class="cta"><a class="btn" href="/#design">Try it with your names</a> <a class="btn ghost" href="/#scroll/${demo}">${label}</a></p>`;
const shot = (name, alt) => `<img src="/images/${name}.jpg" width="390" height="780" alt="${esc(alt)}">`;
// Removed in the browser once the offer ends, in case the site isn't rebuilt that day.
const offer = () => promoOn() ? `<p class="offer" data-until="${PROMO.end.toISOString()}">Launch offer: ${PROMO.salePct}% off every invitation plan until ${PROMO.endLabel} 2027 with code ${PROMO.code}. Prices on this page are before the discount.</p>` : '';
const planTable = () => table(['Plan', 'Price', 'What you get'], PLANS.map(x => [x.name, `£${x.price}`, x.features.join('. ') + '.']));
const addonTable = () => table(['Add-on', 'Price'], ADDONS.map(a => [a[0], a[1].replace('+', '')]));

export const PAGES = [
  {
    slug: 'wedding-invitations', name: 'Wedding invitations',
    title: 'Digital Wedding Invitations with RSVP, Made for You (UK)',
    desc: `Interactive digital wedding invitations made for you in the UK. Guests tap a wax seal, then find the times, maps and RSVP. One payment, from £${FROM}.`,
    h1: 'Digital wedding invitations your guests open like a real one',
    lead: `The Satin Seal makes interactive wedding invitations for couples in the UK. Your guests tap a wax seal or open two doors on their phone, then find the times, venues, maps, dress code and RSVP in one private link. We make it for you, for one payment from £${FROM}.`,
    shot: ['wedding', 'A Satin Seal wedding invitation on a phone, showing the names Amara and Daniel'],
    body: () => cta('wedding', 'Open a wedding demo')
      + h2('What’s inside a wedding invitation')
      + ul(['An opening your guests do themselves: a wax seal and satin ribbon, or a pair of doors', 'Your names, date and a live countdown', 'The order of the day, with a map for each venue and an add-to-calendar button', 'The dress code, with colours to show what you mean', 'Your photos, your story and a gift-list link, if you want them', 'An RSVP that asks who is coming, how many, and one question of your own'])
      + p(`Photos, your story, music and RSVPs are part of Signature (£${price('Signature')}), the Wedding Suite (£${price('Wedding Suite')}) and Bespoke (£${price('Bespoke')}). Each reply is emailed to you and added to a private guest list with totals, which you can download as a spreadsheet for your caterer. Essential (£${price('Essential')}) has the invitation without them.`)
      + h2('When to send digital wedding invitations')
      + table(['When', 'What to send'], [['4 to 6 months before', 'Save the dates. Make it 6 to 8 months for a wedding abroad, in the summer holidays or at Christmas.'], ['2 to 3 months before', 'Invitations, including evening ones. Make it 3 to 4 months if guests need to book flights or time off.'], ['5 weeks before', 'One friendly reminder to the people who haven’t replied.'], ['4 weeks before', 'Your RSVP date. Set it about two weeks before the caterer needs final numbers.'], ['2 weeks before', 'Final numbers to the caterer.']])
      + p('Our [free wedding guest list](#guest-list) helps you keep track. It comes as a spreadsheet and a printable.')
      + h2('Wording for the awkward bits')
      + h3('Adults only') + quote('We love your little ones, but we’re keeping our day for grown-ups. We hope you’ll enjoy a night off.')
      + h3('No plus ones') + quote('Our venue is small, so we can only invite the people named on this invitation. Thank you for understanding.')
      + h3('Gifts') + quote('Having you there is the present. If you’d like to give something, a little towards our honeymoon would mean a lot.')
      + h3('Evening guests') + quote('Dinner is a small one, but the party isn’t. Please join us from 7.30pm for music, dancing and cake.')
      + h2('Is a made-for-you invitation right for you?')
      + ul(['**Choose a template** if you enjoy designing, have time to edit it yourself and want the lowest price.', '**Choose a free wedding website** if you mainly need a page of information and don’t mind how the invitation itself looks.', '**Choose The Satin Seal** if you want the invitation to feel like an occasion and would like someone else to make it.'])
      + h2('Questions couples ask')
      + faq(['Do guests need to download anything?', 'Can older guests open it without a link?', 'Can each guest see their own name?', 'How long does it take?', 'How long does my link stay live?']),
  },
  {
    slug: 'nikah-invitations', name: 'Nikah, Mehndi and Walima invitations',
    title: 'Digital Nikah, Mehndi & Walima Invitations with RSVP (UK)',
    desc: 'Digital Nikah invitations made for you in the UK, with your Mehndi and Walima in the same link. Maps, dress code, RSVP, and Arabic or Urdu.',
    h1: 'Nikah, Mehndi and Walima invitations in one link',
    lead: 'The Satin Seal makes digital Nikah invitations for families in the UK. One link can hold the Mehndi, Nikah and Walima, each with its own time, venue and map. Guests open it from WhatsApp, with no app to download, and reply inside the invitation.',
    shot: ['nikah', 'A Satin Seal Nikah invitation on a phone, showing the names Hana and Imran'],
    body: () => cta('nikah', 'Open a Nikah demo')
      + h2('What a Nikah invitation includes')
      + ul(['Bismillah at the top in Arabic, if you’d like it', 'Both families’ names, in the order you choose', 'A section for each event, with its own time, venue and map', 'Notes on dress code, prayer space, parking or separate seating', 'A second language on Signature, or as many as you need on Bespoke, including Urdu and Arabic set right to left', 'A choice of original music, including a fountain and birdsong track with no instruments, or no music at all'])
      + h2('Which plan covers several events?')
      + p(`Bespoke (£${price('Bespoke')}) includes every part of the celebration in one invitation. On the other plans you can add an extra event or day for ${extra('Extra event')}. The Wedding Suite (£${price('Wedding Suite')}) also puts each guest’s name on their own invitation, such as “Aisha &amp; family”.`)
      + p(`Everyone who opens a link sees every event on it, and one reply covers the whole invitation. You can use your own question to ask which events they’ll come to. If some guests are only invited to the Walima, email [${EMAIL}](mailto:${EMAIL}) before you order and we’ll suggest the simplest way to do it.`)
      + h2('How to keep three headcounts straight')
      + `<ol>${['Keep one master list, with one row for each household.', 'Add a column for the Mehndi, the Nikah and the Walima. Tick who is invited to which before you send anything.', 'Count people, not families. “The Khans” could be two or nine, so ask for a number with every reply.', 'Ask about allergies and dietary needs once, and give every caterer the same answer.', 'Check the list again before you press send.'].map(x => `<li>${x}</li>`).join('')}</ol>`
      + p('Our [free guest list](#guest-list) is a spreadsheet with a box for each event already set up.')
      + h2('Nikah invitation wording')
      + p('You can use these as they are, or change the names and send us your own.')
      + h3('From both families') + quote('With the blessings of Allah, the Ahmed and Siddiqui families invite you to the Nikah of Hana and Imran. We would be honoured to have you with us.')
      + h3('From the couple') + quote('InshaAllah, we’re getting married. Please join us for our Nikah, and stay for lunch with our families afterwards.')
      + h3('Walima') + quote('Please join us for the Walima of Hana and Imran, to share a meal and make dua for the start of their married life.')
      + h3('Gifts') + quote('Your duas and your presence mean the most to us.')
      + h2('Questions families ask')
      + faq(['Can it be in another language?', 'How do RSVPs work?', 'Can our invitation play our song?', 'How long does it take?']),
  },
  {
    slug: 'party-invitations', name: 'Party invitations',
    title: 'Digital Party Invitations with RSVP: Birthdays, Baby Showers & More',
    desc: `Digital party invitations made for you: birthdays, engagements, baby showers, Eid, Diwali, Christmas and New Year. Opens on any phone. From £${FROM}.`,
    h1: 'Digital party invitations for every celebration',
    lead: `The Satin Seal makes interactive party invitations that guests open on their phone. You choose a design, we add your details, and you share one link by WhatsApp, text or email. Prices start at £${FROM}, or £${price('Signature')} with RSVPs.`,
    shot: ['birthday', 'A Satin Seal birthday invitation on a phone'],
    body: () => cta('birthday', 'Open a birthday demo')
      + h2('Celebrations we make invitations for')
      + table(['Celebration', 'A question worth asking on the RSVP'], [['[Birthdays](#scroll/birthday)', 'Any song requests?'], ['[Baby showers](#scroll/baby) and christenings', 'Any dietary needs?'], ['Engagements and anniversaries', 'Will you be staying over?'], ['[Eid](#scroll/eid) and iftars', 'How many children are coming?'], ['[Diwali](#scroll/diwali)', 'Any dietary needs?'], ['[Christmas](#scroll/christmas)', 'Turkey, nut roast or both?'], ['[New Year’s Eve](#scroll/newyear)', 'Do you need a taxi home?']])
      + p('Hosting in Ramadan? See our [Ramadan and Eid 2027 invitations](#ramadan).')
      + h2('Eight things guests will ask you')
      + p('Put the answers on the invitation and you’ll get far fewer messages.')
      + ul(['What time should I arrive?', 'Where is it, and where do I park?', 'Is everything in the same place?', 'What time does it finish?', 'What do I wear?', 'Can I bring someone?', 'Are children invited?', 'Who do I tell about an allergy?'])
      + p('The finish time is the one people forget. Guests need it to book a taxi, a train or a babysitter.')
      + h2('When a free invitation is enough')
      + p('For a casual get-together, a message in the group chat or a free template does the job. A made-for-you invitation earns its price when it’s a big birthday, there’s a caterer waiting for numbers, or you want guests to feel the occasion before they arrive.')
      + h2('Questions hosts ask')
      + faq(['What do my guests actually receive?', 'How do RSVPs work?', 'Can our invitation play our song?', 'How long does it take?']),
  },
  {
    slug: 'pricing', name: 'Prices',
    title: 'Digital Invitation Prices (UK): What The Satin Seal Costs',
    desc: `The Satin Seal’s digital invitations cost £${PLANS.map(x => x.price).join(', £').replace(/, (£\d+)$/, ' or $1')}. One payment, no subscription and no charge per guest. See what each plan includes.`,
    h1: 'What our digital invitations cost',
    lead: `A Satin Seal invitation costs £${price('Essential')}, £${price('Signature')}, £${price('Wedding Suite')} or £${price('Bespoke')}, depending on the plan. You pay once. There’s no subscription and no charge per guest.`,
    body: () => h2('Plans') + planTable()
      + `<p class="cta">${PLANS.map((x, i) => `<a class="btn${i ? ' ghost' : ''}" href="${x.url}">Order ${x.name}</a>`).join(' ')}</p>`
      + h2('Which plan should you choose?')
      + ul([`**Essential** if you already collect replies another way and want a beautiful invitation to send.`, `**Signature** if you want guests to RSVP in the invitation and need a second language, photos or music.`, `**Wedding Suite** if you’d like each guest’s name on their own invitation, a video to keep and a thank-you page afterwards.`, `**Bespoke** if you want it designed around your own colours, or have several events to fit in one invitation.`])
      + h2('Add-ons') + addonTable()
      + h2('What’s included in every plan')
      + ul([`A private first draft within ${TURNAROUND} of sending us all your details`, 'Rounds of changes: 2 on Essential and 4 on every other plan', 'A link that works for any number of guests', 'The link stays live until 3 months after your celebration'])
      + h2('Buying on Etsy')
      + p('We also sell on Etsy as [TheSatinSealCo](https://www.etsy.com/uk/shop/TheSatinSealCo). Prices are a little higher there because Etsy adds VAT to digital items.')
      + h2('Paying, changing your mind and refunds')
      + faq(['How do I order?', 'What if I change my mind?', 'How long does it take?']),
  },
  {
    slug: 'faq', name: 'Questions and answers',
    title: 'Digital Invitation Questions, Answered | The Satin Seal',
    desc: 'How digital invitations and RSVPs work, what guests see, languages, music, prices, delivery times, privacy and refunds, answered by The Satin Seal.',
    h1: 'Digital invitation questions, answered',
    lead: `The Satin Seal makes interactive digital invitations in the UK, from £${FROM}. These are the questions hosts ask us most. If yours isn’t here, email ${EMAIL}.`,
    body: () => FAQS.filter(f => !/launch offer/.test(f[0])).map(f => h2(f[0]) + p(f[1])).join('') + cta('wedding', 'Open a demo'),
  },
  {
    slug: 'about', name: 'About us', type: 'AboutPage',
    title: 'About The Satin Seal: Digital Invitations Made in Bolton, UK',
    desc: 'The Satin Seal is a small UK business in Bolton making interactive digital invitations for weddings, Nikahs, birthdays and every celebration.',
    h1: 'About The Satin Seal',
    lead: 'The Satin Seal is a small UK business that makes interactive digital invitations for weddings, Nikahs, birthdays and every other celebration. It’s run by Saif Bora from Bolton and sells across the UK online.',
    body: () => h2('Why a seal?')
      + p('A link in a group chat is easy to scroll past. An envelope isn’t. So our invitations start with something to do: tap the wax seal, untie the ribbon, or open the doors. Then everything a guest needs is in one place.')
      + h2('How we work')
      + `<ol>${['You choose a design, or build your own in our free studio.', 'You order, then fill in a short form with your names, dates, venues and wording.', `We send you a private draft within ${TURNAROUND}.`, 'You ask for changes until it’s right, then share your link.'].map(x => `<li>${x}</li>`).join('')}</ol>`
      + h2('What we promise')
      + ul(['No adverts or trackers in your invitation', 'Your guests’ replies are shared only with you, and deleted 3 months after your celebration', 'Only music we have the right to use, from our own original library', 'A full refund if you cancel before we send your first draft'])
      + p('Read our [privacy policy](#privacy), [terms](#terms) and [refunds policy](#refunds).')
      + h2('Facts at a glance')
      + table(['', ''], [['Business', 'The Satin Seal, a trading name of Saif Bora, sole trader'], ['Based in', 'Bolton, Greater Manchester, United Kingdom'], ['Sells', 'Interactive digital invitations with RSVPs, online only'], ['Prices', `£${price('Essential')} to £${price('Bespoke')}, one payment. [See prices](/pricing/)`], ['First draft', `Within ${TURNAROUND}`], ['Contact', `[${EMAIL}](mailto:${EMAIL})`], ['Etsy shop', '[TheSatinSealCo](https://www.etsy.com/uk/shop/TheSatinSealCo)']]).replace(/<thead>.*?<\/thead>/, '')
      + h2('Find us') + ul(SOCIALS.map(([n, u]) => `[${n}](${u})`))
      + p('Do you work in weddings or events? See our [partner programme](#partners).'),
  },
];

const ORG = {
  '@type': 'Organization', '@id': SITE + '/#organization', name: BRAND, url: SITE + '/', email: EMAIL,
  description: 'Interactive digital invitations with RSVPs for weddings, Nikahs, birthdays and every celebration, made in the UK.',
  founder: { '@type': 'Person', name: 'Saif Bora' }, areaServed: 'GB',
  address: { '@type': 'PostalAddress', addressLocality: 'Bolton', addressCountry: 'GB' },
  sameAs: [...SOCIALS.map(s => s[1]), 'https://www.etsy.com/uk/shop/TheSatinSealCo'],
};
const ld = graph => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;
const meta = (title, desc, url, img) => `<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="${BRAND}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}/images/${img}.jpg">
<meta name="twitter:card" content="summary_large_image">`;

const HOME_TITLE = 'The Satin Seal – Interactive digital invitations with RSVP (UK)';
const HOME_DESC = `Digital invitations your guests open on their phone, for weddings, Nikahs, birthdays and every celebration. Made for you in the UK, from £${FROM}.`;
export const homeHead = () => meta(HOME_TITLE, HOME_DESC, SITE + '/', 'share') + '\n' + ld([ORG, { '@type': 'WebSite', name: BRAND, url: SITE + '/', publisher: { '@id': ORG['@id'] } }]);
// Shown only where JavaScript doesn't run, such as most AI crawlers.
export const homeNoscript = () => `<noscript><main style="max-width:44rem;margin:auto;padding:2rem;font-family:Georgia,serif;color:#3a1d2a">
<h1>${BRAND}: interactive digital invitations</h1>
${p(`${BRAND} makes digital invitations for weddings, Nikahs, birthdays, baby showers, Eid, Christmas and every other celebration. Guests open one private link on their phone, tap a wax seal, and find the times, maps, countdown and RSVP inside. We’re a small UK business in Bolton, and we make each invitation for you.`)}
${offer()}${h2('Prices')}${planTable()}${h2('Add-ons')}${addonTable()}
${h2('More about our invitations')}${ul(GUIDES.map(([l, u]) => `[${l}](${u})`))}
${h2('Questions')}${FAQS.filter(f => !/launch offer/.test(f[0])).map(f => h3(f[0]) + p(f[1])).join('')}
<p>Email: <a href="mailto:${EMAIL}">${EMAIL}</a></p></main></noscript>`;

const CSS = `:root{--ivory:#f7f1ea;--plum:#3a1d2a;--mauve:#8d5f6b;--gold:#c39b55;--line:#dccbc3}
*{box-sizing:border-box}body{margin:0;background:var(--ivory);color:var(--plum);font:17px/1.65 Inter,system-ui,sans-serif}
a{color:inherit;text-decoration-color:var(--gold);text-underline-offset:4px}a:focus-visible{outline:3px solid var(--gold);outline-offset:3px}
.bar,.wrap,footer>div{max-width:68rem;margin:auto;padding:0 1.25rem}.bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.25rem 1.5rem;padding-top:1.25rem;padding-bottom:1.25rem}
.logo{font-family:"Pinyon Script",cursive;font-size:1.9rem;line-height:1;text-decoration:none}.logo span{font:600 .65rem Inter,sans-serif;margin-right:.35rem}
nav{display:flex;flex-wrap:wrap;gap:0 1.25rem;font-size:.95rem}nav a{text-decoration:none;padding:.5rem 0}nav a[aria-current]{text-decoration:underline;text-decoration-color:var(--gold)}
h1,h2,h3{font-family:"Cormorant Garamond",Georgia,serif;font-weight:600;line-height:1.1;text-wrap:balance}
h1{font-size:clamp(2.6rem,6vw,4.25rem);margin:0 0 1.25rem;letter-spacing:-.01em}h2{font-size:2.1rem;margin:3.25rem 0 .9rem}h3{font-size:1.5rem;margin:1.75rem 0 .4rem}
.hero{display:grid;gap:2.5rem;padding:2.5rem 0 0;align-items:center}.lead{font-size:1.2rem;max-width:38rem;margin:0}.body{max-width:44rem;padding-bottom:4rem}
.hero img{width:min(62vw,250px);height:auto;border-radius:1.75rem;margin:auto;display:block;box-shadow:0 24px 50px -20px rgba(58,29,42,.5)}
@media(min-width:760px){.hero.pic{grid-template-columns:1.5fr 1fr}}
.offer{background:#efdcdc;border-radius:.75rem;padding:.9rem 1.1rem;max-width:44rem;margin:2rem 0 0}
.cta{display:flex;flex-wrap:wrap;gap:.75rem;margin:2rem 0}.btn{background:var(--plum);color:var(--ivory);border:1px solid var(--plum);border-radius:99px;padding:.8rem 1.5rem;font-weight:600;text-decoration:none}.btn.ghost{background:none;color:var(--plum)}
li{margin:.4rem 0}ul,ol{padding-left:1.3rem}li::marker{color:var(--mauve)}
blockquote{margin:.4rem 0 0;font:500 1.35rem/1.4 "Cormorant Garamond",Georgia,serif;color:var(--mauve)}
.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:1rem}th,td{text-align:left;vertical-align:top;padding:.8rem 1rem .8rem 0;border-bottom:1px solid var(--line)}tbody th{font-weight:600;min-width:8rem}
footer{background:var(--plum);color:var(--ivory);padding:3rem 0;font-size:.95rem}footer nav{margin:1rem 0 1.5rem}footer p{margin:.3rem 0}`;

const bold = s => s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
export const renderPage = g => {
  const url = `${SITE}/${g.slug}/`;
  const nav = c => GUIDES.map(([l, u]) => `<a href="${u}"${c && u === `/${g.slug}/` ? ' aria-current="page"' : ''}>${esc(l)}</a>`).join('');
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${meta(g.title, g.desc, url, 'share')}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Inter:wght@400;600&family=Pinyon+Script&display=swap" rel="stylesheet">
<style>${CSS}</style>
${ld([ORG, { '@type': g.type || 'WebPage', name: g.h1, url, description: g.desc, dateModified: UPDATED, inLanguage: 'en-GB', about: { '@id': ORG['@id'] }, publisher: { '@id': ORG['@id'] } },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: BRAND, item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: g.name, item: url }] }])}
</head>
<body>
<header class="bar"><a class="logo" href="/" aria-label="${BRAND} home"><span>The</span>Satin Seal</a><nav aria-label="Main">${nav(true)}</nav></header>
<main class="wrap">
<div class="hero${g.shot ? ' pic' : ''}"><div><h1>${esc(g.h1)}</h1><p class="lead">${esc(g.lead)}</p></div>${g.shot ? shot(...g.shot) : ''}</div>
${g.slug === 'about' ? '' : offer()}
<div class="body">${bold(g.body())}</div>
</main>
<footer><div><a class="logo" href="/"><span>The</span>Satin Seal</a><nav aria-label="Footer">${nav()}<a href="/#guest-list">Free guest list</a><a href="/#privacy">Privacy</a><a href="/#terms">Terms</a><a href="/#refunds">Refunds</a></nav>
<p>${BRAND} is a trading name of Saif Bora, Bolton, UK. <a href="mailto:${EMAIL}">${EMAIL}</a></p></div></footer>
<script>document.querySelectorAll('[data-until]').forEach(function(e){if(new Date()>new Date(e.dataset.until))e.remove()})</script>
</body>
</html>
`;
};

export const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['', ...PAGES.map(g => g.slug + '/')].map(u => `  <url>\n    <loc>${SITE}/${u}</loc>\n    <lastmod>${UPDATED}</lastmod>\n  </url>`).join('\n')}
</urlset>
`;
