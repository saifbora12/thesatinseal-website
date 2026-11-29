"""Build a laptop-format ad page for one variant: python3 build.py <variant>  ->  ad-<variant>.html"""
import json, sys
offs = json.load(open('offs.json'))
SC = {s['id']: s for s in json.load(open('scrolls.json'))}
PIN = '<svg width="12" height="12" viewBox="0 0 24 24" style="vertical-align:-1px"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7z" fill="#e0453a"/><circle cx="12" cy="9" r="2.5" fill="#fff"/></svg>'
CHK = '<span style="display:inline-block;width:16px;height:16px;border-radius:9px;background:#2fb36b;color:#fff;font-size:11px;text-align:center;line-height:16px;margin-right:6px">✓</span>'
def sw(cols): return ''.join(f'<span style="display:inline-block;width:18px;height:24px;border-radius:9px 9px 3px 3px;background:{c};margin-right:5px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)"></span>' for c in cols)
# fixed timing slots: (appear, disappear, position)
SLOTS = {
 'A': (9.0, 10.9, 'left:562px;top:60px;width:200px'),
 'B': (10.9, 12.6, 'left:118px;top:110px;width:212px'),
 'C': (11.4, 12.6, 'left:562px;top:300px;width:196px'),
 'D': (12.8, 14.3, 'left:562px;top:120px;width:196px'),
 'E': (15.9, 19.4, 'left:562px;top:100px;width:200px'),
 'F': (16.5, 19.4, 'left:130px;top:140px;width:190px'),
 'G': (17.3, 19.4, 'left:118px;top:300px;width:205px'),
}
def card(kind, s, v):
    if kind == 'countdown': return dict(html=f'<div class="k">{v.get("cdlabel","Live countdown")}</div><div class="v tick" style="font-variant-numeric:tabular-nums"></div>', tick='cd')
    if kind == 'schedule':
        rows = '<br>'.join(f'{t} &nbsp;{w.replace("&","&amp;")}' for t, w, *_ in s['schedule'][:3])
        return dict(html=f'<div class="k">The day</div><div class="v" style="font-size:12.5px;line-height:1.7;font-weight:500">{rows}</div>')
    if kind == 'directions': return dict(html=f'<div class="k">Directions</div><div class="v" style="font-size:13px">{PIN} {s["venue"]}</div>')
    if kind == 'dress': return dict(html=f'<div class="k">Dress code</div><div style="margin-top:8px">{sw(s["dress"]["swatches"])}</div><div class="v" style="font-size:13px">{s["dress"]["title"].replace("&","&amp;")}</div>')
    if kind == 'rsvp': return dict(html=f'<div class="k">New RSVP</div><div class="v" style="font-size:14px">{CHK}{v["rsvp"][0]}</div><div style="font-size:11px;opacity:.55;margin-top:3px">{v["rsvp"][1]}</div>')
    if kind == 'guests': return dict(html='<div class="k">Guests coming</div><div class="v tick" style="font-size:30px;font-variant-numeric:tabular-nums"></div>', tick='guests')
    if kind == 'note': return dict(html=f'<div class="k">{v["note"][0]}</div><div class="v" style="font-size:14px">{v["note"][1]}</div>')
    raise ValueError(kind)
DEFAULT = dict(A='countdown', B='schedule', C='directions', D='dress', E='rsvp', F='guests', G='note')
V = {
 'christmas': dict(inv='christmas', cap=['What if your whole Christmas', 'party fit in one link?'], l1='One link.', l2='Your whole Christmas.',
   wash=['#d01c32', '#5c0912', '#120204'], montage=['newyear', 'eid', 'birthday', 'wedding'], cd=2259420, guests=(18, 19),
   rsvp=('Priya joyfully accepts', '2 guests · Turkey, please!'), note=('For your guests', 'No app. No password.')),
 'newyear': dict(inv='newyear', cap=['Hosting New Year’s Eve?', 'Send one link, not fifty texts.'], l1='One link.', l2='Your whole night.',
   wash=['#2a3cf0', '#0b1470', '#03051a'], montage=['christmas', 'birthday', 'wedding', 'eid'], cd=2716240, cdlabel='Countdown to the party', guests=(31, 32),
   rsvp=('Tom joyfully accepts', '2 guests · Bringing the fizz'), note=('Dress code', 'Black &amp; gold')),
 'wedding': dict(inv='wedding', cap=['Still chasing wedding', 'RSVPs on WhatsApp?'], l1='Every reply,', l2='without the chasing.',
   wash=['#11946a', '#063d2a', '#010c08'], montage=['nikah', 'christmas', 'birthday', 'baby'], cd=25412300, guests=(86, 87),
   rsvp=('Aunty Grace joyfully accepts', '1 guest · Chicken, please'), note=('Your guest list', 'Every reply in one place.')),
 'birthday': dict(inv='birthday', cap=['Schedule, dress code and', 'directions… in one text?'], l1='One text.', l2='Everything they need.',
   wash=['#b0209a', '#45093c', '#0d020c'], montage=['newyear', 'wedding', 'christmas', 'baby'], cd=4789320, guests=(41, 42),
   rsvp=('Jade joyfully accepts', 'Song request: 90s R&amp;B'), note=('For your guests', 'Opens on any phone.')),
 'baby': dict(inv='baby', cap=['What if your guests could', 'RSVP in ten seconds?'], l1='Tap.', l2='Reply. Done.',
   wash=['#2ea38c', '#0e4238', '#020d0b'], montage=['birthday', 'wedding', 'christmas', 'eid'], cd=8104510, guests=(23, 24),
   rsvp=('Grace joyfully accepts', '1 guest · No nuts, please'), note=('For your guests', 'No app. No password.')),
 'nikah': dict(inv='nikah', cap=['Nikah, lunch and Walima…', 'all in one invitation?'], l1='One invitation.', l2='Every part of the day.',
   wash=['#14868a', '#06393a', '#010c0c'], montage=['wedding', 'eid', 'birthday', 'christmas'], cd=16153200, guests=(148, 149),
   rsvp=('Zara joyfully accepts', '2 guests · Vegetarian, please'), note=('For your guests', 'Maps for every venue.')),
 'christmas2': dict(inv='christmas', cap=['Will Grandad manage a', 'digital Christmas invite?'], l1='One tap.', l2='That’s all it takes.',
   wash=['#1f9a50', '#0a3d20', '#020c06'], montage=['newyear', 'nikah', 'birthday', 'baby'], cd=1609930, guests=(13, 14),
   rsvp=('Grandad joyfully accepts', 'Sorted it all by himself'), note=('For your guests', 'No app. No password. No fuss.')),
}
key = sys.argv[1]; v = dict(V[key]); s = SC[v['inv']]
v['light'] = s['c']['light']; v['acc'] = s['c']['accent']
labels = {x['id']: x['id'] for x in SC.values()}
NAMES = {'wedding': 'WEDDING', 'nikah': 'NIKAH', 'christmas': 'CHRISTMAS', 'eid': 'EID', 'diwali': 'DIWALI', 'birthday': 'BIRTHDAY', 'newyear': 'NEW YEAR', 'baby': 'BABY SHOWER'}
v['mlabels'] = [NAMES[m] for m in v['montage']]
cards = []
for slot, kind in {**DEFAULT, **v.get('slots', {})}.items():
    a, b, pos = SLOTS[slot]; c = card(kind, s, v); c.update(a=a, b=b, pos=pos); cards.append(c)
v['cards'] = cards
for c in cards:
    if c.get('tick') == 'cd': c['tick'] = '__CD__'
    elif c.get('tick') == 'guests': c['tick'] = '__G__'
js = json.dumps({key: v})
js = js.replace('"__CD__"', '(t=>{const s=Math.max(0,%d-Math.floor(t));const d=Math.floor(s/86400),h=Math.floor(s/3600)%%24,m=Math.floor(s/60)%%60,ss=s%%60;return d+"d "+String(h).padStart(2,"0")+"h "+String(m).padStart(2,"0")+"m "+String(ss).padStart(2,"0")+"s"})' % v['cd'])
js = js.replace('"__G__"', '(t=>t<16.9?"%d":"%d")' % v['guests'])
h = open('laptop.html').read().replace('__OFFS__', json.dumps(offs)).replace('__CFG__', js).replace('__VAR__', json.dumps(key))
h = h.replace('cap/${V.inv}-seal.png', 'cap/brand-seal.png')
open(f'ad-{key}.html', 'w').write(h); print('built', key)
