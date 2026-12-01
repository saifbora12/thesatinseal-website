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

/* ---------- one-time setup and housekeeping ---------- */

/** Run once from the editor: creates the sheets and a private admin key. */
function setup() {
  sheet_('invites'); sheet_('rsvps'); sheet_('orders');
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
