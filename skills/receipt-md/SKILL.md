---
name: receipt-md
description: Turn a sale into a print-ready receipt, as one HTML file for a 58 mm or 80 mm thermal roll, A5, A4 or US Letter. The engine computes tax, discounts, tip, change and totals, and rejects totals that do not add up. Use when the user wants a receipt, proof of payment, till slip, sales slip or payment record for a shop, cafe, market stall, salon or any sale.
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/receipt-md/
  repository: https://github.com/isatimur/receipt-md
---

# receipt-md

Turn what the user sold into one receipt: the business, the items, the tax, the payment, the totals. The output is one HTML file. The user opens it and prints it, or saves it as PDF.

This makes a receipt (proof of payment). For a request for payment, use invoice-md instead.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/receipt-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/receipt-md.mjs" help`. Keep the quotes. In a clone of the repository, `node cli/receipt-md.mjs` runs the same engine. Without a clone, `npx github:isatimur/receipt-md <command>` runs it too.

Below, `ENGINE` stands for the full path to `scripts/receipt-md.mjs`.

## Rules

- **Never invent facts.** Use only the names, prices, quantities, dates, card digits and tax rates the user gives. Ask for what is missing. Do not make up a receipt number or a tax rate.
- **Never write a full card number.** Ask for the last four digits only. The engine refuses anything longer.
- **Let the engine do the sums.** Do not add up totals yourself. If the user gives totals, put them in `totals` so the engine can check them.
- **The codes are decorative.** The barcode and QR-style code are pictures, not real symbologies. No scanner reads them. Say so if the user wants to scan the receipt.
- **Keep the user's files.** Do not overwrite or delete their notes or JSON.
- Write the receipt in the user's language. Built-in words exist for `en`, `pt`, `es`, `fr`, `de` and `ar`. For any other language, set `lang` and give the fixed words in `labels` (see [references/schema.md](references/schema.md)).

## Workflow

### 1. Collect the details

Ask once, in one message, for what you do not have yet:

- the business: name, and if they want it, address, phone, tax ID
- the sale: date, time, receipt number
- the items: name, quantity, price of one unit (and the unit, such as kg, for goods sold by weight)
- tax: the rate, and whether prices already include it (VAT) or the tax is added at the till (sales tax)
- discounts and tip, if any
- how it was paid: card (brand and last four digits), cash (how much was handed over), or other
- the currency, and the paper: `58mm`, `80mm` (default), `a5`, `a4` or `letter`

If the user says "no questions", take the defaults: theme `thermal`, paper `80mm`, no code. Say which defaults you took.

### 2. Write the JSON

Write `receipt.json` next to the user's notes. Every field is in [references/schema.md](references/schema.md). A small example:

```json
{
  "merchant": { "name": "Little Wren Coffee", "address": ["14 Example Lane", "Exampleton"] },
  "receipt": { "number": "000417", "date": "2026-03-14", "time": "09:41" },
  "currency": "GBP",
  "locale": "en-GB",
  "items": [
    { "name": "Flat white", "qty": 2, "price": 3.4 },
    { "name": "Almond croissant", "price": 3.6 }
  ],
  "taxes": [{ "label": "VAT", "rate": 20, "included": true }],
  "payments": [{ "method": "card", "brand": "Visa", "last4": "0000" }],
  "theme": "cafe",
  "paper": "80mm"
}
```

A payment without `amount` takes what the others leave. For cash, give `tendered` and the engine works out the change.

### 3. Validate

```bash
node "ENGINE" validate receipt.json
```

Fix every error and run it again. The check covers the shape and the maths: payments must cover the total, and any figure in `totals` must match. To see the figures the engine computes:

```bash
node "ENGINE" totals receipt.json
```

Read the warnings too.

### 4. Show the themes

Skip this step when the user named a theme. Otherwise render every theme side by side and ask the user to pick one. The themes are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview receipt.json --out receipt-previews.html
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows.

### 5. Render and open

```bash
node "ENGINE" render receipt.json --theme cafe --paper 80mm --out receipt.html
```

Open `receipt.html`. To print: margins "None", "Background graphics" on, scale 100%. Thermal rolls set their own page height.

`node "ENGINE" pdf receipt.html --out receipt.pdf` writes a PDF when Playwright is installed. If it is not, the command says so; tell the user to print from the browser instead.

## Report back

Tell the user the output path, the theme and the paper, the computed total, and any warnings. Keep it short.

## Troubleshooting

- **"the payments add up to ... but the total is ...".** A payment amount is wrong, or an item, tax or tip is missing. Run `totals` and compare.
- **"has more decimals than GBP allows".** A price has too many decimals for that currency. JPY has none, KWD has three.
- **Text looks small on A5.** Many items shrink the text to fit one page. Use A4 or a thermal roll.
- **Fonts look plain offline.** Themes load Google Fonts. Without a network they fall back to local fonts. `--no-webfonts` skips the font link on purpose.
- **An extra blank page prints.** Set margins to "None" and scale to 100%.

## Related skills

When the job grows past receipt-md, suggest the skill that picks it up. These install from the same Artifacts marketplace (`/plugin marketplace add isatimur/artifacts-timurisa`); see https://artifacts.timurisa.com/skill/receipt-md.

- `invoice-md`, when the sale starts as an invoice or quote: `/plugin install invoice-md@artifacts`
- `shipping-md`, when the order also needs a packing slip: `/plugin install shipping-md@artifacts`
- `voucher-md`, when the sale is a gift voucher: `/plugin install voucher-md@artifacts`
