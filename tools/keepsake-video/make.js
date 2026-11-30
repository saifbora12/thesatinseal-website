// Keepsake opening video (add-on, included in the Wedding Suite).
// Records a customer's invitation opening on a phone-sized screen, scrolls gently
// through it, then adds its music and encodes a 1080x1920 MP4 for Instagram,
// TikTok or a WhatsApp status.
//
//   node make.js <invitation URL> <out.mp4> [music.mp3] [seconds=26]
//
// The URL is the guest link, e.g. https://thesatinseal.co.uk/i/<code>
// (add /<guest> for a named copy). Music: one of /music/*.mp3 in this repo, or
// the customer's own recording. Needs Playwright (Chromium) and ffmpeg.
// Never commit the output: it contains the customer's details.
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');

const [url, out, music, secs = '26'] = process.argv.slice(2);
if (!url || !out) { console.error('Usage: node make.js <invitation URL> <out.mp4> [music.mp3] [seconds]'); process.exit(1); }
const total = Number(secs) * 1000;

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'keepsake-'));
  const b = await chromium.launch();
  // A 540x960 phone screen at 2x, so every frame is 1080x1920.
  const p = await b.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.addStyleTag({ content: '.fixed{display:none!important} ::-webkit-scrollbar{display:none}' });
  await p.waitForSelector('[aria-label="Open the invitation"]', { timeout: 20000 });
  await p.waitForTimeout(800);

  // Chrome's screencast gives full-resolution frames with timestamps.
  const cdp = await p.context().newCDPSession(p);
  const frames = [];
  cdp.on('Page.screencastFrame', async (f) => {
    const file = path.join(dir, `${String(frames.length).padStart(5, '0')}.jpg`);
    fs.writeFileSync(file, Buffer.from(f.data, 'base64'));
    frames.push({ file, t: f.metadata.timestamp });
    try { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch (e) {}
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 1080, maxHeight: 1920, everyNthFrame: 1 });
  // Something must change on screen at least once for the first frame; the seal pulses, so it does.
  await p.waitForTimeout(1800);                    // hold on the sealed doors
  await p.click('[aria-label="Open the invitation"]');
  await p.waitForTimeout(4200);                    // doors open, names appear
  const scrollMs = total - 1800 - 4200 - 2500;     // then ease down to the closing seal
  await p.evaluate((ms) => new Promise(res => {
    const s = performance.now();
    const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const step = (now) => { const t = Math.min(1, (now - s) / ms); scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * ease(t)); t < 1 ? requestAnimationFrame(step) : res(); };
    requestAnimationFrame(step);
  }), scrollMs);
  await p.waitForTimeout(2500);
  await cdp.send('Page.stopScreencast');
  const endT = frames.length ? frames[frames.length - 1].t + 0.05 : 0;
  await b.close();

  // Each frame lasts until the next one arrived.
  const list = frames.map((f, i) => `file '${f.file}'\nduration ${((frames[i + 1]?.t ?? endT) - f.t).toFixed(4)}`).join('\n') + `\nfile '${frames[frames.length - 1].file}'\n`;
  fs.writeFileSync(path.join(dir, 'list.txt'), list);
  const dur = (total / 1000).toFixed(2), fade = (total / 1000 - 2).toFixed(2);
  const args = ['-y', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt')];
  if (music) args.push('-i', music);
  args.push('-t', dur, '-vf', `fps=30,scale=1080:1920,format=yuv420p,fade=t=out:st=${fade}:d=2`);
  if (music) args.push('-af', `afade=t=in:d=0.5,afade=t=out:st=${fade}:d=2`, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '160k');
  args.push('-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-movflags', '+faststart', out);
  execFileSync('ffmpeg', ['-v', 'error', ...args], { stdio: 'inherit' });
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(`Saved ${out} (${frames.length} frames)`);
})();
