// Render a receipt document to one self-contained HTML file.
// Thermal rolls (58 mm, 80 mm) have a fixed width and a height that follows the
// content: a small inline script measures it and writes the matching @page size.
// A5, A4 and US Letter are fixed pages: the script shrinks the text until it fits.
// Every user string is escaped here with esc().

import { esc, langDir, toLines } from './text.mjs';
import { PAPERS, DEFAULT_PAPER } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { computeReceipt } from './compute.mjs';
import { formatWhen } from './money.mjs';
import { labelsFor } from './labels.mjs';
import { codeSvg } from './code.mjs';

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#d9d7d1;min-height:100vh;display:flex;flex-wrap:wrap;gap:44px;justify-content:center;align-items:flex-start;padding:44px 16px}
.preview{display:flex;flex-direction:column;align-items:center;gap:14px}
.preview figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.preview figcaption span{color:#5f6368;font-weight:400}
.rc-sheet{flex:none;width:var(--w);position:relative}
.rc-sheet.is-thermal{filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.16)) drop-shadow(0 18px 24px rgba(0,0,0,.2))}
.rc-sheet.is-fixed{box-shadow:0 1px 2px rgba(0,0,0,.1),0 20px 44px rgba(0,0,0,.2)}
.rc{position:relative;width:var(--w);display:flex;flex-direction:column;color:var(--ink);background:var(--paper);
  font-size:calc(var(--fs) * var(--scale,1));line-height:1.38;overflow-wrap:anywhere;font-variant-numeric:tabular-nums lining-nums}
.rc.is-fixed{height:var(--h);overflow:hidden}
.rc.is-thermal{-webkit-mask:conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg) 50%/.95em 100%,conic-gradient(from 135deg at top,#0000,#000 1deg 89deg,#0000 90deg) 50%/.95em 100%;
  mask:conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg) 50%/.95em 100%,conic-gradient(from 135deg at top,#0000,#000 1deg 89deg,#0000 90deg) 50%/.95em 100%;
  -webkit-mask-composite:source-in;mask-composite:intersect}
.rc-body{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;padding:var(--pad)}
.rc.is-thermal .rc-body{padding-block:calc(var(--pad) + 1.6mm)}
.rc.is-fixed .rc-body{overflow:hidden}
.rc-body>*+*{margin-top:var(--gap,1em)}
.rc ul,.rc ol{list-style:none}
.rc bdi{unicode-bidi:isolate;white-space:nowrap}
.rc-top{display:flex;flex-direction:column;gap:var(--gap,1em)}
.rc-head{text-align:center}
.rc-name{font-size:1.45em;line-height:1.1;font-weight:700;overflow-wrap:anywhere}
.rc-addr{display:block;font-style:normal}
.rc-addr span,.rc-contact span{display:block}
.rc-addr bdi,.rc-contact bdi{white-space:normal}
.rc-title{display:flex;justify-content:space-between;align-items:baseline;gap:1em}
.rc-meta div{display:flex;justify-content:space-between;gap:1em}
.rc-meta dd{text-align:end}
.rc-th{display:none}
.rc-line{display:grid;grid-template-columns:2em minmax(0,1fr) auto;column-gap:.7em;padding:.3em 0;align-items:baseline}
.rc-line .q{grid-area:1/1;text-align:start}
.rc-line .d{grid-area:1/2;min-width:0}
.rc-line .a{grid-area:1/3;text-align:end}
.rc-line .s{grid-area:2/2/3/4}
.rc-line .u{display:none}
.rc-line.measured .q{display:none}
.rc-line .s,.rc-line .nt,.rc-line .x{font-size:.88em;opacity:.78}
.rc-line .nt{display:block}
.rc-line .x{grid-column:2/-1;display:flex;justify-content:space-between;gap:1em}
.row{display:flex;justify-content:space-between;align-items:baseline;gap:1em}
.row>:first-child{min-width:0}
.rc-sums,.rc-pay,.rc-incl,.rc-taxes{display:flex;flex-direction:column;gap:.15em}
.rc-incl{font-size:.88em;opacity:.8}
.rc-taxes,.rc-h{display:none}
.rc-taxes table{border-collapse:collapse;width:100%}
.rc-taxes th,.rc-taxes td{white-space:nowrap;padding:.2em .5em;text-align:end}
.rc-taxes th:first-child,.rc-taxes td:first-child{text-align:start;padding-inline-start:0;white-space:normal}
.rc-taxes{min-width:0;font-size:.92em}
.rc-bottom{display:flex;flex-direction:column;gap:var(--gap,1em)}
.rc-end{display:flex;flex-direction:column;gap:var(--gap,1em);margin-top:auto;padding-top:var(--gap,1em)}
.rc-foot{display:flex;flex-direction:column;gap:.5em;text-align:center}
.rc-foot .returns,.rc-foot .note{font-size:.88em}
.rc-code{display:flex;flex-direction:column;align-items:center;gap:.35em}
.rc-code-svg{display:block;width:78%;height:3.6em}
.rc-code .rc-qr{width:7em;height:7em}
.rc-code figcaption{font-size:.8em;letter-spacing:.08em}
.is-wide .rc-top{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:start;column-gap:2.4em}
.is-wide .rc-head{text-align:start}
.is-wide .rc-id{min-width:15em}
.is-wide .rc-th{display:grid}
.is-wide .rc-line,.is-wide .rc-th{grid-template-columns:6em minmax(0,1fr) 7.5em 8.5em}
.is-wide .rc-line .a{grid-area:1/4}
.is-wide .rc-line .u{display:block;grid-area:1/3;text-align:end}
.is-wide .rc-line .s{display:none}
.is-wide .rc-line.measured .q{display:block}
.is-wide .rc-line .x{grid-column:2/-1}
.is-wide .rc-th span:nth-child(n+3){text-align:end}
.is-wide .rc-bottom{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);column-gap:2.4em;row-gap:var(--gap,1em);align-items:start}
.is-wide .rc-sums,.is-wide .rc-incl{grid-column:2}
.is-wide .rc-sums{grid-row:1}
.is-wide .rc-incl{grid-row:2}
.is-wide .rc-taxes{display:flex;grid-column:1;grid-row:1}
.is-wide .rc-pay{grid-column:1;grid-row:2}
.is-wide .rc-h{display:block}
.is-wide .rc-end{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;column-gap:3em}
.is-wide .rc-foot{text-align:start}
.is-thermal .s{display:block}
@media print{
  html,body{width:var(--page-w);height:var(--page-h);overflow:hidden}
  body{background:none;padding:0;display:block;min-height:0}
  .rc-sheet{box-shadow:none;filter:none}
  .rc.is-thermal{-webkit-mask:none;mask:none}
}`;

// Fixed pages: shrink the text in small steps until the body fits.
// Thermal rolls: measure the slip and write the page height. Runs again after
// web fonts load and before printing. Sets data-fit on <html> for the checks.
const FIT_SCRIPT = `(function(){var MM=25.4/96,root=document.documentElement;
function fit(){var bad=0;document.querySelectorAll('.rc.is-fixed').forEach(function(c){var b=c.querySelector('.rc-body'),s=1;c.style.setProperty('--scale','1');while(b.scrollHeight>b.clientHeight+1&&s>0.5){s=Math.round((s-0.03)*100)/100;c.style.setProperty('--scale',String(s));}c.setAttribute('data-scale',String(s));if(b.scrollHeight>b.clientHeight+1)bad++;});
var all=document.querySelectorAll('.rc');if(all.length===1&&all[0].classList.contains('is-thermal')){var c=all[0],h=Math.ceil(c.offsetHeight*MM)+1;c.setAttribute('data-scale','1');c.setAttribute('data-height',String(h));root.style.setProperty('--page-h',h+'mm');document.getElementById('rc-page').textContent='@page{size:'+c.getAttribute('data-w')+'mm '+h+'mm;margin:0}';}
root.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return paper;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

const money = (c, minor) => `<bdi>${esc(c.money.fmt(minor))}</bdi>`;
const span = (cls, inner, attr = '') => `<span class="${cls}"${attr}>${inner}</span>`;

/** The body of one receipt. */
function receiptInner(doc, c, L, locale) {
  const merchant = doc.merchant;
  const r = doc.receipt;
  const when = formatWhen(locale, r.date, r.time);
  const m = c.money;

  const address = toLines(merchant.address).map((l) => `<span><bdi>${esc(l)}</bdi></span>`).join('');
  const contact = ['phone', 'email', 'web'].filter((k) => merchant[k]).map((k) => `<span><bdi>${esc(merchant[k])}</bdi></span>`)
    .concat(merchant.taxId ? [`<span><bdi>${esc(L('taxId'))} ${esc(merchant.taxId)}</bdi></span>`] : []).join('');
  const head = `<header class="rc-head"><h1 class="rc-name" dir="auto">${esc(merchant.name)}</h1>${merchant.tagline ? `<p class="rc-tagline" dir="auto">${esc(merchant.tagline)}</p>` : ''}${address ? `<address class="rc-addr">${address}</address>` : ''}${contact ? `<p class="rc-contact">${contact}</p>` : ''}</header>`;

  const metaRows = [
    [L('date'), when.date],
    [L('time'), when.time],
    [L('order'), r.order],
    [L('table'), r.table],
    [L('cashier'), r.cashier],
    [L('register'), r.register],
  ].filter(([, v]) => v);
  const id = `<div class="rc-id"><p class="rc-title"><span class="rc-kind">${esc(L('receipt'))}</span>${r.number ? `<span class="rc-no" dir="auto">${esc(L('no'))} ${esc(r.number)}</span>` : ''}</p><dl class="rc-meta">${metaRows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd dir="auto">${esc(v)}</dd></div>`).join('')}</dl></div>`;

  const lines = c.lines.map((l) => {
    const whole = Number.isInteger(l.qty);
    const measured = !whole || l.unitLabel;
    const multi = l.qty !== 1 || l.unitLabel;
    const unitText = l.unitLabel ? ` ${esc(l.unitLabel)}` : '';
    const priceText = `${money(c, l.unit)}${l.unitLabel ? `/${esc(l.unitLabel)}` : ''}`;
    const sub = multi ? `<span class="s"><bdi>${esc(m.qty(l.qty))}${unitText}</bdi> × ${priceText}</span>` : '';
    const disc = l.off ? `<span class="x"><span dir="auto">${esc(l.offLabel || L('discount'))}${l.offPercent !== undefined ? ` ${esc(m.pct(l.offPercent))}%` : ''}</span>${money(c, -l.off)}</span>` : '';
    return `<li class="rc-line${measured ? ' measured' : ''}">${span('q', `<bdi>${esc(m.qty(l.qty))}${unitText}</bdi>`)}<span class="d"><b dir="auto">${esc(l.name)}</b>${l.note ? `<i class="nt" dir="auto">${esc(l.note)}</i>` : ''}</span>${span('u', priceText)}${span('a', money(c, l.gross))}${sub}${disc}</li>`;
  }).join('');
  const items = `<section class="rc-items" aria-label="${esc(L('item'))}"><div class="rc-th" aria-hidden="true"><span>${esc(L('qty'))}</span><span>${esc(L('item'))}</span><span>${esc(L('price'))}</span><span>${esc(L('amount'))}</span></div><ul>${lines}</ul></section>`;

  const row = (k, v, cls = '') => `<div class="row${cls ? ` ${cls}` : ''}"><span dir="auto">${k}</span>${v}</div>`;
  const taxLabel = (t) => `${esc(t.label)} ${esc(m.pct(t.rate))}%`;
  const shown = c.taxLines.filter((t) => t.base > 0);
  const added = shown.filter((t) => !t.included);
  const incl = shown.filter((t) => t.included);
  const hasExtras = c.discounts.length || added.length || c.tip || c.lines.some((l) => l.off);
  const sums = [];
  if (hasExtras) sums.push(row(esc(L('subtotal')), money(c, c.subtotal), 'sub'));
  for (const d of c.discounts) sums.push(row(`${esc(d.label)}${d.percent !== undefined ? ` ${esc(m.pct(d.percent))}%` : ''}`, money(c, -d.value), 'disc'));
  for (const t of added) sums.push(row(taxLabel(t), money(c, t.amount), 'tax'));
  if (c.tip) sums.push(row(`${esc(L('tip'))}${c.tipPercent !== undefined ? ` ${esc(m.pct(c.tipPercent))}%` : ''}`, money(c, c.tip), 'tip'));
  sums.push(row(esc(L('total')), money(c, c.total), 'total'));
  const sumsHtml = `<section class="rc-sums">${sums.join('')}</section>`;
  const inclHtml = incl.length ? `<section class="rc-incl">${incl.map((t) => row(`${esc(L('incl'))} ${taxLabel(t)}`, money(c, t.amount), 'tax')).join('')}</section>` : '';
  const taxesHtml = shown.length
    ? `<section class="rc-taxes"><h2 class="rc-h">${esc(L('taxSummary'))}</h2><table><thead><tr><th>${esc(L('rate'))}</th><th>${esc(L('net'))}</th><th>${esc(L('tax'))}</th><th>${esc(L('gross'))}</th></tr></thead><tbody>${shown.map((t) => `<tr><td dir="auto">${taxLabel(t)}</td><td>${money(c, t.net)}</td><td>${money(c, t.amount)}</td><td>${money(c, t.gross)}</td></tr>`).join('')}</tbody></table></section>`
    : '<section class="rc-taxes"></section>';

  const methodName = { card: 'card', cash: 'cash', wallet: 'wallet', 'gift-card': 'giftCard', transfer: 'transfer', other: 'other' };
  const pay = c.payments.map((p) => {
    const name = p.label ? esc(p.label) : esc(L(methodName[p.method]));
    const card = p.method === 'card' ? `${p.brand ? `${esc(p.brand)} ` : ''}<bdi dir="ltr" class="pan">•••• ${esc(p.last4)}</bdi>` : '';
    const out = [row(`${name}${card ? ` <span class="pm">${card}</span>` : ''}`, money(c, p.amount), 'method')];
    if (p.tendered !== undefined) out.push(row(esc(L('tendered')), money(c, p.tendered), 'given'));
    if (p.change) out.push(row(esc(L('change')), money(c, p.change), 'change'));
    if (p.reference) out.push(row(esc(L('ref')), `<bdi dir="auto">${esc(p.reference)}</bdi>`, 'ref'));
    return out.join('');
  }).join('');
  const payHtml = `<section class="rc-pay"><h2 class="rc-h">${esc(L('payment'))}</h2>${pay}</section>`;

  const f = doc.footer || {};
  const foot = [
    f.returns ? `<p class="returns" dir="auto">${esc(f.returns)}</p>` : '',
    f.note ? `<p class="note" dir="auto">${esc(f.note)}</p>` : '',
    f.thanks ? `<p class="thanks" dir="auto">${esc(f.thanks)}</p>` : '',
  ].join('');
  const code = doc.code
    ? `<figure class="rc-code" data-decorative="true">${codeSvg(doc.code, esc(L('decorative')))}<figcaption dir="ltr">${esc(doc.code.value)}</figcaption></figure>`
    : '';

  return `<div class="rc-top">${head}${id}</div>
${items}
<div class="rc-bottom">${sumsHtml}${inclHtml}${taxesHtml}${payHtml}</div>
<div class="rc-end"><footer class="rc-foot">${foot}</footer>${code}</div>`;
}

/** A rough slip height in mm, used before the script measures the real one. */
function estimateHeight(doc, c, paper) {
  const rows = 6 + toLines(doc.merchant.address).length + 3 + c.lines.length * 1.7 + 4 + c.taxLines.length + c.payments.length * 2 + (doc.code ? 5 : 0) + (doc.footer ? 5 : 0);
  return Math.ceil(2 * paper.pad + 4 + rows * paper.fs * 1.4);
}

function receipt(doc, c, theme, paper, L, locale) {
  const kind = paper.thermal ? 'is-thermal' : 'is-fixed is-wide';
  const vars = `--w:${paper.w}mm;${paper.h ? `--h:${paper.h}mm;` : ''}--fs:${paper.fs}mm;--pad:${paper.pad}mm;--gap:${paper.thermal ? '.85em' : '1.15em'}`;
  return `<div class="rc-sheet ${paper.thermal ? 'is-thermal' : 'is-fixed'}" style="--w:${paper.w}mm"><article class="rc theme-${theme.id} ${kind}" data-w="${paper.w}" style="${vars}">
<div class="rc-body">
${receiptInner(doc, c, L, locale)}
</div>
</article></div>`;
}

function page({ doc, themes, paper, body, webfonts, height }) {
  const lang = doc.lang || 'en';
  const pageH = paper.h || height;
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.merchant.name)} · ${esc(doc.receipt.number || doc.receipt.date)}</title>
${webfonts ? fontLink(themes) : ''}
<style id="rc-page">@page{size:${paper.w}mm ${pageH}mm;margin:0}</style>
<style>
:root{--page-w:${paper.w}mm;--page-h:${pageH}mm}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

function prepare(doc, { theme, paper }) {
  const c = computeReceipt(doc);
  const locale = doc.locale || doc.lang || 'en';
  const L = labelsFor(doc.lang, doc.labels);
  return { c, locale, L, p: pickPaper(paper || doc.paper || DEFAULT_PAPER) };
}

/** Render one receipt. Options override the document's theme and paper. */
export function renderReceipt(doc, { theme, paper, webfonts = true } = {}) {
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const { c, locale, L, p } = prepare(doc, { paper });
  return page({ doc, themes: [t], paper: p, body: receipt(doc, c, t, p, L, locale), webfonts, height: estimateHeight(doc, c, p) });
}

/** Render the same receipt in several themes side by side, for the user to pick one. */
export function renderPreview(doc, { themes = THEME_IDS, paper, webfonts = true } = {}) {
  const list = themes.map(pickTheme);
  const { c, locale, L, p } = prepare(doc, { paper });
  const body = list
    .map((t) => `<figure class="preview">${receipt(doc, c, t, p, L, locale)}<figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n');
  return page({ doc, themes: list, paper: p, body, webfonts, height: estimateHeight(doc, c, p) });
}
