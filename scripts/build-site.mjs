// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>.html  every example in every theme, on its own paper
//   site/shots/<example>.png               each example in its own theme (one per theme)
//   site/shots/format-<paper>.png          one receipt on every paper size
//   site/shots/sizes.json                  pixel sizes, for width and height attributes
//   site/sitemap.xml                       the home page plus every example page
// Run: npm run site            (shots need Playwright; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderReceipt } from '../skills/receipt-md/scripts/lib/render.mjs';
import { validate } from '../skills/receipt-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/receipt-md/scripts/themes/index.mjs';
import { PAPERS, PAPER_IDS } from '../skills/receipt-md/scripts/lib/papers.mjs';

const SITE_URL = 'https://isatimur.github.io/receipt-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
const pages = [];
const docs = {};
for (const file of examples) {
  const name = path.basename(file, '.json');
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  docs[name] = doc;
  for (const theme of THEME_IDS) {
    const out = path.join(exDir, `${name}-${theme}.html`);
    writeFileSync(out, renderReceipt(doc, { theme }));
    pages.push({ out, name, theme });
  }
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`]
  .concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { loadPlaywright, openCard } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const sizes = {};
  // The target width of a shot in pixels, by paper: crisp, but light.
  const WIDTH = { '58mm': 520, '80mm': 640, a5: 900, a4: 960, letter: 960 };
  const jobs = [];
  for (const name of Object.keys(docs)) jobs.push({ file: `${name}.png`, key: name, doc: docs[name], theme: docs[name].theme, paper: docs[name].paper });
  const format = docs['hardware-store'];
  for (const paper of ['58mm', '80mm', 'a5']) jobs.push({ file: `format-${paper}.png`, key: `format-${paper}`, doc: format, theme: 'thermal', paper });
  for (const job of jobs) {
    const w = WIDTH[job.paper];
    const page = await browser.newPage({ viewport: { width: 1000, height: 1200 }, deviceScaleFactor: w / ((PAPERS[job.paper].w / 25.4) * 96) });
    const html = path.join(exDir, `shot-${job.key}.html`);
    writeFileSync(html, renderReceipt(job.doc, { theme: job.theme, paper: job.paper }));
    await openCard(page, html);
    const fit = await page.evaluate(() => document.documentElement.dataset.fit);
    if (fit !== 'ok') throw new Error(`${job.key}: the text does not fit the page`);
    await page.addStyleTag({ content: 'body{background:transparent!important}' });
    const el = await page.$('.rc-sheet');
    const box = await el.boundingBox();
    await el.screenshot({ path: path.join(shotDir, job.file), type: 'png', omitBackground: true });
    sizes[job.key] = { w: Math.round(box.width * (w / box.width)), h: Math.round(box.height * (w / box.width)) };
    rmSync(html);
    console.log(`shot site/shots/${job.file} ${sizes[job.key].w}x${sizes[job.key].h}`);
    await page.close();
  }
  writeFileSync(path.join(shotDir, 'sizes.json'), JSON.stringify(sizes, null, 2) + '\n');
  await browser.close();
}
