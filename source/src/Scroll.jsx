import React, { useEffect, useMemo, useRef, useState } from 'react';
import { sealPoints } from './motifs.js';
import { sendRsvp, hasApi } from './api.js';

/* ------------------------------------------------------------------ */
/*  THE GRAND SCROLL – a whole invitation "website" in one link.       */
/*  One component, re-themed for every occasion by the configs below.  */
/* ------------------------------------------------------------------ */

const SCRIPT = "'Great Vibes','Pinyon Script',cursive";
const SERIF = "'Cormorant Garamond',Georgia,serif";
const SANS = "'Inter',system-ui,sans-serif";

export const SCROLLS = [
  {
    id: 'wedding', music: 'ivory-waltz', label: 'Wedding', name: 'Evergreen Vow', parts: ['particles-petals'],
    c: { dark: '#122b24', dark2: '#0b1d18', light: '#f3ecdf', ink: '#1f3a31', accent: '#c8a96a', seal: ['#e3c98f', '#a9873f'], leaf: '#7f9b7a', bloom: '#f4ead6' },
    mono: 'A&D', kicker: 'We’re getting married', title: ['Amara', 'Daniel'], amp: '&',
    date: '2027-09-18T13:00:00', venue: 'Thornbury Hall, Cheshire', tagline: 'The beginning of forever',
    arch: { top: 'Together with their families', line: 'Two hearts, one home, and a day we’d love to share with you.', hosts: [['The Okafor family', 'Mr & Mrs Okafor'], ['The Hughes family', 'Mr & Mrs Hughes']] },
    schedule: [['13:00', 'Ceremony', 'The Orangery', 'rings'], ['14:30', 'Drinks reception', 'The Rose Garden', 'glass'], ['17:00', 'Wedding breakfast', 'The Great Hall', 'plate'], ['20:00', 'First dance & party', 'The Great Hall', 'music']],
    dress: { title: 'Black tie optional', note: 'Think evening greens, champagne and ivory. Comfortable shoes for the garden are a good idea.', swatches: ['#1d4a3c', '#c8a96a', '#efe5d2', '#2b2b2b'] },
    story: { title: 'Our story', text: 'From a rainy bus stop to this. Here are a few of our favourite moments along the way.' },
    gifts: { title: 'Gifts', text: 'Your presence is the only present we need. If you’d like to give something, a contribution to our honeymoon fund would be wonderful.', button: 'View honeymoon fund' },
    rsvp: { by: 'Please reply by 1 August 2027', q: 'Any dietary needs?' }, close: ['Forever & always', 'See you on the big day'],
  },
  {
    id: 'nikah', music: 'garden-courtyard', label: 'Nikah', name: 'Pearl Nikah', parts: ['particles-lanterns'], rtlTop: 'بسم الله الرحمن الرحيم',
    c: { dark: '#14302f', dark2: '#0c2120', light: '#f6f0e4', ink: '#1d3c3a', accent: '#d2b277', seal: ['#e8d3a2', '#b08d4a'], leaf: '#8fae9f', bloom: '#fbf4e6' },
    mono: 'H&I', kicker: 'The Nikah of', title: ['Hana', 'Imran'], amp: '&',
    date: '2027-06-05T12:30:00', venue: 'The Ivory Rooms, Manchester', tagline: 'With the blessings of Allah',
    arch: { top: 'Together with their families', line: 'We would be honoured to have you with us as we begin our life together.', hosts: [['The Ahmed family', 'Mr & Mrs Ahmed'], ['The Siddiqui family', 'Mr & Mrs Siddiqui']] },
    schedule: [['12:30', 'Nikah ceremony', 'The Ivory Rooms', 'moon'], ['14:00', 'Lunch', 'The Garden Suite', 'plate'], ['18:30', 'Walima reception', 'The Grand Hall', 'glass'], ['21:00', 'Dessert & farewell', 'The Grand Hall', 'gift']],
    dress: { title: 'Elegant & modest', note: 'Soft pastels, ivory and gold are perfect. Separate seating is available for those who prefer it.', swatches: ['#f2e6d0', '#d2b277', '#a9c1b5', '#e9c9c4'] },
    story: { title: 'Our journey', text: 'A few moments from the road that brought our families together.' },
    gifts: { title: 'Gifts', text: 'Your duas and your presence mean the most to us. If you wish to give a gift, details are below.', button: 'Gift details' },
    rsvp: { by: 'Please reply by 1 May 2027', q: 'Any dietary needs?' }, close: ['With love and duas', 'We can’t wait to see you'],
  },
  {
    id: 'christmas', music: 'snowfall', label: 'Christmas', name: 'Holly Night', parts: ['particles-snow'],
    c: { dark: '#16291f', dark2: '#0d1b14', light: '#f5efe4', ink: '#3b1a1d', accent: '#d1aa5e', seal: ['#c44a4f', '#7d1c24'], leaf: '#5d8a6a', bloom: '#d9474e' },
    mono: 'T', kicker: 'You’re invited to', title: ['Christmas', 'at the Taylors’'], amp: '',
    date: '2026-12-25T13:00:00', venue: '14 Elm Grove, Bolton', tagline: 'Crackers, carols and far too much food',
    arch: { top: 'Merry Christmas', line: 'Come hungry, bring your best festive jumper and stay as long as you like.', hosts: [['Hosted by', 'Sam & Priya Taylor']] },
    schedule: [['13:00', 'Arrivals & mulled drinks', 'The front room', 'glass'], ['14:00', 'Christmas dinner', 'The dining room', 'plate'], ['16:00', 'Presents & party games', 'By the tree', 'gift'], ['19:00', 'Film, dessert & a cuppa', 'The snug', 'star']],
    dress: { title: 'Festive & comfy', note: 'Christmas jumpers very welcome. Prizes for the loudest one.', swatches: ['#a3262d', '#1e4a35', '#d1aa5e', '#f5efe4'] },
    story: { title: 'Christmas past', text: 'A few favourite photos from Christmases gone by.' },
    gifts: { title: 'Secret Santa', text: 'We’re doing Secret Santa this year. Your name is inside the envelope: please keep it to around £15.', button: 'Reveal my person' },
    rsvp: { by: 'Please reply by 12 December', q: 'Turkey, nut roast or both?' }, close: ['Merry Christmas', 'See you on the big day'],
  },
  {
    id: 'eid', music: 'garden-courtyard', label: 'Eid', name: 'Moonlit Eid', parts: ['particles-lanterns'], rtlTop: 'عيد مبارك',
    c: { dark: '#0f2a33', dark2: '#081b22', light: '#f4efe3', ink: '#123843', accent: '#d8b46a', seal: ['#e7cf95', '#a7833b'], leaf: '#6f9e93', bloom: '#f7eedb' },
    mono: 'R', kicker: 'Eid Mubarak', title: ['Eid dinner', 'with the Rahmans'], amp: '',
    date: '2027-03-13T18:00:00', venue: '27 Cedar Avenue, Blackburn', tagline: 'Family, feasting and sweet things',
    arch: { top: 'Eid Mubarak', line: 'Join us to celebrate Eid with an evening of food, family and good company.', hosts: [['Hosted by', 'Yusuf & Amina Rahman']] },
    schedule: [['18:00', 'Welcome & dates', 'The front garden', 'moon'], ['19:00', 'Eid dinner', 'The dining room', 'plate'], ['20:30', 'Desserts & Eidi for the kids', 'The lounge', 'gift'], ['21:30', 'Family photos', 'By the lanterns', 'star']],
    dress: { title: 'Your Eid best', note: 'Wear your favourite Eid outfit. Deep greens and golds will look lovely in the photos.', swatches: ['#1b5a52', '#d8b46a', '#f4efe3', '#5a2a4a'] },
    story: { title: 'Eid memories', text: 'A few favourite moments from Eids past.' },
    gifts: { title: 'No gifts needed', text: 'Please don’t bring anything but yourselves. If you’d like to, a dessert to share is always welcome.', button: 'Tell us what you’re bringing' },
    rsvp: { by: 'Please reply by 6 March', q: 'How many children are coming?' }, close: ['Eid Mubarak', 'See you there'],
  },
  {
    id: 'diwali', music: 'diya-nights', label: 'Diwali', name: 'Festival of Light', parts: ['particles-diyas'],
    c: { dark: '#4a1220', dark2: '#2f0a14', light: '#fbf1e1', ink: '#55162a', accent: '#efb04a', seal: ['#f2c46b', '#c27a1f'], leaf: '#e08a2e', bloom: '#f6c453' },
    mono: 'P', kicker: 'Shubh Deepavali', title: ['Diwali', 'at the Patels’'], amp: '',
    date: '2027-10-30T18:00:00', venue: '8 Marigold Close, Leicester', tagline: 'Light, sweets and family',
    arch: { top: 'Happy Diwali', line: 'Come and light up the evening with us: diyas, dinner, sweets and dancing.', hosts: [['Hosted by', 'Raj & Meera Patel']] },
    schedule: [['18:00', 'Diya lighting & puja', 'The garden', 'flame'], ['19:00', 'Dinner', 'The dining room', 'plate'], ['20:30', 'Sweets & sparklers', 'The garden', 'star'], ['21:30', 'Music & dancing', 'The lounge', 'music']],
    dress: { title: 'Festive colours', note: 'Bright, bold and sparkly. Saris, kurtas and lehengas all very welcome.', swatches: ['#c0392b', '#efb04a', '#7a1f4a', '#1f6b5a'] },
    story: { title: 'Diwali memories', text: 'Rangoli, sparklers and far too many sweets. A few favourites from past years.' },
    gifts: { title: 'Bring a sweet', text: 'No gifts please. If you’d like to bring something, a box of your favourite mithai to share is perfect.', button: 'Tell us what you’re bringing' },
    rsvp: { by: 'Please reply by 20 October', q: 'Any dietary needs?' }, close: ['Shubh Deepavali', 'See you there'],
  },
  {
    id: 'birthday', music: 'sparkler', label: 'Birthday', name: 'Velvet Thirty', parts: ['particles-confetti'],
    c: { dark: '#2f1734', dark2: '#1d0d21', light: '#f8eef2', ink: '#4a2350', accent: '#e0b07a', seal: ['#d9a4c2', '#8e4a78'], leaf: '#b787b1', bloom: '#f3c7da' },
    mono: 'M', kicker: 'Let’s celebrate', title: ['Maya’s', '30th'], amp: '',
    date: '2027-01-23T19:00:00', venue: 'The Velvet Room, Manchester', tagline: 'A night to remember',
    arch: { top: 'You’re invited', line: 'Thirty years deserves a proper party. Come for dinner, stay for the dancing.', hosts: [['Hosted by', 'Maya & friends']] },
    schedule: [['19:00', 'Drinks', 'The bar', 'glass'], ['20:00', 'Dinner', 'The private dining room', 'plate'], ['21:30', 'Cake & speeches', 'The private dining room', 'cake'], ['22:00', 'Dancing', 'The Velvet Room', 'music']],
    dress: { title: 'Dress to impress', note: 'Sparkle strongly encouraged. Plum, pink or anything that shines.', swatches: ['#4a2350', '#e0b07a', '#f3c7da', '#111111'] },
    story: { title: 'Thirty years of Maya', text: 'Bad haircuts, best friends and big nights. A few highlights.' },
    gifts: { title: 'Gifts', text: 'Your company is the gift! If you insist, Maya is saving for a trip to Japan.', button: 'Chip in to Japan' },
    rsvp: { by: 'Please reply by 9 January', q: 'Song request for the DJ?' }, close: ['Thirty & thriving', 'See you on the dance floor'],
  },
  {
    id: 'newyear', music: 'sparkler', label: 'New Year', name: 'Midnight Gold', parts: ['particles-sparkle'],
    c: { dark: '#0e1630', dark2: '#070c1d', light: '#f3efe6', ink: '#16213f', accent: '#d9b866', seal: ['#ead18d', '#a5822f'], leaf: '#8a95b8', bloom: '#efe1b4' },
    mono: '27', kicker: 'Ring in the new year', title: ['New Year’s Eve', 'at the Glass House'], amp: '',
    date: '2026-12-31T20:00:00', venue: 'The Glass House, Leeds', tagline: 'Food, friends and fireworks',
    arch: { top: 'Goodbye 2026', line: 'Let’s say goodbye to the year together, with dinner, dancing and a midnight toast.', hosts: [['Hosted by', 'Leo & Nadia']] },
    schedule: [['20:00', 'Drinks & canapés', 'The Conservatory', 'glass'], ['21:00', 'Dinner', 'The Long Table', 'plate'], ['23:59', 'The countdown', 'The Terrace', 'star'], ['00:00', 'Fireworks & dancing', 'The Terrace', 'music']],
    dress: { title: 'Black & gold', note: 'Black tie, sequins, a touch of gold. Bring a coat for the fireworks.', swatches: ['#111111', '#d9b866', '#f3efe6', '#1d2a55'] },
    story: { title: 'The year in pictures', text: 'A few of the best moments from the last twelve months.' },
    gifts: { title: 'Bring a bottle', text: 'No gifts, just bring your favourite drink (any kind) and your best resolution.', button: 'Tell us what you’re bringing' },
    rsvp: { by: 'Please reply by 20 December', q: 'Your New Year’s resolution?' }, close: ['Happy New Year', 'See you at midnight'],
  },
  {
    id: 'baby', music: 'little-star', label: 'Baby shower', name: 'Little Garden', parts: ['particles-bubbles'],
    c: { dark: '#4f6652', dark2: '#3a4d3d', light: '#f6f2e8', ink: '#3e5241', accent: '#d8b98a', seal: ['#c7d6c0', '#7e9a7f'], leaf: '#9db59b', bloom: '#fbeee9' },
    mono: 'S', kicker: 'Oh baby!', title: ['A shower', 'for Sara'], amp: '',
    date: '2027-03-06T14:00:00', venue: 'The Garden Café, Bury', tagline: 'Tea, cake and tiny socks',
    arch: { top: 'Baby is on the way', line: 'Join us for an afternoon of tea, cake and games as we celebrate Sara and her little one.', hosts: [['Hosted by', 'Sophie & Grace']] },
    schedule: [['14:00', 'Welcome & mocktails', 'The Garden Café', 'glass'], ['14:30', 'Games', 'The garden room', 'star'], ['15:30', 'Afternoon tea', 'The garden room', 'cake'], ['16:30', 'Gifts & well wishes', 'The garden room', 'gift']],
    dress: { title: 'Soft pastels', note: 'Sage, cream, blush or butter yellow. Comfy and pretty.', swatches: ['#9db59b', '#f6f2e8', '#f1cfc6', '#f3e3a6'] },
    story: { title: 'Bump to baby', text: 'A few moments from the last few months.' },
    gifts: { title: 'Gift list', text: 'Sara has a small gift list. Books for the baby’s first library are also very welcome.', button: 'View gift list' },
    rsvp: { by: 'Please reply by 20 February', q: 'Any dietary needs?' }, close: ['With love', 'See you there'],
  },
];

/* ---------- helpers ---------- */
function useReveal(threshold = .25) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (!('IntersectionObserver' in window)) { setOn(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold });
    io.observe(el); return () => io.disconnect();
  }, []);
  return [ref, on];
}
const rise = (on, d = 0) => ({ opacity: on ? 1 : 0, transform: on ? 'none' : 'translateY(26px)', filter: on ? 'none' : 'blur(4px)', transition: `opacity .9s ${d}s ease, transform 1s ${d}s cubic-bezier(.2,.8,.2,1), filter .9s ${d}s ease` });
const fmtDate = (d) => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

/* ---------- ornaments ---------- */
function Wreath({ c, size = 260 }) {
  const R = 100;
  const items = useMemo(() => {
    const out = [];
    for (const side of [-1, 1]) {
      for (let i = 0; i < 24; i++) {
        const th = (96 + i * 6.6) * Math.PI / 180, off = i % 2 ? 9 : -9, r = R + off;
        const x = 130 + side * Math.cos(th) * r, y = 130 + Math.sin(th) * r;
        const tan = (th * 180 / Math.PI + 90) * (side > 0 ? 1 : -1) + (side > 0 ? 0 : 180);
        const s = 1.15 - i * .02;
        out.push({ k: 'l', x, y, rot: tan + (i % 2 ? 32 : -32) * side, s });
        if (i % 5 === 2) out.push({ k: 'b', x: 130 + side * Math.cos(th) * R, y: 130 + Math.sin(th) * R, s: 1.25 - i * .025 });
        if (i % 5 === 4) out.push({ k: 'd', x: 130 + side * Math.cos(th) * (R + 15), y: 130 + Math.sin(th) * (R + 15) });
      }
    }
    return out;
  }, []);
  const arc = (side) => 'M' + Array.from({ length: 30 }, (_, k) => { const t = (96 + k * 5.4) * Math.PI / 180; return `${(130 + side * Math.cos(t) * R).toFixed(1)} ${(130 + Math.sin(t) * R).toFixed(1)}`; }).join(' L');
  return (
    <svg viewBox="0 0 260 260" width={size} height={size} style={{ overflow: 'visible', display: 'block' }} aria-hidden="true">
      <path d={arc(-1)} fill="none" stroke={c.leaf} strokeOpacity=".6" strokeWidth="1.2" />
      <path d={arc(1)} fill="none" stroke={c.leaf} strokeOpacity=".6" strokeWidth="1.2" />
      {items.filter(it => it.k === 'l').map((it, i) => <ellipse key={i} cx={it.x} cy={it.y} rx={11 * it.s} ry={4.2 * it.s} fill={c.leaf} fillOpacity={.7 + (i % 3) * .1} transform={`rotate(${it.rot} ${it.x} ${it.y})`} />)}
      {items.filter(it => it.k === 'd').map((it, i) => <circle key={i} cx={it.x} cy={it.y} r="2" fill={c.accent} fillOpacity=".8" />)}
      {items.filter(it => it.k === 'b').map((it, i) => <g key={i} transform={`translate(${it.x} ${it.y}) scale(${it.s})`}>
        {[0, 72, 144, 216, 288].map(r => <ellipse key={r} cx="0" cy="-5.2" rx="3.9" ry="5.6" fill={c.bloom} stroke="rgba(0,0,0,.08)" strokeWidth=".4" transform={`rotate(${r})`} />)}
        <circle r="2.5" fill={c.accent} />
      </g>)}
    </svg>
  );
}

function WaxSeal({ c, mono, size = 96 }) {
  const id = 'ws' + mono.replace(/\W/g, '') + c.seal[1].slice(1);
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden="true" style={{ display: 'inline-block', filter: 'drop-shadow(0 8px 14px rgba(0,0,0,.35))' }}>
      <defs><radialGradient id={id} cx="36%" cy="30%" r="80%"><stop offset="0" stopColor={c.seal[0]} /><stop offset=".75" stopColor={c.seal[1]} /></radialGradient></defs>
      <polygon points={sealPoints()} fill={`url(#${id})`} />
      <circle cx="60" cy="60" r="38" fill="none" stroke="rgba(0,0,0,.22)" strokeWidth="2.5" />
      <circle cx="60" cy="60" r="34" fill="none" stroke="rgba(255,255,255,.25)" strokeWidth="1" />
      <text x="60" y={mono.length > 2 ? 70 : 74} textAnchor="middle" fontFamily={SCRIPT} fontSize={mono.length > 2 ? 30 : 40} fill="rgba(0,0,0,.28)">{mono}</text>
      <text x="59" y={mono.length > 2 ? 69 : 73} textAnchor="middle" fontFamily={SCRIPT} fontSize={mono.length > 2 ? 30 : 40} fill="rgba(255,255,255,.35)">{mono}</text>
    </svg>
  );
}

const ICONS = {
  rings: <><circle cx="11" cy="14" r="5.5" /><circle cx="17" cy="14" r="5.5" /><path d="M9 7l2-3 2 3" /></>,
  glass: <><path d="M8 4h8l-1 6a3 3 0 0 1-6 0z" /><path d="M12 13v6M9 20h6" /><path d="M17 4h4l-1 4a2 2 0 0 1-3 0" /></>,
  plate: <><circle cx="12" cy="13" r="6" /><circle cx="12" cy="13" r="3.5" /><path d="M3 6v6M4.5 6v14M20 6c-1.5 1-2 3-2 5h2v9" /></>,
  music: <><path d="M9 18V6l10-2v12" /><circle cx="7" cy="18" r="2.2" /><circle cx="17" cy="16" r="2.2" /></>,
  moon: <><path d="M15 4a8 8 0 1 0 5 13A7 7 0 0 1 15 4z" /><path d="M19 5l.6 1.4L21 7l-1.4.6L19 9l-.6-1.4L17 7l1.4-.6z" /></>,
  gift: <><rect x="4" y="10" width="16" height="10" rx="1" /><path d="M3 7h18v3H3zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0" /></>,
  star: <path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.3 6-5.4-3.1-5.4 3.1 1.3-6L3.4 9.3l6-.7z" />,
  flame: <><path d="M12 3c3 4 5 6 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-8z" /><path d="M5 20h14" /></>,
  cake: <><path d="M4 20h16v-7H4zM4 16c2 1.5 4-1 6 0s4 1.5 6 0 3-1 4 0" /><path d="M12 13V9M12 6.5c-1-1 0-2.5 0-3 0 .5 1 2 0 3z" /></>,
};
const Icon = ({ k, color }) => <svg viewBox="0 0 24 24" width="26" height="26" style={{ display: 'inline-block', flex: 'none' }} fill="none" stroke={color} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">{ICONS[k] || ICONS.star}</svg>;

function Divider({ color }) {
  return <svg viewBox="0 0 160 14" width="120" height="12" style={{ display: 'block', margin: '0 auto' }}><path d="M2 7H64M96 7h62" stroke={color} strokeWidth=".8" /><path d="M80 1l5 6-5 6-5-6z" fill="none" stroke={color} strokeWidth=".9" /><circle cx="70" cy="7" r="1.3" fill={color} /><circle cx="90" cy="7" r="1.3" fill={color} /></svg>;
}

/* Floating particles in the night sky, different per occasion. */
function Particles({ kind, c }) {
  const list = useMemo(() => Array.from({ length: 22 }, (_, i) => ({ x: (i * 37) % 100, d: 6 + (i * 7) % 9, delay: -((i * 13) % 17), s: .6 + ((i * 29) % 10) / 10, r: (i % 2 ? 1 : -1) })), []);
  return <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
    {list.map((p, i) => {
      let el, anim = `gs-fall ${p.d + 4}s ${p.delay}s linear infinite`;
      if (kind === 'particles-snow') el = <div style={{ width: 5 * p.s, height: 5 * p.s, borderRadius: 9, background: '#fff', opacity: .8 }} />;
      else if (kind === 'particles-petals') el = <div style={{ width: 9 * p.s, height: 6 * p.s, borderRadius: '70% 0 70% 0', background: c.bloom, opacity: .7 }} />;
      else if (kind === 'particles-confetti') el = <div style={{ width: 4 * p.s + 2, height: 8 * p.s + 2, background: [c.accent, c.bloom, c.leaf, '#fff'][i % 4], opacity: .85 }} />;
      else if (kind === 'particles-bubbles') { el = <div style={{ width: 10 * p.s, height: 10 * p.s, borderRadius: 99, border: '1px solid rgba(255,255,255,.6)', background: 'rgba(255,255,255,.08)' }} />; anim = `gs-rise ${p.d + 6}s ${p.delay}s linear infinite`; }
      else if (kind === 'particles-lanterns' || kind === 'particles-diyas') { el = <div style={{ width: 6 * p.s, height: 6 * p.s, borderRadius: 99, background: c.accent, boxShadow: `0 0 ${12 * p.s}px ${4 * p.s}px ${c.accent}66` }} />; anim = `gs-rise ${p.d + 8}s ${p.delay}s linear infinite`; }
      else { el = <div style={{ width: 3 * p.s + 1, height: 3 * p.s + 1, borderRadius: 9, background: c.accent, boxShadow: `0 0 8px 2px ${c.accent}88` }} />; anim = `gs-twinkle ${2 + p.d / 4}s ${p.delay / 4}s ease-in-out infinite`; }
      return <div key={i} style={{ position: 'absolute', left: `${p.x}%`, top: anim.startsWith('gs-twinkle') ? `${(i * 53) % 90}%` : 0, animation: anim, '--r': p.r }}>{el}</div>;
    })}
  </div>;
}

/* Night-sky backdrop with an arched window and strings of lights. */
function Backdrop({ c }) {
  const bulbs = (y0, sag, n) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [6 + t * 88, y0 + Math.sin(t * Math.PI) * sag]; });
  return <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(120% 70% at 50% 15%, ${c.dark} 0%, ${c.dark2} 70%)` }}>
    <svg viewBox="0 0 100 180" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden="true">
      <g fill="none" stroke={c.accent} strokeOpacity=".22" strokeWidth=".35">
        <path d="M18 180V70a32 32 0 0 1 64 0v110" /><path d="M24 180V72a26 26 0 0 1 52 0v108" />
        <path d="M50 46v134M24 100h52M24 130h52" strokeOpacity=".12" />
      </g>
      {[[14, 10, 11], [30, 12, 13]].map(([y, s, n], k) => <g key={k}>
        <path d={`M6 ${y} Q50 ${y + s * 2} 94 ${y}`} fill="none" stroke={c.accent} strokeOpacity=".25" strokeWidth=".25" />
        {bulbs(y, s, n).map(([x, yy], i) => <circle key={i} cx={x} cy={yy} r=".9" fill={c.accent} style={{ animation: `gs-twinkle ${2 + (i % 4) * .6}s ${-i * .3}s ease-in-out infinite`, filter: 'url(#gs-glow)' }} />)}
      </g>)}
      <defs><filter id="gs-glow" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation=".8" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
    </svg>
  </div>;
}

/* ---------- music as it opens ---------- */
// The Satin Seal's own original tracks (composed in tools/invite-music/compose.py).
// Chart and film songs are copyrighted, so invitations only ever play these, or a
// recording the customer made and owns (an https URL), or nothing (music: null).
export const MUSIC = [
  { id: 'ivory-waltz', name: 'Ivory Waltz', mood: 'Romantic piano waltz' },
  { id: 'golden-hour', name: 'Golden Hour', mood: 'Warm piano and strings' },
  { id: 'garden-courtyard', name: 'Garden Courtyard', mood: 'Fountain and birdsong, no instruments' },
  { id: 'snowfall', name: 'Snowfall', mood: 'Festive bells and sleigh bells' },
  { id: 'sparkler', name: 'Sparkler', mood: 'Bright party pop' },
  { id: 'diya-nights', name: 'Diya Nights', mood: 'Drone, plucked strings and hand drums' },
  { id: 'little-star', name: 'Little Star', mood: 'Music-box lullaby' },
];
export const musicSrc = (m) => !m ? null : /^https:\/\//.test(m) ? m : MUSIC.some(t => t.id === m) ? `/music/${m}.mp3` : null;

function useMusic(src) {
  const a = useRef(null), want = useRef(false), fade = useRef(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const vis = () => { const el = a.current; if (!el) return; if (document.hidden) el.pause(); else if (want.current) el.play().catch(() => {}); };
    document.addEventListener('visibilitychange', vis);
    return () => { document.removeEventListener('visibilitychange', vis); clearInterval(fade.current); a.current?.pause(); a.current = null; want.current = false; };
  }, [src]);
  const play = () => {
    if (!src) return;
    let el = a.current;
    if (!el) {
      el = new Audio(src); el.loop = true; el.preload = 'auto';
      el.addEventListener('play', () => setPlaying(true)); el.addEventListener('pause', () => setPlaying(false));
      a.current = el;
    }
    want.current = true; el.volume = 0;
    el.play().catch(() => setPlaying(false));
    clearInterval(fade.current);
    fade.current = setInterval(() => { if (el.volume >= .7) clearInterval(fade.current); else el.volume = Math.min(.7, el.volume + .05); }, 120);
  };
  const toggle = () => { if (playing) { want.current = false; a.current?.pause(); } else play(); };
  return { play, toggle, playing };
}

function MusicButton({ c, playing, onClick }) {
  return <button onClick={onClick} aria-label={playing ? 'Pause the music' : 'Play the music'} aria-pressed={playing}
    style={{ position: 'absolute', top: 14, right: 14, width: 40, height: 40, borderRadius: 999, display: 'grid', placeItems: 'center', cursor: 'pointer',
      background: `${c.dark2}b3`, border: `1px solid ${c.accent}80`, backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)', pointerEvents: 'auto', animation: 'gs-in .8s 1.2s both' }}>
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={c.accent} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 18V6l10-2v12" /><circle cx="7" cy="18" r="2.2" /><circle cx="17" cy="16" r="2.2" />
      {!playing && <path d="M3 3l18 18" />}
    </svg>
  </button>;
}

/* ---------- sections ---------- */
function Cover({ v, open, onOpen }) {
  const { c } = v;
  const door = (side) => ({
    position: 'absolute', top: 0, bottom: 0, width: '50.5%', [side]: 0,
    background: `radial-gradient(140% 90% at ${side === 'left' ? '100%' : '0%'} 50%, ${c.dark} 0%, ${c.dark2} 80%)`,
    boxShadow: `inset ${side === 'left' ? '-' : ''}1px 0 0 ${c.accent}55`,
    transform: open ? `perspective(900px) rotateY(${side === 'left' ? 75 : -75}deg)` : 'none', transformOrigin: side,
    opacity: open ? 0 : 1, transition: 'transform 1.4s cubic-bezier(.6,.05,.3,1), opacity 1s .5s ease',
  });
  return <div style={{ position: 'absolute', inset: 0, zIndex: 30, overflow: 'hidden', pointerEvents: open ? 'none' : 'auto' }}>
    <div style={door('left')}><div style={{ position: 'absolute', inset: 14, right: 6, border: `1px solid ${c.accent}40`, borderRadius: 4 }} /></div>
    <div style={door('right')}><div style={{ position: 'absolute', inset: 14, left: 6, border: `1px solid ${c.accent}40`, borderRadius: 4 }} /></div>
    <button onClick={onOpen} aria-label="Open the invitation" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: 'none', border: 0, cursor: 'pointer', opacity: open ? 0 : 1, transform: open ? 'scale(1.25)' : 'none', transition: 'opacity .6s ease, transform .8s ease' }}>
      <div style={{ position: 'relative', width: 260, height: 260, display: 'grid', placeItems: 'center' }}>
        <div style={{ position: 'absolute', inset: 0 }}><Wreath c={c} /></div>
        <div style={{ animation: 'gs-pulse 2.6s ease-in-out infinite' }}><WaxSeal c={c} mono={v.mono} /></div>
      </div>
      {v.guest && <div style={{ position: 'absolute', top: '11%', left: 24, right: 24, textAlign: 'center', color: c.light }}>
        <div style={{ fontFamily: SANS, fontSize: 9, letterSpacing: '.35em', color: c.accent, opacity: .85 }}>{v.guestLabel || 'SPECIALLY FOR'}</div>
        <div style={{ fontFamily: SCRIPT, fontSize: v.guest.length > 22 ? 30 : 38, lineHeight: 1.15, marginTop: 8 }}>{v.guest}</div>
      </div>}
      <div style={{ position: 'absolute', bottom: '13%', left: 0, right: 0, textAlign: 'center', fontFamily: SANS, fontSize: 10, letterSpacing: '.35em', color: c.accent, opacity: .85 }}>TAP THE SEAL TO OPEN</div>
    </button>
  </div>;
}

function Hero({ v, start, h }) {
  const { c } = v; const d = new Date(v.date);
  const s = (k) => ({ opacity: start ? 1 : 0, transform: start ? 'none' : 'translateY(18px)', transition: `opacity 1.2s ${.9 + k * .25}s ease, transform 1.4s ${.9 + k * .25}s cubic-bezier(.2,.8,.2,1)` });
  const long = v.title.join(' ').length > 18;
  return <section style={{ position: 'relative', height: h, minHeight: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: c.light, overflow: 'hidden' }}>
    <Backdrop c={c} /><Particles kind={v.parts[0]} c={c} />
    <div style={{ position: 'relative', padding: '0 28px' }}>
      <div style={{ ...s(0), fontFamily: SANS, fontSize: 10, letterSpacing: '.38em', textTransform: 'uppercase', color: c.accent }}>{v.kicker}</div>
      <div style={{ ...s(1), fontFamily: SCRIPT, fontSize: long ? 48 : 64, lineHeight: 1.05, marginTop: 18 }}>{v.title[0]}</div>
      {v.amp && <div style={{ ...s(1.5), fontFamily: SCRIPT, fontSize: 30, color: c.accent, margin: '2px 0' }}>{v.amp}</div>}
      <div style={{ ...s(2), fontFamily: SCRIPT, fontSize: long ? 40 : 64, lineHeight: 1.1 }}>{v.title[1]}</div>
      <div style={{ ...s(3), marginTop: 22 }}><Divider color={c.accent} /></div>
      <div style={{ ...s(3.4), fontFamily: SERIF, fontSize: 19, letterSpacing: '.08em', marginTop: 14 }}>{d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
      <div style={{ ...s(3.8), fontFamily: SERIF, fontStyle: 'italic', fontSize: 17, opacity: .75, marginTop: 4 }}>{v.tagline}</div>
    </div>
    <div style={{ ...s(5), position: 'absolute', bottom: 26, left: 0, right: 0, fontFamily: SANS, fontSize: 9, letterSpacing: '.3em', color: c.accent }}>
      SCROLL<div style={{ width: 1, height: 26, margin: '8px auto 0', background: c.accent, animation: 'gs-line 1.8s ease-in-out infinite', transformOrigin: 'top' }} />
    </div>
  </section>;
}

function ArchCard({ v }) {
  const { c } = v; const [ref, on] = useReveal(.2);
  return <section ref={ref} style={{ position: 'relative', background: c.dark2, padding: '10px 18px 46px' }}>
    <div style={{ ...rise(on), background: c.light, color: c.ink, borderRadius: '999px 999px 14px 14px', padding: '64px 26px 40px', textAlign: 'center', boxShadow: `0 30px 60px -30px rgba(0,0,0,.6), inset 0 0 0 1px ${c.accent}55, inset 0 0 0 7px ${c.light}, inset 0 0 0 8px ${c.accent}33` }}>
      {v.rtlTop && <div dir="rtl" lang="ar" style={{ fontFamily: "'Amiri',serif", fontSize: 22, color: c.accent, marginBottom: 10 }}>{v.rtlTop}</div>}
      <Divider color={c.accent} />
      <div style={{ fontFamily: SANS, fontSize: 9.5, letterSpacing: '.32em', textTransform: 'uppercase', marginTop: 16, opacity: .7 }}>{v.arch.top}</div>
      <p style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 21, lineHeight: 1.35, margin: '16px 0 0' }}>{v.arch.line}</p>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 26, marginTop: 26, flexWrap: 'wrap' }}>
        {v.arch.hosts.map(([a, b], i) => <div key={i} style={{ ...rise(on, .3 + i * .15) }}><div style={{ fontFamily: SANS, fontSize: 8.5, letterSpacing: '.25em', textTransform: 'uppercase', opacity: .55 }}>{a}</div><div style={{ fontFamily: SERIF, fontSize: 18, marginTop: 4 }}>{b}</div></div>)}
      </div>
      <div style={{ marginTop: 26, fontFamily: SERIF, fontSize: 15, opacity: .75 }}>{v.venue}</div>
    </div>
  </section>;
}

function SaveDate({ v }) {
  const { c } = v; const [ref, on] = useReveal(); const d = new Date(v.date);
  const parts = [d.getDate(), d.toLocaleDateString('en-GB', { month: 'short' }).toUpperCase(), d.getFullYear()];
  return <section ref={ref} style={{ background: c.light, color: c.ink, padding: '54px 24px', textAlign: 'center' }}>
    <div style={{ ...rise(on), fontFamily: SANS, fontSize: 9.5, letterSpacing: '.35em', opacity: .65 }}>SAVE THE DATE</div>
    <div style={{ ...rise(on, .1), fontFamily: SERIF, fontStyle: 'italic', fontSize: 20, marginTop: 10 }}>{d.toLocaleDateString('en-GB', { weekday: 'long' })}</div>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 14 }}>
      {parts.map((p, i) => <React.Fragment key={i}>{i > 0 && <div style={{ width: 1, height: 44, background: c.accent, opacity: on ? .7 : 0, transition: `opacity 1s ${.3 + i * .2}s` }} />}<div style={{ ...rise(on, .2 + i * .15), fontFamily: SERIF, fontSize: i === 1 ? 26 : 40, letterSpacing: i === 1 ? '.12em' : 0, fontVariantNumeric: 'lining-nums' }}>{p}</div></React.Fragment>)}
    </div>
    <div style={{ ...rise(on, .7), fontFamily: SERIF, fontSize: 16, marginTop: 12, opacity: .75 }}>from {d.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit' })} · {v.venue.split(',')[0]}</div>
    <a href={calLink(v)} target="_blank" rel="noreferrer" style={{ ...rise(on, .85), display: 'inline-block', marginTop: 20, fontFamily: SANS, fontSize: 10, letterSpacing: '.22em', color: c.ink, borderBottom: `1px solid ${c.accent}`, paddingBottom: 3, textDecoration: 'none' }}>ADD TO CALENDAR</a>
  </section>;
}
function calLink(v) {
  const d = new Date(v.date), e = new Date(d.getTime() + 5 * 3600e3);
  const z = x => x.toISOString().replace(/[-:]|\.\d{3}/g, '');
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(v.title.join(' '))}&dates=${z(d)}/${z(e)}&location=${encodeURIComponent(v.venue)}`;
}

function Countdown({ v }) {
  const { c } = v; const [ref, on] = useReveal();
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i); }, []);
  const ms = Math.max(0, new Date(v.date) - now);
  const u = [[Math.floor(ms / 864e5), 'Days'], [Math.floor(ms / 36e5) % 24, 'Hours'], [Math.floor(ms / 6e4) % 60, 'Minutes'], [Math.floor(ms / 1e3) % 60, 'Seconds']];
  return <section ref={ref} style={{ background: c.dark, color: c.light, padding: '50px 18px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
    <div style={{ ...rise(on), fontFamily: SCRIPT, fontSize: 38, color: c.light }}>{ms ? 'Counting down' : 'It’s today!'}</div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8, marginTop: 22, maxWidth: 360, marginLeft: 'auto', marginRight: 'auto' }}>
      {u.map(([n, l], i) => <div key={l} style={{ ...rise(on, .1 + i * .1), border: `1px solid ${c.accent}55`, borderRadius: 10, padding: '14px 0 10px', background: 'rgba(255,255,255,.03)' }}>
        <div style={{ fontFamily: SERIF, fontSize: 30, lineHeight: 1, fontVariantNumeric: 'lining-nums tabular-nums' }}>{String(n).padStart(2, '0')}</div>
        <div style={{ fontFamily: SANS, fontSize: 8, letterSpacing: '.2em', textTransform: 'uppercase', color: c.accent, marginTop: 6 }}>{l}</div>
      </div>)}
    </div>
  </section>;
}

function Schedule({ v }) {
  const { c } = v; const [ref, on] = useReveal(.15);
  return <section ref={ref} style={{ background: c.dark, padding: '6px 18px 50px' }}>
    <div style={{ ...rise(on), textAlign: 'center', color: c.light, fontFamily: SERIF, fontSize: 30, marginBottom: 8 }}>The day</div>
    <div style={{ ...rise(on, .05), marginBottom: 22 }}><Divider color={c.accent} /></div>
    <div style={{ background: c.light, color: c.ink, borderRadius: 14, padding: '26px 20px 10px', position: 'relative' }}>
      <div style={{ position: 'absolute', left: 82, top: 30, bottom: 30, width: 1, background: `${c.accent}`, transformOrigin: 'top', transform: on ? 'scaleY(1)' : 'scaleY(0)', transition: 'transform 1.6s .3s ease' }} />
      {v.schedule.map(([t, what, where, ic, mapq], i) => <div key={i} style={{ ...rise(on, .3 + i * .18), display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 22 }}>
        <div style={{ width: 50, textAlign: 'right', fontFamily: SERIF, fontStyle: 'italic', fontSize: 16, paddingTop: 2, fontVariantNumeric: 'lining-nums' }}>{t}</div>
        <div style={{ width: 9, height: 9, borderRadius: 9, background: c.light, border: `1.5px solid ${c.accent}`, marginTop: 6, position: 'relative', zIndex: 1, flex: 'none' }} />
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Icon k={ic} color={c.accent} /><span style={{ fontFamily: SERIF, fontSize: 19, lineHeight: 1.1 }}>{what}</span></div>
          <div style={{ fontFamily: SANS, fontSize: 11, opacity: .65, marginTop: 3 }}>{where}</div>
          <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapq || v.venue)}`} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginTop: 5, fontFamily: SANS, fontSize: 8.5, letterSpacing: '.2em', color: c.ink, borderBottom: `1px solid ${c.accent}`, textDecoration: 'none' }}>VIEW ON MAP</a>
        </div>
      </div>)}
    </div>
  </section>;
}

function Dress({ v }) {
  const { c } = v; const [ref, on] = useReveal();
  return <section ref={ref} style={{ background: c.light, color: c.ink, padding: '52px 26px', textAlign: 'center' }}>
    <div style={{ ...rise(on), fontFamily: SANS, fontSize: 9.5, letterSpacing: '.35em', opacity: .65 }}>DRESS CODE</div>
    <div style={{ ...rise(on, .1), fontFamily: SCRIPT, fontSize: 44, marginTop: 8, color: c.ink }}>{v.dress.title}</div>
    <div style={{ display: 'flex', justifyContent: 'center', gap: 12, margin: '20px 0' }}>
      {v.dress.swatches.map((s, i) => <div key={i} style={{ width: 40, height: 56, borderRadius: '20px 20px 6px 6px', background: s, boxShadow: `0 10px 20px -10px rgba(0,0,0,.5), inset 0 0 0 1px rgba(0,0,0,.08)`, opacity: on ? 1 : 0, transform: on ? 'none' : 'translateY(16px) scale(.8)', transition: `all .8s ${.25 + i * .1}s cubic-bezier(.3,1.4,.5,1)` }} />)}
    </div>
    <p style={{ ...rise(on, .5), fontFamily: SERIF, fontSize: 18, lineHeight: 1.45, margin: 0 }}>{v.dress.note}</p>
  </section>;
}

function Story({ v }) {
  const { c } = v; const [ref, on] = useReveal(.2);
  const photos = v.story.photos || [];
  const scenes = photos.length ? photos.map((_, i) => i) : [0, 1, 2, 3];
  return <section ref={ref} style={{ background: c.dark, color: c.light, padding: '52px 0 46px', textAlign: 'center', overflow: 'hidden' }}>
    <div style={{ ...rise(on), fontFamily: SERIF, fontSize: 30 }}>{v.story.title}</div>
    <p style={{ ...rise(on, .1), fontFamily: SERIF, fontSize: 17, lineHeight: 1.45, opacity: .8, margin: '10px 30px 22px' }}>{v.story.text}</p>
    <div style={{ display: 'flex', gap: 12, overflowX: 'auto', scrollSnapType: 'x mandatory', padding: '0 40px 10px', scrollbarWidth: 'none' }}>
      {scenes.map(i => <div key={i} style={{ ...rise(on, .2 + i * .1), flex: '0 0 72%', scrollSnapAlign: 'center', aspectRatio: '3/4', borderRadius: '999px 999px 10px 10px', position: 'relative', overflow: 'hidden', boxShadow: `inset 0 0 0 1px ${c.accent}66`,
        background: [`linear-gradient(170deg, ${c.bloom}55, ${c.dark2})`, `linear-gradient(200deg, ${c.accent}55, ${c.dark2})`, `linear-gradient(160deg, ${c.leaf}66, ${c.dark2})`, `linear-gradient(190deg, ${c.light}44, ${c.dark2})`][i] }}>
        {photos.length ? <img src={photos[i]} alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} /> : <>
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', opacity: .55 }}><Icon k={['star', 'gift', 'music', 'glass'][i]} color={c.light} /></div>
        <div style={{ position: 'absolute', bottom: 14, left: 0, right: 0, fontFamily: SANS, fontSize: 8.5, letterSpacing: '.25em', color: c.light, opacity: .7 }}>YOUR PHOTO HERE</div></>}
      </div>)}
    </div>
    {scenes.length > 1 && <div style={{ fontFamily: SANS, fontSize: 9, letterSpacing: '.25em', color: c.accent, marginTop: 8 }}>SWIPE →</div>}
  </section>;
}

function Gifts({ v }) {
  const { c } = v; const [ref, on] = useReveal(); const [show, setShow] = useState(false);
  return <section ref={ref} style={{ background: c.dark2, color: c.light, padding: '50px 26px', textAlign: 'center' }}>
    <div style={{ ...rise(on) }}><Icon k="gift" color={c.accent} /></div>
    <div style={{ ...rise(on, .1), fontFamily: SERIF, fontSize: 28, marginTop: 6 }}>{v.gifts.title}</div>
    <p style={{ ...rise(on, .2), fontFamily: SERIF, fontSize: 17, lineHeight: 1.5, opacity: .82, margin: '10px 0 20px' }}>{v.gifts.text}</p>
    {v.gifts.url ? <a href={v.gifts.url} target="_blank" rel="noreferrer" style={{ ...rise(on, .3), display: 'inline-block', fontFamily: SANS, fontSize: 10, letterSpacing: '.2em', textTransform: 'uppercase', color: c.light, textDecoration: 'none', border: `1px solid ${c.accent}`, borderRadius: 4, padding: '12px 20px' }}>{v.gifts.button}</a>
    : v.gifts.button && !v.code && <button onClick={() => setShow(s => !s)} style={{ ...rise(on, .3), fontFamily: SANS, fontSize: 10, letterSpacing: '.2em', textTransform: 'uppercase', color: c.light, background: 'transparent', border: `1px solid ${c.accent}`, borderRadius: 4, padding: '12px 20px', cursor: 'pointer' }}>{v.gifts.button}</button>}
    {show && <div style={{ marginTop: 14, fontFamily: SERIF, fontStyle: 'italic', fontSize: 15, color: c.accent }}>Your own link or details go here.</div>}
  </section>;
}

function Rsvp({ v }) {
  const { c } = v; const [ref, on] = useReveal(.2);
  const [name, setName] = useState(v.guest || ''), [yes, setYes] = useState(null), [n, setN] = useState(1), [note, setNote] = useState(''), [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const submit = async (e) => {
    e.preventDefault(); if (!name.trim() || yes === null || busy) return;
    if (!v.code || !hasApi()) { setSent(true); return; } // demo: nothing is sent
    setBusy(true); setErr('');
    try { await sendRsvp(v.code, { name: name.trim(), yes, n: yes ? n : 0, note: note.trim() }); setSent(true); }
    catch (x) { setErr('Sorry, your reply didn’t go through. Please check your connection and try again.'); }
    setBusy(false);
  };
  const input = { width: '100%', boxSizing: 'border-box', fontFamily: SERIF, fontSize: 17, color: c.ink, background: '#fff', border: `1px solid ${c.accent}66`, borderRadius: 6, padding: '11px 12px', outline: 'none' };
  const lab = { fontFamily: SANS, fontSize: 8.5, letterSpacing: '.22em', textTransform: 'uppercase', opacity: .65, margin: '16px 0 6px', textAlign: 'left' };
  const pick = (on2) => ({ flex: 1, fontFamily: SERIF, fontSize: 16, padding: '10px 0', borderRadius: 6, cursor: 'pointer', border: `1px solid ${c.ink}`, background: on2 ? c.ink : 'transparent', color: on2 ? c.light : c.ink });
  return <section ref={ref} style={{ background: c.light, color: c.ink, padding: '52px 24px', textAlign: 'center' }}>
    <div style={{ ...rise(on), fontFamily: SERIF, fontSize: 32 }}>RSVP</div>
    <div style={{ ...rise(on, .1), fontFamily: SERIF, fontStyle: 'italic', fontSize: 16, opacity: .75 }}>{v.rsvp.by}</div>
    {sent ? <div style={{ padding: '34px 0 10px' }}>
      <div style={{ fontSize: 46, color: c.accent, animation: 'gs-pop .6s cubic-bezier(.3,1.6,.5,1)' }}>♡</div>
      <div style={{ fontFamily: SCRIPT, fontSize: 40, marginTop: 6 }}>Thank you{name ? `, ${name.split(' ')[0]}` : ''}!</div>
      <div style={{ fontFamily: SERIF, fontSize: 16, opacity: .7, marginTop: 6 }}>{yes === false ? 'We’ll miss you. Thank you for letting us know.' : 'Your reply has been sent. We can’t wait to see you.'}</div>
      <button onClick={() => { setSent(false); setYes(null); setNote(''); }} style={{ marginTop: 16, fontFamily: SANS, fontSize: 9, letterSpacing: '.2em', background: 'none', border: 0, color: c.ink, borderBottom: `1px solid ${c.accent}`, cursor: 'pointer' }}>CHANGE MY REPLY</button>
    </div> : <form style={{ ...rise(on, .2), maxWidth: 360, margin: '10px auto 0' }} onSubmit={submit}>
      <div style={lab}>Your name</div>
      <input style={input} value={name} onChange={e => setName(e.target.value)} placeholder="Full name" aria-label="Your name" />
      <div style={lab}>Will you be there?</div>
      <div style={{ display: 'flex', gap: 8 }}><button type="button" style={pick(yes === true)} onClick={() => setYes(true)}>Joyfully accepts</button><button type="button" style={pick(yes === false)} onClick={() => setYes(false)}>Sadly declines</button></div>
      {yes && <><div style={lab}>Number of guests</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
          <button type="button" onClick={() => setN(x => Math.max(1, x - 1))} style={{ ...pick(false), flex: 'none', width: 40 }} aria-label="Fewer guests">−</button>
          <span style={{ fontFamily: SERIF, fontSize: 24, minWidth: 20, fontVariantNumeric: 'lining-nums' }}>{n}</span>
          <button type="button" onClick={() => setN(x => Math.min(8, x + 1))} style={{ ...pick(false), flex: 'none', width: 40 }} aria-label="More guests">+</button>
        </div></>}
      <div style={lab}>{v.rsvp.q}</div>
      <input style={input} value={note} onChange={e => setNote(e.target.value)} aria-label={v.rsvp.q} />
      <button type="submit" disabled={!name || yes === null || busy} style={{ width: '100%', marginTop: 22, fontFamily: SANS, fontSize: 11, letterSpacing: '.25em', textTransform: 'uppercase', color: c.light, background: c.ink, border: 0, borderRadius: 6, padding: '14px 0', cursor: 'pointer', opacity: !name || yes === null || busy ? .45 : 1 }}>{busy ? 'Sending…' : 'Send RSVP'}</button>
      {err && <div role="alert" style={{ fontFamily: SERIF, fontSize: 15, color: '#9b2c2c', marginTop: 12 }}>{err}</div>}
      <div style={{ fontFamily: SANS, fontSize: 10, lineHeight: 1.5, opacity: .6, marginTop: 12 }}>Your reply is shared only with the hosts. <a href="https://thesatinseal.co.uk/#privacy" target="_blank" rel="noopener" style={{ color: 'inherit' }}>Privacy</a></div>
    </form>}
  </section>;
}

// Thank-you page: after the event the same link becomes a thank-you note (Wedding Suite, or the thank-you add-on).
// v.thanks = { from?: ISO date it switches on (default: the day after v.date), title?, text?, on?: true to show it now }.
export const thanking = (v, now = Date.now()) => !!v.thanks && (v.thanks.on === true || now >= (v.thanks.from ? new Date(v.thanks.from).getTime() : new Date(v.date).getTime() + 24 * 3600e3));
function Thanks({ v }) {
  const { c } = v; const [ref, on] = useReveal(.2); const t = v.thanks || {};
  return <section ref={ref} style={{ background: c.light, color: c.ink, padding: '60px 28px', textAlign: 'center' }}>
    <div style={{ ...rise(on), fontFamily: SCRIPT, fontSize: 50, lineHeight: 1.1 }}>{t.title || 'Thank you'}</div>
    <div style={{ ...rise(on, .15), width: 60, height: 1, background: c.accent, margin: '18px auto' }} />
    <p style={{ ...rise(on, .25), fontFamily: SERIF, fontSize: 19, lineHeight: 1.5, opacity: .85, margin: '0 auto', maxWidth: 380, whiteSpace: 'pre-line' }}>{t.text || 'Thank you for celebrating with us. Your love, your prayers and your company made our day.'}</p>
    <div style={{ ...rise(on, .4), fontFamily: SERIF, fontStyle: 'italic', fontSize: 17, marginTop: 18, opacity: .75 }}>With love, {v.title.filter(Boolean).join(v.amp ? ` ${v.amp} ` : ' ')}</div>
  </section>;
}

function Closing({ v }) {
  const { c } = v; const [ref, on] = useReveal(.3);
  return <section ref={ref} style={{ position: 'relative', minHeight: 420, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: c.light, overflow: 'hidden', padding: '60px 20px' }}>
    <Backdrop c={c} /><Particles kind={v.parts[0]} c={c} />
    <div style={{ position: 'relative' }}>
      <div style={{ ...rise(on), fontFamily: SERIF, fontStyle: 'italic', fontSize: 18, color: c.accent }}>{v.close[0]}</div>
      <div style={{ ...rise(on, .2), fontFamily: SCRIPT, fontSize: v.amp ? 52 : 40, lineHeight: 1.1, marginTop: 10 }}>{v.amp ? `${v.title[0]} ${v.amp} ${v.title[1]}` : <>{v.title[0]}<br />{v.title[1]}</>}</div>
      <div style={{ ...rise(on, .35), marginTop: 18 }}><WaxSeal c={c} mono={v.mono} size={70} /></div>
      <div style={{ ...rise(on, .5), fontFamily: SERIF, fontSize: 17, opacity: .8, marginTop: 10 }}>{v.close[1]}</div>
      {!v.unbranded && <a href={`https://thesatinseal.co.uk/?ref=${v.code || 'demo'}`} target="_blank" rel="noreferrer" style={{ ...rise(on, .7), display: 'block', fontFamily: SANS, fontSize: 8.5, letterSpacing: '.3em', color: c.accent, marginTop: 36, opacity: .8, textDecoration: 'none' }}>MADE WITH THE SATIN SEAL</a>}
    </div>
  </section>;
}

const CSS = `
@keyframes gs-fall { from { transform: translateY(-20px) rotate(0) } to { transform: translateY(950px) rotate(calc(var(--r) * 360deg)) translateX(calc(var(--r) * 40px)) } }
@keyframes gs-rise { from { transform: translateY(950px); opacity: 0 } 10% { opacity: .9 } 90% { opacity: .9 } to { transform: translateY(-40px); opacity: 0 } }
@keyframes gs-twinkle { 0%,100% { opacity: .25 } 50% { opacity: 1 } }
@keyframes gs-pulse { 0%,100% { transform: scale(1) } 50% { transform: scale(1.05) } }
@keyframes gs-line { 0% { transform: scaleY(0); opacity: 1 } 70% { transform: scaleY(1); opacity: 1 } 100% { transform: scaleY(1); opacity: 0 } }
@keyframes gs-pop { from { transform: scale(.3); opacity: 0 } }
@keyframes gs-in { from { opacity: 0; transform: scale(.8) } }
@media (prefers-reduced-motion: reduce) { .gs-root * { animation: none !important; transition: none !important } }
`;

/** The full scrolling invitation. Put it inside a scroll container (or the page). */
export default function ScrollInvite({ v, openOnLoad = false, scrollRoot, height = '100svh' }) {
  const [open, setOpen] = useState(openOnLoad);
  useEffect(() => { setOpen(openOnLoad); if (scrollRoot?.current) scrollRoot.current.scrollTop = 0; }, [v.id]);
  const src = musicSrc(v.music);
  const music = useMusic(src);
  // Browsers only allow sound after a tap, so the music starts inside the tap that opens the doors.
  const onOpen = () => { setOpen(true); music.play(); };
  const h = height;
  // A section shows unless it's listed in v.hide or its details are missing.
  const thanks = thanking(v);
  const show = (k) => !(v.hide || []).includes(k) && (k === 'schedule' ? v.schedule?.length : !!v[k]);
  return <div className="gs-root" style={{ position: 'relative', background: v.c.dark2, minHeight: '100%', overflowX: 'clip' }}>
    <style>{CSS}</style>
    <div style={{ position: 'sticky', top: 0, height: 0, zIndex: 30 }}><div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: h, pointerEvents: open ? 'none' : 'auto' }}><Cover v={v} open={open} onOpen={onOpen} /></div></div>
    {open && src && <div style={{ position: 'sticky', top: 0, height: 0, zIndex: 40, pointerEvents: 'none' }}><MusicButton c={v.c} playing={music.playing} onClick={music.toggle} /></div>}
    <div style={{ height: open ? 'auto' : h, overflow: 'hidden' }}>
      <Hero v={v} start={open} h={h} />
      {thanks ? <>
        <Thanks v={v} />
        {show('story') && v.story.photos?.length > 0 && <Story v={v} />}
      </> : <>
      {show('arch') && <ArchCard v={v} />}
      <SaveDate v={v} />
      <Countdown v={v} />
      {show('schedule') && <Schedule v={v} />}
      {show('dress') && <Dress v={v} />}
      {show('story') && <Story v={v} />}
      {show('gifts') && <Gifts v={v} />}
      {show('rsvp') && <Rsvp v={v} />}
      </>}
      <Closing v={v} />
    </div>
  </div>;
}
