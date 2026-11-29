import asyncio, math
from playwright.async_api import async_playwright
pts=' '.join(f"{60+math.cos(i/40*math.pi*2)*(54+math.sin(i*2.7)*2.4+math.cos(i*5.1)*1.6):.1f},{60+math.sin(i/40*math.pi*2)*(54+math.sin(i*2.7)*2.4+math.cos(i*5.1)*1.6):.1f}" for i in range(40))
html=f'''<html><body style="margin:0;background:transparent"><svg viewBox="-10 -10 140 140" width="280" height="280" style="filter:drop-shadow(0 8px 10px rgba(0,0,0,.35))"><defs><radialGradient id="g" cx="36%" cy="30%" r="80%"><stop offset="0" stop-color="#e6cd93"/><stop offset=".75" stop-color="#a7843d"/></radialGradient></defs>
<polygon points="{pts}" fill="url(#g)"/><circle cx="60" cy="60" r="38" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="2.5"/><circle cx="60" cy="60" r="34" fill="none" stroke="rgba(255,255,255,.25)"/>
<text x="60" y="75" text-anchor="middle" font-family="Great Vibes" font-size="44" fill="rgba(0,0,0,.28)">S</text><text x="59" y="74" text-anchor="middle" font-family="Great Vibes" font-size="44" fill="rgba(255,255,255,.4)">S</text></svg></body></html>'''
open('/tmp/seal.html','w').write(html)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':280,'height':280})
        await pg.goto('file:///tmp/seal.html'); await pg.wait_for_timeout(300)
        await pg.screenshot(path='cap/brand-seal.png',omit_background=True)
        await b.close()
asyncio.run(main())
