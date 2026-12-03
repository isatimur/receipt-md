// Thermal: the classic till slip. IBM Plex Mono on cool grey-white paper,
// dashed rules, a heavy total with a double line above it.

export default {
  id: 'thermal',
  label: 'Classic thermal',
  mood: 'The till slip everyone knows: monospace, dashed rules, a loud total.',
  fonts: ['IBM+Plex+Mono:wght@400;500;700', 'Noto+Sans+Arabic:wght@400;700', 'Noto+Sans+JP:wght@400;700'],
  css: `
.theme-thermal{--ink:#1d2024;--paper:#f3f4f0;--muted:#5a5f66;font-family:"IBM Plex Mono","Noto Sans Arabic","Noto Sans JP",ui-monospace,Menlo,monospace}
.theme-thermal .rc-name{font-size:1.32em;font-weight:700;text-transform:uppercase;letter-spacing:.06em;line-height:1.15}
.theme-thermal .rc-tagline{margin-top:.2em;font-size:.9em}
.theme-thermal .rc-addr{margin-top:.55em;font-size:.88em;color:var(--muted)}
.theme-thermal .rc-contact{margin-top:.4em;font-size:.88em;color:var(--muted)}
.theme-thermal .rc-id{border-top:.09em dashed var(--ink);padding-top:.7em}
.theme-thermal .rc-title{text-transform:uppercase;letter-spacing:.14em;font-weight:700;margin-bottom:.4em}
.theme-thermal .rc-meta{font-size:.9em}
.theme-thermal .rc-meta dt{color:var(--muted)}
.theme-thermal .rc-items{border-top:.09em dashed var(--ink);border-bottom:.09em dashed var(--ink);padding:.55em 0}
.theme-thermal .rc-th{text-transform:uppercase;letter-spacing:.08em;font-size:.82em;color:var(--muted);padding-bottom:.4em;margin-bottom:.3em;border-bottom:.09em dashed var(--muted)}
.theme-thermal .rc-line{padding:.22em 0}
.theme-thermal .rc-line .d b{font-weight:500}
.theme-thermal .rc-line .s::before{content:"@ "}
.theme-thermal .rc-line .nt{font-style:normal;color:var(--muted)}
.theme-thermal .rc-line .x{color:var(--muted)}
.theme-thermal .row.total{margin-top:.5em;padding-top:.6em;border-top:.34em double var(--ink);font-size:1.5em;font-weight:700;text-transform:uppercase;letter-spacing:.04em}
.theme-thermal .row.method{font-weight:700;text-transform:uppercase;letter-spacing:.04em}
.theme-thermal .row.given,.theme-thermal .row.ref{color:var(--muted)}
.theme-thermal .row.change{font-weight:700}
.theme-thermal .rc-pay{border-top:.09em dashed var(--ink);padding-top:.6em}
.theme-thermal .rc-h{text-transform:uppercase;letter-spacing:.14em;font-size:.82em;color:var(--muted);margin-bottom:.3em}
.theme-thermal .rc-taxes{font-size:.9em}
.theme-thermal .rc-taxes th{text-transform:uppercase;letter-spacing:.06em;font-weight:500;color:var(--muted);border-bottom:.09em dashed var(--muted)}
.theme-thermal .rc-end{border-top:.09em dashed var(--ink);padding-top:.9em}
.theme-thermal .rc-foot{color:var(--ink)}
.theme-thermal .rc-foot .thanks{text-transform:uppercase;letter-spacing:.14em;font-weight:700}
.theme-thermal .rc-code figcaption{color:var(--muted)}
.theme-thermal.is-wide .rc-name{font-size:1.9em}
.theme-thermal.is-wide .rc-id{border-top:0;padding-top:0}
.theme-thermal.is-wide .rc-title{justify-content:flex-end;gap:1.5em}
.theme-thermal.is-wide .rc-top{border-bottom:.09em dashed var(--ink);padding-bottom:1.1em}
.theme-thermal.is-wide .rc-pay,.theme-thermal.is-wide .rc-end{border-top:0;padding-top:0}
.theme-thermal.is-wide .rc-end{border-top:.09em dashed var(--ink);padding-top:1.1em}
`,
};
