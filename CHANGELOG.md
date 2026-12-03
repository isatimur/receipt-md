# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-02

First release.

### Added

- Agent skill `receipt-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing details, writes a JSON file, validates it, shows theme previews and renders the receipt.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `totals`, `render`, `preview`, `pdf` and `themes`.
- Print-ready HTML for 58 mm and 80 mm thermal rolls (height follows the content), A5, A4 and US Letter.
- The engine computes line totals, included and added tax, item and order discounts, tip, cash change and split payments. `validate` fails when payments do not cover the total or a given total does not match.
- Cards show only the last four digits; a full card number is an error.
- Any ISO currency and locale. Built-in words in English, Portuguese, Spanish, French, German and Arabic, plus `labels` to translate the rest.
- Five themes: `thermal`, `cafe`, `luxe`, `brutal` and `diner`.
- Decorative barcode and QR-style codes in pure SVG. They are not scannable.
- Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Five fictional examples: a cafe, a bookshop, a market stall, a hair salon and a hardware store.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/receipt-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/receipt-md/releases/tag/v0.1.0
