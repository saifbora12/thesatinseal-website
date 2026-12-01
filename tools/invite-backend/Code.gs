/**
 * The Satin Seal – invitation backend (Google Apps Script web app).
 *
 * Lives in a Google Sheet owned by thesatinseal@gmail.com. It:
 *  - stores each customer's invitation details (sheet "invites")
 *  - saves guest RSVPs (sheet "rsvps") and emails the host each reply
 *  - serves the host's private guest list
 *  - stores customer photos in Drive (folder "The Satin Seal – photos")
 *  - takes order details from the form at /order (sheet "orders"), emails
 *    them to The Satin Seal and sends the customer a "what happens next" email
 *  - runs the free guest list download at /guest-list (sheet "subscribers"):
 *    emails the download, then (only if they ticked the box) 3 short
 *    planning emails over the next week, with an unsubscribe link in each
 *
 * Nothing private lives in the public website repo: the site only ever
 * holds a random invite code.
 *
 * Setup: see README.md in this folder.
 */

const SHEETS = {
  invites: ['code', 'hostKey', 'hostEmail', 'config', 'status', 'created', 'updated', 'deleteAfter'],
  rsvps: ['code', 'time', 'name', 'coming', 'guests', 'note'],
  orders: ['ref', 'time', 'source', 'orderNo', 'plan', 'name', 'email', 'phone', 'occasion', 'design', 'firstDate', 'details', 'status'],
  subscribers: ['id', 'token', 'email', 'name', 'tips', 'consent', 'time', 'step', 'nextAt', 'source'],
};
const OWNER = 'thesatinseal@gmail.com';
const SITE = 'https://thesatinseal.co.uk';
const PHOTO_FOLDER = 'The Satin Seal – photos';

/* ---------- helpers ---------- */
function sheet_(name) {
  const ss = SpreadsheetApp.getActive();
  let s = ss.getSheetByName(name);
  if (!s) { s = ss.insertSheet(name); s.appendRow(SHEETS[name]); s.setFrozenRows(1); }
  return s;
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function fail_(msg) { return json_({ ok: false, error: msg }); }
function rand_(n) { const a = 'abcdefghjkmnpqrstuvwxyz23456789'; let s = ''; for (let i = 0; i < n; i++) s += a[Math.floor(Math.random() * a.length)]; return s; }
function clean_(x, max) { return String(x == null ? '' : x).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max); }
function adminOk_(key) { const k = PropertiesService.getScriptProperties().getProperty('ADMIN_KEY'); return !!k && key === k; }
function findInvite_(code) {
  const s = sheet_('invites');
  const rows = s.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] === code) {
      return { row: i + 1, code, hostKey: rows[i][1], hostEmail: rows[i][2], config: JSON.parse(rows[i][3] || '{}'), status: rows[i][4] };
    }
  }
  return null;
}
function title_(cfg) { const amp = cfg.amp === '' ? ' ' : ` ${cfg.amp || '&'} `; return [].concat(cfg.title || []).filter(String).join(amp) || 'Your celebration'; }

/* ---------- GET: invitation details, host guest list ---------- */
function doGet(e) {
  const p = e.parameter || {};
  if (p.a === 'invite') {
    const inv = findInvite_(clean_(p.i || p.c, 40));
    if (!inv || /^(off|deleted)$/.test(inv.status)) return fail_('not found');
    return json_({ ok: true, invite: inv.config });
  }
  if (p.a === 'guests') {
    const inv = findInvite_(clean_(p.i || p.c, 40));
    if (!inv || !p.k || p.k !== inv.hostKey) return fail_('not found');
    const rows = sheet_('rsvps').getDataRange().getValues().slice(1).filter(r => r[0] === inv.code);
    const replies = rows.map(r => ({ t: new Date(r[1]).toISOString(), name: r[2], yes: r[3] === 'Yes', n: r[4], note: r[5] })).reverse();
    return json_({ ok: true, title: title_(inv.config), replies });
  }
  if (p.a === 'unsub') return unsubscribe_(clean_(p.i, 20), clean_(p.t, 40));
  return json_({ ok: true, service: 'The Satin Seal invitations' });
}

/* ---------- POST: RSVPs (public), saving invites and photos (admin) ---------- */
function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (x) { return fail_('bad request'); }
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (b.a === 'rsvp') return rsvp_(b);
    if (b.a === 'order') return order_(b);
    if (b.a === 'subscribe') return subscribe_(b);
    if (b.a === 'save') return adminOk_(b.key) ? save_(b) : fail_('not allowed');
    if (b.a === 'photo') return adminOk_(b.key) ? photo_(b) : fail_('not allowed');
    if (b.a === 'off') return adminOk_(b.key) ? setStatus_(b.code, 'off') : fail_('not allowed');
    return fail_('unknown action');
  } finally { lock.releaseLock(); }
}

function rsvp_(b) {
  const inv = findInvite_(clean_(b.c, 40));
  if (!inv || /^(off|deleted)$/.test(inv.status) || inv.config.rsvp === null) return fail_('not found');
  const name = clean_(b.name, 80);
  if (!name) return fail_('name needed');
  const yes = b.yes === true;
  const n = yes ? Math.max(1, Math.min(20, parseInt(b.n, 10) || 1)) : 0;
  const note = clean_(b.note, 500);
  sheet_('rsvps').appendRow([inv.code, new Date(), name, yes ? 'Yes' : 'No', n, note]);
  if (inv.hostEmail) {
    const list = `${SITE}/g/${inv.code}/${inv.hostKey}`;
    const q = (inv.config.rsvp && inv.config.rsvp.q) || 'Message';
    const body = `${name} ${yes ? `is coming (${n} ${n === 1 ? 'guest' : 'guests'})` : 'can’t make it'}.\n` +
      (note ? `${q}: ${note}\n` : '') + `\nSee everyone’s replies: ${list}\n\nThe Satin Seal`;
    try { MailApp.sendEmail({ to: inv.hostEmail, subject: `New RSVP: ${name} ${yes ? '✓ coming' : '✗ can’t make it'}`, body, name: 'The Satin Seal', replyTo: 'thesatinseal@gmail.com' }); } catch (x) { /* reply is saved even if email fails */ }
  }
  return json_({ ok: true });
}

/* ---------- order details form ---------- */
const PLAN_NOTES_ = {
  Essential: 'Your plan includes 2 rounds of changes.',
  Signature: 'Your plan includes 4 rounds of changes, and once your invitation is live you’ll also get a private guest list link where every RSVP appears.',
  Bespoke: 'Your plan includes 4 rounds of changes, and Bespoke orders are first in the queue.',
};

/** Text of the customer's confirmation email. Saif approves changes to this wording. */
function orderEmail_(name, ref, plan, express) {
  const first = String(name).split(' ')[0];
  return `Hi ${first},\n\n` +
    `Thank you for sending your details. Your reference is ${ref}.\n\n` +
    `What happens next:\n` +
    `1. We read everything within one working day and email you if anything is missing.\n` +
    `2. Your private first draft arrives within ${express ? '48 hours once express delivery is paid for' : '3–5 working days'}.\n` +
    `3. You reply with any changes. ${PLAN_NOTES_[plan] || ''}\n` +
    `4. Once you’re happy, we send your invitation link to share on WhatsApp, text or email.\n\n` +
    `Want photos in your invitation? Just reply to this email with them attached. The same goes for anything you’d like to add or change.\n\n` +
    `Warm wishes,\nSaif\nThe Satin Seal\nthesatinseal.co.uk\n`;
}

function order_(b) {
  const o = b.order || {};
  if (o.hp) return json_({ ok: true }); // honeypot: pretend it worked
  const email = clean_(o.email, 120), name = clean_(o.name, 80);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail_('name and email needed');
  // Throttle: at most 5 orders an hour from one email address, and 60 an hour in total.
  const cache = CacheService.getScriptCache();
  const k = 'o:' + email.toLowerCase(), n = Number(cache.get(k) || 0), all = Number(cache.get('o:all') || 0);
  if (n >= 5 || all >= 60) return fail_('too many');
  cache.put(k, String(n + 1), 3600); cache.put('o:all', String(all + 1), 3600);
  let ref = /^TSS-[A-Z0-9]{5}$/.test(b.ref || '') ? b.ref : 'TSS-' + rand_(5).toUpperCase();
  const plan = ['Essential', 'Signature', 'Bespoke'].indexOf(o.plan) >= 0 ? o.plan : '';
  const first = (o.events && o.events[0] && o.events[0].date) || '';
  const details = clean_(JSON.stringify(o), 20000);
  sheet_('orders').appendRow([ref, new Date(), clean_(o.source, 20), clean_(o.orderNo, 60), plan, name, email, clean_(o.phone, 40),
    clean_(o.occasion, 40), clean_(o.design, 60), clean_(first, 20), details, 'new']);
  const text = String(b.summary || '').slice(0, 20000);
  try { MailApp.sendEmail({ to: OWNER, subject: `New order details: ${ref} · ${plan || 'no plan'} · ${name}`, body: text + '\n\n(Reply to this email to answer the customer.)', name: 'The Satin Seal orders', replyTo: email }); } catch (x) { /* saved in the sheet anyway */ }
  try { MailApp.sendEmail({ to: email, subject: `We’ve got your details (${ref})`, body: orderEmail_(name, ref, plan, [].concat(o.addons || []).indexOf('express') >= 0), name: 'The Satin Seal', replyTo: OWNER }); } catch (x) { /* saved in the sheet anyway */ }
  return json_({ ok: true, ref });
}

function save_(b) {
  if (!b.config || typeof b.config !== 'object') return fail_('config needed');
  const s = sheet_('invites');
  const now = new Date();
  let inv = b.code ? findInvite_(clean_(b.code, 40)) : null;
  if (inv) {
    s.getRange(inv.row, 3, 1, 5).setValues([[clean_(b.hostEmail || inv.hostEmail, 120), JSON.stringify(b.config), b.status || inv.status || 'live', s.getRange(inv.row, 6).getValue(), now]]);
    if (b.deleteAfter) s.getRange(inv.row, 8).setValue(b.deleteAfter);
    return json_({ ok: true, code: inv.code, hostKey: inv.hostKey, invite: `${SITE}/i/${inv.code}`, guests: `${SITE}/g/${inv.code}/${inv.hostKey}` });
  }
  let code = clean_(b.code, 40).replace(/[^\w-]/g, '') || rand_(7);
  while (findInvite_(code)) code = rand_(7);
  const hostKey = rand_(12);
  s.appendRow([code, hostKey, clean_(b.hostEmail, 120), JSON.stringify(b.config), b.status || 'live', now, now, b.deleteAfter || '']);
  return json_({ ok: true, code, hostKey, invite: `${SITE}/i/${code}`, guests: `${SITE}/g/${code}/${hostKey}` });
}

function setStatus_(code, status) {
  const inv = findInvite_(clean_(code, 40));
  if (!inv) return fail_('not found');
  sheet_('invites').getRange(inv.row, 5).setValue(status);
  return json_({ ok: true });
}

function photo_(b) {
  const folders = DriveApp.getFoldersByName(PHOTO_FOLDER);
  const folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(PHOTO_FOLDER);
  const blob = Utilities.newBlob(Utilities.base64Decode(b.data), b.type || 'image/jpeg', clean_(b.name, 80) || 'photo.jpg');
  const f = folder.createFile(blob);
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return json_({ ok: true, url: `https://lh3.googleusercontent.com/d/${f.getId()}` });
}

/* ---------- free guest list download and welcome emails (/guest-list) ---------- */
// Wording of these emails is approved by Saif. Change it only with his OK.
const DL_XLSX = SITE + '/downloads/The-Satin-Seal-Guest-List.xlsx';
const DL_PDF = SITE + '/downloads/The-Satin-Seal-Guest-List-Printable.pdf';
const OFFER_END = new Date('2027-01-31T23:59:59Z'); // matches PROMO in source/src/promo.jsx
const DAY = 864e5;
// Days after signing up that welcome emails 2, 3 and 4 go out (only if they ticked "tips").
const DRIP_DAYS = [2, 4, 8];
const KEEP_DOWNLOAD_ONLY_DAYS = 30; // addresses without "tips" are deleted after this

function offerOn_() { return Date.now() <= OFFER_END.getTime(); }

/** The four welcome emails. Each is a list of blocks: ['p', text], ['h', text], ['ol'|'ul', [items]], ['btn', label, url]. */
function welcomeEmail_(n, first, tips) {
  const hi = `Hi ${first || 'there'},`;
  const offer = offerOn_() ? ['p', 'Until 31 January, every invitation is 20% off with the code LAUNCH20 at checkout.'] : null;
  const E = [
    { subject: 'Your free wedding guest list', blocks: [
      ['p', hi],
      ['p', 'Here’s your guest list, as promised.'],
      ['btn', 'Download the spreadsheet', DL_XLSX],
      ['p', 'It works in Excel, Google Sheets and Numbers. Prefer pen and paper? Here’s the printable version:'],
      ['btn', 'Download the printable PDF', DL_PDF],
      ['h', 'Three things that make it work'],
      ['ol', [
        'Start on the Events tab. Name your events (mehndi, nikah and walima, or ceremony, reception and evening party) and every column follows.',
        'Use one row per household, not per person. Put the number of adults and children in each row, and the Summary tab works out the headcount for each event.',
        'Set your RSVP date two or three weeks before the caterer needs final numbers. That leaves time to chase the late replies.',
      ]],
      tips ? ['p', 'Over the next week I’ll send you three short emails with RSVP tips and ideas that save money and stress. If they’re not for you, there’s an unsubscribe link at the bottom of each one.'] : null,
      ['p', 'Congratulations, and happy planning.'],
      ['p', 'Saif\nThe Satin Seal'],
      ['p', 'P.S. Our digital invitations collect the RSVPs for you, event by event, and keep your guest list up to date as replies come in. See them at thesatinseal.co.uk.'],
    ] },
    { subject: 'Five RSVP tips that save money', blocks: [
      ['p', hi],
      ['p', 'Catering is usually charged per head, so every guest who doesn’t reply is a guess, and guesses cost money. Here’s what helps:'],
      ['ol', [
        'Ask about each event separately. “Are you coming to the mehndi? The nikah? The walima?” gets clearer answers than “Are you coming?”',
        'Say who’s invited. Put the household’s names on the invitation, so it’s clear whether children and plus-ones are included.',
        'Give a firm date and a reason. “Please reply by 1 June so we can confirm numbers with the caterer” works better than “RSVP soon”.',
        'Make replying easy. A link guests can answer in a few seconds gets more replies than a phone call or a card to post.',
        'Chase once, kindly, a week after the RSVP date. Your guest list shows you exactly who to message.',
      ]],
      ['p', 'Ask about dietary needs in the same reply too, so the caterer gets one list instead of last-minute texts.'],
      ['p', 'That’s what our invitations are built around. Guests open them on their phone, reply to each event in one tap, and you see every answer on your own private guest list.'],
      ['btn', 'See how it works', SITE + '/#features'],
      ['p', 'Saif\nThe Satin Seal'],
    ] },
    { subject: 'What a digital invitation looks like', blocks: [
      ['p', hi],
      ['p', 'I’d love to show you what we make. Your guests get a link by WhatsApp, text or email. They tap it, break a wax seal or open two doors, and the invitation unfolds with your names, original music, a countdown, maps and the RSVP form. No app, and it works for family abroad too.'],
      ['btn', 'Open a sample invitation', SITE + '/#scroll/wedding'],
      ['h', 'Our plans'],
      ['ul', [
        'Essential, £35: any design from our collection with your names, wording, date, countdown and map.',
        'Signature, £69: everything in Essential, plus RSVPs with a live guest list, your photos and music as it opens.',
        'Wedding Suite, £99: Signature plus a personal link for each guest with their name on it, a keepsake video of your invitation opening and a thank-you page after the day.',
        'Bespoke, £149: designed from scratch around your colours, with a custom monogram wax seal.',
      ]],
      offer,
      ['p', 'Your first draft arrives within 3 to 5 working days, and you can ask for changes before anything goes out.'],
      ['btn', 'Choose your invitation', SITE + '/#pricing'],
      ['p', 'Saif\nThe Satin Seal'],
    ] },
    { subject: 'Your questions about digital invitations', blocks: [
      ['p', hi],
      ['p', 'This is the last email in this series, so here are answers to the questions couples tend to ask before they order.'],
      ['h', 'What about relatives who don’t use smartphones?'],
      ['p', 'Anyone can open the link on a computer or tablet, and family can reply on someone’s behalf. Our QR card add-on (£5) gives you a print-ready card that links straight to your invitation.'],
      ['h', 'Can each event have its own invitation?'],
      ['p', 'Yes. Each extra event is £20 and gets its own invitation and RSVP, so you know exactly who’s coming to what. Bespoke covers every part of the day in one invitation.'],
      ['h', 'How quickly can you make it?'],
      ['p', 'The first draft takes 3 to 5 working days. If you’re in a hurry, express delivery (£15) gets it to you within 48 hours.'],
      ['h', 'Can I hear it before I buy?'],
      ['p', 'Yes. Every design on our website opens just as your guests would see it, music and all.'],
      ['btn', 'Try the designs', SITE + '/#collection'],
      offer,
      ['p', 'Got a question I haven’t answered? Just reply to this email. I read every one.'],
      ['p', 'From here on we’ll only email you now and then, when there’s a new design or offer worth knowing about.'],
      ['p', 'Saif\nThe Satin Seal'],
    ] },
  ];
  return E[n];
}

function esc_(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

/** Renders blocks to { body (plain text), htmlBody }. */
function renderEmail_(blocks, unsubUrl) {
  const txt = [], html = [];
  const P = 'margin:0 0 16px;font:16px/1.6 Georgia,serif;color:#3a1d2a';
  blocks.filter(Boolean).forEach(b => {
    const [kind, a, c] = b;
    if (kind === 'p') { txt.push(a); html.push(`<p style="${P}">${esc_(a).replace(/\n/g, '<br>')}</p>`); }
    if (kind === 'h') { txt.push(a.toUpperCase()); html.push(`<p style="margin:24px 0 8px;font:600 19px/1.3 Georgia,serif;color:#3a1d2a">${esc_(a)}</p>`); }
    if (kind === 'ol' || kind === 'ul') {
      txt.push(a.map((x, i) => (kind === 'ol' ? `${i + 1}. ` : '- ') + x).join('\n'));
      html.push(`<${kind} style="margin:0 0 16px;padding-left:22px;font:16px/1.6 Georgia,serif;color:#3a1d2a">${a.map(x => `<li style="margin:0 0 8px">${esc_(x)}</li>`).join('')}</${kind}>`);
    }
    if (kind === 'btn') {
      txt.push(`${a}: ${c}`);
      html.push(`<p style="margin:4px 0 20px"><a href="${esc_(c)}" style="display:inline-block;background:#3a1d2a;color:#f7f1ea;text-decoration:none;font:600 14px/1 Arial,sans-serif;letter-spacing:.03em;padding:14px 22px;border-radius:999px">${esc_(a)}</a></p>`);
    }
  });
  const foot = `You’re getting this because you asked for our free guest list at thesatinseal.co.uk. The Satin Seal, Bolton, UK.`;
  txt.push('--\n' + foot + `\nUnsubscribe: ${unsubUrl}`);
  html.push(`<p style="margin:32px 0 0;padding-top:16px;border-top:1px solid #e3d5c8;font:12px/1.6 Arial,sans-serif;color:#a67c86">${esc_(foot)} <a href="${esc_(unsubUrl)}" style="color:#a67c86">Unsubscribe</a></p>`);
  const htmlBody = `<div style="background:#f7f1ea;padding:24px 12px"><div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;padding:28px 24px">` +
    `<p style="margin:0 0 20px;font:600 10px/1 Arial,sans-serif;letter-spacing:.35em;color:#c39b55">THE SATIN SEAL</p>${html.join('')}</div></div>`;
  return { body: txt.join('\n\n'), htmlBody };
}

function sendWelcome_(n, row) {
  const e = welcomeEmail_(n, String(row.name).split(' ')[0], row.tips);
  const unsub = `${SITE}/unsubscribe/${row.id}/${row.token}`;
  const r = renderEmail_(e.blocks, unsub);
  MailApp.sendEmail({ to: row.email, subject: e.subject, body: r.body, htmlBody: r.htmlBody, name: 'Saif at The Satin Seal', replyTo: OWNER });
}

function findSub_(key, val) {
  const s = sheet_('subscribers');
  const rows = s.getDataRange().getValues();
  const col = SHEETS.subscribers.indexOf(key);
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][col]).toLowerCase() === String(val).toLowerCase()) {
      const o = { row: i + 1 };
      SHEETS.subscribers.forEach((k, j) => { o[k] = rows[i][j]; });
      o.tips = o.tips === true || o.tips === 'TRUE' || o.tips === 'yes';
      return o;
    }
  }
  return null;
}

const TIPS_CONSENT_ = 'Also send me 3 short wedding planning emails over the next week, then occasional news and offers from The Satin Seal. I can unsubscribe at any time.';

function subscribe_(b) {
  if (b.hp) return json_({ ok: true }); // honeypot
  const email = clean_(b.email, 120), name = clean_(b.name, 60);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail_('email needed');
  const tips = b.tips === true;
  // Throttle: 3 an hour per address, 80 an hour overall (Gmail allows about 100 emails a day).
  const cache = CacheService.getScriptCache();
  const k = 's:' + email.toLowerCase(), n = Number(cache.get(k) || 0), all = Number(cache.get('s:all') || 0);
  if (n >= 3 || all >= 80) return fail_('too many');
  cache.put(k, String(n + 1), 3600); cache.put('s:all', String(all + 1), 3600);
  const s = sheet_('subscribers');
  const now = new Date();
  let row = findSub_('email', email);
  if (row) {
    // Already signed up: resend the download. Ticking the box now starts the tips if they never had them.
    if (tips && !row.tips) {
      s.getRange(row.row, 5, 1, 2).setValues([[true, TIPS_CONSENT_ + ' (' + now.toISOString() + ')']]);
      s.getRange(row.row, 8, 1, 2).setValues([[1, new Date(now.getTime() + DRIP_DAYS[0] * DAY)]]);
      row.tips = true;
    }
    if (name && !row.name) { s.getRange(row.row, 4).setValue(name); row.name = name; }
  } else {
    row = { id: rand_(8), token: rand_(16), email, name, tips, step: 1 };
    const next = tips ? new Date(now.getTime() + DRIP_DAYS[0] * DAY) : new Date(now.getTime() + KEEP_DOWNLOAD_ONLY_DAYS * DAY);
    s.appendRow([row.id, row.token, email, name, tips, tips ? TIPS_CONSENT_ + ' (' + now.toISOString() + ')' : '', now, 1, next, clean_(b.source, 30) || 'guest-list']);
  }
  try { sendWelcome_(0, row); } catch (x) { return fail_('email failed'); }
  return json_({ ok: true });
}

function unsubscribe_(id, token) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const row = id && findSub_('id', id);
    if (row && token && row.token === token) sheet_('subscribers').deleteRow(row.row);
    // Always say yes, so the link can't be used to check who's on the list.
    return json_({ ok: true });
  } finally { lock.releaseLock(); }
}

/**
 * Sends welcome emails 2–4 when they're due, and deletes download-only
 * addresses after 30 days. Runs daily from a time trigger (see setupDrip).
 */
function drip() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const s = sheet_('subscribers');
    const rows = s.getDataRange().getValues();
    const now = Date.now();
    for (let i = rows.length - 1; i >= 1; i--) {
      const o = { row: i + 1 };
      SHEETS.subscribers.forEach((k, j) => { o[k] = rows[i][j]; });
      o.tips = o.tips === true || o.tips === 'TRUE';
      const step = Number(o.step) || 0;
      if (!o.nextAt || new Date(o.nextAt).getTime() > now) continue;
      if (!o.tips) { s.deleteRow(o.row); continue; }
      if (step < 1 || step > DRIP_DAYS.length) continue;
      if (MailApp.getRemainingDailyQuota() < 5) break; // try again tomorrow
      try { sendWelcome_(step, o); } catch (x) { continue; }
      const next = step < DRIP_DAYS.length ? new Date(new Date(o.time).getTime() + DRIP_DAYS[step] * DAY) : '';
      s.getRange(o.row, 8, 1, 2).setValues([[step + 1, next]]);
    }
  } finally { lock.releaseLock(); }
}

/** Run once from the editor: makes the daily 9–10am trigger for drip (if there isn't one). */
function setupDrip() {
  sheet_('subscribers');
  if (!ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'drip')) {
    ScriptApp.newTrigger('drip').timeBased().everyDays(1).atHour(9).inTimezone('Europe/London').create();
  }
  Logger.log('drip trigger ready');
}

/* ---------- one-time setup and housekeeping ---------- */

/** Run once from the editor: creates the sheets and a private admin key. */
function setup() {
  sheet_('invites'); sheet_('rsvps'); sheet_('orders'); sheet_('subscribers');
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('ADMIN_KEY')) props.setProperty('ADMIN_KEY', rand_(24));
  Logger.log('Admin key: ' + props.getProperty('ADMIN_KEY'));
}

/**
 * Privacy: for invitations whose "deleteAfter" date has passed (we set it to
 * 3 months after the last event), deletes the guest replies, bins the photos,
 * clears the host's email and the invitation details, and switches the
 * invitation off. Run daily via a time trigger.
 */
function tidy() {
  const today = new Date();
  const inv = sheet_('invites'), rs = sheet_('rsvps');
  const rowsI = inv.getDataRange().getValues();
  const expired = [];
  for (let i = 1; i < rowsI.length; i++) {
    const r = rowsI[i];
    if (!r[7] || !(new Date(r[7]) < today) || r[4] === 'deleted') continue;
    expired.push(r[0]);
    (String(r[3]).match(/googleusercontent\.com\/d\/[\w-]+/g) || []).forEach(u => {
      try { DriveApp.getFileById(u.split('/d/')[1]).setTrashed(true); } catch (x) { /* already gone */ }
    });
    inv.getRange(i + 1, 3, 1, 3).setValues([['', '{}', 'deleted']]);
  }
  if (!expired.length) return;
  const rows = rs.getDataRange().getValues();
  for (let i = rows.length - 1; i >= 1; i--) if (expired.includes(rows[i][0])) rs.deleteRow(i + 1);
}
