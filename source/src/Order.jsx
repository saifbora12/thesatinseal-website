import React, { useEffect, useMemo, useState } from 'react';
import { SCROLLS } from './Scroll.jsx';
import { THEMES } from './themes.js';
import { hasApi, sendOrder } from './api.js';

/* ------------------------------------------------------------------ */
/*  Order details form: what we need to make someone's invitation.     */
/*  #order                  → blank form                               */
/*  #order/<plan>/<source>  → plan and where they bought pre-filled,   */
/*                            e.g. #order/signature/etsy                */
/*  Short link: thesatinseal.co.uk/order (404.html redirects).         */
/*  With the backend live it saves to the "orders" sheet and emails    */
/*  both sides; without it, it opens a ready-written email instead.    */
/* ------------------------------------------------------------------ */

const EMAIL = 'thesatinseal@gmail.com';
const PLANS = ['Essential', 'Signature', 'Wedding Suite', 'Bespoke', 'Ramadan Hosting Pack', 'Greeting card'];
const PLAN_SLUGS = { suite: 'Wedding Suite', weddingsuite: 'Wedding Suite', ramadan: 'Ramadan Hosting Pack', card: 'Greeting card', community: 'Signature' };
const SOURCES = [['payhip', 'Our website'], ['etsy', 'Etsy'], ['none', 'Not yet, I’m asking first']];
const OCCASIONS = ['Wedding', 'Nikah', 'Mehndi', 'Walima', 'Engagement', 'Save the Date', 'Birthday', 'Baby shower', 'Christening', 'Anniversary', 'Iftar', 'Ramadan', 'Eid', 'Diwali', 'Christmas', 'New Year', 'Other'];
const DESIGNS = [
  ...SCROLLS.map(s => [`scroll:${s.id}`, `The Grand Scroll · ${s.name} (${s.label})`]),
  ...THEMES.map(t => [`env:${t.id}`, `Envelope · ${t.name} (${t.occasion})`]),
  ['studio', 'One I made in the design studio'],
  ['help', 'Not sure yet, help me choose'],
];
// [key, label, price, Payhip product id]
const ADDONS = [['names', 'Guest’s name on their invitation', '+£15', 'f9hvr'], ['video', 'Keepsake opening video', '+£15', 'RCmbz'], ['thanks', 'Thank-you page after the event', '+£15', '9w2QY'], ['express', 'Express 48-hour delivery', '+£15', 'g7S2P'],
  ['event', 'Extra event or day', '+£20 each', 'BmI8i'], ['seal', 'Custom monogram seal', '+£10', 'swDZT'], ['unbranded', 'Remove the “Made with” line', '+£10', 't3Oon'], ['qr', 'QR card for older guests', '+£5', 'IEClM']];
// Add-ons a plan already includes, so we don't offer them again.
const INCLUDED = { 'Wedding Suite': ['names', 'video', 'thanks'], Bespoke: ['event', 'seal'] };
// Our own original tracks (files in /music, added by the music work). No music on Essential.
const TRACKS = [['ivory-waltz', 'Ivory Waltz'], ['golden-hour', 'Golden Hour'], ['garden-courtyard', 'Garden Courtyard'], ['snowfall', 'Snowfall'], ['sparkler', 'Sparkler'], ['diya-nights', 'Diya Nights'], ['little-star', 'Little Star']];
const MUSIC = [['default', 'The design’s own track'], ...TRACKS, ['none', 'No music, please']];
const KEY = 'tss-order';
const blankEvent = () => ({ name: '', date: '', time: '', venue: '', address: '' });
const blank = { source: '', orderNo: '', plan: '', name: '', email: '', phone: '', occasion: '', design: '', names: '', wording: '', events: [blankEvent()],
  dress: '', gifts: '', rsvpBy: '', rsvpQ: '', rsvpEmail: '', language: '', music: '', secret: '', colours: '', monogram: '', addons: [], sendBy: '', notes: '', referrer: '', studioLink: '', agree: false, hp: '' };

const ref = () => 'TSS-' + Array.from({ length: 5 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 31)]).join('');
const label = (list, v) => (list.find(x => x[0] === v) || [, v])[1];

// Plain-text summary: used for the email fallback and shown back to the customer.
export function summary(o, r) {
  const L = [];
  const add = (k, v) => { if (v && String(v).trim()) L.push(`${k}: ${String(v).trim()}`); };
  add('Reference', r);
  add('Bought on', label(SOURCES, o.source)); add('Order number / Etsy username', o.orderNo); add('Plan', o.plan);
  add('Name', o.name); add('Email', o.email); add('Phone / WhatsApp', o.phone);
  L.push('');
  add('Occasion', o.occasion); add('Design', label(DESIGNS, o.design)); add('Studio design link', o.design === 'studio' && o.studioLink);
  add('Names on the invitation', o.names); add('Wording', o.wording);
  o.events.forEach((e, i) => { if (Object.values(e).some(Boolean)) add(`Event ${i + 1}`, [e.name, e.date, e.time, e.venue, e.address].filter(Boolean).join(' · ')); });
  add('Dress code', o.dress); add('Gift list link', o.gifts);
  add('RSVP by', o.rsvpBy); add('Question for guests', o.rsvpQ); add('Send RSVPs to', o.rsvpEmail);
  add('Second language', o.language); add('Music', o.music && label(MUSIC, o.music)); add('Scratch-to-reveal message', o.secret);
  add('Colours to match', o.colours); add('Monogram letters', o.monogram);
  add('Add-ons wanted', o.addons.filter(a => !(INCLUDED[o.plan] || []).includes(a)).map(a => label(ADDONS, a)).join(', '));
  add('Needs to go out by', o.sendBy); add('Anything else', o.notes); add('Recommended by', o.referrer);
  return L.join('\n');
}

function Field({ label, hint, children, wide }) {
  return <label className={`block ${wide ? 'sm:col-span-2' : ''}`}><span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[.2em] text-plum/60">{label}</span>{children}{hint && <span className="mt-1 block text-xs text-plum/50">{hint}</span>}</label>;
}
const inputCls = 'w-full rounded-xl border border-plum/15 bg-white/80 px-3.5 py-2.5 text-[15px] text-plum outline-none transition focus:border-plum/50 focus:ring-2 focus:ring-gold/30';
const Chip = ({ on, children, ...p }) => <button type="button" aria-pressed={on} {...p} className={`rounded-full border px-3.5 py-2 text-sm transition ${on ? 'border-plum bg-plum text-ivory shadow' : 'border-plum/15 bg-white/70 text-plum hover:border-plum/40'}`}>{children}</button>;
function Section({ n, title, sub, children }) {
  return <section className="rounded-3xl border border-plum/10 bg-white/55 p-5 md:p-7">
    <h2 className="flex items-center gap-3 font-serif text-2xl text-plum md:text-3xl"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-plum font-sans text-xs font-bold text-ivory">{n}</span>{title}</h2>
    {sub && <p className="mt-1 pl-11 text-sm text-plum/60">{sub}</p>}
    <div className="mt-5 grid gap-4 sm:grid-cols-2">{children}</div>
  </section>;
}

export const NEXT_STEPS = (plan, express) => [
  ['We check your details', 'We read everything within one working day and email you if anything is missing.'],
  ['You get a private draft', `Your first draft arrives within ${express ? '48 hours with express delivery' : `${plan === 'Greeting card' ? '2 working days' : '3–5 working days'}${plan === 'Bespoke' ? ', or sooner, as Bespoke orders get priority' : ''}`}. Nobody else can see it.`],
  ['You ask for changes', `Reply with anything you’d like changed. ${plan === 'Essential' ? 'Essential includes 2 rounds' : plan === 'Signature' ? 'Signature includes 4 rounds' : plan === 'Wedding Suite' ? 'The Wedding Suite includes 4 rounds' : plan === 'Bespoke' ? 'Bespoke includes 4 rounds' : plan === 'Ramadan Hosting Pack' ? 'The Ramadan Hosting Pack includes 2 rounds' : plan === 'Greeting card' ? 'Greeting cards include 1 round' : 'Your plan sets how many rounds you get'}.`],
  ['You share your link', 'Once you’re happy, we send your invitation link to share on WhatsApp, text or email' + (plan && plan !== 'Essential' && plan !== 'Greeting card' ? ', plus your private guest list link for RSVPs' + (plan === 'Wedding Suite' ? ' and each guest’s own link.' : '.') : '.')],
];

function Done({ o, r, mailed }) {
  const [copied, setCopied] = useState(false);
  const text = summary(o, r);
  const mail = `mailto:${EMAIL}?subject=${encodeURIComponent(`Order details ${r} – ${o.name}`)}&body=${encodeURIComponent(text)}`;
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied(true); } catch (e) {} };
  return <div className="mx-auto max-w-2xl px-5 py-14">
    <div className="font-script text-5xl text-gold">Thank you</div>
    {mailed
      ? <><h1 className="mt-2 font-serif text-4xl text-plum">We’ve got your details</h1>
          <p className="mt-3 text-plum/70">Your reference is <b className="text-plum">{r}</b>. We’ve emailed a copy to {o.email}. If it isn’t in your inbox in a few minutes, please check your spam folder.</p></>
      : <><h1 className="mt-2 font-serif text-4xl text-plum">One last step: send it to us</h1>
          <p className="mt-3 text-plum/70">Your reference is <b className="text-plum">{r}</b>. Press the button below to open a ready-written email with everything you’ve told us, then press Send.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <a href={mail} className="rounded-full bg-plum px-6 py-3 text-sm font-semibold text-ivory">Open the email →</a>
            <button onClick={copy} className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-plum ring-1 ring-plum/15">{copied ? 'Copied' : 'Copy my details'}</button>
          </div>
          <p className="mt-3 text-xs text-plum/55">If the email doesn’t open, copy your details and send them to {EMAIL}{o.source === 'etsy' ? ' or paste them into your Etsy messages with us' : ''}.</p></>}
    <h2 className="mt-12 font-serif text-3xl text-plum">What happens next</h2>
    <ol className="mt-5 space-y-5">
      {NEXT_STEPS(o.plan, o.addons.includes('express')).map(([t, s], i) => <li key={t} className="flex gap-4"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gold font-serif text-lg text-plum">{i + 1}</span><div><div className="font-serif text-xl text-plum">{t}</div><p className="text-sm text-plum/65">{s}</p></div></li>)}
    </ol>
    <p className="mt-8 text-sm text-plum/60">Photos for your invitation? Just reply to our email with them attached. Questions any time: {EMAIL}.</p>
    <a href="#top" onClick={() => { location.hash = ''; }} className="mt-8 inline-block text-sm font-semibold text-plum underline decoration-gold decoration-2 underline-offset-4">Back to The Satin Seal</a>
  </div>;
}

export default function OrderForm({ plan: planArg, source: sourceArg }) {
  const [o, setO] = useState(() => {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
    const plan = PLANS.find(p => p.toLowerCase() === (planArg || '').toLowerCase()) || PLAN_SLUGS[(planArg || '').toLowerCase()];
    const source = SOURCES.find(s => s[0] === sourceArg)?.[0];
    return { ...blank, ...saved, agree: false, hp: '', ...(plan ? { plan } : {}), ...(source ? { source } : {}) };
  });
  const [state, setState] = useState({});
  useEffect(() => { document.title = 'Your order details · The Satin Seal'; scrollTo(0, 0); }, []);
  useEffect(() => { try { const { agree, hp, ...keep } = o; localStorage.setItem(KEY, JSON.stringify(keep)); } catch (e) {} }, [o]);

  const set = (p) => setO(x => ({ ...x, ...p }));
  const inp = (k, extra = {}) => ({ className: inputCls, value: o[k], onChange: e => set({ [k]: e.target.value }), ...extra });
  const setEvent = (i, p) => set({ events: o.events.map((e, j) => j === i ? { ...e, ...p } : e) });
  const toggle = (a) => set({ addons: o.addons.includes(a) ? o.addons.filter(x => x !== a) : [...o.addons, a] });
  const plus = o.plan === 'Signature' || o.plan === 'Wedding Suite' || o.plan === 'Bespoke' || o.plan === 'Ramadan Hosting Pack';
  const full = plus && o.plan !== 'Ramadan Hosting Pack'; // music, scratch-to-reveal and photos
  const included = INCLUDED[o.plan] || [];
  const multi = o.occasion === 'Wedding' || o.occasion === 'Nikah' || o.occasion === 'Mehndi' || o.occasion === 'Walima';
  const missing = useMemo(() => {
    const m = [];
    if (!o.plan) m.push('your plan'); if (!o.name.trim()) m.push('your name');
    if (!/^\S+@\S+\.\S+$/.test(o.email.trim())) m.push('a valid email'); if (!o.occasion) m.push('the occasion');
    if (!o.names.trim()) m.push('the names for the invitation'); if (!o.events[0].date) m.push('the date');
    if (!o.agree) m.push('your OK for us to use these details');
    return m;
  }, [o]);

  const submit = async (e) => {
    e.preventDefault();
    if (missing.length) { setState({ tried: true }); return; }
    if (o.hp) return; // honeypot: bots fill hidden fields
    const r = ref();
    if (!hasApi()) { setState({ done: true, r, mailed: false }); scrollTo(0, 0); return; }
    setState({ sending: true });
    try {
      const j = await sendOrder({ ref: r, order: { ...o, hp: undefined }, summary: summary(o, r) });
      setState({ done: true, r: j.ref || r, mailed: true });
      try { localStorage.removeItem(KEY); } catch (x) {}
    } catch (x) { setState({ done: true, r, mailed: false }); }
    scrollTo(0, 0);
  };

  if (state.done) return <div className="min-h-screen bg-ivory font-sans text-plum"><Done o={o} r={state.r} mailed={state.mailed} /></div>;

  return <div className="min-h-screen bg-ivory font-sans text-plum antialiased">
    <form onSubmit={submit} noValidate className="mx-auto max-w-3xl space-y-6 px-4 py-10 md:py-14">
      <header className="px-1">
        <a href="#top" onClick={() => { location.hash = ''; }} className="font-script text-4xl text-gold">The Satin Seal</a>
        <h1 className="mt-2 font-serif text-4xl leading-tight md:text-5xl">Tell us about your celebration</h1>
        <p className="mt-3 max-w-xl text-plum/70">This takes about five minutes. Fill in what you know now. Anything you leave blank, we’ll ask about by email, and you can change any of it when you see your draft.</p>
      </header>

      <Section n="1" title="Your order">
        <Field label="Where did you order?" wide><div className="flex flex-wrap gap-2">{SOURCES.map(([k, l]) => <Chip key={k} on={o.source === k} onClick={() => set({ source: k })}>{l}</Chip>)}</div></Field>
        <Field label="Your plan *" wide><div className="flex flex-wrap gap-2">{PLANS.map(p => <Chip key={p} on={o.plan === p} onClick={() => set({ plan: p })}>{p}</Chip>)}</div></Field>
        {o.source !== 'none' && <Field label={o.source === 'etsy' ? 'Etsy order number or username' : 'Order number (from your receipt)'} hint="Helps us match your details to your order"><input {...inp('orderNo')} /></Field>}
        <Field label="Your name *"><input {...inp('name', { autoComplete: 'name' })} /></Field>
        <Field label="Your email *" hint="Where we’ll send your draft"><input {...inp('email', { type: 'email', autoComplete: 'email' })} /></Field>
        <Field label="Phone or WhatsApp" hint="Optional, only for quick questions"><input {...inp('phone', { type: 'tel', autoComplete: 'tel' })} /></Field>
      </Section>

      <Section n="2" title="The invitation">
        <Field label="Occasion *"><select {...inp('occasion')}><option value="">Choose…</option>{OCCASIONS.map(x => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Design" hint={<>See them all on <a className="underline" href="#collection" target="_blank">our designs page</a></>}><select {...inp('design')}><option value="">Choose…</option>{DESIGNS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Field>
        {o.design === 'studio' && o.studioLink && <div className="rounded-2xl bg-gold/15 px-4 py-3 text-sm text-plum sm:col-span-2">✓ Your studio design is attached, along with the names, date, venue and colours you chose. <a className="font-semibold underline" href={o.studioLink.replace(/^https:\/\/thesatinseal\.co\.uk\/?/, '')} target="_blank" rel="noreferrer">View it</a></div>}
        <Field label="Names on the invitation *" hint="Exactly as they should appear, e.g. “Sara & Yusuf” or “Maya’s 30th”" wide><input {...inp('names')} /></Field>
        <Field label="Your wording" hint="Optional. Leave blank and we’ll write something lovely for you to approve. Include any blessing, verse or hosts’ names." wide><textarea {...inp('wording')} rows={3} /></Field>
      </Section>

      <Section n="3" title={o.events.length > 1 ? 'Your events' : 'Date and place'} sub={multi ? 'Several events, like a Mehndi, Nikah and Walima, can all go in one invitation, each with its own time and map.' : null}>
        {o.events.map((ev, i) => <div key={i} className="grid gap-3 rounded-2xl border border-plum/10 bg-white/60 p-4 sm:col-span-2 sm:grid-cols-2">
          {o.events.length > 1 && <div className="flex items-center justify-between sm:col-span-2"><span className="text-xs font-semibold uppercase tracking-[.2em] text-mauve">Event {i + 1}</span><button type="button" onClick={() => set({ events: o.events.filter((_, j) => j !== i) })} className="text-xs text-plum/60 underline">Remove</button></div>}
          {(o.events.length > 1 || multi) && <Field label="Event name" hint="e.g. Mehndi, Ceremony, Reception"><input className={inputCls} value={ev.name} onChange={e => setEvent(i, { name: e.target.value })} /></Field>}
          <Field label={i === 0 ? 'Date *' : 'Date'}><input type="date" className={inputCls} value={ev.date} onChange={e => setEvent(i, { date: e.target.value })} /></Field>
          <Field label="Start time"><input type="time" className={inputCls} value={ev.time} onChange={e => setEvent(i, { time: e.target.value })} /></Field>
          <Field label="Venue name"><input className={inputCls} value={ev.venue} onChange={e => setEvent(i, { venue: e.target.value })} /></Field>
          <Field label="Address or postcode" hint="For the map button"><input className={inputCls} value={ev.address} onChange={e => setEvent(i, { address: e.target.value })} /></Field>
        </div>)}
        <div className="sm:col-span-2">
          <button type="button" onClick={() => set({ events: [...o.events, blankEvent()] })} className="rounded-full border border-dashed border-plum/30 px-4 py-2 text-sm font-semibold text-plum hover:border-plum/60">+ Add another event</button>
          {o.plan === 'Ramadan Hosting Pack' && <p className="mt-2 text-xs text-plum/60">The Ramadan Hosting Pack includes up to three iftar evenings and your Eid party. Add each one as its own event.</p>}
          {o.events.length > (o.plan === 'Ramadan Hosting Pack' ? 4 : 1) && o.plan && o.plan !== 'Bespoke' && <p className="mt-2 text-xs text-plum/60">Each extra event is +£20 on {o.plan}. Bespoke includes them all. We’ll confirm before we start.</p>}
        </div>
      </Section>

      <Section n="4" title="The details" sub="All optional. Leave anything out that you don’t want on the invitation.">
        <Field label="Dress code"><input {...inp('dress')} placeholder="e.g. Black tie, or pastels" /></Field>
        <Field label="Gift list or registry link"><input {...inp('gifts', { type: 'url' })} placeholder="https://…" /></Field>
        {plus && <>
          <Field label="RSVP by"><input type="date" {...inp('rsvpBy')} /></Field>
          <Field label="A question for guests" hint="e.g. Any dietary needs?"><input {...inp('rsvpQ')} /></Field>
          <Field label="Send RSVP emails to" hint="Leave blank to use your email above"><input {...inp('rsvpEmail', { type: 'email' })} /></Field>
          <Field label={o.plan === 'Bespoke' ? 'Other languages' : 'Second language'} hint="e.g. Urdu, Arabic, Polish"><input {...inp('language')} /></Field>
          {full && <>
          <Field label="Music as it opens" hint={TRACKS.some(t => t[0] === o.music) ? <button type="button" className="underline" onClick={() => { try { const a = new Audio(`/music/${o.music}.mp3`); a.play(); setTimeout(() => a.pause(), 15000); } catch (e) {} }}>Play a 15-second preview</button> : 'Our own original music, written for The Satin Seal'}><select {...inp('music')}><option value="">Choose…</option>{MUSIC.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Field>
          <Field label="Scratch-to-reveal message" hint="A date or secret revealed under gold foil"><input {...inp('secret')} /></Field>
          </>}
        </>}
        {o.plan === 'Bespoke' && <>
          <Field label="Colours to match" hint="Your outfits, flowers or décor. You can send photos by email."><input {...inp('colours')} /></Field>
          <Field label="Monogram letters for your seal" hint="1–3 characters, e.g. S&Y"><input {...inp('monogram', { maxLength: 5 })} /></Field>
        </>}
        <p className="text-sm text-plum/60 sm:col-span-2">{full ? 'Photos: after you send this, just reply to our email with your favourites attached.' : (plus ? 'Want photos and music too? Those come with Signature.' : 'Want RSVPs, photos, music or a second language? Those come with Signature, and you can upgrade at any time.')}</p>
      </Section>

      <Section n="5" title="Extras and timing">
        <Field label="Add-ons you’d like" hint={<>{included.length ? `${o.plan === 'Wedding Suite' ? 'The Wedding Suite' : o.plan} already includes ${included.map(k => label(ADDONS, k).toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' and $1')}. ` : ''}{o.source === 'etsy' ? 'Not paid for one yet? Add it from the Add-ons section of our Etsy shop, or we’ll send you a link.' : 'Not paid for one yet? Tick it and a payment link appears, or we’ll send you a link before we start.'}</>} wide>
          <div className="flex flex-wrap gap-2">{ADDONS.filter(([k]) => !included.includes(k)).map(([k, l, p]) => <Chip key={k} on={o.addons.includes(k)} onClick={() => toggle(k)}>{l} <span className="opacity-60">{p}</span></Chip>)}</div>
          {o.source !== 'etsy' && ADDONS.some(([k]) => o.addons.includes(k) && !included.includes(k)) && <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">{ADDONS.filter(([k]) => o.addons.includes(k) && !included.includes(k)).map(([k, l, p, id]) => <a key={k} href={`https://payhip.com/b/${id}`} target="_blank" rel="noreferrer" className="font-semibold text-plum underline decoration-gold underline-offset-4">Pay for {l.replace(/^(\w)(?![A-Z])/, c => c.toLowerCase())} ({p.replace('+', '')})</a>)}</div>}
        </Field>
        <Field label="When do you need to send it?" hint="So we can make sure it’s ready in time"><input type="date" {...inp('sendBy')} /></Field>
        <Field label="Anything else?" wide><textarea {...inp('notes')} rows={3} placeholder="Ideas, inspiration, things to avoid…" /></Field>
        <Field label="Who recommended us?" hint="Optional. If a venue, mehndi artist, photographer or friend sent you, tell us who so we can thank them" wide><input {...inp('referrer')} placeholder="e.g. their business name or partner code" /></Field>
      </Section>

      <div className="absolute -left-[9999px]" aria-hidden="true"><input tabIndex={-1} autoComplete="off" value={o.hp} onChange={e => set({ hp: e.target.value })} name="website" /></div>

      <div className="rounded-3xl bg-plum p-5 text-ivory md:p-7">
        <label className="flex cursor-pointer gap-3 text-sm">
          <input type="checkbox" checked={o.agree} onChange={e => set({ agree: e.target.checked })} className="mt-0.5 size-5 shrink-0 accent-[#c39b55]" />
          <span>I’m happy for The Satin Seal to use these details to make my invitation and to email me about my order. Please start work straight away: I understand that I lose my right to cancel once my invitation is complete. See our <a href="#terms" target="_blank" className="underline decoration-gold underline-offset-2">terms</a>, <a href="#refunds" target="_blank" className="underline decoration-gold underline-offset-2">refunds</a> and <a href="#privacy" target="_blank" className="underline decoration-gold underline-offset-2">privacy policy</a>.</span>
        </label>
        {state.tried && missing.length > 0 && <p className="mt-4 rounded-xl bg-white/10 p-3 text-sm" role="alert">Nearly there. We still need {missing.join(', ')}.</p>}
        <button type="submit" disabled={state.sending} className="mt-5 w-full rounded-full bg-gold px-7 py-4 text-sm font-semibold tracking-wide text-plum transition hover:bg-gold-2 disabled:opacity-60">{state.sending ? 'Sending…' : 'Send my details →'}</button>
        <p className="mt-3 text-center text-xs text-ivory/60">Your answers are saved on this device until you send them.</p>
      </div>
    </form>
  </div>;
}
