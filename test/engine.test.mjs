// Engine tests: validation, the maths, rendering, locales, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, REQUIRED } from '../skills/receipt-md/scripts/lib/validate.mjs';
import { renderReceipt, renderPreview } from '../skills/receipt-md/scripts/lib/render.mjs';
import { computeReceipt, allocate } from '../skills/receipt-md/scripts/lib/compute.mjs';
import { textDir, langDir, esc, toLines } from '../skills/receipt-md/scripts/lib/text.mjs';
import { makeMoney } from '../skills/receipt-md/scripts/lib/money.mjs';
import { barsSvg, qrSvg } from '../skills/receipt-md/scripts/lib/code.mjs';
import { LABELS, LABEL_KEYS } from '../skills/receipt-md/scripts/lib/labels.mjs';
import { PAPERS, PAPER_IDS } from '../skills/receipt-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/receipt-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
const base = () => ({
  merchant: { name: 'Test Shop' },
  receipt: { number: '1', date: '2026-01-31' },
  currency: 'GBP',
  items: [{ name: 'Tea', price: 2.5 }],
  payments: [{ method: 'card', last4: '0000' }],
});
const errorsOf = (patch) => validate({ ...base(), ...patch }).errors.join(' | ');

test('there are five examples, and every example is valid', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) assert.deepEqual(validate(load(f)).errors, [], f);
});

test('validate: a minimal receipt passes with no errors', () => {
  assert.deepEqual(validate(base()).errors, []);
});

test('validate: required fields, unknown fields, enums, limits', () => {
  assert.match(validate({}).errors.join(), /"merchant" is required/);
  assert.match(errorsOf({ colour: 'red' }), /unknown field "colour"/);
  assert.match(errorsOf({ merchant: { name: '' } }), /merchant.name/);
  assert.match(errorsOf({ merchant: { name: 'x'.repeat(81) } }), /81 characters; the limit is 80/);
  assert.match(errorsOf({ theme: 'neon' }), /"theme" is "neon"/);
  assert.match(errorsOf({ paper: 'a3' }), /"paper" is "a3"/);
  assert.match(errorsOf({ currency: 'XXXX' }), /"currency"/);
  assert.match(errorsOf({ locale: 'not a locale' }), /"locale"/);
  assert.match(errorsOf({ receipt: { date: '2026-02-30' } }), /real date/);
  assert.match(errorsOf({ receipt: { date: '2026-02-03', time: '25:00' } }), /HH:MM/);
  assert.match(errorsOf({ items: [] }), /at least one item/);
  assert.match(errorsOf({ items: [{ name: 'x', price: 1.005 }] }), /more decimals than GBP allows/);
  assert.match(errorsOf({ items: [{ name: 'x', price: -1 }] }), /0 or more/);
  assert.match(errorsOf({ items: [{ name: 'x', price: 1, qty: 0 }] }), /above 0/);
  assert.match(errorsOf({ items: [{ name: 'x', price: 1, tax: 'vat' }] }), /not in "taxes"/);
  assert.match(errorsOf({ payments: [] }), /at least one payment/);
  assert.match(errorsOf({ code: { type: 'ean', value: '1' } }), /"code.type"/);
  assert.match(errorsOf({ labels: { bogus: 'x' } }), /unknown field "labels.bogus"/);
  assert.match(validate([]).errors.join(), /one JSON object/);
});

test('validate: card payments need exactly four digits and refuse a full number', () => {
  assert.match(errorsOf({ payments: [{ method: 'card' }] }), /last4/);
  assert.match(errorsOf({ payments: [{ method: 'card', last4: '4111111111110000' }] }), /last4/);
  assert.match(errorsOf({ payments: [{ method: 'card', last4: '0000', brand: 'Visa 4111 1111 1111 0000' }] }), /full card number/);
  assert.match(errorsOf({ payments: [{ method: 'cash', last4: '0000', tendered: 5 }] }), /only applies to a card/);
});

test('validate: payments must cover the total', () => {
  assert.match(errorsOf({ payments: [{ method: 'card', last4: '0000', amount: 2 }] }), /0\.50 is unpaid/);
  assert.match(errorsOf({ payments: [{ method: 'card', last4: '0000', amount: 3 }] }), /0\.50 is overpaid/);
  assert.match(errorsOf({ payments: [{ method: 'cash', tendered: 1 }] }), /1\.50 is unpaid/);
  assert.deepEqual(validate({ ...base(), payments: [{ method: 'cash', tendered: 5 }] }).errors, []);
});

test('validate: a wrong total is flagged, a right one passes', () => {
  assert.match(errorsOf({ totals: { total: 2.6 } }), /"totals.total" says 2\.60 but the receipt works out to 2\.50/);
  assert.match(errorsOf({ totals: { tax: 1 } }), /"totals.tax"/);
  assert.deepEqual(validate({ ...base(), totals: { subtotal: 2.5, total: 2.5, paid: 2.5 } }).errors, []);
  assert.match(errorsOf({ totals: { nope: 1 } }), /unknown field "totals.nope"/);
});

test('compute: included VAT sits inside the price', () => {
  const c = computeReceipt({ ...base(), items: [{ name: 'a', price: 12 }], taxes: [{ label: 'VAT', rate: 20 }] });
  assert.equal(c.total, 1200);
  assert.equal(c.taxLines[0].amount, 200);
  assert.equal(c.taxLines[0].net, 1000);
});

test('compute: added tax goes on top; per-item tax choice and "none" work', () => {
  const doc = {
    ...base(),
    items: [{ name: 'a', price: 10 }, { name: 'book', price: 10, tax: 'none' }, { name: 'c', qty: 2, price: 5, tax: ['st'] }],
    taxes: [{ id: 'st', label: 'Sales tax', rate: 10, included: false }],
  };
  const c = computeReceipt(doc);
  assert.equal(c.subtotal, 3000);
  assert.equal(c.taxLines[0].base, 2000);
  assert.equal(c.taxLines[0].amount, 200);
  assert.equal(c.total, 3200);
});

test('compute: discounts, tip and tax follow the stated order', () => {
  const doc = {
    ...base(),
    items: [{ name: 'a', price: 100, discount: { percent: 10 } }, { name: 'b', price: 50 }],
    discounts: [{ label: 'Member', percent: 10 }],
    taxes: [{ label: 'Tax', rate: 20, included: false }],
    tip: { percent: 10 },
  };
  const c = computeReceipt(doc);
  assert.equal(c.subtotal, 14000); // 90 + 50
  assert.equal(c.discountTotal, 1400);
  assert.equal(c.afterDiscounts, 12600);
  assert.equal(c.taxLines[0].amount, 2520);
  assert.equal(c.tip, 1260); // 10% of 126.00, before added tax
  assert.equal(c.total, 12600 + 2520 + 1260);
});

test('compute: allocation always adds up, and money is exact', () => {
  for (const [total, w] of [[7, [1, 1, 1]], [100, [3, 3, 3]], [1, [5, 1]], [0, [1]], [9, [0, 0]]]) {
    const parts = allocate(total, w);
    assert.equal(parts.reduce((a, b) => a + b, 0), w.some(Boolean) ? total : 0);
  }
  const c = computeReceipt({ ...base(), items: [{ name: 'a', price: 0.1, qty: 3 }, { name: 'b', price: 0.2 }] });
  assert.equal(c.total, 50); // 0.1 * 3 + 0.2 is 0.5, not 0.5000000000000001
});

test('compute: cash change, split payments, and the open payment takes the rest', () => {
  const c = computeReceipt({ ...base(), items: [{ name: 'a', price: 30 }], payments: [{ method: 'gift-card', amount: 20 }, { method: 'cash', tendered: 20 }] });
  assert.deepEqual(c.payments.map((p) => p.amount), [2000, 1000]);
  assert.equal(c.change, 1000);
  assert.equal(c.balance, 0);
});

test('money: zero-decimal and three-decimal currencies, locales', () => {
  assert.equal(makeMoney('JPY', 'ja-JP').digits, 0);
  assert.equal(makeMoney('KWD', 'en').digits, 3);
  assert.equal(makeMoney('EUR', 'pt-PT').fmt(123450).replace(/ /g, ' '), '1234,50 €');
  assert.equal(makeMoney('CHF', 'de-CH').fmt(123450).replace(/\s/g, ' '), "CHF 1\u2019234.50".replace('\u2019', makeMoney('CHF', 'de-CH').fmt(123450).charAt(5)));
  assert.match(errorsOf({ currency: 'JPY', items: [{ name: 'x', price: 100.5 }] }), /more decimals than JPY allows \(0\)/);
  assert.deepEqual(validate({ ...base(), currency: 'JPY', items: [{ name: '抹茶ラテ', price: 650 }], payments: [{ method: 'cash', tendered: 1000 }] }).errors, []);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/receipt-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/receipt-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/receipt-md.schema.json to skills/receipt-md/schema.json');
  const schema = JSON.parse(a);
  assert.deepEqual(schema.properties.theme.enum, THEME_IDS);
  assert.deepEqual(schema.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(schema.required, REQUIRED);
  assert.equal(schema.properties.merchant.properties.name.maxLength, LIMITS.merchantName);
  assert.equal(schema.properties.items.maxItems, LIMITS.items);
  assert.equal(schema.properties.footer.properties.returns.maxLength, LIMITS.returns);
  assert.deepEqual(Object.keys(schema.properties).filter((k) => k !== '$schema').sort(), REQUIRED.concat(['locale', 'lang', 'discounts', 'taxes', 'tip', 'totals', 'code', 'footer', 'labels', 'theme', 'paper']).sort());
});

test('labels: every language has every key', () => {
  for (const [lang, table] of Object.entries(LABELS)) for (const k of LABEL_KEYS) assert.equal(typeof table[k], 'string', `${lang}.${k}`);
});

test('render: right page size per paper, theme CSS, fit script', () => {
  const doc = load('cafe-corner.json');
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const html = renderReceipt(doc, { theme, paper });
      const p = PAPERS[paper];
      if (p.thermal) assert.match(html, new RegExp(`@page\\{size:${p.w}mm \\d+mm;margin:0\\}`));
      else assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:0\\}`));
      assert.equal((html.match(/<article class="rc /g) || []).length, 1);
      assert.match(html, new RegExp(`theme-${theme}`));
      assert.match(html, p.thermal ? /is-thermal/ : /is-fixed is-wide/);
      assert.match(html, /data-fit="pending"/);
    }
  }
});

test('render: the figures on the page are the computed ones', () => {
  const html = renderReceipt(load('cafe-corner.json'), { theme: 'thermal' });
  for (const s of ['£14.40', '£1.44', '£15.84', '£2.40', 'VAT 20%', '•••• 0000', 'Flat white']) assert.ok(html.includes(s), s);
  assert.doesNotMatch(html, /\d{4}[ -]?\d{4}[ -]?\d{4}[ -]?\d{4}/);
  const market = renderReceipt(load('market-stall.json'));
  for (const s of ['$40.00', '$10.10', '1.35', 'lb']) assert.ok(market.includes(s), s);
});

test('render: options override the document; unknown theme throws', () => {
  const doc = load('cafe-corner.json');
  assert.match(renderReceipt(doc), /theme-cafe/);
  assert.match(renderReceipt(doc, { theme: 'luxe' }), /class="rc theme-luxe /);
  assert.throws(() => renderReceipt(doc, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderReceipt(doc, { paper: 'a3' }), /unknown paper/);
  assert.doesNotMatch(renderReceipt(doc, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderReceipt(doc), /fonts\.googleapis/);
});

test('preview: one receipt per theme, with labels', () => {
  const html = renderPreview(load('hardware-store.json'));
  assert.equal((html.match(/<figure class="preview">/g) || []).length, THEME_IDS.length);
  for (const id of THEME_IDS) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal((renderPreview(load('hardware-store.json'), { themes: ['luxe'] }).match(/<figure class="preview"/g) || []).length, 1);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123'), 'auto');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const doc = load('hair-salon.json');
  const html = renderReceipt(doc);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /<h1 class="rc-name" dir="auto">صالون ياسمين<\/h1>/);
  assert.match(html, /إيصال/);
  const jp = renderReceipt({ ...base(), lang: 'ja', currency: 'JPY', locale: 'ja-JP', merchant: { name: '朝市の茶房' }, items: [{ name: '抹茶ラテ', price: 650 }], payments: [{ method: 'cash', tendered: 1000 }] });
  assert.match(jp, /朝市の茶房/);
  assert.match(jp, /￥650|¥650/);
  const ru = renderReceipt({ ...base(), merchant: { name: 'Пекарня «Зерно»' }, items: [{ name: 'Хлеб ржаной', price: 2 }] });
  assert.match(ru, /Хлеб ржаной/);
});

test('custom labels override the built-in words', () => {
  const html = renderReceipt({ ...base(), lang: 'ja', labels: { receipt: '領収書', total: '合計' } });
  assert.match(html, /領収書/);
  assert.match(html, /合計/);
});

test('codes: deterministic, decorative, and labelled as such', () => {
  assert.equal(barsSvg('abc', 't'), barsSvg('abc', 't'));
  assert.notEqual(barsSvg('abc', 't'), barsSvg('abd', 't'));
  assert.notEqual(qrSvg('abc', 't'), qrSvg('abd', 't'));
  const html = renderReceipt(load('cafe-corner.json'));
  assert.match(html, /data-decorative="true"/);
  assert.match(html, /aria-label="Decorative code, not scannable"/);
});

test('toLines accepts text or a list', () => {
  assert.deepEqual(toLines('a\n\n b '), ['a', 'b']);
  assert.deepEqual(toLines(['x', ' ', 'y']), ['x', 'y']);
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts));
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
});
