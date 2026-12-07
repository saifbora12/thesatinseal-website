import React, { useEffect, useState } from 'react';
import InviteScene, { EmbossDefs } from './InviteScene.jsx';
import { THEMES } from './themes.js';
import { useTween } from './hooks.js';
import { salePrice, promoOn, fmt, PROMO, CopyCode } from './promo.jsx';

/* ------------------------------------------------------------------ */
/*  Ramadan and Eid 2027 landing page. Route: #ramadan                  */
/*  (short link /ramadan goes through 404.html).                        */
/*  Approved by Saif on 1 Dec 2026. Goes in the menu from 4 Jan 2027.   */
/*  Dates follow the Umm al-Qura calendar and are shown as "expected".  */
/*  The page switches itself: Ramadan first, then Eid first from        */
/*  28 Feb, then an "after Eid" note from 10 Mar.                       */
/* ------------------------------------------------------------------ */
export const RAMADAN = {
  live: new Date('2027-01-04T00:00:00Z'),      // menu link appears
  eidFirst: new Date('2027-02-28T00:00:00Z'),   // 21 Ramadan: lead with Eid
  over: new Date('2027-03-10T00:00:00Z'),       // day after Eid al-Fitr
};
export const ramadanLive = (now = Date.now()) => now >= RAMADAN.live && now < RAMADAN.over;

const EMAIL = 'thesatinseal@gmail.com';
// Payhip product ids for the new products. Empty until they're created on Payhip;
// until then the button opens the order form so people can ask first.
const PAYHIP = { pack: '', card: '' };
const buy = (id, slug) => id ? `https://payhip.com/b/${id}` : `#order/${slug}/none`;

const PRODUCTS = [
  { key: 'pack', name: 'Ramadan Hosting Pack', plan: 'Ramadan Hosting Pack', price: 55, url: buy(PAYHIP.pack, 'ramadan'),
    note: 'For families hosting more than one iftar',
    features: ['One design for up to three iftar evenings', 'Each evening with its own date, time, map and RSVP', 'A guest list per evening, with numbers and dietary needs', 'A matching Eid party invitation', 'English plus one more language', '2 rounds of changes'] },
  { key: 'community', name: 'Community & Workplace Iftar', plan: 'Signature', price: 69, url: 'https://payhip.com/b/VJmTW', popular: true,
    note: 'For masjids, charities, societies and offices',
    features: ['RSVP with a live headcount', 'Your own questions: dietary needs, bring a dish, volunteer', 'Your logo or photos and original music', 'Two languages, including right-to-left scripts', 'Optional button to your own donation page', '4 rounds of changes'] },
  { key: 'card', name: 'Ramadan or Eid greeting card', plan: 'Greeting card', price: 12, url: buy(PAYHIP.card, 'card'),
    note: 'Send your wishes to everyone with one link',
    features: ['Animated wax seal with original music', 'Your message and family names', 'One link for every WhatsApp group', '1 round of changes', 'Your draft within 2 working days'] },
];

const FAQS = [
  ['When does Ramadan start in 2027?', 'Ramadan 1448 is expected to begin on Monday 8 February 2027 and Eid al-Fitr is expected on Tuesday 9 March 2027, following the Umm al-Qura calendar. Your community may follow its own moon sighting, so you simply give us your own dates.'],
  ['Can you show the maghrib or iftar time?', 'Yes. Tell us the time for your area and we’ll show it on the invitation, along with the address on a map and an add-to-calendar button.'],
  ['Can guests RSVP for more than one evening?', 'Yes, with the Ramadan Hosting Pack. Each iftar evening has its own RSVP, so you see who is coming to which night and how many are in each party.'],
  ['Can the wording be in Arabic, Urdu or Bengali?', 'Yes. The Hosting Pack and Community invitations include English plus one more language, including right-to-left scripts such as Arabic and Urdu.'],
  ['We’re expecting hundreds of guests. Will it cope?', 'Yes. There’s no limit on guests or replies, and your private guest list shows a running total you can download as a spreadsheet.'],
  ['When do I need to order for Eid?', 'Order an Eid party invitation by Monday 1 March and a greeting card by Friday 5 March to have them ready before Eid. Our usual turnaround is 3 to 5 working days for invitations and 2 working days for cards.'],
];

function Price({ name, price }) {
  const sp = salePrice(name, price);
  if (sp === null) return <div className="my-5 font-serif text-5xl">£{price}</div>;
  return (
    <div className="my-5">
      <div className="flex items-baseline gap-2"><span className="font-serif text-5xl">£{fmt(sp)}</span><span className="text-lg line-through opacity-50">£{price}</span></div>
      <div className="mt-1 text-xs opacity-70">Launch offer: {PROMO.salePct}% off until {PROMO.endLabel} with code {PROMO.code}</div>
    </div>
  );
}

function Demo() {
  const base = THEMES.find(t => t.id === 'emerald-eid');
  const theme = { ...base, arabic: 'رَمَضَان كَرِيم', kicker: 'Ramadan Kareem', names: ['Iftar with', 'the Rahmans'], amp: '', line: 'Break your fast with us', date: 'Saturday · 20 February 2027', venue: 'Our home' };
  const [stage, setStage] = useState(0);
  const p = useTween([0, .57, 1][stage], .06);
  const hint = ['Tap the seal', 'Untie the ribbon', ''][stage];
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative aspect-[9/19.5] h-[min(62svh,560px)] overflow-hidden rounded-[2.6rem] border-[10px] border-[#140c10] bg-[#140c10] shadow-[0_40px_80px_-30px_rgba(0,0,0,.7)]">
        <button style={{ containerType: 'inline-size' }} className="absolute inset-0 cursor-pointer overflow-hidden rounded-[2rem]" onClick={() => setStage(s => Math.min(2, s + 1))} aria-label={hint || 'Invitation'}>
          <InviteScene theme={theme} p={p} className="absolute inset-0" />
          {hint && <span className="absolute inset-x-0 bottom-[12%] z-20 animate-pulse text-center whitespace-nowrap px-2 font-script leading-tight" style={{ fontSize: 'min(30px, 12cqw)', color: stage === 0 ? '#fff' : theme.c.ink, textShadow: '0 1px 6px rgba(0,0,0,.35)' }}>{hint}</span>}
        </button>
      </div>
      <button onClick={() => setStage(0)} className="rounded-full border border-ivory/30 px-5 py-2 text-sm font-semibold text-ivory hover:bg-ivory/10">↺ Replay</button>
    </div>
  );
}

function Card({ prod }) {
  return (
    <div className={`flex h-full flex-col rounded-[2rem] p-8 ${prod.popular ? 'bg-[#123f34] text-ivory ring-2 ring-gold/60' : 'bg-ivory text-plum ring-1 ring-plum/10'}`}>
      <div className="font-serif text-3xl leading-tight">{prod.name}</div>
      <div className="mt-1 text-sm opacity-65">{prod.note}</div>
      <Price name={prod.plan} price={prod.price} />
      <ul className="mb-8 space-y-3 text-sm">
        {prod.features.map(f => <li key={f} className="flex gap-3"><span className="text-gold">☾</span>{f}</li>)}
      </ul>
      <a href={prod.url} className={`mt-auto inline-flex justify-center rounded-full px-6 py-3.5 text-sm font-semibold transition hover:scale-[1.03] ${prod.popular ? 'bg-gold text-plum' : 'bg-plum text-ivory'}`}>
        {prod.url.startsWith('#') ? 'Ask about this' : 'Choose this'}
      </a>
    </div>
  );
}

export default function RamadanPage() {
  const now = Date.now();
  const eid = now >= RAMADAN.eidFirst, over = now >= RAMADAN.over;
  const [open, setOpen] = useState(0);
  useEffect(() => { scrollTo(0, 0); document.title = 'Ramadan and Eid invitations · The Satin Seal'; return () => { document.title = 'The Satin Seal – Interactive digital invitations'; }; }, []);
  const products = eid ? [PRODUCTS[2], PRODUCTS[1], PRODUCTS[0]] : PRODUCTS;
  return (
    <div className="min-h-screen bg-ivory font-sans text-plum antialiased selection:bg-gold/40">
      <EmbossDefs />
      <section className="relative overflow-hidden bg-[#0d3127] px-5 pb-20 pt-8 text-ivory">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_30%,rgba(214,178,100,.25),transparent_60%)]" />
        <div className="relative mx-auto max-w-6xl">
          <a href="#top" className="flex items-baseline gap-1.5 text-ivory" aria-label="The Satin Seal home">
            <span className="text-[10px] font-semibold uppercase tracking-[.35em]">The</span>
            <span className="font-script text-3xl leading-none">Satin Seal</span>
          </a>
          <div className="mt-12 grid items-center gap-12 md:grid-cols-[1.2fr_1fr]">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[.3em] text-gold">{over ? 'Ramadan 2027' : eid ? 'Eid al-Fitr 2027' : 'Ramadan 2027'}</div>
              <h1 className="mt-4 font-serif text-[clamp(2.8rem,8vw,5.5rem)] font-medium leading-[.95]">{over ? 'Eid Mubarak from all of us' : eid ? 'Celebrate Eid beautifully' : 'Host Ramadan beautifully'}</h1>
              <p className="mt-6 max-w-lg text-lg text-ivory/75">
                {over ? 'Thank you to everyone who shared their iftars and Eid celebrations with us. Eid al-Adha is expected on Sunday 16 May 2027, and our Eid invitations are ready whenever you are.'
                  : 'Iftar invitations your guests open on their phone with a tap of the wax seal. Every reply lands in your private guest list, so you know exactly how many to cook for.'}
              </p>
              {!over && <p className="mt-4 text-sm text-ivory/60">Ramadan is expected to begin on Monday 8 February and Eid al-Fitr on Tuesday 9 March 2027 (Umm al-Qura). You give us your own dates.</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#ramadan-options" onClick={e => { e.preventDefault(); document.getElementById('ramadan-options')?.scrollIntoView({ behavior: 'smooth' }); }} className="rounded-full bg-gold px-6 py-3.5 text-sm font-semibold text-plum transition hover:scale-[1.03]">{over ? 'See Eid invitations' : 'See the options'}</a>
                <a href="#collection" className="rounded-full border border-ivory/30 px-6 py-3.5 text-sm font-semibold hover:bg-ivory/10">See every design</a>
              </div>
            </div>
            <Demo />
          </div>
        </div>
      </section>

      <section id="ramadan-options" className="px-5 py-20">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center font-serif text-[clamp(2.2rem,6vw,3.6rem)] font-medium leading-none">{eid ? 'For Eid and the last nights of Ramadan' : 'Three ways to share Ramadan'}</h2>
          {promoOn() && <p className="mt-4 text-center text-sm text-plum/65">Our launch offer covers the invitations until {PROMO.endLabel}: <CopyCode className="ml-1 align-middle" /></p>}
          <div className="mt-12 grid gap-6 md:grid-cols-3">{products.map(prod => <Card key={prod.key} prod={prod} />)}</div>
          <p className="mt-6 text-center text-sm text-plum/60">Hosting a single iftar or an Eid dinner? Our <a href="#pricing" className="font-semibold text-plum underline decoration-gold underline-offset-4">Essential invitation</a> from £35 is perfect for that.</p>
        </div>
      </section>

      <section className="bg-blush/40 px-5 py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center font-serif text-[clamp(2rem,5vw,3rem)] font-medium">How it works</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-4">
            {['Choose your option and design, then check out securely.', 'Fill in a short form with your dates, times, venue and wording.', 'We send you a private draft to approve within 3 to 5 working days (2 for cards).', 'Share your link by WhatsApp, text or email and watch the replies come in.'].map((s, i) => (
              <li key={i} className="rounded-3xl bg-ivory p-6"><div className="font-serif text-4xl text-gold">0{i + 1}</div><p className="mt-2 text-sm text-plum/75">{s}</p></li>
            ))}
          </ol>
        </div>
      </section>

      {!over && <section className="px-5 py-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-center font-serif text-[clamp(2rem,5vw,3rem)] font-medium">Key dates</h2>
          <div className="mt-8 divide-y divide-plum/10 rounded-3xl border border-plum/10 bg-white/50">
            {[['Mon 8 February 2027', 'Ramadan expected to begin'], ['Mon 1 March', 'Last day to order an Eid party invitation for Eid'], ['Fri 5 March', 'Last day to order an Eid greeting card for Eid'], ['Tue 9 March 2027', 'Eid al-Fitr expected']].map(([d, w]) => (
              <div key={d} className="flex flex-wrap justify-between gap-2 px-6 py-4"><span className="font-semibold">{d}</span><span className="text-plum/70">{w}</span></div>
            ))}
          </div>
          <p className="mt-3 text-center text-xs text-plum/50">Expected dates follow the Umm al-Qura calendar and may differ by a day where you are.</p>
        </div>
      </section>}

      <section className="px-5 pb-24">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-center font-serif text-[clamp(2rem,5vw,3rem)] font-medium">Questions</h2>
          <div className="mt-8">
            {FAQS.map(([q, a], i) => (
              <div key={q} className="border-b border-plum/15">
                <button onClick={() => setOpen(open === i ? -1 : i)} className="flex w-full items-center justify-between gap-6 py-5 text-left" aria-expanded={open === i}>
                  <span className="font-serif text-2xl">{q}</span><span className="text-xl">{open === i ? '−' : '+'}</span>
                </button>
                {open === i && <p className="pb-5 pr-10 leading-relaxed text-plum/70">{a}</p>}
              </div>
            ))}
          </div>
          <p className="mt-16 border-t border-plum/15 pt-6 text-center text-sm text-plum/55">Questions? Email <a href={`mailto:${EMAIL}`} className="font-semibold text-plum underline decoration-gold underline-offset-4">{EMAIL}</a> · <a href="#top" className="font-semibold text-plum underline decoration-gold underline-offset-4">Back to the website</a></p>
        </div>
      </section>
    </div>
  );
}
