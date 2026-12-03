// Luxe: a boutique receipt. Cormorant Garamond in small caps and italics,
// bone-white paper, black ink, gold hairlines and a double frame.

const GOLD = '#9b7a35';

export default {
  id: 'luxe',
  label: 'Boutique luxe',
  mood: 'A boutique card: Cormorant serif, letterspaced small caps, gold hairlines.',
  fonts: ['Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500', 'Noto+Naskh+Arabic:wght@400;600', 'Noto+Serif+JP:wght@400;600'],
  css: `
.theme-luxe{--ink:#16130e;--paper:#f8f7f3;--muted:#6b6454;font-family:"Cormorant Garamond","Noto Naskh Arabic","Noto Serif JP","Iowan Old Style",Georgia,serif;font-weight:500;line-height:1.3}
.theme-luxe::before{content:"";position:absolute;inset:2.1mm;border:.07em solid ${GOLD};pointer-events:none}
.theme-luxe::after{content:"";position:absolute;inset:3.1mm;border:.03em solid ${GOLD};pointer-events:none}
.theme-luxe .rc-body{padding-block:calc(var(--pad) + 2mm);padding-inline:calc(var(--pad) + 1.5mm);font-size:1.14em}
.theme-luxe .rc-name{font-weight:500;font-size:1.65em;letter-spacing:.2em;text-transform:uppercase;line-height:1.12}
.theme-luxe .rc-name::after{content:"";display:block;width:.55em;height:.55em;margin:.55em auto .1em;border:.05em solid ${GOLD};transform:rotate(45deg) scale(.7)}
.theme-luxe .rc-tagline{font-style:italic;color:var(--muted);font-size:1.05em}
.theme-luxe .rc-addr,.theme-luxe .rc-contact{margin-top:.3em;font-size:.94em;color:var(--muted);letter-spacing:.04em}
.theme-luxe .rc-id{padding-top:.2em}
.theme-luxe .rc-title{font-size:1.1em;padding-bottom:.35em;border-bottom:.05em solid ${GOLD};margin-bottom:.45em}
.theme-luxe .rc-kind{font-style:italic;font-size:1.15em}
.theme-luxe .rc-no{font-variant-caps:all-small-caps;letter-spacing:.14em}
.theme-luxe .rc-meta{font-size:.98em}
.theme-luxe .rc-meta dt{font-variant-caps:all-small-caps;letter-spacing:.14em;color:var(--muted)}
.theme-luxe .rc-th{font-variant-caps:all-small-caps;letter-spacing:.16em;color:var(--muted);padding-bottom:.35em;border-bottom:.05em solid ${GOLD}}
.theme-luxe .rc-line{padding:.34em 0}
.theme-luxe .rc-line .q{font-style:italic;color:${GOLD};font-weight:600}
.theme-luxe .rc-line .d b{font-weight:600;font-size:1.04em;letter-spacing:.015em}
.theme-luxe .rc-line .nt{font-style:italic;color:var(--muted)}
.theme-luxe .rc-line .s{font-style:italic;color:var(--muted)}
.theme-luxe .rc-line .s::before{content:"× "}
.theme-luxe .rc-line .x{font-style:italic;color:${GOLD}}
.theme-luxe .rc-items{border-bottom:.05em solid ${GOLD};padding-bottom:.45em}
.theme-luxe .row>:first-child{font-variant-caps:all-small-caps;letter-spacing:.14em}
.theme-luxe .row.disc>:first-child{font-style:italic;font-variant-caps:normal;letter-spacing:.03em;color:${GOLD}}
.theme-luxe .row.total{margin-top:.55em;padding-top:.5em;border-top:.34em double ${GOLD};align-items:baseline}
.theme-luxe .row.total>:first-child{font-style:italic;font-variant-caps:normal;letter-spacing:.02em;font-size:1.3em}
.theme-luxe .row.total>:last-child{font-size:1.75em;font-weight:600;letter-spacing:.01em}
.theme-luxe .rc-incl{color:var(--muted);font-style:italic}
.theme-luxe .rc-incl .row>:first-child{font-variant-caps:normal;letter-spacing:.02em}
.theme-luxe .row.method>:first-child{font-variant-caps:normal;letter-spacing:.03em;font-style:italic;font-size:1.05em}
.theme-luxe .row.method .pm{font-style:normal;letter-spacing:.06em}
.theme-luxe .row.change{color:${GOLD};font-weight:600}
.theme-luxe .rc-pay{padding-top:.5em;border-top:.05em solid ${GOLD}}
.theme-luxe .rc-h{font-variant-caps:all-small-caps;letter-spacing:.18em;color:var(--muted);margin-bottom:.2em}
.theme-luxe .rc-taxes th{font-variant-caps:all-small-caps;letter-spacing:.12em;font-weight:500;color:var(--muted);border-bottom:.05em solid ${GOLD}}
.theme-luxe .rc-foot{font-style:italic}
.theme-luxe .rc-foot .thanks{font-style:normal;font-variant-caps:all-small-caps;letter-spacing:.24em;color:${GOLD};font-size:1.1em;font-weight:600}
.theme-luxe .rc-end{gap:.8em}
.theme-luxe .rc-code{color:var(--ink);opacity:.9}
.theme-luxe .rc-code figcaption{color:var(--muted);letter-spacing:.2em}
.theme-luxe.is-wide .rc-name{font-size:2.2em}
.theme-luxe.is-wide .rc-name::after{margin-inline:0}
.theme-luxe.is-wide .rc-title{justify-content:flex-end;gap:1.4em}
.theme-luxe.is-wide .rc-pay{border-top:0;padding-top:0}
`,
};
