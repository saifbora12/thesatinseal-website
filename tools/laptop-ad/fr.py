import asyncio, sys
from playwright.async_api import async_playwright
html=sys.argv[1]; ts=[float(x) for x in sys.argv[2].split(',')]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':1080,'height':1920})
        pg.on('pageerror',lambda e:print('ERR',e))
        await pg.goto('file://'+html); await pg.wait_for_timeout(700)
        for i,t in enumerate(ts):
            await pg.evaluate(f'window.__set({t})')
            await pg.screenshot(path=f'/tmp/f{i}.jpg',type='jpeg',quality=80)
        await b.close()
asyncio.run(main())
