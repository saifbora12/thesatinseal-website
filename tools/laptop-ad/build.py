import json, sys
offs=json.load(open('offs.json'))
PIN='<svg width="12" height="12" viewBox="0 0 24 24" style="vertical-align:-1px"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7z" fill="#e0453a"/><circle cx="12" cy="9" r="2.5" fill="#fff"/></svg>'
CHK='<span style="display:inline-block;width:16px;height:16px;border-radius:9px;background:#2fb36b;color:#fff;font-size:11px;text-align:center;line-height:16px;margin-right:6px">✓</span>'
def sw(cols): return ''.join(f'<span style="display:inline-block;width:18px;height:24px;border-radius:9px 9px 3px 3px;background:{c};margin-right:5px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)"></span>' for c in cols)
V={
 'christmas':dict(inv='christmas', cap=['What if your whole Christmas','party fit in one link?'], l1='One link.', l2='Your whole Christmas.',
   wash=['#d01c32','#5c0912','#120204'], light='#f5efe4', acc='#d1aa5e',
   montage=['newyear','eid','birthday','wedding'], mlabels=['NEW YEAR','EID','BIRTHDAY','WEDDING'],
   cards=[
    dict(a=9.0,b=10.9,pos='left:562px;top:60px;width:200px',html='<div class="k">Live countdown</div><div class="v tick" style="font-variant-numeric:tabular-nums"></div>',tick='cd'),
    dict(a=10.9,b=12.6,pos='left:118px;top:110px;width:212px',html='<div class="k">The day</div><div class="v" style="font-size:12.5px;line-height:1.7;font-weight:500">13:00 &nbsp;Arrivals &amp; mulled drinks<br>14:00 &nbsp;Christmas dinner<br>16:00 &nbsp;Presents &amp; games</div>'),
    dict(a=11.4,b=12.6,pos='left:562px;top:300px;width:196px',html=f'<div class="k">Directions</div><div class="v" style="font-size:13px">{PIN} 14 Elm Grove, Bolton</div>'),
    dict(a=12.8,b=14.3,pos='left:562px;top:120px;width:196px',html=f'<div class="k">Dress code</div><div style="margin-top:8px">{sw(["#a3262d","#1e4a35","#d1aa5e","#f5efe4"])}</div><div class="v" style="font-size:13px">Festive &amp; comfy</div>'),
    dict(a=15.9,b=19.4,pos='left:562px;top:100px;width:200px',html=f'<div class="k">New RSVP</div><div class="v" style="font-size:14px">{CHK}Priya joyfully accepts</div><div style="font-size:11px;opacity:.55;margin-top:3px">2 guests · Turkey, please!</div>'),
    dict(a=16.5,b=19.4,pos='left:130px;top:140px;width:190px',html='<div class="k">Guests coming</div><div class="v tick" style="font-size:30px;font-variant-numeric:tabular-nums"></div>',tick='guests'),
    dict(a=17.3,b=19.4,pos='left:118px;top:300px;width:205px',html='<div class="k">For your guests</div><div class="v" style="font-size:14px">No app. No password.</div>'),
   ]),
}
key=sys.argv[1]; v=V[key]
for c in v['cards']:
    if c.get('tick')=='cd': c['tick']='__CD__'
    elif c.get('tick')=='guests': c['tick']='__G__'
js=json.dumps({key:v})
js=js.replace('"__CD__"','(t=>{const s=Math.max(0,2259420-Math.floor(t));const d=Math.floor(s/86400),h=Math.floor(s/3600)%24,m=Math.floor(s/60)%60,ss=s%60;return d+"d "+String(h).padStart(2,"0")+"h "+String(m).padStart(2,"0")+"m "+String(ss).padStart(2,"0")+"s"})')
js=js.replace('"__G__"','(t=>t<16.9?"18":"19")')
h=open('laptop.html').read().replace('__OFFS__',json.dumps(offs)).replace('__CFG__',js).replace('__VAR__',json.dumps(key))
h=h.replace('cap/${V.inv}-seal.png','cap/brand-seal.png')
open(f'ad-{key}.html','w').write(h); print('ok')
