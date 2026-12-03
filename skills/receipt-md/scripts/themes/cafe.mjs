// Cafe: the chalkboard by the till. Warm charcoal, chalk white, chalk yellow.
// Hand-lettered display type, dotted leaders, a wobbly chalk frame.

const CHALK = '#f3eee3';
const YELLOW = '#f4cf7a';
const CORAL = '#f2a58f';
const MINT = '#b6dcc6';

export default {
  id: 'cafe',
  label: 'Cafe chalkboard',
  mood: 'A chalkboard by the till: warm charcoal, hand-lettered type, a yellow circled total.',
  fonts: ['Caveat+Brush', 'Kalam:wght@300;400;700', 'Noto+Sans+Arabic:wght@400;700', 'Noto+Sans+JP:wght@400;700'],
  css: `
.theme-cafe{--ink:${CHALK};--paper:#2a2623;--muted:rgba(243,238,227,.68);font-family:"Kalam","Noto Sans Arabic","Noto Sans JP","Segoe Print",cursive;
  background-image:radial-gradient(120% 60% at 15% 0%,rgba(255,255,255,.075),transparent 62%),radial-gradient(90% 50% at 95% 100%,rgba(255,255,255,.06),transparent 62%),radial-gradient(60% 40% at 50% 55%,rgba(255,255,255,.025),transparent 70%)}
.theme-cafe::before{content:"";position:absolute;inset:1.7mm;border:.13em solid rgba(243,238,227,.5);border-radius:.55em .35em .6em .4em/.4em .6em .35em .55em;pointer-events:none}
.theme-cafe .rc-body{padding-block:calc(var(--pad) + 1.2mm)}
.theme-cafe .rc-name{font-family:"Caveat Brush","Kalam",cursive;font-weight:400;font-size:2.35em;line-height:1;color:${YELLOW};letter-spacing:.01em;text-decoration:underline wavy ${CORAL};text-decoration-thickness:.05em;text-underline-offset:.16em}
.theme-cafe .rc-tagline{margin-top:.5em;font-size:1.05em;color:${MINT};font-weight:300}
.theme-cafe .rc-addr,.theme-cafe .rc-contact{margin-top:.35em;font-size:.88em;color:var(--muted);font-weight:300}
.theme-cafe .rc-title{font-family:"Caveat Brush","Kalam",cursive;font-size:1.45em;color:${CORAL};line-height:1;padding-bottom:.25em;border-bottom:.1em dashed rgba(243,238,227,.45);margin-bottom:.4em}
.theme-cafe .rc-meta{font-size:.92em}
.theme-cafe .rc-meta dt{color:var(--muted)}
.theme-cafe .rc-th{font-family:"Caveat Brush","Kalam",cursive;color:${MINT};font-size:1.1em;padding-bottom:.2em;border-bottom:.1em solid rgba(243,238,227,.55)}
.theme-cafe .rc-line{padding:.34em 0;border-bottom:.08em dotted rgba(243,238,227,.34)}
.theme-cafe .rc-line:last-child{border-bottom:0}
.theme-cafe .rc-line .q{color:${YELLOW};font-weight:700}
.theme-cafe .rc-line .d b{font-weight:700;font-size:1.06em}
.theme-cafe .rc-line .nt{font-style:normal;color:${MINT};font-weight:300}
.theme-cafe .rc-line .s{color:var(--muted)}
.theme-cafe .rc-line .s::before{content:"@ "}
.theme-cafe .rc-line .x{color:${CORAL}}
.theme-cafe .row>:first-child{display:flex;flex:1;gap:.4em;align-items:baseline}
.theme-cafe .row>:first-child::after{content:"";flex:1;border-bottom:.09em dotted rgba(243,238,227,.45);transform:translateY(-.25em)}
.theme-cafe .row.disc{color:${CORAL}}
.theme-cafe .row.total{margin-top:.7em;padding:.1em .15em;font-family:"Caveat Brush","Kalam",cursive;font-size:2.05em;line-height:1.1;color:${YELLOW}}
.theme-cafe .row.total>:first-child::after{display:none}
.theme-cafe .row.total>:first-child{flex:none}
.theme-cafe .rc-sums{position:relative}
.theme-cafe .row.total{border:.07em solid ${YELLOW};border-radius:.55em .4em .6em .35em/.4em .6em .35em .55em;padding:.12em .5em}
.theme-cafe .rc-incl{color:var(--muted)}
.theme-cafe .row.method{color:${MINT};font-weight:700}
.theme-cafe .row.method .pm{color:var(--ink);font-weight:400}
.theme-cafe .row.change{color:${YELLOW};font-weight:700}
.theme-cafe .rc-h{font-family:"Caveat Brush","Kalam",cursive;font-size:1.3em;color:${CORAL};line-height:1.1}
.theme-cafe .rc-taxes th{font-weight:400;color:${MINT};border-bottom:.08em dotted rgba(243,238,227,.45)}
.theme-cafe .rc-foot .returns,.theme-cafe .rc-foot .note{color:var(--muted);font-weight:300}
.theme-cafe .rc-foot .thanks{font-family:"Caveat Brush","Kalam",cursive;font-size:1.55em;line-height:1.1;color:${CORAL}}
.theme-cafe .rc-code{color:${CHALK};opacity:.92}
.theme-cafe .rc-code figcaption{color:var(--muted)}
.theme-cafe.is-wide .rc-name{font-size:3em}
.theme-cafe.is-wide .rc-title{justify-content:flex-end;gap:1.2em}
`,
};
