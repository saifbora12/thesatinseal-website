import React, { useEffect } from 'react';

/* ------------------------------------------------------------------ */
/*  Privacy policy, terms and refunds. Routes: #privacy #terms #refunds */
/*  (short links /privacy, /terms and /refunds go through 404.html).    */
/* ------------------------------------------------------------------ */
const EMAIL = 'thesatinseal@gmail.com';
const OWNER = 'Saif Bora';
// Trading address (the law asks for a full postal address).
const ADDRESS = 'Office 531, Unit 5, 399-405 Oxford Street, Mayfair, London, W1C 2BU, United Kingdom';
const WHERE = ADDRESS || 'Bolton, Greater Manchester, United Kingdom';
const UPDATED = '24 December 2026';
const KEEP = '3 months'; // how long after the last event a link stays live

const Mail = () => <a href={`mailto:${EMAIL}`}>{EMAIL}</a>;
const H = ({ children }) => <h2 className="mt-12 mb-3 font-serif text-3xl text-plum">{children}</h2>;
const P = ({ children }) => <p className="mb-4">{children}</p>;
const L = ({ items }) => <ul className="mb-4 list-disc space-y-1.5 pl-6 marker:text-gold">{items.map((x, i) => <li key={i}>{x}</li>)}</ul>;

const Us = () => <P>The Satin Seal is a trading name of {OWNER}, a sole trader. Our address is {WHERE}. You can reach us at <Mail />. On Etsy we trade as TheSatinSealCo.</P>;

/* ------------------------------------------------------------------ */
function Privacy() {
  return <>
    <P>This policy explains what personal information The Satin Seal collects, why, who it is shared with and how long we keep it. It covers our customers (the people who order an invitation, whom we call hosts), the guests who open an invitation or reply to it, and visitors to this website.</P>
    <H>Who we are</H>
    <Us />
    <P>We are the data controller for the information described here. If you have a question or want to use any of your rights, email <Mail />.</P>

    <H>If you order an invitation</H>
    <P>We collect:</P>
    <L items={[
      'your name, email address, phone number (if you give it) and the messages you send us',
      'the details you give us for your invitation: names, dates, venues, schedule, wording, dress code, gift-list links, photos and anything else you choose to include',
      'order details from Payhip or Etsy, such as what you bought, the price and the date',
    ]} />
    <P>Payments are taken by Payhip (with Stripe or PayPal) or by Etsy. We never see or store your card details.</P>
    <P>We use this information to make and deliver your invitation, to talk to you about your order, to send you an email each time a guest replies, and to keep the business records the law requires. Our legal bases are that we need it to carry out our contract with you, and that we are legally required to keep accounts.</P>
    <P>We will only send you marketing emails if you have asked us to, and you can stop them at any time.</P>

    <H>If you download our free guest list</H>
    <P>We ask for your email address, and your first name if you choose to give it, so that we can email you the download. Our legal basis is that you asked us to send it.</P>
    <P>If you tick the box to hear from us, we also send you three short wedding planning emails over the following week, then occasional news and offers. Our legal basis is your consent, and we record when you gave it. Every email has an unsubscribe link. Using it deletes your address from our list straight away, or you can just reply “unsubscribe”.</P>
    <P>The download itself is a file on your own device. We can’t see what you write in it.</P>

    <H>If you are a guest</H>
    <P>When you open an invitation, we do not ask who you are and we do not track you. If you reply to the RSVP, we collect your name, whether you are coming, how many people are in your party and your answer to the host’s question (for example, dietary needs).</P>
    <P>We store your reply so that the host can see it. The host receives it by email and on a private guest list, which they can download. We use it for nothing else. Our legal basis is our legitimate interest, and the host’s, in organising the event you have been invited to.</P>
    <P>Only include what you are happy for the host to see. If you mention an allergy or a health need, you are choosing to share it with the host, and we use it only to pass it on. If you would like your reply changed or removed, ask the host or email us.</P>
    <P>Photos in an invitation can be seen by anyone who has the invitation link, so hosts should only share the link with people they are happy to show them to.</P>

    <H>If you visit this website</H>
    <L items={[
      'We do not use analytics, advertising trackers or cookies.',
      'The “design your own” studio saves your design in your own browser so you don’t lose it. It is never sent to us, and you can clear it by clearing your browser’s site data.',
      'The site is hosted by GitHub, and its fonts are loaded from Google Fonts. Like any web server, they receive your IP address and browser details in order to send you the page.',
      'Map and add-to-calendar buttons open Google Maps or your calendar. What happens there is covered by that service’s own privacy policy.',
    ]} />
    <P>If you message us on Instagram, TikTok, Facebook, Pinterest or Etsy, that platform’s privacy policy also applies.</P>

    <H>Who we share information with</H>
    <P>We do not sell personal information. We share it only with the services that help us run the business:</P>
    <L items={[
      'Google (Gmail, Google Sheets, Google Drive and Apps Script), where order emails, invitation details, photos, guest replies and our email list are stored, and which sends our emails',
      'Payhip, Stripe and PayPal, or Etsy, to take payments and handle orders',
      'GitHub, which hosts this website',
    ]} />
    <P>Some of these services store data outside the UK, including in the United States. Where they do, they use the safeguards UK law requires, such as the UK–US data bridge or the UK’s standard data transfer contracts. We may also share information if the law requires it.</P>

    <H>How long we keep it</H>
    <L items={[
      `Invitations and guest replies: each invitation stays live until ${KEEP} after the last event in it, unless the host asks us to keep it longer or delete it sooner. After that, the guest replies are deleted automatically, and the invitation is switched off and its details and photos are deleted.`,
      'Emails and design files from your order: up to 12 months after your event, so that we can help with any questions.',
      'Order and payment records: 6 years, because HMRC requires us to keep business records.',
      'Free guest list sign-ups: if you didn’t tick the box to hear from us, your email address is deleted 30 days after we send the download. If you did, we keep it until you unsubscribe.',
    ]} />
    <P>Copies that a host has downloaded, or the RSVP emails sent to them, are kept by the host, not by us.</P>

    <H>Your rights</H>
    <P>You have the right to ask for a copy of your information, to have it corrected or deleted, to object to or restrict how we use it, and to receive it in a portable form. Email <Mail /> and we will reply within one month. There is no charge.</P>
    <P>If you are unhappy with how we have handled your information, please tell us first so that we can put it right. You also have the right to complain to the Information Commissioner’s Office (ICO) at <a href="https://ico.org.uk/make-a-complaint/" target="_blank" rel="noopener">ico.org.uk/make-a-complaint</a> or on 0303 123 1113.</P>

    <H>Children</H>
    <P>Our services are for adults. Hosts must be 18 or over. Children may reply to an invitation, but a parent or guardian should reply on their behalf.</P>

    <H>Changes</H>
    <P>If we change this policy, we will update this page and the date at the top.</P>
  </>;
}

/* ------------------------------------------------------------------ */
function Terms() {
  return <>
    <P>These terms apply when you buy an invitation from The Satin Seal, on this website (through Payhip) or on Etsy. Please read them before you order. If you are a consumer, nothing in these terms affects your legal rights.</P>
    <H>1. About us</H>
    <Us />

    <H>2. What you are buying</H>
    <P>We design a personalised, interactive digital invitation for your event and give you a private link to share with your guests. What is included depends on your plan and any add-ons, as described on our <a href="#pricing">pricing</a> section or Etsy listing at the time you order.</P>
    <P>Each invitation is made to order for you. Prices are in pounds sterling. Etsy adds VAT to the price of digital items at checkout.</P>

    <H>3. Your order</H>
    <P>Our contract with you starts when your payment is confirmed by Payhip or Etsy. If we can’t take on your order (for example, because we can’t meet your date), we will tell you and refund you in full.</P>

    <H>4. What we need from you</H>
    <L items={[
      'Send us your details (names, dates, venues, wording and so on) after you order. We start work once we have everything we need.',
      'Make sure your details are correct. Please check names, dates, times and venues carefully before you approve your invitation.',
      'Only send us photos, words and logos you have the right to use. Your content must be lawful and must not be offensive or infringe anyone else’s rights. We can refuse content that breaks this rule.',
    ]} />

    <H>5. Drafts, changes and delivery</H>
    <L items={[
      'We aim to send your first private draft within 3–5 working days of receiving all your details, or within 48 hours if you buy express delivery.',
      'Your plan includes a set number of rounds of changes: 2 on Essential, and 4 on Signature and Bespoke. A round is one set of changes sent together. We will quote before doing extra rounds or changes outside your plan.',
      'Your invitation is delivered when you approve the final version and we send you its link (and, if your plan includes RSVPs, your private guest-list link).',
    ]} />

    <H>6. Your link</H>
    <P>Your invitation stays live until {KEEP} after the last event in it. After that we switch it off and delete it, as explained in our <a href="#privacy">privacy policy</a>. Ask us if you would like it kept for longer.</P>
    <P>We use reliable services from Google and GitHub to run invitations, but we can’t promise they will never be unavailable. If your invitation stops working, tell us and we will fix it as quickly as we can.</P>
    <P>Keep your guest-list link private: anyone who has it can see your guests’ replies.</P>

    <H>7. Music</H>
    <P>If your plan includes music, we use music we have the right to use. We can’t add commercial or chart songs, even if you send us a copy, because we are not licensed to play them.</P>

    <H>8. Who owns what</H>
    <P>You keep the rights to the photos and words you send us, and you allow us to use them to make your invitation. Our designs, artwork, animations and code belong to us. You may use your invitation for your own event and share its link with anyone you like.</P>
    <P>Invitations include a small “Made with The Satin Seal” line, unless you buy the add-on that removes it. We will never show your invitation or your details in our marketing without your permission.</P>

    <H>9. Cancellations and refunds</H>
    <P>Please see our <a href="#refunds">refunds policy</a>.</P>

    <H>10. Our responsibility to you</H>
    <P>We will provide our service with reasonable care and skill, and your invitation will match its description. If it doesn’t, we will put it right as explained in our refunds policy.</P>
    <P>We are responsible for loss you suffer that is a foreseeable result of us breaking these terms or failing to use reasonable care and skill. We are not responsible for loss that was not foreseeable, for business losses, or for problems caused by incorrect details you approved.</P>
    <P>Nothing in these terms limits our liability where it would be unlawful to do so, including for death or personal injury caused by our negligence, for fraud, or for your legal rights as a consumer.</P>

    <H>11. Problems and complaints</H>
    <P>If something isn’t right, email <Mail /> (or message us on Etsy) and we will do our best to sort it out quickly.</P>

    <H>12. Changes and law</H>
    <P>We may update these terms. The version on this page when you order is the one that applies to your order.</P>
    <P>These terms are governed by the law of England and Wales. You can bring a claim in the courts of England and Wales, or, if you live in Scotland or Northern Ireland, in the courts there.</P>
  </>;
}

/* ------------------------------------------------------------------ */
function Refunds() {
  return <>
    <P>We want you to love your invitation. This page explains how to cancel, and what happens if something isn’t right. It applies to orders on this website and on Etsy, and it does not affect your legal rights.</P>

    <H>Changing your mind</H>
    <P>You can cancel within 14 days of ordering. Because each invitation is made for you, how much you get back depends on how far we have got:</P>
    <L items={[
      <><strong>Before we send your first draft:</strong> a full refund.</>,
      <><strong>After your first draft, before you approve the final version:</strong> a refund of half the price, as we will already have done much of the work at your request.</>,
      <><strong>After you approve the final version and receive your link:</strong> no refund for a change of mind, because the service has been completed at your request.</>,
    ]} />
    <P>When you send us your details on our order form within the 14 days, you ask us to start work straight away, and you accept that you lose the right to cancel once your invitation has been completed.</P>
    <P>After the 14 days, you can still cancel before your first draft for a full refund. After that we can’t offer a refund for a change of mind.</P>

    <H>If something isn’t right</H>
    <L items={[
      'If your invitation has a mistake we made, doesn’t work properly or isn’t as described, tell us and we will fix it free of charge. This doesn’t use up your rounds of changes.',
      'If we can’t fix it within a reasonable time, you can have a partial or full refund, depending on the problem.',
      'If we miss the delivery time you paid express for, we will refund the express fee.',
    ]} />
    <P>Mistakes in details you gave us or approved can be corrected as part of your rounds of changes.</P>

    <H>How to cancel or ask for a refund</H>
    <P>Email <Mail /> with your name and order number, or, if you ordered on Etsy, message us through Etsy. You don’t have to give a reason, but it helps us improve.</P>
    <P>We refund you within 14 days of agreeing the refund, to the payment method you used. Etsy orders are refunded through Etsy.</P>
  </>;
}

/* ------------------------------------------------------------------ */
// Christmas 2026 giveaway terms (#giveaway). Not shown in the policy tabs.
function Giveaway() {
  return <>
    <P>These are the terms for our Christmas 2026 giveaway on Instagram, run with the co-hosts named in the giveaway post.</P>
    <H>Who can enter</H>
    <L items={[
      <><strong>Promoter:</strong> The Satin Seal, a trading name of {OWNER}, {WHERE}.</>,
      'Open to UK residents aged 18 or over, except the promoter, the co-hosts and their staff and families.',
      'Free to enter. No purchase is needed.',
    ]} />
    <H>How to enter</H>
    <L items={[
      'The giveaway opens at 12:30 on 14 December 2026 and closes at 23:59 on 24 December 2026 (UK time). Late entries don’t count.',
      'Follow the accounts named in the giveaway post, like the post and tag a friend in a comment. Each comment tagging a different friend is one extra entry, up to 10 entries per person.',
    ]} />
    <H>The prize and the draw</H>
    <L items={[
      'One winner is picked at random from all valid entries on 27 December 2026 and announced in the post’s comments.',
      'We will message the winner only from @thesatinseal. We will never ask for payment or bank details. If the winner doesn’t reply within 7 days, we pick another winner.',
      'Prize: one Signature digital invitation (normally £69), for an event before 31 December 2027, plus any co-host prize named in the post, which that co-host provides. There is no cash alternative.',
    ]} />
    <H>Other things to know</H>
    <L items={[
      'This giveaway is not sponsored, endorsed or run by Instagram, Meta or TikTok.',
      <>We use entrants’ Instagram usernames only to run the draw. See our <a href="#privacy">privacy policy</a>.</>,
    ]} />
  </>;
}

/* ------------------------------------------------------------------ */
export const LEGAL = {
  privacy: ['Privacy policy', Privacy],
  terms: ['Terms of service', Terms],
  refunds: ['Cancellations and refunds', Refunds],
  giveaway: ['Christmas giveaway terms', Giveaway],
};

export default function LegalPage({ page }) {
  const [title, Body] = LEGAL[page] || LEGAL.privacy;
  useEffect(() => { scrollTo(0, 0); document.title = `${title} · The Satin Seal`; return () => { document.title = 'The Satin Seal – Interactive digital invitations'; }; }, [page]);
  return (
    <div className="min-h-screen bg-ivory px-5 pb-24 pt-8 font-sans text-plum antialiased selection:bg-gold/40">
      <div className="mx-auto max-w-2xl">
        <a href="#top" className="flex items-baseline gap-1.5 text-plum" aria-label="The Satin Seal home">
          <span className="text-[10px] font-semibold tracking-[.35em] uppercase">The</span>
          <span className="font-script text-3xl leading-none">Satin Seal</span>
        </a>
        <nav className="mt-8 flex flex-wrap gap-2 text-sm">
          {Object.entries(LEGAL).filter(([k]) => k !== 'giveaway' || page === 'giveaway').map(([k, [t]]) => <a key={k} href={`#${k}`} className={`rounded-full px-4 py-2 font-semibold ${k === page ? 'bg-plum text-ivory' : 'border border-plum/20 text-plum/75 hover:border-plum/50'}`}>{t}</a>)}
        </nav>
        <h1 className="mt-10 font-serif text-[clamp(2.4rem,8vw,3.6rem)] font-medium leading-none">{title}</h1>
        <p className="mt-3 text-sm text-plum/55">Last updated {page === 'giveaway' ? '8 December 2026' : UPDATED}</p>
        <div className="legal mt-8 leading-relaxed text-plum/80 [&_a]:font-semibold [&_a]:text-plum [&_a]:underline [&_a]:decoration-gold [&_a]:underline-offset-4">
          <Body />
        </div>
        <p className="mt-16 border-t border-plum/15 pt-6 text-sm text-plum/55">Questions? Email <a href={`mailto:${EMAIL}`} className="font-semibold text-plum underline decoration-gold underline-offset-4">{EMAIL}</a> · <a href="#top" className="font-semibold text-plum underline decoration-gold underline-offset-4">Back to the website</a></p>
      </div>
    </div>
  );
}
