import React, { useEffect, useMemo, useState } from 'react';
import InviteScene from './InviteScene.jsx';
import { PALETTES } from './colours.js';
import { useTween, useInView } from './hooks.js';
import { sceneTheme, Swatch } from './Designer.jsx';
import GuestPreview from './GuestPreview.jsx';
import { loadDesign, saveDesign, occasionPatch, dateLabel, withNames } from './studio.js';

/* ------------------------------------------------------------------ */
/*  Homepage "try it with your names": a tiny builder that opens the   */
/*  invitation the moment it scrolls into view, then hands the design  */
/*  over to the full studio or the guest preview.                      */
/* ------------------------------------------------------------------ */

const QUICK = ['Wedding', 'Engagement', 'Birthday', 'Baby shower', 'Eid', 'Christmas'];
const QUICK_PAL = [0, 1, 2, 4, 5, 9];

export const PROMISES = [
  ['One price, paid once', 'No subscription and no charge per guest.'],
  ['Unlimited guests', 'Share one link with 20 people or 600.'],
  ['Nothing to download', 'It opens in any phone browser. No app, no sign-up.'],
  ['You see it first', 'A private draft to approve before guests get anything.'],
  ['A real designer', 'Made by hand in the UK and checked before it’s sent.'],
];

const Tick = () => <svg viewBox="0 0 20 20" className="h-5 w-5 shrink-0" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#c39b55" /><path d="M6 10.5l2.6 2.6L14.2 7.4" fill="none" stroke="#3a1d2a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;

export default function TryIt() {
  const [d, setD] = useState(loadDesign);
  const set = (patch) => setD(o => ({ ...o, ...patch }));
  const [ref, seen] = useInView({ threshold: .12 });
  const [target, setTarget] = useState(0);
  const p = useTween(target, .05);
  const [guest, setGuest] = useState(false);
  const play = () => { setTarget(0); setTimeout(() => setTarget(.57), 450); setTimeout(() => setTarget(1), 2100); };
  useEffect(() => { if (seen) { const t = setTimeout(play, 300); return () => clearTimeout(t); } }, [seen]);
  useEffect(() => { saveDesign(d); }, [d]);
  const theme = useMemo(() => sceneTheme(d), [d]);
  const pick = (k) => { setD(o => ({ ...o, ...occasionPatch(k) })); play(); };
  const studio = () => { saveDesign(d); location.hash = 'design'; };

  return (
    <section id="try" ref={ref} className="relative overflow-hidden px-5 py-24 md:py-32">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_75%_40%,rgba(195,155,85,.16),transparent_70%)]" />
      <div className="relative mx-auto grid max-w-6xl gap-8 md:grid-cols-[1.05fr_.95fr] md:gap-x-12 md:gap-y-7">
        <div className={`md:col-start-1 md:row-start-1 md:self-end transition duration-1000 ${seen ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'}`}>
          <div className="text-[11px] font-semibold uppercase tracking-[.3em] text-mauve">Try it now · free, no sign-up</div>
          <h2 className="mt-3 font-serif text-[clamp(2.4rem,5.5vw,4.2rem)] font-medium leading-[1] text-plum">Type your names.<br /><span className="italic text-mauve">Watch it open.</span></h2>
          <p className="mt-4 max-w-md text-plum/70 md:text-lg">See your own invitation in seconds, then open it exactly as a guest would. Like it? Keep designing, or hand it to us to finish.</p>

        </div>
        <div className={`relative flex justify-center md:self-center md:col-start-2 md:row-span-2 md:row-start-1 transition duration-1000 delay-200 ${seen ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          <div className="absolute inset-[8%] rounded-full bg-[radial-gradient(circle,rgba(195,155,85,.35),transparent_65%)] blur-2xl" />
          <button type="button" onClick={play} className="relative aspect-[9/19.5] h-[min(48svh,600px)] md:h-[min(70svh,600px)] rounded-[2.6rem] bg-[#1c1418] p-[10px] shadow-[0_50px_90px_-30px_rgba(58,29,42,.65)] transition hover:-translate-y-1" aria-label="Play the opening again">
            <span className="relative block h-full w-full overflow-hidden rounded-[2.1rem]"><InviteScene theme={theme} p={p} className="absolute inset-0" /></span>
            <span className="absolute left-1/2 top-3 z-20 h-5 w-20 -translate-x-1/2 rounded-full bg-black" />
          </button>
          <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/80 px-4 py-1.5 text-xs font-semibold text-plum shadow backdrop-blur">Tap the phone to replay</span>
        </div>
        <div className={`md:col-start-1 md:row-start-2 md:self-start transition duration-1000 ${seen ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'}`}>
          <div className="space-y-4 rounded-3xl border border-plum/10 bg-white/60 p-5 shadow-[0_30px_60px_-40px_rgba(58,29,42,.5)] backdrop-blur md:p-6">
            <div className="flex flex-wrap gap-2">
              {QUICK.map(k => <button key={k} type="button" onClick={() => pick(k)} aria-pressed={d.occasion === k} className={`rounded-full border px-3.5 py-1.5 text-sm transition ${d.occasion === k ? 'border-plum bg-plum text-ivory' : 'border-plum/15 bg-white/70 hover:border-plum/40'}`}>{k}</button>)}
            </div>
            <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
              <label className="block"><span className="mb-1 block text-[11px] font-semibold uppercase tracking-[.2em] text-plum/55">Name</span><input className="w-full rounded-xl border border-plum/15 bg-white px-3.5 py-2.5 font-serif text-xl outline-none focus:border-plum/50 focus:ring-2 focus:ring-gold/30" value={d.n1} onChange={e => { setD(o => withNames(o, { n1: e.target.value })); setTarget(1); }} aria-label="First name or title" /></label>
              <span className="pb-2.5 font-script text-3xl text-gold">{d.amp || '·'}</span>
              <label className="block"><span className="mb-1 block text-[11px] font-semibold uppercase tracking-[.2em] text-plum/55">{d.amp ? 'Name' : 'Second line'}</span><input className="w-full rounded-xl border border-plum/15 bg-white px-3.5 py-2.5 font-serif text-xl outline-none focus:border-plum/50 focus:ring-2 focus:ring-gold/30" value={d.n2} onChange={e => { setD(o => withNames(o, { n2: e.target.value })); setTarget(1); }} aria-label="Second name or line" /></label>
            </div>
            <div className="grid gap-3 sm:grid-cols-[150px_1fr] sm:items-center">
              <label className="block"><span className="mb-1 block text-[11px] font-semibold uppercase tracking-[.2em] text-plum/55">Date</span><input type="date" className="w-full rounded-xl border border-plum/15 bg-white px-3 py-2 text-sm outline-none focus:border-plum/50" value={d.when} onChange={e => { set({ when: e.target.value, date: dateLabel(e.target.value) || d.date }); setTarget(1); }} /></label>
              <div className="flex flex-wrap gap-0.5">{QUICK_PAL.map(i => <Swatch key={i} small pl={PALETTES[i]} on={d.palette === PALETTES[i].name} onClick={() => { setD(o => ({ ...o, ...PALETTES[i], palette: PALETTES[i].name })); play(); }} />)}</div>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <button type="button" onClick={() => setGuest(true)} className="uv-border rounded-full p-[2px]"><span className="block rounded-full bg-plum px-5 py-3 text-sm font-semibold text-ivory">Open it as a guest ▶</span></button>
              <button type="button" onClick={studio} className="rounded-full border border-plum/20 bg-white/80 px-5 py-3 text-sm font-semibold hover:border-plum/50">Keep designing →</button>
            </div>
          </div>
        </div>
      </div>

      <ul className="relative mx-auto mt-20 grid max-w-6xl gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-5">
        {PROMISES.map(([t, s], i) => (
          <li key={t} className={`flex gap-3 transition duration-700 ${seen ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`} style={{ transitionDelay: `${400 + i * 90}ms` }}>
            <Tick /><span><b className="block text-sm text-plum">{t}</b><span className="text-sm text-plum/60">{s}</span></span>
          </li>
        ))}
      </ul>

      {guest && <GuestPreview d={d} onClose={() => setGuest(false)} onOrder={() => { setGuest(false); saveDesign(d); location.hash = 'design'; }} />}
    </section>
  );
}
