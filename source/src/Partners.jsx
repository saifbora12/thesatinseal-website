import React, { useEffect } from 'react';

/* ------------------------------------------------------------------ */
/*  Partner programme (#partners) and Recommended Suppliers (#suppliers). */
/*  Short links /partners and /suppliers go through 404.html.          */
/* ------------------------------------------------------------------ */
const EMAIL = 'thesatinseal@gmail.com';
// Payhip affiliate sign-up for The Satin Seal store. We approve each partner and set 15% per product.
export const PARTNER_SIGNUP = 'https://payhip.com/auth/register/af6b007d356a4e9';
export const COMMISSION = '15%';

// Suppliers who have joined the programme and agreed to be listed. Add one only after they say yes.
// [name, what they do, where, link (website or Instagram)]
export const SUPPLIERS = [];

const H = ({ children }) => <h2 className="mt-14 mb-4 font-serif text-3xl text-plum md:text-4xl">{children}</h2>;
const P = ({ children }) => <p className="mb-4">{children}</p>;
const L = ({ items, ordered }) => {
  const T = ordered ? 'ol' : 'ul';
  return <T className={`mb-4 space-y-2 pl-6 marker:text-gold ${ordered ? 'list-decimal' : 'list-disc'}`}>{items.map((x, i) => <li key={i}>{x}</li>)}</T>;
};

function Shell({ title, kicker, children }) {
  useEffect(() => { scrollTo(0, 0); document.title = `${title} · The Satin Seal`; return () => { document.title = 'The Satin Seal – Interactive digital invitations'; }; }, [title]);
  return (
    <div className="min-h-screen bg-ivory px-5 pb-24 pt-8 font-sans text-plum antialiased selection:bg-gold/40">
      <div className="mx-auto max-w-2xl">
        <a href="#top" className="flex items-baseline gap-1.5 text-plum" aria-label="The Satin Seal home">
          <span className="text-[10px] font-semibold tracking-[.35em] uppercase">The</span>
          <span className="font-script text-3xl leading-none">Satin Seal</span>
        </a>
        <p className="mt-10 text-[11px] font-semibold uppercase tracking-[.3em] text-gold">{kicker}</p>
        <h1 className="mt-3 font-serif text-[clamp(2.4rem,8vw,3.6rem)] font-medium leading-none">{title}</h1>
        <div className="mt-8 leading-relaxed text-plum/80 [&_a]:font-semibold [&_a]:text-plum [&_a]:underline [&_a]:decoration-gold [&_a]:underline-offset-4">
          {children}
        </div>
        <p className="mt-16 border-t border-plum/15 pt-6 text-sm text-plum/55">Questions? Email <a href={`mailto:${EMAIL}`} className="font-semibold text-plum underline decoration-gold underline-offset-4">{EMAIL}</a> · <a href="#top" className="font-semibold text-plum underline decoration-gold underline-offset-4">Back to the website</a></p>
      </div>
    </div>
  );
}

function Partners() {
  return <Shell title="Become a partner" kicker="For wedding and event suppliers">
    <p className="font-serif text-2xl leading-snug text-plum">Your couples ask you who to use. Now you can earn when you tell them.</p>
    <P>The Satin Seal is a UK studio making digital, interactive invitations for nikah, walima, mehndi, weddings and every celebration in between. Guests open a beautiful envelope on their phone, hear original music, see the details and RSVP in one tap. The couple sees every reply in one place.</P>

    <H>What you get</H>
    <L items={[
      <>{COMMISSION} of every order from couples you send us, paid monthly by PayPal</>,
      <>Your own link and code. Until 31 January 2027 your couples get 20% off with it, then 10%</>,
      <>A free listing on our <a href="#suppliers">Recommended Suppliers</a> page, with a link to your website or Instagram</>,
      'Nothing to buy, no targets and no contract. Leave whenever you like',
    ]} />

    <H>Why couples like it</H>
    <L items={[
      'From £35, and one link works for every guest, here or abroad',
      'Separate invitations for mehndi, nikah and walima, with RSVPs for each',
      'Add-ons for guest names on each invitation, a keepsake video and a thank-you page',
      'No printing, no postage, no chasing replies',
    ]} />

    <H>How it works</H>
    <L ordered items={[
      <><a href={PARTNER_SIGNUP} target="_blank" rel="noopener">Sign up free on Payhip</a>, the shop we sell through, and add the PayPal email you’d like to be paid at. Or <a href={`mailto:${EMAIL}?subject=${encodeURIComponent('Partner programme')}`}>email us</a> and we’ll set you up.</>,
      'We approve you and send your personal link and code.',
      'Share them with couples: in a message, on your booking confirmation or in your bio.',
      'We pay you on the first working day of each month.',
    ]} />

    <H>Partner terms</H>
    <L ordered items={[
      <>You earn {COMMISSION} of the amount the couple pays, on invitations and add-ons, for orders made through your link or code.</>,
      'We pay by PayPal on the first working day of each month, for orders more than 14 days old. Balances under £10 roll over to the next month.',
      'There’s no commission on refunded or cancelled orders, or on your own orders.',
      <>When you share your link or code in a post, label it as an ad or affiliate link, as UK advertising rules require (see the <a href="https://www.asa.org.uk/advice-online/affiliate-marketing.html" target="_blank" rel="noopener">ASA’s guidance</a>).</>,
      'Please don’t bid on “The Satin Seal” in paid search ads, or say things about us that we haven’t said.',
      'Either of us can end the partnership at any time. Commission you’ve already earned is still paid.',
    ]} />
    <P>We never share couples’ personal details with partners. You see the orders and commission from your link in your Payhip dashboard.</P>

    <div className="mt-10 rounded-3xl bg-plum p-6 text-center text-ivory md:p-8">
      <p className="font-serif text-2xl">Ready to join?</p>
      <a href={PARTNER_SIGNUP} target="_blank" rel="noopener" className="mt-5 inline-block rounded-full bg-gold px-7 py-3.5 text-sm font-semibold tracking-wide text-plum no-underline transition hover:bg-gold-2">Sign up as a partner →</a>
      <p className="mt-4 text-sm text-ivory/70">or see a sample invitation <a href="#collection" className="!text-ivory">on our designs page</a></p>
    </div>
  </Shell>;
}

function Suppliers() {
  return <Shell title="Recommended suppliers" kicker="Trusted by The Satin Seal">
    <P>Wedding and event suppliers we’re happy to recommend. They’re members of our partner programme, which means they may earn a commission when they recommend us, and we recommend them back.</P>
    {SUPPLIERS.length ? <ul className="mt-8 divide-y divide-plum/10 border-y border-plum/10">
      {SUPPLIERS.map(([name, what, where, link]) => <li key={name} className="py-5">
        <a href={link} target="_blank" rel="noopener" className="font-serif text-2xl !no-underline">{name}</a>
        <p className="mt-1 text-sm text-plum/60">{what} · {where}</p>
      </li>)}
    </ul> : <p className="mt-8 rounded-2xl border border-plum/15 p-6 text-plum/70">Our first suppliers are joining now. Check back soon.</p>}
    <P><span className="mt-8 block">Are you a supplier? <a href="#partners">Become a partner</a>.</span></P>
  </Shell>;
}

export default function PartnerPage({ page }) {
  return page === 'suppliers' ? <Suppliers /> : <Partners />;
}
