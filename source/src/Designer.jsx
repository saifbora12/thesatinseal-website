import React, { useEffect, useMemo, useRef, useState } from 'react';
import InviteScene from './InviteScene.jsx';
import { derive, PALETTES } from './colours.js';
import { useTween } from './hooks.js';
import { salePrice, fmt, promoOn, CopyCode, PROMO } from './promo.jsx';
import { MUSIC, musicSrc } from './Scroll.jsx';
import GuestPreview, { ShareButtons } from './GuestPreview.jsx';
import { EMAIL, FONTS, MOTIFS, FX, OCCASIONS, START, enc, dec, clean, dateLabel, occasionPatch, loadDesign, saveDesign, designLink, names, prefillOrder, STUDIO_PLANS, PLAN_SLUG, withNames } from './studio.js';

/* ------------------------------------------------------------------ */
/*  The design studio at #design: five short steps with the phone       */
/*  preview always in view, a full guest preview, and ordering.         */
/* ------------------------------------------------------------------ */

const STEP_NAMES = ['Occasion', 'Look', 'Wording', 'Details', 'Preview & order'];

function Field({ label, children, hint }) {
  return <label className="block"><span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[.2em] text-plum/60">{label}</span>{children}{hint && <span className="mt-1 block text-xs text-plum/50">{hint}</span>}</label>;
}
const inputCls = 'w-full rounded-xl border border-plum/15 bg-white/80 px-3.5 py-2.5 text-[15px] text-plum outline-none transition focus:border-plum/50 focus:ring-2 focus:ring-gold/30';
const Chip = ({ on, children, ...p }) => <button type="button" aria-pressed={on} {...p} className={`rounded-full border px-3.5 py-2 text-sm transition ${on ? 'border-plum bg-plum text-ivory shadow' : 'border-plum/15 bg-white/70 text-plum hover:border-plum/40'}`}>{children}</button>;
function Panel({ title, sub, children }) {
  return <section className="rounded-3xl border border-plum/10 bg-white/55 p-5 backdrop-blur md:p-6"><h3 className="font-serif text-2xl text-plum md:text-3xl">{title}</h3>{sub && <p className="mt-1 text-sm text-plum/60">{sub}</p>}<div className="mt-4 space-y-4">{children}</div></section>;
}
function ColourPick({ label, value, onChange }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-plum/10 bg-white/70 p-2 pr-3">
      <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg ring-1 ring-black/10" style={{ background: value }}>
        <input type="color" value={value} onChange={e => onChange(e.target.value)} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" aria-label={label} />
      </span>
      <span className="text-sm leading-tight text-plum">{label}<span className="block font-mono text-[10px] uppercase text-plum/45">{value}</span></span>
    </label>
  );
}
export function Swatch({ pl, on, onClick, small }) {
  return (
    <button type="button" onClick={onClick} className={`group rounded-2xl p-1.5 text-center transition ${on ? 'bg-plum/10 ring-2 ring-plum' : 'hover:bg-plum/5'}`} aria-label={`${pl.name} colours`} aria-pressed={on}>
      <span className={`relative mx-auto block overflow-hidden rounded-full ring-1 ring-black/10 transition group-hover:scale-110 ${small ? 'h-9 w-9' : 'h-11 w-11'}`} style={{ background: pl.paper }}>
        <span className="absolute inset-y-0 right-0 w-1/2" style={{ background: pl.card }} />
        <span className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white/70" style={{ background: pl.seal }} />
      </span>
      <span className="mt-1 block text-[10px] leading-tight text-plum/70">{pl.name}</span>
    </button>
  );
}

/** Build the InviteScene theme from a design. Shared with the homepage builder. */
export function sceneTheme(d) {
  const { c, foil } = derive(d);
  const f = FONTS.find(x => x[0] === d.font) || FONTS[0];
  return { c, foil, motif: d.motif, mono: d.mono || ' ', arabic: d.top, kicker: d.kicker, names: [d.n1, d.n2], amp: d.amp, line: d.line, date: d.date, venue: d.venue, nameFont: f[1], nameScale: f[2] };
}

function MusicChoice({ d, set }) {
  const audio = useRef(null);
  const [playing, setPlaying] = useState('');
  useEffect(() => () => audio.current?.pause(), []);
  const listen = (id) => {
    if (!audio.current) audio.current = new Audio();
    if (playing === id) { audio.current.pause(); setPlaying(''); return; }
    audio.current.src = musicSrc(id); audio.current.currentTime = 0;
    audio.current.play().then(() => setPlaying(id)).catch(() => setPlaying(''));
    audio.current.onended = () => setPlaying('');
  };
  const opts = [['', 'Best match for my occasion'], ...MUSIC.map(m => [m.id, m.name, m.mood]), ['none', 'No music']];
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {opts.map(([id, name, mood]) => (
        <div key={id || 'auto'} className={`flex items-center gap-2 rounded-xl border p-2 pl-3 transition ${d.music === id ? 'border-plum bg-plum/5' : 'border-plum/10 bg-white/70'}`}>
          <button type="button" onClick={() => set({ music: id })} className="min-w-0 flex-1 text-left" aria-pressed={d.music === id}>
            <span className="block truncate text-sm font-medium">{name}</span>{mood && <span className="block truncate text-[11px] text-plum/55">{mood}</span>}
          </button>
          {id && id !== 'none' && <button type="button" onClick={() => listen(id)} className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-plum text-[11px] text-ivory" aria-label={`${playing === id ? 'Stop' : 'Listen to'} ${name}`}>{playing === id ? '❚❚' : '▶'}</button>}
        </div>
      ))}
    </div>
  );
}

function PlanPick({ d, set }) {
  const plans = STUDIO_PLANS.filter(p => !p.weddings || d.occasion === 'Wedding');
  return (
    <div className="grid gap-2">
      {plans.map(p => {
        const sale = salePrice(p.name, p.price);
        const on = d.plan === p.name;
        return (
          <button key={p.name} type="button" onClick={() => set({ plan: p.name })} aria-pressed={on}
            className={`relative rounded-2xl border p-4 text-left transition ${on ? 'border-plum bg-white shadow-[0_12px_30px_-18px_rgba(58,29,42,.6)] ring-1 ring-plum' : 'border-plum/15 bg-white/60 hover:border-plum/40'}`}>
            <span className="flex items-baseline justify-between gap-3">
              <span className="flex items-center gap-2 font-serif text-2xl">{p.name}{p.popular && <span className="rounded-full bg-gold/25 px-2 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-wider text-plum">Recommended</span>}</span>
              <span className="whitespace-nowrap text-lg font-semibold">{sale ? <><s className="mr-1.5 text-sm font-normal text-plum/45">£{p.price}</s>£{fmt(sale)}</> : `£${p.price}`}</span>
            </span>
            <span className="mt-1 block text-sm text-plum/65">{p.blurb}</span>
          </button>
        );
      })}
    </div>
  );
}

export default function Designer({ onClose }) {
  const [d, setD] = useState(() => {
    try { const h = location.hash; if (h.startsWith('#design=')) return { ...START, ...clean(dec(h.slice(8))) }; } catch (e) {}
    return loadDesign();
  });
  const set = patch => setD(o => ({ ...o, ...patch, ...(('paper' in patch || 'card' in patch || 'ink' in patch || 'seal' in patch || 'ribbon' in patch || 'foil' in patch) && !patch.palette ? { palette: 'Custom' } : {}) }));
  useEffect(() => { saveDesign(d); }, [d]);
  useEffect(() => { window.scrollTo(0, 0); }, []);

  const [step, setStep] = useState(0);
  const [target, setTarget] = useState(1);
  const p = useTween(target, .05);
  const play = () => { setTarget(0); setTimeout(() => setTarget(.57), 500); setTimeout(() => setTarget(1), 2300); };
  const [guest, setGuest] = useState(false);
  const top = useRef(null);
  const go = (n) => { setStep(Math.max(0, Math.min(4, n))); if (innerWidth < 1024) top.current?.scrollIntoView({ behavior: 'smooth' }); else if (scrollY > 80) scrollTo({ top: 0, behavior: 'smooth' }); if (n === 4) play(); };

  const theme = useMemo(() => sceneTheme(d), [d]);
  const plan = STUDIO_PLANS.find(x => x.name === d.plan) || STUDIO_PLANS[1];
  const pickOccasion = k => { setD(x => ({ ...x, ...occasionPatch(k), ...(k !== 'Wedding' && x.plan === 'Wedding Suite' ? { plan: 'Signature' } : {}) })); setTarget(0); setTimeout(() => setTarget(1), 700); };
  const pay = () => { prefillOrder(d, plan.name, 'payhip'); };
  const mail = `mailto:${EMAIL}?subject=${encodeURIComponent(`Question about my design – ${names(d)}`)}&body=${encodeURIComponent(`Hi The Satin Seal,\n\nHere's my design:\n${designLink(d)}\n\nMy question:\n`)}`;
  const onIn = (k) => ({ onFocus: () => setTarget(k) });

  const steps = [
    <Panel key="0" title="What are you celebrating?" sub="Pick an occasion and we’ll fill in example wording and colours. You can change all of it.">
      <div className="flex flex-wrap gap-2">{Object.keys(OCCASIONS).map(k => <Chip key={k} on={d.occasion === k} onClick={() => pickOccasion(k)}>{k}</Chip>)}</div>
      <div className="grid grid-cols-[1fr_64px_1fr] gap-2">
        <Field label="Name / title"><input className={inputCls} value={d.n1} onChange={e => setD(o => withNames(o, { n1: e.target.value }))} {...onIn(1)} /></Field>
        <Field label="Join"><input className={inputCls} value={d.amp} maxLength={3} onChange={e => setD(o => withNames(o, { amp: e.target.value }))} {...onIn(1)} /></Field>
        <Field label="Second line"><input className={inputCls} value={d.n2} onChange={e => setD(o => withNames(o, { n2: e.target.value }))} {...onIn(1)} /></Field>
      </div>
      <p className="text-xs text-plum/50">Type your own names and watch the card change as you go.</p>
    </Panel>,

    <Panel key="1" title="Choose your look" sub="Start from a palette, then fine-tune any colour.">
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">{PALETTES.map(pl => <Swatch key={pl.name} pl={pl} on={d.palette === pl.name} onClick={() => setD(o => ({ ...o, ...pl, palette: pl.name }))} />)}</div>
      <details className="group rounded-2xl border border-plum/10 bg-white/50 p-3">
        <summary className="cursor-pointer list-none text-sm font-semibold text-plum/80">Fine-tune colours <span className="text-plum/40 group-open:hidden">+</span></summary>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <ColourPick label="Envelope" value={d.paper} onChange={v => { set({ paper: v }); setTarget(0); }} />
          <ColourPick label="Card" value={d.card} onChange={v => set({ card: v })} />
          <ColourPick label="Text" value={d.ink} onChange={v => set({ ink: v })} />
          <ColourPick label="Wax seal" value={d.seal} onChange={v => { set({ seal: v }); setTarget(0); }} />
          <ColourPick label="Ribbon" value={d.ribbon} onChange={v => { set({ ribbon: v }); setTarget(0); }} />
        </div>
      </details>
      <Field label="Names in foil"><div className="flex flex-wrap gap-2">{[['none', 'No foil'], ['gold', 'Gold'], ['silver', 'Silver'], ['rose', 'Rose gold']].map(([k, l]) => <Chip key={k} on={d.foil === k} onClick={() => { set({ foil: k }); setTarget(1); }}>{l}</Chip>)}</div></Field>
      <Field label="Embossed pattern"><div className="flex flex-wrap gap-2">{MOTIFS.map(([k, l]) => <Chip key={k} on={d.motif === k} onClick={() => { set({ motif: k }); setTarget(0); }}>{l}</Chip>)}</div></Field>
      <Field label="Font for names"><div className="flex flex-wrap gap-2">{FONTS.map(([k, css]) => <Chip key={k} on={d.font === k} onClick={() => { set({ font: k }); setTarget(1); }}><span style={{ fontFamily: css, fontSize: 18 }}>{d.n1 || 'Aa'}</span></Chip>)}</div></Field>
      <Field label="Wax seal monogram" hint="1–3 characters, like your initials or a number"><input className={inputCls} maxLength={3} value={d.mono} onChange={e => set({ mono: e.target.value })} {...onIn(0)} /></Field>
    </Panel>,

    <Panel key="2" title="Your wording" sub="Say it your way. Not sure? Keep ours and we’ll polish it with you.">
      <Field label="Small line at the very top (optional)" hint="A blessing, a verse or “Save the date”. Arabic and Urdu work too."><input className={inputCls} value={d.top} onChange={e => set({ top: e.target.value })} {...onIn(1)} /></Field>
      <Field label="Opening line"><input className={inputCls} value={d.kicker} onChange={e => set({ kicker: e.target.value })} {...onIn(1)} /></Field>
      <Field label="Invitation message"><textarea className={`${inputCls} min-h-[80px]`} value={d.line} onChange={e => set({ line: e.target.value })} {...onIn(1)} /></Field>
    </Panel>,

    <Panel key="3" title="The details" sub="Your date powers the live countdown and the add-to-calendar button.">
      <div className="grid gap-2 sm:grid-cols-[1fr_130px]">
        <Field label="Date"><input type="date" className={inputCls} value={d.when} onChange={e => set({ when: e.target.value, date: dateLabel(e.target.value) || d.date })} {...onIn(1)} /></Field>
        <Field label="Start time"><input type="time" className={inputCls} value={d.time} onChange={e => set({ time: e.target.value })} {...onIn(1)} /></Field>
      </div>
      <Field label="Venue / place"><input className={inputCls} value={d.venue} onChange={e => set({ venue: e.target.value })} {...onIn(1)} /></Field>
      <Field label="Music as it opens" hint="Our own original tracks, written for The Satin Seal. Music plays on Signature and above."><MusicChoice d={d} set={set} /></Field>
      <Field label="Celebration effect"><div className="flex flex-wrap gap-2">{FX.map(([k, l]) => <Chip key={k} on={d.fx === k} onClick={() => set({ fx: k })}>{l}</Chip>)}</div></Field>
      <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-plum/10 bg-white/70 p-4">
        <span><span className="block font-medium">Scratch to reveal the date</span><span className="text-xs text-plum/55">Guests scratch gold foil off the date · Signature and above</span></span>
        <span className={`relative h-7 w-12 shrink-0 rounded-full transition ${d.scratch ? 'bg-plum' : 'bg-plum/20'}`}><input type="checkbox" className="absolute inset-0 cursor-pointer opacity-0" checked={d.scratch} onChange={e => set({ scratch: e.target.checked })} aria-label="Scratch to reveal the date" /><span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${d.scratch ? 'left-6' : 'left-1'}`} /></span>
      </label>
      <Field label="Secret scratch-off message (optional)" hint="Hidden under gold foil further down · Signature and above"><textarea className={`${inputCls} min-h-[60px]`} value={d.secret} onChange={e => set({ secret: e.target.value })} /></Field>
      <p className="text-xs text-plum/50">Timings for each part of the day, maps, dress code and RSVP questions come in a short form after you order.</p>
    </Panel>,

    <div key="4" className="space-y-5">
      <section className="overflow-hidden rounded-3xl bg-plum p-6 text-ivory md:p-7">
        <div className="text-[11px] font-semibold uppercase tracking-[.3em] text-gold">Your design is ready</div>
        <h3 className="mt-1 font-serif text-3xl md:text-4xl">Open it the way your guests will</h3>
        <p className="mt-2 text-sm text-ivory/70">Tap the seal, hear the music and scroll through the countdown, the day’s plan and the RSVP, all in your colours.</p>
        <button type="button" onClick={() => setGuest(true)} className="uv-border mt-5 rounded-full p-[2px]"><span className="block rounded-full bg-gold px-6 py-3 text-sm font-semibold text-plum">Open it as a guest ▶</span></button>
        <div className="mt-5 border-t border-ivory/15 pt-4 text-sm text-ivory/70">Want a second opinion? Send it to your partner or family first.</div>
        <ShareButtons d={d} dark className="mt-3" />
      </section>

      <Panel title="Choose your plan" sub="Every plan is made for you by our designer, with a private draft to approve before anything goes to guests.">
        <PlanPick d={d} set={set} />
        {(!plan.scratch && (d.scratch || d.secret)) || (!plan.music && d.music !== 'none') ? <p className="rounded-xl bg-gold/15 px-3 py-2 text-xs text-plum/75">Music and scratch-to-reveal are part of Signature and above. On Essential we’ll leave them out.</p> : null}
        {promoOn() && <div className="flex flex-wrap items-center gap-2 rounded-xl bg-[#140c10] px-3 py-2 text-xs text-ivory"><b className="text-gold">Launch offer:</b> {PROMO.salePct}% off until {PROMO.endLabel} with code <CopyCode dark /></div>}
        <ol className="space-y-2 text-sm text-plum/75">
          <li><b className="text-plum">1.</b> Pay securely on Payhip.</li>
          <li><b className="text-plum">2.</b> Fill in a short form for times, maps and RSVP. Your design is already attached.</li>
          <li><b className="text-plum">3.</b> Get your private draft in 3–5 working days and ask for any changes.</li>
        </ol>
        <div className="flex flex-col gap-2 sm:flex-row">
          <a href={plan.url} target="_blank" rel="noreferrer" onClick={pay} className="flex-1 rounded-full bg-plum px-6 py-3.5 text-center text-sm font-semibold text-ivory transition hover:scale-[1.02]">Pay for {plan.name} →</a>
          <a href={`#order/${PLAN_SLUG[plan.name]}/payhip`} onClick={pay} className="rounded-full border border-plum/20 bg-white/70 px-5 py-3.5 text-center text-sm font-semibold">I’ve paid: add my details</a>
        </div>
        <p className="text-xs text-plum/55">Bought on Etsy? <a className="underline" href={`#order/${PLAN_SLUG[plan.name]}/etsy`} onClick={() => prefillOrder(d, plan.name, 'etsy')}>Send us your details here</a>. Questions first? <a className="underline" href={mail}>Email us your design</a> or DM @thesatinseal.</p>
      </Panel>
    </div>,
  ];

  return (
    <div className="min-h-screen bg-ivory pb-28 text-plum lg:pb-16">
      <header className="sticky top-0 z-40 border-b border-plum/10 bg-ivory/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3">
          <button onClick={onClose} className="flex items-baseline gap-1.5 text-plum" aria-label="Back to The Satin Seal home"><span className="text-[10px] font-semibold uppercase tracking-[.35em]">The</span><span className="font-script text-3xl leading-none">Satin Seal</span></button>
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="hidden rounded-full px-4 py-2 text-sm font-medium text-plum/70 hover:text-plum sm:block">← Home</button>
            <button onClick={() => setGuest(true)} className="hidden rounded-full border border-plum/20 px-4 py-2.5 text-sm font-semibold sm:block">Guest preview</button>
            <button onClick={() => go(4)} className="rounded-full bg-plum px-5 py-2.5 text-sm font-semibold text-ivory transition hover:scale-105">Order this design</button>
          </div>
        </div>
        {/* progress */}
        <div className="mx-auto max-w-7xl px-5 pb-3">
          <div className="flex items-center gap-1.5">
            {STEP_NAMES.map((s, i) => (
              <button key={s} onClick={() => go(i)} className="group flex flex-1 flex-col gap-1.5 text-left" aria-current={step === i ? 'step' : undefined}>
                <span className="h-1 overflow-hidden rounded-full bg-plum/10"><span className="block h-full rounded-full bg-gradient-to-r from-mauve to-gold transition-all duration-500" style={{ width: i <= step ? '100%' : '0%' }} /></span>
                <span className={`hidden text-[11px] font-semibold uppercase tracking-[.15em] transition sm:block ${i === step ? 'text-plum' : 'text-plum/40 group-hover:text-plum/70'}`}>{i + 1}. {s}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      <div ref={top} className="mx-auto grid max-w-7xl scroll-mt-28 gap-6 px-5 pt-6 lg:grid-cols-[1fr_440px] lg:gap-10 lg:pt-8">
        {/* preview */}
        <div className="lg:order-2">
          <div className="lg:sticky lg:top-32">
            <div className="mb-3 hidden text-center lg:block lg:text-left"><div className="text-[11px] font-semibold uppercase tracking-[.3em] text-mauve">Design studio</div><h1 className="font-serif text-4xl leading-tight md:text-5xl">Build your invitation</h1></div>
            <div className="flex items-end justify-center gap-4">
              <div className="relative aspect-[9/19.5] h-[min(44svh,620px)] rounded-[2.4rem] bg-[#1c1418] p-[9px] shadow-[0_40px_80px_-25px_rgba(58,29,42,.6)] lg:h-[min(60svh,620px)]">
                <button className="relative block h-full w-full overflow-hidden rounded-[2rem]" onClick={play} aria-label="Play the opening">
                  <InviteScene theme={theme} p={p} className="absolute inset-0" />
                  <span className="absolute left-1/2 top-2 z-20 h-5 w-20 -translate-x-1/2 rounded-full bg-black" />
                </button>
              </div>
              <div className="hidden w-28 shrink-0 sm:block">
                <div className="relative aspect-[3/4] overflow-hidden rounded-2xl shadow-lg"><InviteScene theme={theme} p={0} className="absolute inset-0" /></div>
                <div className="mt-2 text-center text-xs text-plum/55">Envelope</div>
              </div>
            </div>
            <div className="mt-4 flex justify-center gap-2">
              <button onClick={play} className="rounded-full border border-plum/20 bg-white/70 px-4 py-2 text-sm font-semibold hover:border-plum/50">▶ Play opening</button>
              <button onClick={() => setGuest(true)} className="rounded-full bg-gold px-4 py-2 text-sm font-semibold text-plum hover:bg-gold-2">Open it as a guest</button>
            </div>
            <p className="mt-2 hidden text-center text-xs text-plum/50 lg:block">Your design saves on this device as you go.</p>
          </div>
        </div>

        {/* controls */}
        <div className="lg:order-1">
          <div className="mb-3 flex items-baseline justify-between lg:hidden"><span className="text-[11px] font-semibold uppercase tracking-[.3em] text-mauve">Step {step + 1} of 5</span><span className="font-serif text-xl">{STEP_NAMES[step]}</span></div>
          <div key={step} className="uv-step">{steps[step]}</div>
          <div className="mt-5 hidden items-center justify-between lg:flex">
            <button onClick={() => go(step - 1)} disabled={!step} className="rounded-full px-5 py-3 text-sm font-semibold text-plum/70 hover:text-plum disabled:opacity-0">← Back</button>
            {step < 4 && <button onClick={() => go(step + 1)} className="rounded-full bg-plum px-7 py-3 text-sm font-semibold text-ivory transition hover:scale-105">Next: {STEP_NAMES[step + 1]} →</button>}
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-plum/10 bg-ivory/90 p-3 backdrop-blur-xl lg:hidden" style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>
        {step > 0 && <button onClick={() => go(step - 1)} className="rounded-full border border-plum/20 bg-white px-4 py-3 text-sm font-semibold" aria-label="Back">←</button>}
        <button onClick={() => setGuest(true)} className="flex-1 rounded-full border border-plum/20 bg-white py-3 text-sm font-semibold">Guest preview</button>
        {step < 4 ? <button onClick={() => go(step + 1)} className="flex-1 rounded-full bg-plum py-3 text-sm font-semibold text-ivory">Next →</button>
          : <a href={plan.url} target="_blank" rel="noreferrer" onClick={pay} className="flex-1 rounded-full bg-plum py-3 text-center text-sm font-semibold text-ivory">Pay for {plan.name}</a>}
      </div>

      {guest && <GuestPreview d={d} onClose={() => setGuest(false)} onOrder={() => { setGuest(false); go(4); }} />}
    </div>
  );
}
