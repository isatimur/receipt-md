# receipt-md

[![CI](https://github.com/isatimur/receipt-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/receipt-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/receipt-md)](https://github.com/isatimur/receipt-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-111316)](https://isatimur.github.io/receipt-md/)

Turn a short JSON file into beautiful receipts, from thermal slips to A4 records.

![A cafe receipt on a chalkboard, a retro diner check and a boutique salon receipt in Arabic](site/og.png)

receipt-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. It makes receipts: proof of payment. For requests for payment, see [invoice-md](https://github.com/isatimur/invoice-md). Website: https://isatimur.github.io/receipt-md/

## What it does

- Renders one print-ready HTML page for a 58 mm or 80 mm thermal roll, A5, A4 or US Letter.
- Counts everything: line items, tax (inside the price or on top), discounts, tip, cash change, split payments.
- Checks the maths. `validate` fails when payments do not cover the total, or when a total you gave does not match.
- Shows cards as `•••• 0000` and refuses a full card number.
- Handles any currency and locale, and right-to-left text.
- Escapes all user text. Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

The barcode and QR-style code are decorative pictures. No scanner reads them.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/receipt-md
/plugin install receipt-md@receipt-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/receipt-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/receipt-md render sale.json --out sale.html
```

## Ask your agent

> Make a receipt for two flat whites, a croissant and a cold brew. Visa card, ten percent tip. 80 mm.

The skill will:

1. Ask for the details it does not have yet.
2. Write a small JSON file.
3. Validate it. The engine computes the totals and rejects any that do not add up.
4. Show the receipt in every theme, so you can pick one.
5. Render the page and open it for you to print.

The skill never invents prices, dates or card digits.

## Themes

| | | |
| --- | --- | --- |
| ![Thermal theme](site/shots/hardware-store.png) **thermal**: the classic till slip | ![Cafe theme](site/shots/cafe-corner.png) **cafe**: a chalkboard by the till | ![Luxe theme](site/shots/hair-salon.png) **luxe**: a boutique card |
| ![Brutal theme](site/shots/bookshop.png) **brutal**: black boxes, inverted total | ![Diner theme](site/shots/market-stall.png) **diner**: a roadside guest check | |

More in [skills/receipt-md/references/themes.md](skills/receipt-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/receipt-md.mjs <command>`.

```text
receipt-md validate <receipt.json>
receipt-md totals   <receipt.json>            # print the figures the engine computes
receipt-md render   <receipt.json> [--theme thermal|cafe|luxe|brutal|diner] [--paper 58mm|80mm|a5|a4|letter] [--out receipt.html]
receipt-md preview  <receipt.json> [--themes a,b,c] [--out previews.html]
receipt-md pdf      <receipt.html> [--out receipt.pdf]    # only when Playwright is installed
receipt-md themes
```

The input format is in [skills/receipt-md/references/schema.md](skills/receipt-md/references/schema.md) and [schema/receipt-md.schema.json](schema/receipt-md.schema.json). The five examples in [examples/](examples/) are fictional: a cafe, a bookshop, a market stall, a hair salon and a hardware store.

## Develop

```bash
npm test             # engine, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints on one page (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
