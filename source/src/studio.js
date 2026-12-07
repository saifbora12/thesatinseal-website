// Shared by the design studio (#design), the homepage "try it" builder and the guest preview.
// A design `d` is a small object of colours and wording. It travels in links as base64url JSON,
// so it holds no customer data beyond what the visitor typed into their own browser.
import { SCROLLS } from './Scroll.jsx';
import { derive, mix, lum, PALETTES } from './colours.js';

export const EMAIL = 'thesatinseal@gmail.com';
export const SITE = 'https://thesatinseal.co.uk';

export const FONTS = [
  ['Pinyon Script', "'Pinyon Script', cursive", 1],
  ['Great Vibes', "'Great Vibes', cursive", 1],
  ['Parisienne', "'Parisienne', cursive", .85],
  ['Cormorant', "'Cormorant Garamond', serif", .8],
  ['Playfair', "'Playfair Display', serif", .7],
];
export const MOTIFS = [['leaves', 'Ginkgo & roses'], ['islamic', 'Geometric stars'], ['stars', 'Starlight'], ['snow', 'Snowflakes'], ['balloons', 'Balloons'], ['clouds', 'Clouds'], ['diya', 'Diyas'], ['none', 'Plain']];
export const FX = [['petals', 'Petals'], ['confetti', 'Confetti'], ['stars', 'Gold stars'], ['fireworks', 'Fireworks'], ['none', 'None']];

export const OCCASIONS = {
  Wedding: { kicker: 'Together with their families', n1: 'Emily', amp: '&', n2: 'James', line: 'request the pleasure of your company at their wedding', motif: 'leaves', fx: 'petals', mono: 'E&J', pal: 0, time: '13:00' },
  Engagement: { kicker: 'She said yes!', n1: 'Sophie', amp: '&', n2: 'Daniel', line: 'invite you to celebrate their engagement', motif: 'leaves', fx: 'confetti', mono: 'S&D', pal: 11, time: '19:00' },
  Birthday: { kicker: 'You’re invited to', n1: 'Maya’s', amp: '', n2: '30th', line: 'Cake, music & dancing — come celebrate with me!', motif: 'balloons', fx: 'confetti', mono: '30', pal: 3, time: '19:30' },
  Christmas: { kicker: 'Merry Christmas', n1: 'Christmas', amp: '', n2: 'at the Taylors’', line: 'Turkey, crackers & carols, come and join us', motif: 'snow', fx: 'stars', mono: '✶', pal: 6, time: '14:00' },
  'New Year': { kicker: 'Ring in the new year', n1: 'Hello', amp: '', n2: '2027', line: 'Food, friends & fireworks', motif: 'stars', fx: 'fireworks', mono: '27', pal: 4, time: '20:00' },
  'Baby shower': { kicker: 'Oh baby!', n1: 'A shower', amp: '', n2: 'for Sara', line: 'Tea, cake & tiny clothes', motif: 'clouds', fx: 'confetti', mono: 'B', pal: 2, time: '14:00' },
  Christening: { kicker: 'Please join us for the christening of', n1: 'Olivia', amp: '', n2: 'Rose', line: 'followed by lunch with family & friends', motif: 'clouds', fx: 'petals', mono: 'O', pal: 8, time: '11:00' },
  Anniversary: { kicker: 'Celebrating 25 years', n1: 'Linda', amp: '&', n2: 'Mark', line: 'join us for an evening of love & laughter', motif: 'leaves', fx: 'stars', mono: '25', pal: 1, time: '19:00' },
  Eid: { kicker: 'Eid Mubarak from', n1: 'The Rahman', amp: '', n2: 'Family', line: 'Join us for Eid dinner', motif: 'islamic', fx: 'stars', mono: '☾', pal: 5, time: '18:00' },
  Diwali: { kicker: 'Shubh Deepavali', n1: 'Festival', amp: '', n2: 'of Lights', line: 'Join us for sweets & sparklers', motif: 'diya', fx: 'stars', mono: '✺', pal: 7, time: '18:30' },
};

// Which Grand Scroll layout a studio occasion borrows for the full guest preview.
const SCROLL_FOR = { Wedding: 'wedding', Engagement: 'wedding', Anniversary: 'wedding', Christening: 'baby', 'Baby shower': 'baby', Birthday: 'birthday', Christmas: 'christmas', 'New Year': 'newyear', Eid: 'eid', Diwali: 'diwali' };
const FX_PARTS = { petals: 'particles-petals', confetti: 'particles-confetti', stars: 'particles-sparkle', fireworks: 'particles-sparkle' };

export const dateLabel = (when) => {
  const d = new Date(`${when}T12:00:00`);
  if (!when || isNaN(d)) return '';
  return `${d.toLocaleDateString('en-GB', { weekday: 'long' })} · ${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`;
};

export const occasionPatch = (k) => {
  const o = OCCASIONS[k], pal = PALETTES[o.pal];
  return { occasion: k, kicker: o.kicker, n1: o.n1, amp: o.amp, n2: o.n2, line: o.line, motif: o.motif, fx: o.fx, mono: o.mono, time: o.time, ...pal, palette: pal.name };
};

export const START = (() => {
  const p = occasionPatch('Wedding');
  return { ...p, font: 'Pinyon Script', top: '', when: '2027-06-12', date: dateLabel('2027-06-12'), venue: 'The Orangery · Cheshire', scratch: true, secret: '', music: '', plan: 'Signature' };
})();

export const enc = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const dec = s => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))));

// Keep only the fields a design can have, so a shared link can't smuggle anything else in.
export const clean = (o) => { const out = {}; for (const k of Object.keys(START)) if (o && typeof o[k] === typeof START[k]) out[k] = String(o[k]).slice(0, 300); if (o && typeof o.scratch === 'boolean') out.scratch = o.scratch; return out; };

export function loadDesign() {
  try { const s = localStorage.getItem('tss-design'); if (s) return { ...START, ...JSON.parse(s) }; } catch (e) {}
  return START;
}
export const saveDesign = (d) => { try { localStorage.setItem('tss-design', JSON.stringify(d)); } catch (e) {} };

export const designLink = (d) => `${SITE}/#design=${enc(d)}`;
export const previewLink = (d) => `${SITE}/#see=${enc(d)}`;
export const names = (d) => [d.n1, d.amp, d.n2].filter(x => x && x.trim()).join(' ').replace(/\s+/g, ' ').trim();

/** Turn a studio design into a full Grand Scroll invitation for the guest preview. */
export function toScroll(d) {
  const base = SCROLLS.find(s => s.id === (SCROLL_FOR[d.occasion] || 'wedding')) || SCROLLS[0];
  const { c: e } = derive(d);
  const deep = lum(d.paper) < .1 ? d.paper : lum(d.ink) < .2 ? d.ink : mix(d.ink, '#000000', .5);
  const lightCard = lum(d.card) > .4;
  const accent = d.foil === 'gold' ? '#d6b46c' : d.foil === 'silver' ? '#d3d8de' : d.foil === 'rose' ? '#e8b4a6' : mix(d.ribbon, '#ffffff', .25);
  const c = {
    ...base.c,
    dark: mix(deep, '#000000', .2), dark2: mix(deep, '#000000', .5),
    light: lightCard ? d.card : mix(d.ink, '#ffffff', .7),
    ink: lightCard ? d.ink : deep,
    accent, seal: [e.s1, e.s2], leaf: mix(d.seal, '#ffffff', .3), bloom: mix(d.ribbon, '#ffffff', .4),
  };
  const top = (d.top || '').trim();
  const arabic = /[؀-ۿ]/.test(top);
  const when = /^\d{4}-\d{2}-\d{2}$/.test(d.when || '') ? d.when : base.date.slice(0, 10);
  const time = /^\d{2}:\d{2}$/.test(d.time || '') ? d.time : '13:00';
  const music = d.music === 'none' ? null : d.music || base.music;
  return {
    ...base, id: 'studio-preview', c, music,
    parts: [FX_PARTS[d.fx] || base.parts[0]],
    mono: (d.mono || base.mono).slice(0, 3), kicker: d.kicker || base.kicker,
    title: [d.n1 || ' ', d.n2 || ' '], amp: d.amp,
    date: `${when}T${time}:00`, venue: d.venue || base.venue,
    rtlTop: arabic ? top : null,
    arch: { ...base.arch, top: !arabic && top ? top : base.arch.top, line: d.line || base.arch.line, hosts: [] },
    unbranded: false,
  };
}

/** Fill the order form on this device with the studio design, so the customer doesn't type it twice. */
export function prefillOrder(d, plan, source) {
  let o = {};
  try { o = JSON.parse(localStorage.getItem('tss-order') || '{}'); } catch (e) {}
  const ev = (o.events && o.events[0]) || {};
  const draft = {
    ...o, plan, source, design: 'studio', studioLink: designLink(d), occasion: d.occasion,
    names: names(d), wording: [d.top, d.kicker, d.line].filter(Boolean).join('\n'),
    events: [{ name: '', address: '', ...ev, date: d.when || ev.date || '', time: d.time || ev.time || '', venue: d.venue || ev.venue || '' }, ...((o.events || []).slice(1))],
    music: d.music === 'none' ? 'none' : d.music || 'default', secret: d.secret || o.secret || '',
    colours: `${d.palette} (envelope ${d.paper}, card ${d.card}, text ${d.ink}, seal ${d.seal}, ribbon ${d.ribbon}, foil ${d.foil})`, monogram: d.mono || '',
  };
  try { localStorage.setItem('tss-order', JSON.stringify(draft)); } catch (e) {}
}

// Plans offered at the end of the studio. Prices must match App.jsx PLANS (change only with Saif's OK).
export const STUDIO_PLANS = [
  { name: 'Essential', price: 35, url: 'https://payhip.com/b/23orf', blurb: 'Your design with countdown, map and add-to-calendar. 2 rounds of changes.', music: false, scratch: false },
  { name: 'Signature', price: 69, url: 'https://payhip.com/b/VJmTW', blurb: 'Adds RSVP with guest list, your photos, music, scratch-to-reveal and a matching Save the Date. 4 rounds of changes.', music: true, scratch: true, popular: true },
  { name: 'Wedding Suite', price: 99, url: 'https://payhip.com/b/za04N', blurb: 'Everything in Signature, plus each guest’s name on their invitation, a keepsake video and a thank-you page.', music: true, scratch: true, weddings: true },
  { name: 'Bespoke', price: 149, url: 'https://payhip.com/b/nK0XB', blurb: 'Everything in Signature, plus a custom monogram seal, colours matched to your day and every event in one invitation.', music: true, scratch: true },
];
export const PLAN_SLUG = { Essential: 'essential', Signature: 'signature', 'Wedding Suite': 'suite', Bespoke: 'bespoke' };

// Keep the wax seal initials in step with the names, unless the customer typed their own monogram.
const initials = (d) => d.amp ? `${(d.n1 || '').trim().charAt(0)}${d.amp.trim() || '&'}${(d.n2 || '').trim().charAt(0)}`.toUpperCase() : null;
export function withNames(d, patch) {
  const next = { ...d, ...patch };
  const auto = !d.mono || d.mono === initials(d) || d.mono === OCCASIONS[d.occasion]?.mono;
  const m = initials(next);
  return auto && m && m.length === 3 ? { ...next, mono: m } : next;
}
