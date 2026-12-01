import React, { useState } from 'react';

// ★ New Year launch offer. Approved by Saif on 1 Dec 2026.
// Everything promo-related switches itself off after END. Add-ons are not included.
export const PROMO = {
  start: new Date('2026-12-01T00:00:00Z'),
  end: new Date('2027-01-31T23:59:59Z'), // UK time = GMT in January
  code: 'LAUNCH20',
  salePct: 20,
  salePlans: ['Essential', 'Signature', 'Wedding Suite', 'Bespoke', 'Ramadan Hosting Pack'],
  endLabel: '31 January',
};
export const promoOn = (now = Date.now()) => now >= PROMO.start && now <= PROMO.end;
export const salePrice = (plan, price) => {
  if (!promoOn() || !PROMO.salePlans.includes(plan)) return null;
  return Math.round(price * (100 - PROMO.salePct)) / 100;
};
export const fmt = n => (n % 1 ? n.toFixed(2) : String(n));

export function CopyCode({ className = '', dark }) {
  const [ok, setOk] = useState(false);
  return (
    <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(PROMO.code); setOk(true); setTimeout(() => setOk(false), 1800); } catch (e) {} }}
      className={`inline-flex items-center gap-2 rounded-full border border-dashed px-3 py-1 font-mono text-[12px] font-bold tracking-widest transition ${dark ? 'border-gold/70 text-gold hover:bg-gold/10' : 'border-plum/40 text-plum hover:bg-plum/5'} ${className}`}
      aria-label={`Copy code ${PROMO.code}`}>
      {PROMO.code}<span className="font-sans text-[10px] font-semibold tracking-normal opacity-70">{ok ? 'Copied ✓' : 'Copy'}</span>
    </button>
  );
}

export function PromoBar() {
  const [hide, setHide] = useState(() => { try { return sessionStorage.getItem('tss-launch') === '1'; } catch (e) { return false; } });
  if (!promoOn() || hide) return null;
  return (
    <div className="relative z-[60] bg-plum text-ivory">
      <div className="uv-bf-shine pointer-events-none absolute inset-0" />
      <a href="#pricing" className="relative flex items-center justify-center gap-2 px-10 py-2 text-center text-[12px] sm:hidden">
        <span><b className="text-gold">Launch offer:</b> {PROMO.salePct}% off every invitation until {PROMO.endLabel} · code <b className="font-mono text-gold">{PROMO.code}</b></span>
      </a>
      <div className="relative mx-auto hidden max-w-6xl flex-wrap items-center justify-center gap-x-4 gap-y-1.5 px-10 py-2.5 text-center text-[13px] sm:flex">
        <span className="font-semibold uppercase tracking-[.25em] text-gold">New Year launch offer</span>
        <span>{PROMO.salePct}% off every invitation until {PROMO.endLabel}. Use code</span>
        <CopyCode dark />
        <span>at checkout.</span>
        <a href="#pricing" className="font-semibold underline decoration-gold underline-offset-4">See prices →</a>
      </div>
      <button onClick={() => { setHide(true); try { sessionStorage.setItem('tss-launch', '1'); } catch (e) {} }} className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-ivory/60 hover:text-ivory" aria-label="Hide offer">✕</button>
    </div>
  );
}
