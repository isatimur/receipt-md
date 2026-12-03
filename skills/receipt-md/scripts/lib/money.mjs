// Money in minor units (pence, cents, fils) so sums are exact.
// Number formats come from Intl, so each locale writes money its own way.

/** True when the currency code is one the runtime knows. */
export function knownCurrency(code) {
  try {
    new Intl.NumberFormat('en', { style: 'currency', currency: code });
    return /^[A-Z]{3}$/.test(code);
  } catch {
    return false;
  }
}

/** True when the locale tag is valid. */
export function knownLocale(tag) {
  try {
    return Intl.getCanonicalLocales(tag).length === 1;
  } catch {
    return false;
  }
}

/** Helpers for one currency and locale. */
export function makeMoney(currency, locale = 'en') {
  const loc = knownLocale(locale) ? locale : 'en';
  const nf = new Intl.NumberFormat(loc, { style: 'currency', currency });
  const digits = nf.resolvedOptions().maximumFractionDigits;
  const scale = 10 ** digits;
  const qty = new Intl.NumberFormat(loc, { maximumFractionDigits: 3 });
  const pct = new Intl.NumberFormat(loc, { maximumFractionDigits: 3 });
  return {
    digits,
    toMinor: (x) => Math.round(x * scale),
    /** True when x has no more decimals than the currency allows. */
    fits: (x) => Math.abs(x * scale - Math.round(x * scale)) < 1e-6,
    fmt: (minor) => nf.format(minor / scale),
    /** A plain decimal for messages: 12.5 -> "12.50". */
    plain: (minor) => (minor / scale).toFixed(digits),
    qty: (n) => qty.format(n),
    pct: (n) => pct.format(n),
    locale: loc,
  };
}

/** Format a date (YYYY-MM-DD) and a time (HH:MM) in a locale, without time zone drift. */
export function formatWhen(locale, date, time) {
  const loc = knownLocale(locale) ? locale : 'en';
  const [y, mo, d] = date.split('-').map(Number);
  const [h, mi] = time ? time.split(':').map(Number) : [0, 0];
  const stamp = new Date(Date.UTC(y, mo - 1, d, h, mi));
  return {
    date: new Intl.DateTimeFormat(loc, { dateStyle: 'medium', timeZone: 'UTC' }).format(stamp),
    time: time ? new Intl.DateTimeFormat(loc, { timeStyle: 'short', timeZone: 'UTC' }).format(stamp) : '',
  };
}
