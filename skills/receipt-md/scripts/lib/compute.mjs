// The maths of a receipt. All sums run in minor units, so they are exact.
// The engine computes every figure; a "totals" block in the document is only
// checked against these results, never trusted.
//
// Order of work:
//   1. each line: qty x price, less its own discount
//   2. order discounts: taken from the subtotal, then shared across the lines
//      in proportion to their value (so tax follows the discount)
//   3. tax per rate: "included" rates are inside the price, others are added on top
//   4. tip: a percentage of the subtotal after discounts, before added tax
//   5. payments: the last payment without an amount takes what is left

import { makeMoney } from './money.mjs';

/** Share `total` across `weights` in whole units; the shares add up to `total`. */
export function allocate(total, weights) {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (!sum || !total) return weights.map(() => 0);
  const raw = weights.map((w) => (total * w) / sum);
  const out = raw.map(Math.floor);
  let left = total - out.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => [r - out[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (let k = 0; left > 0; k = (k + 1) % order.length, left--) out[order[k][1]]++;
  return out;
}

/** The tax ids that apply to an item. */
export function taxIdsFor(item, taxes) {
  const all = taxes.map((t) => t.id);
  if (item.tax === undefined) return all;
  if (item.tax === 'none') return [];
  return (Array.isArray(item.tax) ? item.tax : [item.tax]).filter((id) => all.includes(id));
}

/** Compute every figure of a receipt. Call it on a document that passed validate(). */
export function computeReceipt(doc) {
  const m = makeMoney(doc.currency, doc.locale || doc.lang || 'en');
  const taxes = (doc.taxes || []).map((t) => ({ id: t.id || t.label, label: t.label, rate: t.rate, included: t.included !== false }));

  // 1. Lines.
  const lines = doc.items.map((it) => {
    const qty = it.qty ?? 1;
    const unit = m.toMinor(it.price);
    const gross = Math.round(qty * unit);
    const d = it.discount;
    let off = 0;
    if (d) off = d.percent !== undefined ? Math.round((gross * d.percent) / 100) : m.toMinor(d.amount);
    off = Math.min(off, gross);
    return { name: it.name, note: it.note, unitLabel: it.unit, qty, unit, gross, off, offLabel: d ? d.label : undefined, offPercent: d?.percent, net: gross - off, taxIds: taxIdsFor(it, taxes) };
  });
  const subtotal = lines.reduce((a, l) => a + l.net, 0);

  // 2. Order discounts.
  const discounts = (doc.discounts || []).map((d) => ({
    label: d.label,
    percent: d.percent,
    value: d.percent !== undefined ? Math.round((subtotal * d.percent) / 100) : m.toMinor(d.amount),
  }));
  const discountTotal = Math.min(subtotal, discounts.reduce((a, d) => a + d.value, 0));
  const shares = allocate(discountTotal, lines.map((l) => l.net));
  lines.forEach((l, i) => { l.after = l.net - shares[i]; });
  const afterDiscounts = subtotal - discountTotal;

  // 3. Tax.
  const taxLines = taxes.map((t) => {
    let exact = 0;
    let base = 0;
    for (const l of lines) {
      if (!l.taxIds.includes(t.id)) continue;
      base += l.after;
      if (t.included) {
        const inside = taxes.filter((x) => x.included && l.taxIds.includes(x.id)).reduce((a, x) => a + x.rate, 0);
        exact += (l.after * t.rate) / (100 + inside);
      } else exact += (l.after * t.rate) / 100;
    }
    const amount = Math.round(exact);
    return { id: t.id, label: t.label, rate: t.rate, included: t.included, base, amount, net: t.included ? base - amount : base, gross: t.included ? base : base + amount };
  });
  const addedTax = taxLines.filter((t) => !t.included).reduce((a, t) => a + t.amount, 0);
  const includedTax = taxLines.filter((t) => t.included).reduce((a, t) => a + t.amount, 0);

  // 4. Tip.
  let tip = 0;
  let tipPercent;
  if (typeof doc.tip === 'number') tip = m.toMinor(doc.tip);
  else if (doc.tip && doc.tip.percent !== undefined) {
    tipPercent = doc.tip.percent;
    tip = Math.round((afterDiscounts * doc.tip.percent) / 100);
  } else if (doc.tip && doc.tip.amount !== undefined) tip = m.toMinor(doc.tip.amount);

  const total = afterDiscounts + addedTax + tip;

  // 5. Payments.
  const given = (doc.payments || []).reduce((a, p) => a + (p.amount !== undefined ? m.toMinor(p.amount) : 0), 0);
  let remaining = total - given;
  const payments = (doc.payments || []).map((p) => {
    const tendered = p.tendered !== undefined ? m.toMinor(p.tendered) : undefined;
    let amount;
    if (p.amount !== undefined) amount = m.toMinor(p.amount);
    else {
      amount = Math.max(0, remaining);
      if (p.method === 'cash' && tendered !== undefined) amount = Math.min(amount, tendered);
      remaining -= amount;
    }
    const change = p.method === 'cash' && tendered !== undefined ? Math.max(0, tendered - amount) : 0;
    return { ...p, amount, tendered, change };
  });
  const paid = payments.reduce((a, p) => a + p.amount, 0);
  const change = payments.reduce((a, p) => a + p.change, 0);

  return {
    money: m,
    lines,
    subtotal,
    discounts,
    discountTotal,
    afterDiscounts,
    taxLines,
    addedTax,
    includedTax,
    taxTotal: addedTax + includedTax,
    tip,
    tipPercent,
    total,
    payments,
    paid,
    change,
    balance: total - paid,
  };
}
