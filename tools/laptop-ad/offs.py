import asyncio, json
from playwright.async_api import async_playwright
async def main():
    out={}
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        for i in 'christmas newyear wedding birthday eid baby diwali nikah'.split():
            pg=await b.new_page(viewport={'width':390,'height':844})
            await pg.goto(f'file:///tmp/site.html#scroll/{i}'); await pg.wait_for_timeout(800)
            await pg.mouse.click(195,420); await pg.wait_for_timeout(1500)
            out[i]=await pg.evaluate("[...document.querySelectorAll('.gs-root section')].map(s=>Math.round(s.getBoundingClientRect().top+scrollY))")
            await pg.close()
        await b.close()
    json.dump(out,open('offs.json','w')); print(out['christmas'])
asyncio.run(main())
