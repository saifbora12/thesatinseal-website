// Backend for real customer invitations: a Google Apps Script web app
// (code in tools/invite-backend/Code.gs). It stores each invitation's
// details, saves RSVPs to a Google Sheet and emails the host.
// Web-app URL of the live deployment (Deploy → Manage deployments). Demos work without it.
// GET uses `i` for the invite code because Apps Script reserves the `c` URL parameter.
export const API = 'https://script.google.com/macros/s/AKfycbznfUP03SuS2cR-f0syONTB2O50ahxib8dYAu9CGkGDADusr6AmiQZtxF77wI0VlcU8lw/exec';

export const hasApi = () => !!API;

// Plain-text POST keeps it a "simple" request, so no CORS preflight.
async function post(body) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
  const j = await r.json();
  if (!j.ok) throw new Error(j.error || 'Something went wrong');
  return j;
}
async function get(params) {
  const r = await fetch(`${API}?${new URLSearchParams(params)}`);
  const j = await r.json();
  if (!j.ok) throw new Error(j.error || 'Something went wrong');
  return j;
}

export const getInvite = (code) => get({ a: 'invite', i: code });
export const getGuests = (code, key) => get({ a: 'guests', i: code, k: key });
export const sendRsvp = (code, reply) => post({ a: 'rsvp', c: code, ...reply });
// Order details form (#order). Public, like RSVPs; the backend emails both sides.
export const sendOrder = (o) => post({ a: 'order', ...o });
// Free guest list (#guest-list): emails the download (and the planning emails if ticked).
export const subscribe = (s) => post({ a: 'subscribe', ...s });
export const unsubscribe = (id, token) => get({ a: 'unsub', i: id, t: token });
