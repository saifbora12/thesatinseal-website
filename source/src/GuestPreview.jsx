import React, { useEffect, useMemo, useRef, useState } from 'react';
import ScrollInvite from './Scroll.jsx';
import { toScroll, previewLink, names, dec, clean, START, saveDesign } from './studio.js';

/* ------------------------------------------------------------------ */
/*  "Open it as a guest": the whole invitation, built from a studio     */
/*  design, exactly as a guest scrolls through it on their phone.       */
/*  Used as a full-screen overlay (studio, homepage) and as the page    */
/*  behind a shared preview link  #see=<design>.                        */
/* ------------------------------------------------------------------ */

function useFrameHeight() {
  const get = () => (typeof window === 'undefined' ? 800 : window.innerWidth >= 768 ? Math.min(window.innerHeight - 40, 860) : window.innerHeight);
  const [h, setH] = useState(get);
  useEffect(() => { const on = () => setH(get()); addEventListener('resize', on); return () => removeEventListener('resize', on); }, []);
  return h;
}

export function ShareButtons({ d, dark, className = '' }) {
  const [copied, setCopied] = useState(false);
  const link = previewLink(d);
  const msg = `Have a look at the invitation I designed: ${link}`;
  const copy = async () => { try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch (e) { prompt('Copy this link', link); } };
  const btn = `rounded-full px-4 py-2.5 text-sm font-semibold transition ${dark ? 'border border-ivory/30 text-ivory hover:bg-ivory/10' : 'border border-plum/20 bg-white/70 text-plum hover:border-plum/50'}`;
  return <div className={`flex flex-wrap gap-2 ${className}`}>
    <a className={btn} href={`https://wa.me/?text=${encodeURIComponent(msg)}`} target="_blank" rel="noreferrer">Send on WhatsApp</a>
    <button type="button" className={btn} onClick={copy}>{copied ? 'Link copied ✓' : 'Copy preview link'}</button>
  </div>;
}

export default function GuestPreview({ d, onClose, onOrder, shared }) {
  const v = useMemo(() => toScroll(d), [d]);
  const h = useFrameHeight();
  const box = useRef(null);
  const [hint, setHint] = useState(true);
  useEffect(() => {
    const prev = document.body.style.overflow;
    if (!shared) document.body.style.overflow = 'hidden';
    const esc = e => { if (e.key === 'Escape' && onClose) onClose(); };
    addEventListener('keydown', esc);
    return () => { document.body.style.overflow = prev; removeEventListener('keydown', esc); };
  }, []);
  useEffect(() => { const t = setTimeout(() => setHint(false), 6000); return () => clearTimeout(t); }, []);

  return (
    <div className={`${shared ? 'min-h-screen' : 'uv-modal fixed inset-0 z-[80]'} flex items-center justify-center`} style={{ background: `radial-gradient(120% 80% at 50% 0%, ${v.c.dark} 0%, #0c0709 75%)` }} role={shared ? undefined : 'dialog'} aria-modal={shared ? undefined : true} aria-label="Your invitation, as a guest sees it">
      {/* side panel on desktop */}
      <aside className="absolute left-8 top-1/2 hidden w-64 -translate-y-1/2 text-ivory xl:block">
        <div className="text-[11px] font-semibold uppercase tracking-[.3em] text-gold">{shared ? 'Designed in our studio' : 'Guest preview'}</div>
        <h2 className="mt-2 font-serif text-4xl leading-tight">{shared ? names(d) || 'An invitation' : 'This is what your guests see'}</h2>
        <p className="mt-3 text-sm leading-relaxed text-ivory/65">Tap the seal, then scroll. Your names, colours, date and venue are real. The timings, dress code and RSVP questions are examples, and we write yours with you.</p>
        {!shared && <ShareButtons d={d} dark className="mt-5" />}
      </aside>

      <div className="relative w-full max-w-[440px] overflow-hidden md:rounded-[2.2rem] md:shadow-[0_40px_120px_-20px_rgba(0,0,0,.8)] md:ring-1 md:ring-white/10" style={{ height: h }}>
        <div ref={box} className="h-full overflow-y-auto overscroll-contain [scrollbar-width:none]">
          <ScrollInvite v={v} scrollRoot={box} height={`${h}px`} />
        </div>
        {hint && <div className="pointer-events-none absolute inset-x-0 top-14 z-50 mx-auto w-fit rounded-full bg-black/55 px-4 py-2 text-xs text-white backdrop-blur">Example timings and RSVP · your own details go in later</div>}
      </div>

      {/* controls */}
      <div className="fixed inset-x-0 top-0 z-[90] flex items-center justify-between p-3 md:p-5">
        {onClose ? <button onClick={onClose} className="rounded-full bg-black/55 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur hover:bg-black/70" aria-label="Close the preview">✕ Back to editing</button>
          : <a href="#top" onClick={() => { location.hash = ''; }} className="rounded-full bg-black/55 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur">← The Satin Seal</a>}
      </div>
      <div className="fixed inset-x-0 bottom-4 z-[90] flex justify-center gap-2 px-4">
        {shared
          ? <a href="#design" onClick={() => saveDesign({ ...START, ...d })} className="rounded-full px-5 py-3 text-sm font-semibold text-black shadow-lg" style={{ background: v.c.accent }}>Make one like this →</a>
          : <>
            <span className="xl:hidden"><ShareMini d={d} /></span>
            {onOrder && <button onClick={onOrder} className="rounded-full px-5 py-3 text-sm font-semibold text-black shadow-lg" style={{ background: v.c.accent }}>Order this design →</button>}
          </>}
      </div>
    </div>
  );
}

function ShareMini({ d }) {
  const msg = `Have a look at the invitation I designed: ${previewLink(d)}`;
  return <a href={`https://wa.me/?text=${encodeURIComponent(msg)}`} target="_blank" rel="noreferrer" className="inline-block rounded-full bg-black/55 px-4 py-3 text-sm font-semibold text-white backdrop-blur">Share</a>;
}

/** Page for a shared preview link: #see=<design> */
export function SharedPreview({ token }) {
  const d = useMemo(() => { try { return { ...START, ...clean(dec(token)) }; } catch (e) { return START; } }, [token]);
  useEffect(() => {
    document.title = `${names(d) || 'An invitation'} · The Satin Seal`;
    if (!document.querySelector('meta[name=robots]')) { const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.appendChild(m); }
  }, [d]);
  return <GuestPreview d={d} shared />;
}
