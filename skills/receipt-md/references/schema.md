# Receipt JSON

One JSON object. The full schema is in `schema.json`, next to `SKILL.md`. Unknown fields are errors. All amounts are numbers in major units (`4.5` means 4.50) with no more decimals than the currency has.

## Required

| Field | Meaning |
| --- | --- |
| `merchant.name` | The business name. Up to 80 characters. |
| `receipt.date` | `YYYY-MM-DD`. |
| `currency` | Three-letter code: `GBP`, `EUR`, `USD`, `AED`, `JPY`, and so on. |
| `items` | At least one item (at most 80). |
| `payments` | At least one payment (at most 4). |

## Optional

| Field | Meaning |
| --- | --- |
| `merchant.tagline`, `address`, `phone`, `email`, `web`, `taxId` | Header lines. `address` is text or a list of up to 6 lines. |
| `receipt.number`, `time`, `cashier`, `register`, `table`, `order` | Detail lines. `time` is 24-hour `HH:MM`. A missing `number` gives a warning. |
| `locale` | Number and date format, such as `en-GB`, `pt-PT`, `de-CH`, `ar-AE`. Defaults to `lang`. |
| `lang` | Language of the fixed words. Built in: `en`, `pt`, `es`, `fr`, `de`, `ar`. `ar`, `he`, `fa` and `ur` set the page right to left. |
| `discounts` | Order discounts: `{ "label", "percent" }` or `{ "label", "amount" }`. |
| `taxes` | Up to 4: `{ "id", "label", "rate", "included" }`. `included: true` (the default) means the price already holds the tax. `false` adds it on top. |
| `tip` | A number, `{ "percent" }` or `{ "amount" }`. A percentage is taken from the subtotal after discounts, before added tax. |
| `totals` | Figures you already have: `subtotal`, `discount`, `tax`, `tip`, `total`, `paid`, `change`. Each is checked, never trusted. |
| `code` | `{ "type": "bars" or "qr", "value" }`. Decorative: no scanner reads it. |
| `footer` | `{ "returns", "note", "thanks" }`. |
| `labels` | Override or translate the fixed words. Keys: `receipt`, `no`, `date`, `time`, `cashier`, `register`, `table`, `order`, `qty`, `item`, `price`, `amount`, `subtotal`, `discount`, `tax`, `tip`, `total`, `paid`, `change`, `tendered`, `incl`, `taxId`, `payment`, `net`, `gross`, `rate`, `taxSummary`, `card`, `cash`, `wallet`, `giftCard`, `transfer`, `other`, `ref`, `decorative`. |
| `theme` | `thermal` (default), `cafe`, `luxe`, `brutal`, `diner`. |
| `paper` | `58mm`, `80mm` (default), `a5`, `a4`, `letter`. |

## Items

```json
{ "name": "Heirloom tomatoes", "qty": 1.35, "unit": "lb", "price": 4, "note": "optional", "discount": { "label": "Last of the crate", "percent": 10 }, "tax": "none" }
```

- `price` is the price of one unit. The line total is `qty x price`.
- `qty` defaults to 1 and can have 3 decimals. Add `unit` for goods sold by weight.
- `discount` takes exactly one of `percent` or `amount`.
- `tax` picks taxes by `id`: `"vat6"`, `["vat6", "levy"]`, or `"none"`. Without it, every tax applies.

## Payments

```json
{ "method": "card", "brand": "Visa", "last4": "0000", "reference": "AUTH 118820" }
{ "method": "cash", "tendered": 40 }
{ "method": "gift-card", "label": "Gift card", "amount": 20 }
```

- `method`: `card`, `cash`, `wallet`, `gift-card`, `transfer`, `other`.
- A card needs `last4`: exactly four digits, as text. The receipt shows `•••• 0000`. A full card number is an error.
- `amount` may be left out on one payment. It takes what the others leave.
- For cash, `tendered` is the cash handed over. The engine works out the change.

## How the engine counts

1. Each line is `qty x price`, less its own discount.
2. Order discounts come off the subtotal and are shared across the lines in proportion to their value, so tax follows the discount.
3. Included tax is the part of the price that is tax (`price x rate / (100 + rate)`). Added tax is `price x rate / 100`, put on top.
4. A tip percentage is taken from the subtotal after discounts, before added tax. The tip is added after tax.
5. Total = subtotal - discounts + added tax + tip.
6. Payments must add up to the total. The engine reports any gap.

Money runs in whole minor units (pence, cents, fils), so results are exact.
