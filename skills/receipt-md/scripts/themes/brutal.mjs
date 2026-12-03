// Brutal: black and white, all mono, thick borders, a hazard stripe, an inverted total.

export default {
  id: 'brutal',
  label: 'Brutalist mono',
  mood: 'Black on white, Space Mono, heavy boxes and an inverted total. No decoration, all structure.',
  fonts: ['Space+Mono:ital,wght@0,400;0,700;1,400', 'Noto+Sans+Arabic:wght@400;700', 'Noto+Sans+JP:wght@400;700'],
  css: `
.theme-brutal{--ink:#000;--paper:#fff;--muted:#3a3a3a;font-family:"Space Mono","Noto Sans Arabic","Noto Sans JP",ui-monospace,Menlo,monospace;border:.26em solid #000;line-height:1.3}
.theme-brutal.is-thermal{-webkit-mask:none;mask:none;border-width:.3em}
.theme-brutal .rc-body{padding:calc(var(--pad) - .5mm)}
.theme-brutal.is-thermal .rc-body{padding-block:calc(var(--pad) - .5mm)}
.theme-brutal .rc-top::before{content:"";display:block;height:1em;border:.16em solid #000;background:repeating-linear-gradient(-45deg,#000 0 .5em,#fff .5em 1em)}
.theme-brutal.is-wide .rc-top::before{grid-column:1/-1}
.theme-brutal .rc-head{text-align:start}
.theme-brutal .rc-name{display:inline-block;background:#000;color:#fff;padding:.28em .4em .22em;font-size:1.85em;line-height:.98;font-weight:700;text-transform:uppercase;letter-spacing:-.03em}
.theme-brutal .rc-tagline{margin-top:.5em;font-weight:700;text-transform:uppercase;font-size:.88em}
.theme-brutal .rc-addr,.theme-brutal .rc-contact{margin-top:.4em;font-size:.86em}
.theme-brutal .rc-id{border:.16em solid #000}
.theme-brutal .rc-title{background:#000;color:#fff;padding:.3em .5em;text-transform:uppercase;font-weight:700;letter-spacing:.06em}
.theme-brutal .rc-meta div{padding:.2em .5em;border-top:.08em solid #000;font-size:.88em}
.theme-brutal .rc-meta div:first-child{border-top:0}
.theme-brutal .rc-meta dt{text-transform:uppercase;font-weight:700}
.theme-brutal .rc-items{border:.16em solid #000}
.theme-brutal .rc-th{background:#000;color:#fff;text-transform:uppercase;font-weight:700;font-size:.85em;padding:.3em .5em;column-gap:.7em}
.theme-brutal .rc-line{padding:.4em .5em;border-top:.1em solid #000}
.theme-brutal .rc-items ul li:first-child{border-top:0}
.theme-brutal .rc-line .q{font-weight:700}
.theme-brutal .rc-line .d b{font-weight:700;text-transform:uppercase;letter-spacing:-.01em}
.theme-brutal .rc-line .a{font-weight:700}
.theme-brutal .rc-line .s::before{content:"> "}
.theme-brutal .rc-line .x{font-weight:700}
.theme-brutal .rc-line .x::before{content:"- ";position:absolute}
.theme-brutal .rc-sums{border:.16em solid #000}
.theme-brutal .row{padding:.28em .5em;border-top:.1em solid #000}
.theme-brutal .rc-sums .row:first-child{border-top:0}
.theme-brutal .row>:first-child{text-transform:uppercase;font-weight:700}
.theme-brutal .row.total{background:#000;color:#fff;font-size:1.45em;padding:.3em .45em;letter-spacing:-.02em}
.theme-brutal .rc-incl{border:.1em dashed #000;padding:.2em 0;opacity:1}
.theme-brutal .rc-pay{border:.16em solid #000;gap:0}
.theme-brutal .rc-pay .row:first-of-type{border-top:0}
.theme-brutal .rc-h{background:#000;color:#fff;text-transform:uppercase;font-weight:700;padding:.3em .5em}
.theme-brutal .row.change>:last-child{background:#000;color:#fff;padding:0 .35em}
.theme-brutal .row.method .pm{font-weight:400}
.theme-brutal .rc-taxes{border:.16em solid #000}
.theme-brutal .rc-taxes .rc-h{margin:0}
.theme-brutal .rc-taxes th{text-transform:uppercase;border-bottom:.1em solid #000}
.theme-brutal .rc-foot{text-align:start;border:.1em dashed #000;padding:.6em .7em}
.theme-brutal .rc-foot .returns,.theme-brutal .rc-foot .note{font-size:.82em}
.theme-brutal .rc-foot .thanks{font-weight:700;text-transform:uppercase;font-size:1.1em;letter-spacing:-.01em}
.theme-brutal .rc-code{align-items:flex-start}
.theme-brutal.is-thermal .rc-code{align-items:center}
.theme-brutal .rc-code figcaption{font-weight:700}
.theme-brutal.is-wide .rc-name{font-size:2.8em}
.theme-brutal.is-wide .rc-title{justify-content:space-between}
`,
};
