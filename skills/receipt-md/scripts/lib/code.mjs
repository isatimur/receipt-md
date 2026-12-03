// Decorative codes drawn as pure SVG. They look like a barcode or a QR code,
// but they are NOT real symbologies: no scanner reads them. The pattern comes
// from the text, so the same value always draws the same picture.

/** A small seeded random number generator (mulberry32) fed by an FNV-1a hash. */
export function seeded(text) {
  let h = 0x811c9dc5;
  for (const ch of String(text)) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  let a = h;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Bars: a guard, then random bar and gap widths of 1 to 4 modules, then a guard. */
export function barsSvg(value, title) {
  const r = seeded(`bars:${value}`);
  const widths = [1, 1, 1, 2, 2, 3, 4];
  const runs = [1, 1, 1];
  let total = 3;
  while (total < 92) {
    const w = widths[Math.floor(r() * widths.length)];
    runs.push(w);
    total += w;
  }
  // Runs alternate bar, gap, bar, ... Close on a gap, then add the end guard: bar, gap, bar.
  if (runs.length % 2 === 1) runs.push(1);
  runs.push(1, 1, 1);
  let x = 0;
  let d = '';
  runs.forEach((w, i) => {
    if (i % 2 === 0) d += `M${x} 0h${w}v40h-${w}z`;
    x += w;
  });
  return `<svg class="rc-code-svg" role="img" aria-label="${title}" viewBox="0 0 ${x} 40" preserveAspectRatio="none" shape-rendering="crispEdges"><path d="${d}" fill="currentColor"/></svg>`;
}

/** A QR-like square: three finder marks, timing lines and random cells. */
export function qrSvg(value, title) {
  const n = 25;
  const r = seeded(`qr:${value}`);
  const grid = Array.from({ length: n }, () => new Array(n).fill(0));
  const reserved = Array.from({ length: n }, () => new Array(n).fill(false));
  const finder = (ox, oy) => {
    for (let y = -1; y <= 7; y++) {
      for (let x = -1; x <= 7; x++) {
        const gx = ox + x;
        const gy = oy + y;
        if (gx < 0 || gy < 0 || gx >= n || gy >= n) continue;
        reserved[gy][gx] = true;
        const edge = x === 0 || x === 6 || y === 0 || y === 6;
        const core = x >= 2 && x <= 4 && y >= 2 && y <= 4;
        grid[gy][gx] = x >= 0 && x <= 6 && y >= 0 && y <= 6 && (edge || core) ? 1 : 0;
      }
    }
  };
  finder(0, 0);
  finder(n - 7, 0);
  finder(0, n - 7);
  for (let i = 8; i < n - 8; i++) {
    grid[6][i] = grid[i][6] = i % 2 === 0 ? 1 : 0;
    reserved[6][i] = reserved[i][6] = true;
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!reserved[y][x]) grid[y][x] = r() < 0.48 ? 1 : 0;
  let d = '';
  for (let y = 0; y < n; y++) {
    let x = 0;
    while (x < n) {
      if (!grid[y][x]) {
        x++;
        continue;
      }
      let w = 0;
      while (x + w < n && grid[y][x + w]) w++;
      d += `M${x} ${y}h${w}v1h-${w}z`;
      x += w;
    }
  }
  return `<svg class="rc-code-svg rc-qr" role="img" aria-label="${title}" viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges"><path d="${d}" fill="currentColor"/></svg>`;
}

/** The SVG for a code block. `title` is already escaped. */
export function codeSvg(code, title) {
  return code.type === 'qr' ? qrSvg(code.value, title) : barsSvg(code.value, title);
}
