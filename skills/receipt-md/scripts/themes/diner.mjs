// Diner: a guest check from a roadside diner. Pale mint stock, red print,
// navy pen. Pacifico script for the name, Special Elite typewriter for the rest,
// and a red-and-white checker band top and bottom.

const RED = '#c8102e';
const NAVY = '#1c2a4d';

export default {
  id: 'diner',
  label: 'Retro diner',
  mood: 'A diner guest check: mint stock, red script, navy typewriter, checker bands.',
  fonts: ['Pacifico', 'Special+Elite', 'Noto+Sans+Arabic:wght@400;700', 'Noto+Sans+JP:wght@400;700'],
  css: `
.theme-diner{--ink:${NAVY};--paper:#e3f0e8;--muted:#4a5878;--red:${RED};font-family:"Special Elite","Noto Sans Arabic","Noto Sans JP","Courier New",monospace;line-height:1.36}
.theme-diner::before,.theme-diner::after{content:"";position:absolute;inset-inline:0;height:1.4em;background:repeating-conic-gradient(${RED} 0 25%,#fff 0 50%) 0 0/1.4em 1.4em;pointer-events:none}
.theme-diner::before{top:0}
.theme-diner::after{bottom:0}
.theme-diner .rc-body{padding-block:calc(var(--pad) + 1.9em)}
.theme-diner .rc-name{font-family:"Pacifico","Noto Sans Arabic",cursive;font-weight:400;font-size:2em;line-height:1.3;color:${RED};text-shadow:.05em .05em 0 #fff;letter-spacing:.01em}
.theme-diner .rc-tagline{margin-top:.3em;color:${RED};text-transform:uppercase;letter-spacing:.14em;font-size:.82em}
.theme-diner .rc-addr,.theme-diner .rc-contact{margin-top:.35em;font-size:.86em}
.theme-diner .rc-id{border-top:.14em solid ${RED};border-bottom:.14em solid ${RED};padding:.5em 0}
.theme-diner .rc-title{color:${RED};text-transform:uppercase;letter-spacing:.16em;font-size:1.1em;margin-bottom:.35em}
.theme-diner .rc-meta{font-size:.9em}
.theme-diner .rc-meta dt{color:${RED};text-transform:uppercase;letter-spacing:.08em}
.theme-diner .rc-th{color:${RED};text-transform:uppercase;letter-spacing:.1em;font-size:.82em;padding-bottom:.25em;border-bottom:.14em solid ${RED}}
.theme-diner .rc-line{padding:.3em 0;border-bottom:.07em solid rgba(200,16,46,.45)}
.theme-diner .rc-line .q{color:${RED};font-weight:400}
.theme-diner .rc-line .d b{font-weight:400;text-transform:uppercase;letter-spacing:.02em}
.theme-diner .rc-line .nt{font-style:normal;color:var(--muted)}
.theme-diner .rc-line .s{color:var(--muted)}
.theme-diner .rc-line .s::before{content:"@ "}
.theme-diner .rc-line .x{color:${RED}}
.theme-diner .rc-sums{padding-top:.2em}
.theme-diner .row>:first-child{text-transform:uppercase;letter-spacing:.06em}
.theme-diner .row.total{margin-top:.55em;padding:.28em .6em;border:.14em solid ${RED};font-size:1.45em;line-height:1.15;color:${RED};background:rgba(255,255,255,.55);box-shadow:.16em .16em 0 ${RED}}
.theme-diner .rc-incl{color:var(--muted)}
.theme-diner .rc-pay{border-top:.14em solid ${RED};padding-top:.55em}
.theme-diner .row.method{color:${RED}}
.theme-diner .row.method .pm{color:${NAVY}}
.theme-diner .row.change{font-size:1.15em}
.theme-diner .rc-h{color:${RED};text-transform:uppercase;letter-spacing:.14em;font-size:.82em}
.theme-diner .rc-taxes th{font-weight:400;text-transform:uppercase;color:${RED};border-bottom:.1em solid ${RED}}
.theme-diner .rc-foot .thanks{font-family:"Pacifico","Noto Sans Arabic",cursive;font-size:1.35em;color:${RED};line-height:1.2}
.theme-diner .rc-foot .returns,.theme-diner .rc-foot .note{color:var(--muted)}
.theme-diner .rc-code{color:${NAVY}}
.theme-diner .rc-code figcaption{color:var(--muted)}
.theme-diner.is-wide .rc-name{font-size:3em}
.theme-diner.is-wide .rc-id{border-top:0;padding-top:0}
.theme-diner.is-wide .rc-title{justify-content:flex-end;gap:1.4em}
`,
};
