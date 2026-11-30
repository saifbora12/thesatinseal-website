// Backend for real customer invitations: a Google Apps Script web app
// (code in tools/invite-backend/Code.gs). It stores each invitation's
// details, saves RSVPs to a Google Sheet and emails the host.
// Leave API empty until the script is deployed; demos keep working without it.
export const API = '';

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

export const getInvite = (code) => get({ a: 'invite', c: code });
export const getGuests = (code, key) => get({ a: 'guests', c: code, k: key });
export const sendRsvp = (code, reply) => post({ a: 'rsvp', c: code, ...reply });
// Order details form (#order). Public, like RSVPs; the backend emails both sides.
export const sendOrder = (o) => post({ a: 'order', ...o });
