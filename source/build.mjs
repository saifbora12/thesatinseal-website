// Writes dist/index.html (the app), one plain HTML page per entry in pages.js, and dist/sitemap.xml.
// Bundles React app with esbuild, compiles Tailwind v4, inlines both into dist/index.html
import { build } from 'esbuild';
import { compile } from 'tailwindcss';
import fs from 'node:fs';
import path from 'node:path';
const NM = process.env.NM || '/opt/npm-tools/node_modules';
const r = await build({ entryPoints: ['src/main.jsx'], bundle: true, minify: true, write: false, format: 'iife', jsx: 'automatic', nodePaths: [NM], define: { 'process.env.NODE_ENV': '"production"' }, loader: { '.js': 'jsx', '.css': 'empty' } });
const js = r.outputFiles[0].text;
// tailwind candidates from source
const src = fs.readdirSync('src').filter(f => /\.(jsx?|js)$/.test(f)).map(f => fs.readFileSync('src/' + f, 'utf8')).join('\n');
const candidates = new Set(src.split(/[\s"'`{}<>]+/).filter(Boolean));
const css = fs.readFileSync('src/styles.css', 'utf8');
const compiler = await compile(css, { base: process.cwd(), loadStylesheet: async (id, base) => {
  const p = id === 'tailwindcss' ? path.join(NM, 'tailwindcss/index.css') : path.resolve(base, id);
  return { path: p, base: path.dirname(p), content: fs.readFileSync(p, 'utf8') };
}});
const out = compiler.build([...candidates]);
// pages.js shares its prices and answers with the app, so bundle it and load it here.
fs.mkdirSync('dist', { recursive: true });
await build({ entryPoints: ['pages.js'], bundle: true, format: 'esm', platform: 'node', jsx: 'automatic', nodePaths: [NM], outfile: 'dist/.pages.mjs', banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" } });
const pages = await import(path.resolve('dist/.pages.mjs'));
fs.rmSync('dist/.pages.mjs');
const html = `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta name="p:domain_verify" content="3911b0f28ed00acdacde3d5588b3e203"/>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${pages.homeHead()}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Inter:wght@400;500;600;700&family=Pinyon+Script&family=Great+Vibes&family=Parisienne&family=Playfair+Display:ital@0;1&family=Amiri:wght@400;700&display=swap" rel="stylesheet">
<style>${out}</style>
</head>
<body>
<div id="root"></div>
${pages.homeNoscript()}
<script>${js.replace(/<\/script/gi, '<\\/script')}</script>
</body>
</html>`;
fs.writeFileSync('dist/index.html', html);
for (const g of pages.PAGES) {
  fs.mkdirSync(`dist/${g.slug}`, { recursive: true });
  fs.writeFileSync(`dist/${g.slug}/index.html`, pages.renderPage(g));
}
fs.writeFileSync('dist/sitemap.xml', pages.sitemap());
console.log('built', (html.length / 1024).toFixed(0) + 'KB', 'css', (out.length/1024).toFixed(0)+'KB');
