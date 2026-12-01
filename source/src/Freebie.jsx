import React, { useEffect, useState } from 'react';
import { subscribe, unsubscribe } from './api.js';

/* ------------------------------------------------------------------ */
/*  Free wedding guest list download (#guest-list, short link /guest-list) */
/*  and the unsubscribe page for its emails (#unsubscribe/<id>/<token>). */
/*  The backend (subscribe_ in Code.gs) emails the download and, only  */
/*  if the box is ticked, 3 planning emails over the next week.        */
/*  Files: /downloads/, made by tools/guest-list-freebie/.             */
/* ------------------------------------------------------------------ */
const EMAIL = 'thesatinseal@gmail.com';
export const DL_XLSX = '/downloads/The-Satin-Seal-Guest-List.xlsx';
export const DL_PDF = '/downloads/The-Satin-Seal-Guest-List-Printable.pdf';
const PREVIEW = '/downloads/guest-list-preview.jpg';
// Must match TIPS_CONSENT_ in Code.gs.
const TIPS = 'Also send me 3 short wedding planning emails over the next week, then occasional news and offers from The Satin Seal. I can unsubscribe at any time.';

function Shell({ title, children }) {
  useEffect(() => { scrollTo(0, 0); document.title = `${title} · The Satin Seal`; return () => { document.title = 'The Satin Seal – Interactive digital invitations'; }; }, [title]);
  return (
    <div className="min-h-screen bg-ivory px-5 pb-24 pt-8 font-sans text-plum antialiased selection:bg-gold/40">
      <div className="mx-auto max-w-5xl">
        <a href="#top" className="flex items-baseline gap-1.5 text-plum" aria-label="The Satin Seal home">
          <span className="text-[10px] font-semibold tracking-[.35em] uppercase">The</span>
          <span className="font-script text-3xl leading-none">Satin Seal</span>
        </a>
        {children}
        <p className="mt-16 border-t border-plum/15 pt-6 text-sm text-plum/55">Questions? Email <a href={`mailto:${EMAIL}`} className="font-semibold text-plum underline decoration-gold underline-offset-4">{EMAIL}</a> · <a href="#top" className="font-semibold text-plum underline decoration-gold underline-offset-4">Back to the website</a></p>
      </div>
    </div>
  );
}

const Dl = ({ href, children, ghost }) => <a href={href} download className={`inline-block rounded-full px-6 py-3 text-sm font-semibold tracking-wide transition ${ghost ? 'border border-plum/30 text-plum hover:bg-plum/5' : 'bg-plum text-ivory hover:bg-plum-2'}`}>{children}</a>;

function GuestListFreebie() {
  const [f, setF] = useState({ name: '', email: '', tips: false, hp: '' });
  const [state, setState] = useState('idle'); // idle | sending | done | error
  const [err, setErr] = useState('');
  const send = async (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) { setErr('Please check your email address.'); setState('error'); return; }
    setState('sending'); setErr('');
    try {
      await subscribe({ name: f.name.trim(), email: f.email.trim(), tips: f.tips, hp: f.hp, source: 'guest-list' });
      setState('done');
    } catch (x) {
      setErr(/too many/.test(x.message) ? 'We’ve had a lot of requests in the last hour. Please try again a little later.' : 'Something went wrong sending your email. Please try again.');
      setState('error');
    }
  };
  const inp = 'mt-1.5 w-full rounded-xl border border-plum/20 bg-white px-4 py-3 text-base text-plum outline-none focus:border-gold focus:ring-2 focus:ring-gold/30';
  return <Shell title="Free wedding guest list">
    <div className="mt-10 grid items-start gap-10 md:grid-cols-[1.05fr_1fr] md:gap-14">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[.3em] text-gold">Free download</p>
        <h1 className="mt-3 font-serif text-[clamp(2.4rem,8vw,3.6rem)] font-medium leading-none">Your wedding guest list, sorted</h1>
        <p className="mt-5 font-serif text-xl leading-snug text-plum/80">One list for every event. See who’s invited to what, who’s coming, and the numbers your caterer needs.</p>
        <ul className="mt-6 space-y-2 pl-6 leading-relaxed text-plum/80 marker:text-gold list-disc">
          <li>Up to four events, such as mehndi, nikah and walima, or ceremony, reception and evening party</li>
          <li>One row per household, with adults and children counted separately</li>
          <li>Headcounts for each event that add up as replies come in</li>
          <li>Columns for dietary needs, tables, gifts and thank-you notes</li>
          <li>A spreadsheet for Excel, Google Sheets or Numbers, plus a printable PDF</li>
        </ul>
        <img src={PREVIEW} alt="The printable guest list: an events page and a guest table with boxes for each event" className="mt-8 w-full rounded-2xl border border-plum/10 shadow-xl shadow-plum/10" loading="lazy" />
      </div>

      <div className="rounded-3xl bg-white p-6 shadow-xl shadow-plum/10 ring-1 ring-plum/10 md:sticky md:top-8 md:p-8">
        {state === 'done' ? <div>
          <p className="font-serif text-3xl">Check your inbox</p>
          <p className="mt-3 leading-relaxed text-plum/75">We’ve emailed your guest list to <b className="text-plum">{f.email.trim()}</b>. If it isn’t there in a few minutes, look in your spam or promotions folder. You can also download it now:</p>
          <div className="mt-6 flex flex-wrap gap-3"><Dl href={DL_XLSX}>Spreadsheet</Dl><Dl href={DL_PDF} ghost>Printable PDF</Dl></div>
          <p className="mt-8 border-t border-plum/10 pt-6 text-sm leading-relaxed text-plum/70">Want the replies to fill themselves in? Our invitations come with one-tap RSVPs and a private guest list that updates as guests reply. <a href="#collection" className="font-semibold text-plum underline decoration-gold underline-offset-4">See the designs</a></p>
        </div> : <form onSubmit={send} noValidate>
          <p className="font-serif text-3xl leading-tight">Get the guest list free</p>
          <p className="mt-2 text-sm text-plum/65">We’ll email it to you straight away.</p>
          <label className="mt-6 block text-sm font-semibold">First name <span className="font-normal text-plum/50">(optional)</span>
            <input className={inp} autoComplete="given-name" value={f.name} maxLength={60} onChange={e => setF({ ...f, name: e.target.value })} />
          </label>
          <label className="mt-4 block text-sm font-semibold">Email address
            <input className={inp} type="email" required autoComplete="email" inputMode="email" value={f.email} maxLength={120} onChange={e => setF({ ...f, email: e.target.value })} />
          </label>
          <label className="absolute -left-[9999px]" aria-hidden="true">Leave this empty<input tabIndex={-1} autoComplete="off" value={f.hp} onChange={e => setF({ ...f, hp: e.target.value })} /></label>
          <label className="mt-5 flex cursor-pointer gap-3 text-sm leading-relaxed text-plum/75">
            <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[#3a1d2a]" checked={f.tips} onChange={e => setF({ ...f, tips: e.target.checked })} />
            <span>{TIPS}</span>
          </label>
          {state === 'error' && <p className="mt-4 rounded-xl bg-blush px-4 py-3 text-sm text-plum" role="alert">{err}</p>}
          <button disabled={state === 'sending'} className="mt-6 w-full rounded-full bg-gold px-7 py-4 text-sm font-semibold tracking-wide text-plum transition hover:bg-gold-2 disabled:opacity-60">{state === 'sending' ? 'Sending…' : 'Email me the guest list'}</button>
          <p className="mt-4 text-xs leading-relaxed text-plum/55">We use your email only to send what you’ve asked for. We never sell it or share it with other businesses for their marketing. See our <a href="#privacy" className="underline decoration-gold underline-offset-2">privacy policy</a>.</p>
        </form>}
      </div>
    </div>
  </Shell>;
}

function Unsubscribe({ id, token }) {
  const [state, setState] = useState('working');
  useEffect(() => { unsubscribe(id, token).then(() => setState('done'), () => setState('error')); }, [id, token]);
  return <Shell title="Unsubscribe">
    <div className="mx-auto mt-16 max-w-xl text-center">
      {state === 'working' && <p className="font-serif text-3xl">Unsubscribing…</p>}
      {state === 'done' && <>
        <p className="font-serif text-4xl">You’re unsubscribed</p>
        <p className="mt-4 leading-relaxed text-plum/75">You won’t get any more emails from us, and we’ve deleted your email address from our list. Your guest list is still yours to keep. Good luck with the planning.</p>
      </>}
      {state === 'error' && <>
        <p className="font-serif text-4xl">That didn’t work</p>
        <p className="mt-4 leading-relaxed text-plum/75">Please try the link again, or reply to any of our emails with “unsubscribe” and we’ll take you off the list by hand.</p>
      </>}
    </div>
  </Shell>;
}

export default function FreebiePage({ unsub }) {
  return unsub ? <Unsubscribe id={unsub[0]} token={unsub[1]} /> : <GuestListFreebie />;
}

/** Small invitation to the freebie, shown on the home page above the final call to action. */
export function FreebieStrip() {
  return (
    <section className="px-5 pb-8">
      <a href="#guest-list" className="group mx-auto flex max-w-4xl flex-col items-center gap-4 rounded-3xl border border-gold/40 bg-white/70 p-6 text-center no-underline transition hover:border-gold hover:bg-white md:flex-row md:p-7 md:text-left">
        <span className="shrink-0 rounded-full bg-blush px-3 py-1 text-[11px] font-semibold uppercase tracking-[.25em] text-plum">Free</span>
        <span className="flex-1">
          <span className="block font-serif text-2xl text-plum">Planning a wedding? Get our free guest list</span>
          <span className="mt-1 block text-sm text-plum/65">One spreadsheet for every event, with headcounts that add themselves up. Plus a printable version.</span>
        </span>
        <span className="shrink-0 text-sm font-semibold text-plum underline decoration-gold underline-offset-4 group-hover:decoration-2">Download it free →</span>
      </a>
    </section>
  );
}
