import asyncio, sys
from playwright.async_api import async_playwright
ids=sys.argv[1].split(',')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        for i in ids:
            pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
            await pg.goto(f'file:///tmp/site.html#scroll/{i}'); await pg.wait_for_timeout(1200)
            await pg.add_style_tag(content='.fixed{display:none!important}')
            await pg.screenshot(path=f'cap/{i}-cover.jpg',type='jpeg',quality=90)
            await pg.mouse.click(195,420); await pg.wait_for_timeout(3800)
            for y in range(0,9000,300):
                await pg.evaluate(f'scrollTo(0,{y})'); await pg.wait_for_timeout(90)
            await pg.wait_for_timeout(1800); await pg.evaluate('scrollTo(0,0)'); await pg.wait_for_timeout(600)
            el=await pg.query_selector('.gs-root')
            await el.screenshot(path=f'cap/{i}-full.jpg',type='jpeg',quality=88)
            await pg.close()
        await b.close()
asyncio.run(main())
