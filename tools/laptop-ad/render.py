import asyncio, sys, subprocess
from playwright.async_api import async_playwright
html, out, dur = sys.argv[1], sys.argv[2], float(sys.argv[3]); fps=30; V = sys.argv[4] if len(sys.argv)>4 else ''
async def main():
    ff = subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate',str(fps),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',out], stdin=subprocess.PIPE)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1080,'height':1920})
        await pg.goto('file://'+html); await pg.wait_for_timeout(500)
        for i in range(int(dur*fps)):
            await pg.evaluate(f"window.__set({i/fps},'{V}')")
            ff.stdin.write(await pg.screenshot(type='jpeg', quality=92))
        await b.close()
    ff.stdin.close(); ff.wait()
asyncio.run(main())
