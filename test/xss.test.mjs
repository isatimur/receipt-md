// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every text field, theme and paper;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderReceipt, renderPreview } from '../skills/receipt-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/receipt-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/receipt-md/scripts/lib/papers.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '<b onmouseover=alert(1)>bold</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];

/** A full document with the attack in every free-text field at once. */
function hostile(a) {
  return {
    merchant: { name: a, tagline: a, address: [a, a], phone: a, email: a, web: a, taxId: a },
    receipt: { number: a, date: '2026-01-31', time: '10:00', cashier: a, register: a, table: a, order: a },
    currency: 'GBP',
    items: [{ name: a, note: a, unit: a, qty: 1.5, price: 1, discount: { label: a, percent: 10 } }],
    discounts: [{ label: a, percent: 5 }],
    taxes: [{ id: 'x', label: a, rate: 20, included: false }],
    tip: 1,
    payments: [{ method: 'card', brand: a, last4: '0000', label: a, reference: a }, { method: 'wallet', label: a }],
    code: { type: 'bars', value: a },
    footer: { returns: a, note: a, thanks: a },
    labels: { receipt: a, total: a, subtotal: a, incl: a, tendered: a, decorative: a },
  };
}

/** The only <script> in a page is the fit script; no tag carries an on* handler. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(img|iframe)\b/i, `${label}: injected tag`);
  assert.doesNotMatch(html, /<b\b(?! dir="auto">)/i, `${label}: injected <b>`);
  assert.equal((html.match(/<svg\b/gi) || []).length, (html.match(/<svg class="rc-code-svg/g) || []).length, `${label}: injected svg`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /javascript:/i, `${label}: javascript: URL in a tag`);
}

function withLabels(a, doc) {
  // The payments total depends on the tip and tax; let the last payment take the rest.
  doc.payments = [{ method: 'card', brand: a, last4: '0000', label: a, reference: a }];
  return doc;
}

test('attack strings in every text field, theme and paper are escaped', () => {
  for (const attack of ATTACKS) {
    const doc = withLabels(attack, hostile(attack));
    for (const theme of THEME_IDS) {
      for (const paper of PAPER_IDS) assertSafe(renderReceipt(doc, { theme, paper }), `${theme}/${paper}: ${attack}`);
    }
  }
});

test('the lang attribute cannot break out of its quotes', () => {
  const doc = { ...hostile('x'), lang: 'en" onload="alert(1)' };
  doc.payments = [{ method: 'card', last4: '0000' }];
  const html = renderReceipt(doc);
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('preview escapes too', () => {
  assertSafe(renderPreview(withLabels(ATTACKS[0], hostile(ATTACKS[0]))), 'preview');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261203;
  const CASES = 250;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const a = text(10);
    const doc = withLabels(text(6), hostile(a));
    doc.merchant.name = text(8);
    doc.items[0].name = text(8);
    doc.footer.thanks = text(10);
    const theme = THEME_IDS[i % THEME_IDS.length];
    const paper = PAPER_IDS[i % PAPER_IDS.length];
    try {
      assertSafe(renderReceipt(doc, { theme, paper }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
