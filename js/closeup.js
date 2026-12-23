// Tools for the close-ups. A close-up is a function (q, w, mode) => SVG for the whole stage:
// q is how far the part has turned (radians), w holds the labels in the current language.
const CLOSE = {};
{
  const TAU = Math.PI * 2;
  const at = (x, y, r, a) => [x + r * Math.cos(a), y + r * Math.sin(a)];
  const pt = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  const deg = (a) => ((a * 180) / Math.PI).toFixed(2);
  /** Swings gently between 0 and 1. */
  const swing = (q) => (1 - Math.cos(q)) / 2;

  const defs = `<defs>
    <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#c3ccdf"/><stop offset="1" stop-color="#7f8baa"/></linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe89a"/><stop offset=".5" stop-color="#ffc83a"/><stop offset="1" stop-color="#d18a10"/></linearGradient>
    <linearGradient id="grip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a7391"/><stop offset=".4" stop-color="#333b5c"/><stop offset="1" stop-color="#151a30"/></linearGradient>
    <linearGradient id="red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9a7d"/><stop offset=".5" stop-color="#ff5a36"/><stop offset="1" stop-color="#c33a1b"/></linearGradient>
    <linearGradient id="rod" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a95b2"/><stop offset=".3" stop-color="#ffffff"/><stop offset=".6" stop-color="#c3ccdf"/><stop offset="1" stop-color="#6f7a99"/></linearGradient>
    <radialGradient id="glow"><stop offset="0" stop-color="#ffb347" stop-opacity=".95"/><stop offset="1" stop-color="#ff5a36" stop-opacity="0"/></radialGradient></defs>`;
  const stage = (inner) => `${defs}<rect x="-900" y="-900" width="2200" height="2200" fill="#17306b"/><circle cx="200" cy="105" r="190" fill="#1f3f88"/>${inner}`;
  /** A label at (x, y) with a line to the thing at (tx, ty). sub: a second, lighter line of text. */
  const label = (text, x, y, tx, ty, anchor = 'middle', sub = '') => {
    if (!text) return '';
    const up = ty > y, sx = anchor === 'middle' ? x : anchor === 'start' ? x + 14 : x - 14;
    return `<path d="M${sx} ${up ? y + (sub ? 21 : 5) : y - 14}L${tx} ${ty}" stroke="#fff" stroke-width="1.6"/><circle cx="${tx}" cy="${ty}" r="3.2" fill="#fff" stroke="#17306b" stroke-width="1.2"/><text class="tag" x="${x}" y="${y}" text-anchor="${anchor}">${text}</text>${sub && `<text class="tag soft" x="${x}" y="${y + 16}" text-anchor="${anchor}">${sub}</text>`}`;
  };

  const hub = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#steel)" stroke="${INK}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="#333b5c" stroke="${INK}" stroke-width="1.5"/>`;

  /** Grey line under a label: soft(text, x, y). */
  const soft = (text, x, y) => `<text class="tag soft" x="${x}" y="${y}" text-anchor="middle">${text}</text>`;
  /** An arrow that shows a push. len can shrink and grow. */
  const arrow = (x, y, a, len) => `<g transform="translate(${x} ${y}) rotate(${deg(a)})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M0 0H${len}M${len - 9} -8L${len} 0L${len - 9} 8" stroke="${INK}" stroke-width="10"/><path d="M0 0H${len}M${len - 9} -8L${len} 0L${len - 9} 8" stroke="#ff8a5c" stroke-width="5.5"/></g>`;

  /** A gear with real teeth: n teeth of size m, a red spoke shows how it turns. */
  function gearwheel(x, y, n, m, rot, fill) {
    const R = (n * m) / 2, st = TAU / n;
    let d = '';
    for (let i = 0; i < n; i++) { const a = rot + i * st; d += [[R - m * 1.15, -0.27], [R, -0.235], [R + m * 0.9, -0.12], [R + m * 0.9, 0.12], [R, 0.235], [R - m * 1.15, 0.27]].map(([r, k], j) => `${i || j ? 'L' : 'M'}${pt(at(x, y, r, a + k * st))}`).join(''); }
    return `<path d="${d}Z" transform="translate(0 3)" fill="#0b1a40" opacity=".55"/><path d="${d}Z" fill="${fill}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="${(R * 0.72).toFixed(1)}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><path d="M${x} ${y}L${pt(at(x, y, R * 0.72, rot))}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${x} ${y}L${pt(at(x, y, R * 0.72, rot))}" stroke="#ff5a36" stroke-width="4" stroke-linecap="round"/>`;
  }

  /** A belt around a small pulley p (radius r) and a big one b (radius R). It moves with q. */
  function belt(p, r, b, R, q) {
    const d = Math.atan2(b[1] - p[1], b[0] - p[0]), g = Math.acos((r - R) / Math.hypot(b[0] - p[0], b[1] - p[1]));
    const path = `M${pt(at(...p, r, d - g))}L${pt(at(...b, R, d - g))}A${R} ${R} 0 1 1 ${pt(at(...b, R, d + g))}L${pt(at(...p, r, d + g))}A${r} ${r} 0 0 1 ${pt(at(...p, r, d - g))}z`;
    return `<path d="${path}" fill="none" stroke="#0c1020" stroke-width="7"/><path d="${path}" fill="none" stroke="#8f9bc4" stroke-width="2" stroke-dasharray="7 7" stroke-dashoffset="${(-q * 20).toFixed(1)}"/>`;
  }

  const bolt = (q, w) => {
    // Tighten, then loosen: one turn moves the screw by one step of the thread.
    const pitch = 13, k = Math.abs((((q / TAU / 4) % 2) + 2) % 2 - 1), turns = 4 * (1 - k), sink = turns * pitch, X = 120, r = 21;
    const top = 28 + sink, end = top + 128, ang = turns * TAU;
    let thread = '';
    for (let y = -13; y < 260; y += pitch) if (y > top + 26 && y + 7 < end) thread += `M${X - r - 3} ${y}L${X + r + 3} ${y + 6.5}`;
    let hex = '';
    for (let i = 0; i < 6; i++) { const a = ang + (i * TAU) / 6; if (Math.sin(a) > 0) hex += `M${(X + 38 * Math.cos(a)).toFixed(1)} ${top}v20`; }
    const m = ang + TAU / 12 + 0.52, mark = Math.sin(m) > 0 ? `<circle cx="${(X + 36 * Math.cos(m)).toFixed(1)}" cy="${top + 10}" r="4" fill="#ff5a36"/>` : '';
    return stage(`<path d="M40 112H${X - r}V204H40zM${X + r} 112H200V204H${X + r}z" fill="url(#red)" stroke="${INK}" stroke-width="2.5"/><path d="M${X - r} 112h${2 * r}v92h${-2 * r}z" fill="#0f2149"/>
      <path d="M${X - r} ${top + 18}h${2 * r}V${end - 6}l-6 6h${-2 * r + 12}l-6-6z" fill="url(#rod)" stroke="${INK}" stroke-width="2"/><path d="${thread}" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/><path d="${thread}" stroke="#ffc83a" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M${X - 38} ${top + 3}q0-3 3-3h70q3 0 3 3v17h-76z" fill="url(#steel)" stroke="${INK}" stroke-width="2.5"/><path d="${hex}" stroke="${INK}" stroke-width="2"/>${mark}
      <g transform="translate(262 52)"><path d="M0 126V0L104 126z" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M0 0L104 126" stroke="#ffc83a" stroke-width="7" stroke-linecap="round"/><rect x="-14" y="-16" width="16" height="150" rx="4" fill="url(#gold)" stroke="${INK}" stroke-width="2.5"/></g>
      ${label(w.head, 206, 22, X + 34, top + 9)}${label(w.thread, 206, 96, X + r + 2, Math.max(top + 42, 82), 'middle')}<text class="tag" x="312" y="206" text-anchor="middle">${w.ramp}</text><text class="tag soft" x="312" y="222" text-anchor="middle">${w.stick}</text>`);
  };

  Object.assign(CLOSE, { TAU, at, pt, deg, swing, stage, label, hub, soft, arrow, gearwheel, belt, bolt });
}
