// Validate a receipt document. Zero dependencies: this mirrors
// schema/receipt-md.schema.json, and test/engine.test.mjs keeps the two in step.
// Besides the shape, it checks the maths: payments must cover the total, and
// any figure in "totals" must match what the engine computes.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS, PAPERS } from './papers.mjs';
import { LABEL_KEYS } from './labels.mjs';
import { charCount } from './text.mjs';
import { knownCurrency, knownLocale, makeMoney } from './money.mjs';
import { computeReceipt } from './compute.mjs';

export const LIMITS = {
  merchantName: 80, tagline: 80, addressLine: 80, contact: 60,
  number: 40, person: 40, itemName: 80, itemNote: 120, itemUnit: 12, label: 60,
  returns: 400, note: 200, thanks: 120, codeValue: 40, brand: 24,
  items: 80, discounts: 6, taxes: 4, payments: 4, addressLines: 6,
};
export const REQUIRED = ['merchant', 'receipt', 'currency', 'items', 'payments'];
export const PAYMENT_METHODS = ['card', 'cash', 'wallet', 'gift-card', 'transfer', 'other'];
export const CODE_TYPES = ['bars', 'qr'];
export const TOTALS_KEYS = ['subtotal', 'discount', 'tax', 'tip', 'total', 'paid', 'change'];
const FIELDS = ['$schema', 'merchant', 'receipt', 'currency', 'locale', 'lang', 'items', 'discounts', 'taxes', 'tip', 'payments', 'totals', 'code', 'footer', 'labels', 'theme', 'paper'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const LONG_DIGITS = /\d[\d \-]{11,}\d/;
// Items that fit before the text has to shrink, per paper.
const COMFORT = { a5: 16, a4: 34, letter: 30 };

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  const err = (m) => errors.push(m);
  if (!isObj(doc)) return { errors: ['the file must hold one JSON object'], warnings };

  const text = (path, v, max, { required = false } = {}) => {
    if (v === undefined) {
      if (required) err(`"${path}" is required`);
      return;
    }
    if (typeof v !== 'string') return err(`"${path}" must be text`);
    if (required && v.trim() === '') return err(`"${path}" is required and must not be empty`);
    if (charCount(v) > max) err(`"${path}" has ${charCount(v)} characters; the limit is ${max}`);
  };
  const object = (path, v, allowed) => {
    if (!isObj(v)) {
      err(`"${path}" must be an object`);
      return false;
    }
    for (const k of Object.keys(v)) if (!allowed.includes(k)) err(`unknown field "${path}.${k}" (allowed: ${allowed.join(', ')})`);
    return true;
  };

  for (const key of Object.keys(doc)) if (!FIELDS.includes(key)) err(`unknown field "${key}" (allowed: ${FIELDS.slice(1).join(', ')})`);
  for (const key of REQUIRED) if (doc[key] === undefined) err(`"${key}" is required`);
  for (const key of ['$schema', 'locale', 'lang', 'theme', 'paper']) if (doc[key] !== undefined && typeof doc[key] !== 'string') err(`"${key}" must be text`);

  // Currency, locale, language, theme, paper.
  let currencyOk = false;
  if (doc.currency !== undefined) {
    if (typeof doc.currency !== 'string' || !knownCurrency(doc.currency)) err(`"currency" is "${doc.currency}"; use a three-letter code such as "GBP", "EUR", "USD" or "AED"`);
    else currencyOk = true;
  }
  if (typeof doc.locale === 'string' && !knownLocale(doc.locale)) err(`"locale" is "${doc.locale}"; use a tag such as "en-GB", "pt-PT" or "de-CH"`);
  if (typeof doc.lang === 'string' && !LANG.test(doc.lang)) err(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-PT" or "ar"`);
  if (typeof doc.theme === 'string' && !THEME_IDS.includes(doc.theme)) err(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (typeof doc.paper === 'string' && !PAPER_IDS.includes(doc.paper)) err(`"paper" is "${doc.paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  const m = currencyOk ? makeMoney(doc.currency, knownLocale(doc.locale || doc.lang || 'en') ? doc.locale || doc.lang || 'en' : 'en') : null;

  const money = (path, v, { allowZero = true } = {}) => {
    if (!isNum(v) || v < 0) return err(`"${path}" must be a number of 0 or more`), false;
    if (!allowZero && v === 0) return err(`"${path}" must be more than 0`), false;
    if (m && !m.fits(v)) return err(`"${path}" is ${v}, which has more decimals than ${doc.currency} allows (${m.digits})`), false;
    return true;
  };
  const percent = (path, v) => {
    if (!isNum(v) || v < 0 || v > 100) return err(`"${path}" must be a percentage from 0 to 100`), false;
    return true;
  };

  // Merchant.
  if (doc.merchant !== undefined && object('merchant', doc.merchant, ['name', 'tagline', 'address', 'phone', 'email', 'web', 'taxId'])) {
    const mm = doc.merchant;
    text('merchant.name', mm.name, LIMITS.merchantName, { required: true });
    text('merchant.tagline', mm.tagline, LIMITS.tagline);
    for (const k of ['phone', 'email', 'web', 'taxId']) text(`merchant.${k}`, mm[k], LIMITS.contact);
    if (mm.address !== undefined) {
      const lines = typeof mm.address === 'string' ? [mm.address] : mm.address;
      if (!Array.isArray(lines) || lines.some((l) => typeof l !== 'string')) err('"merchant.address" must be text or a list of text lines');
      else {
        if (lines.length > LIMITS.addressLines) err(`"merchant.address" has ${lines.length} lines; the limit is ${LIMITS.addressLines}`);
        lines.forEach((l, i) => text(`merchant.address[${i}]`, l, LIMITS.addressLine));
      }
    }
  }

  // Receipt details.
  if (doc.receipt !== undefined && object('receipt', doc.receipt, ['number', 'date', 'time', 'cashier', 'register', 'table', 'order'])) {
    const r = doc.receipt;
    text('receipt.date', r.date, 10, { required: true });
    if (typeof r.date === 'string' && r.date !== '') {
      const d = new Date(`${r.date}T00:00:00Z`);
      if (!DATE.test(r.date) || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== r.date) err(`"receipt.date" is "${r.date}"; use a real date as YYYY-MM-DD`);
    }
    if (r.time !== undefined && (typeof r.time !== 'string' || !TIME.test(r.time))) err(`"receipt.time" must be 24-hour time as HH:MM, such as "09:41"`);
    for (const k of ['number', 'cashier', 'register', 'table', 'order']) text(`receipt.${k}`, r[k], LIMITS.person);
    if (r.number === undefined) warnings.push('"receipt.number" is missing; a receipt without a number is hard to look up later.');
  }

  // Items.
  const taxIds = new Set();
  if (doc.taxes !== undefined) {
    if (!Array.isArray(doc.taxes)) err('"taxes" must be a list');
    else {
      if (doc.taxes.length > LIMITS.taxes) err(`"taxes" has ${doc.taxes.length} entries; the limit is ${LIMITS.taxes}`);
      doc.taxes.forEach((t, i) => {
        if (!object(`taxes[${i}]`, t, ['id', 'label', 'rate', 'included'])) return;
        text(`taxes[${i}].label`, t.label, 40, { required: true });
        text(`taxes[${i}].id`, t.id, 20);
        if (!isNum(t.rate) || t.rate < 0 || t.rate > 100) err(`"taxes[${i}].rate" must be a percentage from 0 to 100`);
        if (t.included !== undefined && typeof t.included !== 'boolean') err(`"taxes[${i}].included" must be true or false`);
        const id = t.id || t.label;
        if (typeof id === 'string') {
          if (taxIds.has(id)) err(`"taxes[${i}]" repeats the id "${id}"; give each tax its own "id"`);
          taxIds.add(id);
        }
      });
    }
  }
  if (doc.items !== undefined) {
    if (!Array.isArray(doc.items) || doc.items.length === 0) err('"items" must be a list with at least one item');
    else {
      if (doc.items.length > LIMITS.items) err(`"items" has ${doc.items.length} entries; the limit is ${LIMITS.items}`);
      doc.items.forEach((it, i) => {
        const p = `items[${i}]`;
        if (!object(p, it, ['name', 'qty', 'unit', 'price', 'note', 'discount', 'tax'])) return;
        text(`${p}.name`, it.name, LIMITS.itemName, { required: true });
        text(`${p}.note`, it.note, LIMITS.itemNote);
        text(`${p}.unit`, it.unit, LIMITS.itemUnit);
        if (it.price === undefined) err(`"${p}.price" is required (the price of one unit)`);
        else money(`${p}.price`, it.price);
        if (it.qty !== undefined) {
          if (!isNum(it.qty) || it.qty <= 0 || it.qty > 9999) err(`"${p}.qty" must be a number above 0 and at most 9999`);
          else if (Math.abs(it.qty * 1000 - Math.round(it.qty * 1000)) > 1e-6) err(`"${p}.qty" can have at most 3 decimals`);
          else if (!Number.isInteger(it.qty) && !it.unit) warnings.push(`"${p}.qty" is ${it.qty}; add "unit" (such as "kg") so the receipt says what was measured.`);
        }
        if (it.discount !== undefined && object(`${p}.discount`, it.discount, ['label', 'percent', 'amount'])) {
          text(`${p}.discount.label`, it.discount.label, LIMITS.label);
          const hasP = it.discount.percent !== undefined;
          const hasA = it.discount.amount !== undefined;
          if (hasP === hasA) err(`"${p}.discount" needs exactly one of "percent" or "amount"`);
          else if (hasP) percent(`${p}.discount.percent`, it.discount.percent);
          else money(`${p}.discount.amount`, it.discount.amount);
        }
        if (it.tax !== undefined) {
          const ids = Array.isArray(it.tax) ? it.tax : [it.tax];
          for (const id of ids) {
            if (typeof id !== 'string') err(`"${p}.tax" must be a tax id, a list of ids, or "none"`);
            else if (id !== 'none' && !taxIds.has(id)) err(`"${p}.tax" names "${id}", which is not in "taxes" (known: ${[...taxIds].join(', ') || 'none'})`);
          }
        }
      });
      const paper = PAPERS[doc.paper];
      if (paper && COMFORT[doc.paper] && doc.items.length > COMFORT[doc.paper]) {
        warnings.push(`${doc.items.length} items on ${paper.label}: the text shrinks to fit one page. Use a bigger paper or a thermal roll.`);
      }
    }
  }

  // Order discounts, tip.
  if (doc.discounts !== undefined) {
    if (!Array.isArray(doc.discounts)) err('"discounts" must be a list');
    else {
      if (doc.discounts.length > LIMITS.discounts) err(`"discounts" has ${doc.discounts.length} entries; the limit is ${LIMITS.discounts}`);
      doc.discounts.forEach((d, i) => {
        if (!object(`discounts[${i}]`, d, ['label', 'percent', 'amount'])) return;
        text(`discounts[${i}].label`, d.label, LIMITS.label, { required: true });
        const hasP = d.percent !== undefined;
        const hasA = d.amount !== undefined;
        if (hasP === hasA) err(`"discounts[${i}]" needs exactly one of "percent" or "amount"`);
        else if (hasP) percent(`discounts[${i}].percent`, d.percent);
        else money(`discounts[${i}].amount`, d.amount);
      });
    }
  }
  if (doc.tip !== undefined) {
    if (isNum(doc.tip)) money('tip', doc.tip);
    else if (object('tip', doc.tip, ['percent', 'amount'])) {
      const hasP = doc.tip.percent !== undefined;
      const hasA = doc.tip.amount !== undefined;
      if (hasP === hasA) err('"tip" needs exactly one of "percent" or "amount", or a plain number');
      else if (hasP) percent('tip.percent', doc.tip.percent);
      else money('tip.amount', doc.tip.amount);
    }
  }

  // Payments.
  if (doc.payments !== undefined) {
    if (!Array.isArray(doc.payments) || doc.payments.length === 0) err('"payments" must be a list with at least one payment');
    else {
      if (doc.payments.length > LIMITS.payments) err(`"payments" has ${doc.payments.length} entries; the limit is ${LIMITS.payments}`);
      let open = 0;
      doc.payments.forEach((p, i) => {
        const at = `payments[${i}]`;
        if (!object(at, p, ['method', 'amount', 'tendered', 'brand', 'last4', 'label', 'reference'])) return;
        if (!PAYMENT_METHODS.includes(p.method)) err(`"${at}.method" is "${p.method}"; use one of: ${PAYMENT_METHODS.join(', ')}`);
        text(`${at}.brand`, p.brand, LIMITS.brand);
        text(`${at}.label`, p.label, LIMITS.label);
        text(`${at}.reference`, p.reference, LIMITS.person);
        if (p.amount !== undefined) money(`${at}.amount`, p.amount);
        else open++;
        if (p.tendered !== undefined) {
          if (p.method !== 'cash') err(`"${at}.tendered" only applies to cash`);
          else if (money(`${at}.tendered`, p.tendered) && p.amount !== undefined && p.tendered < p.amount) err(`"${at}.tendered" is less than "${at}.amount"`);
        }
        if (p.method === 'card') {
          if (typeof p.last4 !== 'string' || !/^\d{4}$/.test(p.last4)) err(`"${at}.last4" is required for a card: exactly the last four digits, as text (for example "0000")`);
        } else if (p.last4 !== undefined) err(`"${at}.last4" only applies to a card`);
        for (const k of ['brand', 'label', 'reference']) {
          if (typeof p[k] === 'string' && LONG_DIGITS.test(p[k])) err(`"${at}.${k}" looks like a full card number. Receipts show only the last four digits; remove the rest.`);
        }
      });
      if (open > 1) err('only one payment may leave out "amount"; it takes what the others leave');
    }
  }

  // Code, footer, labels.
  if (doc.code !== undefined && object('code', doc.code, ['type', 'value'])) {
    if (!CODE_TYPES.includes(doc.code.type)) err(`"code.type" is "${doc.code.type}"; use one of: ${CODE_TYPES.join(', ')}`);
    text('code.value', doc.code.value, LIMITS.codeValue, { required: true });
  }
  if (doc.footer !== undefined && object('footer', doc.footer, ['returns', 'note', 'thanks'])) {
    text('footer.returns', doc.footer.returns, LIMITS.returns);
    text('footer.note', doc.footer.note, LIMITS.note);
    text('footer.thanks', doc.footer.thanks, LIMITS.thanks);
  }
  if (doc.labels !== undefined && object('labels', doc.labels, LABEL_KEYS)) {
    for (const k of Object.keys(doc.labels)) text(`labels.${k}`, doc.labels[k], 40);
  }
  if (doc.totals !== undefined) object('totals', doc.totals, TOTALS_KEYS);

  // The maths. Only when the shape is sound.
  if (!errors.length) {
    const c = computeReceipt(doc);
    const f = c.money.plain;
    if (c.balance !== 0) {
      err(c.balance > 0
        ? `the payments add up to ${f(c.paid)} but the total is ${f(c.total)}; ${f(c.balance)} is unpaid. Add a payment or fix an amount.`
        : `the payments add up to ${f(c.paid)} but the total is only ${f(c.total)}; ${f(-c.balance)} is overpaid. For cash, use "tendered" for the cash given and let the engine work out the change.`);
    }
    const computed = { subtotal: c.subtotal, discount: c.discountTotal, tax: c.taxTotal, tip: c.tip, total: c.total, paid: c.paid, change: c.change };
    for (const [k, v] of Object.entries(doc.totals || {})) {
      if (!isNum(v)) err(`"totals.${k}" must be a number`);
      else if (c.money.toMinor(v) !== computed[k]) err(`"totals.${k}" says ${c.money.plain(c.money.toMinor(v))} but the receipt works out to ${f(computed[k])}. Fix the figure, or remove it and let the engine compute it.`);
    }
    if (c.total === 0) warnings.push('the total is 0; check the prices.');
  }
  return { errors, warnings };
}
