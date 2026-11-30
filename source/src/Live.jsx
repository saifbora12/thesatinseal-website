import React, { useEffect, useMemo, useState } from 'react';
import ScrollInvite, { SCROLLS } from './Scroll.jsx';
import qrcode from 'qrcode-generator';
import { getInvite, getGuests, hasApi } from './api.js';

/* ------------------------------------------------------------------ */
/*  Real customer invitations and the host's guest list.               */
/*  #i/<code>          → the invitation guests open                    */
/*  #i/<code>/<guest>  → the same, opening with that guest's name      */
/*                        (guest = base64url of the name; only shown   */
/*                        when the invite has guestNames: true)        */
/*  #g/<code>/<key>    → the host's private guest list                 */
/*  #qr/<code>         → print-ready QR card (A6 or A5)                */
/* ------------------------------------------------------------------ */

// Guest names travel in the link as base64url, so any language or punctuation works.
export const encGuest = (name) => { const b = new TextEncoder().encode(name.trim()); let t = ''; b.forEach(x => { t += String.fromCharCode(x); }); return btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
export const decGuest = (t) => { try { return new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))).slice(0, 80); } catch (e) { return ''; } };
const SITE = 'https://thesatinseal.co.uk';
export const guestLink = (code, name) => `${SITE}/i/${code}/${encGuest(name)}`;

const NESTED = ['c', 'arch', 'dress', 'story', 'gifts', 'rsvp'];

// A stored invitation is { design: 'wedding', ...only the fields that differ }.
// Missing nested fields fall back to the design's own wording and colours.
export function buildInvite(cfg, code) {
  const base = SCROLLS.find(s => s.id === cfg.design) || SCROLLS[0];
  const v = { ...base, ...cfg, id: code, code };
  for (const k of NESTED) {
    if (cfg[k] === null) v[k] = null;
    else if (cfg[k] && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) v[k] = { ...base[k], ...cfg[k] };
  }
  return v;
}

function noIndex() {
  if (document.querySelector('meta[name=robots]')) return;
  const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex, nofollow'; document.head.appendChild(m);
}

function Message({ title, text }) {
  return <div className="grid min-h-screen place-items-center bg-plum px-8 text-center text-ivory">
    <div><div className="font-script text-5xl text-gold">The Satin Seal</div>
      <div className="mt-6 font-serif text-2xl">{title}</div>
      <p className="mx-auto mt-3 max-w-sm font-serif text-lg opacity-75">{text}</p></div>
  </div>;
}

export function LiveInvite({ code, guest }) {
  const [state, setState] = useState({ loading: true });
  useEffect(() => {
    noIndex(); scrollTo(0, 0);
    if (!hasApi()) { setState({ error: true }); return; }
    getInvite(code).then(j => { const v = buildInvite(j.invite, code); if (guest && j.invite.guestNames) v.guest = decGuest(guest); setState({ v }); }).catch(() => setState({ error: true }));
  }, [code, guest]);
  useEffect(() => { if (state.v) document.title = `${state.v.title.filter(Boolean).join(` ${state.v.amp || ''} `).replace(/\s+/g, ' ')} · You're invited`; }, [state.v]);
  if (state.error) return <Message title="We couldn’t find this invitation" text="Please check the link you were sent. If it still doesn’t open, ask the person who invited you to send it again." />;
  if (!state.v) return <div className="grid min-h-screen place-items-center bg-plum"><div className="size-16 animate-pulse rounded-full bg-gold/70" aria-label="Loading your invitation" /></div>;
  const v = state.v;
  return <div className="min-h-screen" style={{ background: v.c.dark2 }}>
    <div className="mx-auto max-w-[480px] shadow-[0_0_80px_rgba(0,0,0,.5)]"><ScrollInvite key={code + (guest || '')} v={v} /></div>
  </div>;
}

const csvCell = (x) => `"${String(x ?? '').replace(/"/g, '""')}"`;

export function GuestList({ code, hostKey }) {
  const [data, setData] = useState(null), [err, setErr] = useState(false), [filter, setFilter] = useState('all'), [copied, setCopied] = useState(false);
  const [named, setNamed] = useState(false);
  const load = () => getGuests(code, hostKey).then(j => { setData(j); setErr(false); }).catch(() => setErr(true));
  useEffect(() => { noIndex(); document.title = 'Your guest list · The Satin Seal'; if (hasApi()) { load(); getInvite(code).then(j => setNamed(!!j.invite.guestNames)).catch(() => {}); } else setErr(true); }, [code, hostKey]);
  const replies = data?.replies || [];
  const totals = useMemo(() => ({
    coming: replies.filter(r => r.yes).reduce((a, r) => a + (Number(r.n) || 1), 0),
    yesReplies: replies.filter(r => r.yes).length,
    no: replies.filter(r => !r.yes).length,
  }), [replies]);
  if (err) return <Message title="We couldn’t open this guest list" text="Please use the private link we sent you. If it still doesn’t open, email thesatinseal@gmail.com and we’ll sort it out." />;
  if (!data) return <div className="grid min-h-screen place-items-center bg-ivory"><div className="size-12 animate-pulse rounded-full bg-gold/70" aria-label="Loading your guest list" /></div>;
  const shown = replies.filter(r => filter === 'all' || (filter === 'yes' ? r.yes : !r.yes));
  const inviteLink = `https://thesatinseal.co.uk/i/${code}`;
  const download = () => {
    const rows = [['Replied', 'Name', 'Coming', 'Guests', 'Message'], ...replies.map(r => [new Date(r.t).toLocaleString('en-GB'), r.name, r.yes ? 'Yes' : 'No', r.yes ? r.n : 0, r.note])];
    const blob = new Blob([rows.map(r => r.map(csvCell).join(',')).join('\n')], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `guest-list-${code}.csv`; a.click();
  };
  const copy = async () => { try { await navigator.clipboard.writeText(inviteLink); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch (e) {} };
  return <div className="min-h-screen bg-ivory font-sans text-plum">
    <div className="mx-auto max-w-2xl px-5 py-10">
      <div className="font-script text-4xl text-gold">The Satin Seal</div>
      <h1 className="mt-2 font-serif text-4xl">{data.title || 'Your guest list'}</h1>
      <p className="mt-1 text-sm text-plum/60">Replies arrive here the moment guests press Send. Only people with this private link can see it.</p>
      <div className="mt-7 grid grid-cols-3 gap-3">
        {[[totals.coming, 'guests coming'], [totals.no, 'can’t make it'], [replies.length, 'replies']].map(([n, l]) => <div key={l} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-plum/5"><div className="font-serif text-4xl tabular-nums lining-nums">{n}</div><div className="text-xs text-plum/60">{l}</div></div>)}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {[['all', 'Everyone'], ['yes', 'Coming'], ['no', 'Not coming']].map(([k, l]) => <button key={k} onClick={() => setFilter(k)} className={`rounded-full px-4 py-2 text-xs font-semibold ${filter === k ? 'bg-plum text-ivory' : 'bg-white text-plum ring-1 ring-plum/15'}`}>{l}</button>)}
        <span className="flex-1" />
        <button onClick={load} className="rounded-full bg-white px-4 py-2 text-xs font-semibold ring-1 ring-plum/15">Refresh</button>
        <button onClick={download} disabled={!replies.length} className="rounded-full bg-white px-4 py-2 text-xs font-semibold ring-1 ring-plum/15 disabled:opacity-40">Download spreadsheet</button>
      </div>
      <div className="mt-4 divide-y divide-plum/10 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-plum/5">
        {shown.length ? shown.map((r, i) => <div key={i} className="flex items-start gap-3 p-4">
          <div className={`mt-1 size-2.5 flex-none rounded-full ${r.yes ? 'bg-emerald-600' : 'bg-plum/25'}`} />
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-3"><span className="font-serif text-xl">{r.name}</span><span className="flex-none text-xs text-plum/50">{new Date(r.t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span></div>
            <div className="text-sm text-plum/70">{r.yes ? `Coming · ${r.n} ${Number(r.n) === 1 ? 'guest' : 'guests'}` : 'Can’t make it'}</div>
            {r.note && <div className="mt-1 text-sm italic text-plum/80">“{r.note}”</div>}
          </div>
        </div>) : <div className="p-8 text-center font-serif text-lg text-plum/60">No replies here yet. Share your invitation and they’ll appear as guests respond.</div>}
      </div>
      <div className="mt-8 rounded-2xl bg-plum p-5 text-ivory">
        <div className="text-xs uppercase tracking-[.25em] text-gold">Your invitation link</div>
        <div className="mt-2 break-all font-serif text-lg">{inviteLink}</div>
        <div className="mt-3 flex gap-2">
          <button onClick={copy} className="rounded-full bg-gold px-4 py-2 text-xs font-semibold text-plum">{copied ? 'Copied' : 'Copy link'}</button>
          <a href={`https://wa.me/?text=${encodeURIComponent(`You're invited! Tap to open your invitation: ${inviteLink}`)}`} target="_blank" rel="noreferrer" className="rounded-full bg-white/10 px-4 py-2 text-xs font-semibold">Share on WhatsApp</a>
        </div>
      </div>
      {named && <GuestLinks code={code} />}
    </div>
  </div>;
}

// Guest names add-on: the host pastes their list and gets each guest's own link.
const MAX_GUESTS = 300;
function GuestLinks({ code }) {
  const key = `tss-guests-${code}`;
  const [text, setText] = useState(() => { try { return localStorage.getItem(key) || ''; } catch (e) { return ''; } });
  const [copied, setCopied] = useState(-1);
  useEffect(() => { try { localStorage.setItem(key, text); } catch (e) {} }, [text]);
  const names = [...new Set(text.split('\n').map(x => x.trim()).filter(Boolean))].slice(0, MAX_GUESTS);
  const msg = (n) => `Dear ${n}, you're invited! Tap to open your invitation: ${guestLink(code, n)}`;
  const copy = async (i, t) => { try { await navigator.clipboard.writeText(t); setCopied(i); setTimeout(() => setCopied(-1), 2000); } catch (e) {} };
  const download = () => {
    const rows = [['Guest', 'Their link'], ...names.map(n => [n, guestLink(code, n)])];
    const blob = new Blob([rows.map(r => r.map(csvCell).join(',')).join('\n')], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `guest-links-${code}.csv`; a.click();
  };
  return <div className="mt-8 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-plum/5">
    <div className="text-xs font-semibold uppercase tracking-[.25em] text-mauve">Guest links</div>
    <h2 className="mt-1 font-serif text-2xl">A name on every envelope</h2>
    <p className="mt-1 text-sm text-plum/60">Type or paste your guests, one per line, exactly as you’d write them, e.g. “Aisha & family”. Each gets their own link that opens with their name on it. Your list stays on this device.</p>
    <textarea value={text} onChange={e => setText(e.target.value)} rows={6} placeholder={'Aisha & family\nUncle Tariq\nThe Patels'} className="mt-3 w-full rounded-xl border border-plum/15 bg-ivory/60 px-3.5 py-2.5 text-[15px] outline-none focus:border-plum/50" />
    {names.length > 0 && <>
      <div className="mt-3 flex flex-wrap items-center gap-2"><span className="text-sm text-plum/60">{names.length} {names.length === 1 ? 'guest' : 'guests'}{names.length === MAX_GUESTS ? ' (the most for one list; email us for more)' : ''}</span><span className="flex-1" /><button onClick={download} className="rounded-full bg-white px-4 py-2 text-xs font-semibold ring-1 ring-plum/15">Download all links</button></div>
      <div className="mt-3 max-h-[420px] divide-y divide-plum/10 overflow-auto rounded-xl ring-1 ring-plum/10">
        {names.map((n, i) => <div key={n} className="flex items-center gap-2 p-3">
          <span className="min-w-0 flex-1 truncate font-serif text-lg">{n}</span>
          <button onClick={() => copy(i, guestLink(code, n))} className="rounded-full bg-ivory px-3 py-1.5 text-xs font-semibold ring-1 ring-plum/15">{copied === i ? 'Copied' : 'Copy'}</button>
          <a href={`https://wa.me/?text=${encodeURIComponent(msg(n))}`} target="_blank" rel="noreferrer" className="rounded-full bg-plum px-3 py-1.5 text-xs font-semibold text-ivory">WhatsApp</a>
        </div>)}
      </div>
    </>}
  </div>;
}

// QR card add-on: a print-ready card with a QR code that opens the invitation.
export function QrCard({ code }) {
  const [v, setV] = useState(null), [err, setErr] = useState(false), [size, setSize] = useState('A6');
  useEffect(() => { noIndex(); document.title = 'QR card · The Satin Seal'; if (!hasApi()) { setErr(true); return; } getInvite(code).then(j => setV(buildInvite(j.invite, code))).catch(() => setErr(true)); }, [code]);
  const svg = useMemo(() => { const q = qrcode(0, 'M'); q.addData(`${SITE}/i/${code}`); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }, [code]);
  if (err) return <Message title="We couldn’t find this invitation" text="Please check the link you were sent." />;
  if (!v) return <div className="grid min-h-screen place-items-center bg-ivory"><div className="size-12 animate-pulse rounded-full bg-gold/70" /></div>;
  const { c } = v; const d = new Date(v.date); const a5 = size === 'A5';
  return <div className="min-h-screen bg-plum/10 py-8 print:bg-white print:p-0">
    <style>{`@page { size: ${size}; margin: 0 } @media print { .no-print { display: none !important } body { background: #fff } }`}</style>
    <div className="no-print mx-auto mb-6 flex max-w-md flex-wrap items-center justify-center gap-2 px-4 text-plum">
      {['A6', 'A5'].map(s => <button key={s} onClick={() => setSize(s)} className={`rounded-full px-4 py-2 text-xs font-semibold ${size === s ? 'bg-plum text-ivory' : 'bg-white ring-1 ring-plum/15'}`}>{s}</button>)}
      <button onClick={() => print()} className="rounded-full bg-gold px-5 py-2 text-xs font-semibold">Print or save as PDF</button>
    </div>
    <div style={{ width: a5 ? '148mm' : '105mm', height: a5 ? '210mm' : '148mm', background: c.light, color: c.ink, fontSize: a5 ? '1.41em' : '1em' }} className="mx-auto flex flex-col items-center justify-center p-[8%] text-center shadow-xl print:shadow-none">
      <div style={{ border: `1px solid ${c.accent}`, borderRadius: 6 }} className="flex h-full w-full flex-col items-center justify-center p-[7%]">
        <div style={{ color: c.accent, letterSpacing: '.3em', fontSize: '.6em' }} className="font-sans font-semibold uppercase">{v.kicker}</div>
        <div style={{ fontSize: '2.4em', lineHeight: 1.1 }} className="mt-3 font-script">{v.title.filter(Boolean).join(v.amp ? ` ${v.amp} ` : ' ')}</div>
        <div style={{ fontSize: '1.05em' }} className="mt-2 font-serif">{d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
        <div style={{ width: '42%', marginTop: '1.2em' }} dangerouslySetInnerHTML={{ __html: svg }} />
        <div style={{ fontSize: '.95em' }} className="mt-4 font-serif italic">Point your phone’s camera at the code to open your invitation</div>
        <div style={{ fontSize: '.6em', opacity: .7 }} className="mt-2 font-sans">thesatinseal.co.uk/i/{code}</div>
      </div>
    </div>
  </div>;
}
