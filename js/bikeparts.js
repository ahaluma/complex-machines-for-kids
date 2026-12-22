// Close-ups of the bicycle parts. Each one is a function (q, w, mode) => SVG for the whole stage:
// q is how far the part has turned (radians), w holds the labels in the current language.
// Chain, belt and gears really fit together: one tooth of the gear takes one link of the chain.
const BIKE_PARTS = {};
{
  const { TAU, at, pt, deg, stage, label, hub } = CLOSE;
  const P = 15, ROLL = 4.2; // chain pitch and roller size
  const radius = (n) => P / (2 * Math.sin(Math.PI / n));

  /** A gear for a chain: round valleys for the links, a tooth between each two. */
  function sprocket(x, y, n, rot, fill, holes = 5) {
    const R = radius(n), step = TAU / n, v = ROLL + 0.5;
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = rot + i * step, c = at(x, y, R, a), up = a + step / 2;
      const p = at(...c, v, a + Math.PI + 1.35), q = at(...c, v, a + Math.PI - 1.35);
      d += `${i ? 'L' : 'M'}${pt(p)}A${v} ${v} 0 0 0 ${pt(q)}L${pt(at(x, y, R + 5.4, up - step * 0.15))}L${pt(at(x, y, R + 5.4, up + step * 0.15))}`;
    }
    d += 'Z';
    const rh = R * 0.24;
    for (let i = 0; i < holes; i++) { const h = at(x, y, R * 0.58, rot + (i * TAU) / holes); d += `M${pt([h[0] - rh, h[1]])}a${rh} ${rh} 0 1 0 ${2 * rh} 0a${rh} ${rh} 0 1 0 ${-2 * rh} 0`; }
    return `<path d="${d}" transform="translate(0 3)" fill="#0b1a40" opacity=".55" fill-rule="evenodd"/><path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" fill-rule="evenodd"/><circle cx="${x}" cy="${y}" r="${(R * 0.86).toFixed(1)}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.5"/>`;
  }

  /** Chain links between neighbouring points: narrow inner links below, wide outer links on top. */
  function links(pts, closed) {
    const pair = pts.map((p, i) => [p, pts[(i + 1) % pts.length]]).slice(0, closed ? undefined : -1);
    const seg = (odd, w, col) => `<path d="${pair.filter((_, i) => i % 2 === odd).map(([a, b]) => `M${pt(a)}L${pt(b)}`).join('')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
    const dots = (r, col) => `<path d="${pts.map((p) => `M${pt(p)}h.01`).join('')}" stroke="${col}" stroke-width="${r * 2}" stroke-linecap="round"/>`;
    return seg(0, 9.5, INK) + seg(0, 6.6, '#8792b0') + seg(1, 12, INK) + seg(1, 9, '#d7deec') + `<g transform="translate(0 -1.6)">${seg(1, 2.4, '#fff')}</g>` + dots(3, INK) + dots(1.9, '#ffc83a');
  }

  // The loop around both gears. The distance between them is chosen so that a whole, even number of links fits.
  const N1 = 24, N2 = 12, R1 = radius(N1), R2 = radius(N2);
  const loop = (D) => { const g = Math.asin((R1 - R2) / D), L = Math.sqrt(D * D - (R1 - R2) ** 2) / P; return { D, g, L, W1: ((Math.PI + 2 * g) * N1) / TAU, W2: ((Math.PI - 2 * g) * N2) / TAU }; };
  const count = (o) => 2 * o.L + o.W1 + o.W2;
  const N = Math.round(count(loop(196)) / 2) * 2;
  let lo = 150, hi = 250;
  for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (count(loop(m)) < N) lo = m; else hi = m; }
  const O = loop(lo), B = [78, 104], F = [78 + O.D, 104], TOP = -(Math.PI / 2 + O.g);
  /** Point on the loop, u counted in links from where the chain leaves the back gear at the top; out: distance outside it. */
  function along(u, out = 0) {
    const r1 = R1 + out, r2 = R2 + out;
    u = ((u % N) + N) % N;
    const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    if (u < O.L) return mix(at(...B, r2, TOP), at(...F, r1, TOP), u / O.L);
    u -= O.L;
    if (u < O.W1) return at(...F, r1, TOP + (u * TAU) / N1);
    u -= O.W1;
    if (u < O.L) return mix(at(...F, r1, -TOP), at(...B, r2, -TOP), u / O.L);
    u -= O.L;
    return at(...B, r2, -TOP + (u * TAU) / N2);
  }

  BIKE_PARTS.chain = (q, w, mode) => {
    const s = (q * N1) / TAU, a1 = TOP + ((s - O.L) * TAU) / N1, a2 = -TOP + ((s - 2 * O.L - O.W1) * TAU) / N2;
    const pts = Array.from({ length: N }, (_, i) => along(i + s)), belt = mode === 'belt';
    let over = links(pts, true);
    if (belt) {
      const line = `M${Array.from({ length: N * 3 }, (_, i) => pt(along(i / 3, 5))).join('L')}Z`;
      over = `<path d="${pts.map((p) => `M${pt(p)}h.01`).join('')}" stroke="#0c1020" stroke-width="8.6" stroke-linecap="round"/><path d="${pts.map((p) => `M${pt(p)}h.01`).join('')}" stroke="#7583b8" stroke-width="5.4" stroke-linecap="round"/><path d="${line}" fill="none" stroke="#0c1020" stroke-width="9" stroke-linejoin="round"/><path d="${line}" fill="none" stroke="#3c4568" stroke-width="5.5" stroke-linejoin="round"/><path d="${line}" fill="none" stroke="#8f9bc4" stroke-width="1.4" stroke-dasharray="7 8" stroke-dashoffset="${(-s * P).toFixed(1)}"/>`;
    }
    return stage(`${sprocket(...B, N2, a2, 'url(#gold)', 4)}${hub(...B, 7)}${sprocket(...F, N1, a1, 'url(#gold)')}${hub(...F, 11)}${over}
      ${label(w.back, 78, 172, 78, 124)}${label(w.front, F[0], 192, F[0], 142)}${label(belt ? w.belt : w.chain, 172, 28, 180, along(O.L / 2)[1])}${label(belt ? w.cog : w.link, 172, 172, 172, along(O.L * 1.5 + O.W1)[1])}`);
  };

  // One straight piece of chain runs over a big and a small gear: same chain, different turning.
  BIKE_PARTS.gears = (q, w) => {
    const s = (q * 18) / TAU, y = 62, G = [[118, 24], [292, 12]];
    const pts = [], first = Math.ceil(-960 / P - s), even = first + (((first % 2) + 2) % 2);
    for (let i = even; (i + s) * P < 1400; i++) pts.push([(i + s) * P, y]);
    const one = ([x, n]) => {
      const R = radius(n), cy = y + R, rot = -Math.PI / 2 + ((s - x / P) * TAU) / n, tip = at(x, cy, R + 3, rot + Math.PI / n);
      return `${sprocket(x, cy, n, rot, 'url(#gold)', n > 20 ? 6 : 4)}<path d="M${x} ${cy}L${pt(tip)}" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M${x} ${cy}L${pt(tip)}" stroke="#ff5a36" stroke-width="6" stroke-linecap="round"/>${hub(x, cy, n > 20 ? 10 : 7)}`;
    };
    return stage(`${G.map(one).join('')}${links(pts, false)}
      ${label(w.chain, 205, 32, 205, 58)}<text class="tag" x="118" y="202" text-anchor="middle">${w.big}</text><text class="tag soft" x="118" y="219" text-anchor="middle">${w.slow}</text><text class="tag" x="292" y="202" text-anchor="middle">${w.small}</text><text class="tag soft" x="292" y="219" text-anchor="middle">${w.fast}</text>
      ${label(w.lever, 236, 158, ...at(118, y + radius(24), 30, -Math.PI / 2 + ((s - 118 / P) * TAU) / 24 + Math.PI / 24))}`);
  };

  BIKE_PARTS.crank = (q, w) => {
    const C = [200, 108], L = 74, n = 18, R = radius(n);
    const arm = (a, far) => `<g transform="translate(${C}) rotate(${deg(a)})"><path d="M-2 -11Q36 -8 ${L} -7a7 7 0 0 1 0 14Q36 8 -2 11a11 11 0 0 1 0-22z" fill="${far ? '#66718f' : 'url(#steel)'}" stroke="${INK}" stroke-width="2"/>${far ? '' : `<path d="M14 -4Q40 -3 62 -2.5" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`}</g>`;
    const pedal = (a, far) => { const [x, y] = at(...C, L, a); return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path d="M-25 -7l3-4h44l3 4v11q0 4-4 4h-42q-4 0-4-4z" fill="${far ? '#20274a' : 'url(#grip)'}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M-19 -11v-3M-9.5 -11v-3M0 -11v-3M9.5 -11v-3M19 -11v-3" stroke="#d7deec" stroke-width="2.5"/><rect x="-20" y="-4" width="11" height="8" rx="2" fill="#ff8a1f"/><rect x="9" y="-4" width="11" height="8" rx="2" fill="#ff8a1f"/><circle r="4.5" fill="${far ? '#66718f' : 'url(#steel)'}" stroke="${INK}" stroke-width="1.5"/></g>`; };
    const near = at(...C, L, q);
    return stage(`${arm(q + Math.PI, true)}${pedal(q + Math.PI, true)}${sprocket(...C, n, q, 'url(#gold)')}
      <circle cx="${C[0]}" cy="${C[1]}" r="${L}" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="2 7" stroke-linecap="round"/><path d="M${pt(at(...C, L, q - 1.1))}A${L} ${L} 0 0 1 ${pt(near)}" fill="none" stroke="#ff8a5c" stroke-width="4" stroke-linecap="round"/>
      ${arm(q)}${hub(...C, 9)}<circle cx="${C[0]}" cy="${C[1]}" r="13" fill="none" stroke="#ff8a5c" stroke-width="3"/>${pedal(q)}
      ${label(w.pedal, 334, 40, ...near)}${label(w.crank, 334, 186, ...at(...C, 46, q))}${label(w.axle, 62, 186, C[0] - 4, C[1] + 2)}${label(w.ring, 62, 40, ...at(...C, R - 5, -2.5))}`);
  };

  BIKE_PARTS.wheel = (q, w) => {
    const C = [200, 106], R = 92;
    let spokes = '', tread = '';
    for (let i = 0; i < 28; i++) { const a = q + (i * TAU) / 28, side = i % 2 ? 1 : -1; spokes += `M${pt(at(...C, 11, a + side * 1.2))}L${pt(at(...C, 76, a))}`; }
    for (let i = 0; i < 44; i++) { const a = q + (i * TAU) / 44; tread += `M${pt(at(...C, R - 4, a))}L${pt(at(...C, R + 1, a + 0.03))}`; }
    const v = at(...C, 68, q + 0.11), off = (((q * R) % 40) + 40) % 40;
    let road = '';
    for (let x = -920; x < 1320; x += 40) road += `M${(x - off).toFixed(1)} 214h18`;
    return stage(`<path d="M-900 199H1300V900H-900z" fill="#46507a"/><path d="M-900 199H1300" stroke="${INK}" stroke-width="3"/><path d="${road}" stroke="#c9ccd6" stroke-width="3" stroke-linecap="round"/>
      <circle cx="200" cy="106" r="${R - 6}" fill="none" stroke="#0c1020" stroke-width="15"/><circle cx="200" cy="106" r="${R - 5}" fill="none" stroke="#3c4568" stroke-width="7"/><path d="${tread}" stroke="#0c1020" stroke-width="3"/>
      <circle cx="200" cy="106" r="77" fill="none" stroke="${INK}" stroke-width="9"/><circle cx="200" cy="106" r="77" fill="none" stroke="#d7deec" stroke-width="6"/><circle cx="200" cy="106" r="78.5" fill="none" stroke="#fff" stroke-width="1.5"/>
      <path d="${spokes}" stroke="#e9eef7" stroke-width="1.4"/><path d="M${pt(at(...C, 74, q + 0.11))}L${pt(v)}" stroke="#ffc83a" stroke-width="4" stroke-linecap="round"/>
      <circle cx="200" cy="106" r="14" fill="url(#steel)" stroke="${INK}" stroke-width="2"/>${hub(200, 106, 7)}
      ${label(w.tyre, 344, 30, ...at(...C, R - 4, -0.75))}${label(w.rim, 344, 172, ...at(...C, 77, 0.55))}${label(w.spoke, 54, 30, ...at(...C, 50, -2.6))}${label(w.axle, 54, 172, 196, 108)}`);
  };

  BIKE_PARTS.brake = (q, w) => {
    const p = (1 - Math.cos(q)) / 2, turn = 12 * p, lean = 4.6 * p, roll = ((((q + Math.sin(q)) * 26) % 18) + 18) % 18;
    let tread = '';
    for (let y = -400; y < 700; y += 18) tread += `M281 ${(y + roll).toFixed(1)}l9 5l9-5`;
    const arm = (side) => `<g transform="translate(${290 + side * 38} 182) rotate(${-side * lean})"><path d="M-7 0Q${side * 6 - 7} -60 ${side * -1 - 6} -112h12Q${side * 6 + 9} -60 7 0z" fill="url(#rod)" stroke="${INK}" stroke-width="2"/><path d="M${-side * 2} -70h${-side * 14}" stroke="${INK}" stroke-width="7"/><rect x="${side > 0 ? -14 : 5}" y="-88" width="9" height="36" rx="3" fill="url(#red)" stroke="${INK}" stroke-width="2"/><circle r="8" fill="url(#steel)" stroke="${INK}" stroke-width="2"/></g>`;
    const tl = 252 + 112 * Math.sin((lean * Math.PI) / 180), tr = 328 - 112 * Math.sin((lean * Math.PI) / 180);
    const tip = at(142, 92, 106, Math.PI - 0.32 + (turn * Math.PI) / 180);
    return stage(`<path d="M279 -500h22v1200h-22z" fill="#2b3357"/><path d="${tread}" fill="none" stroke="#0c1020" stroke-width="3"/><path d="M272 -500h7v1200h-7zM301 -500h7v1200h-7z" fill="url(#rod)" stroke="${INK}" stroke-width="1.5"/>
      ${p > 0.75 ? `<circle cx="272" cy="112" r="${26 * (p - 0.75) * 4}" fill="url(#glow)"/><circle cx="308" cy="112" r="${26 * (p - 0.75) * 4}" fill="url(#glow)"/>` : ''}
      <path d="M150 88C196 84 196 30 236 34Q${tl - 8} 40 ${tl - 2} 70" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M150 88C196 84 196 30 236 34Q${tl - 8} 40 ${tl - 2} 70" fill="none" stroke="#5b6794" stroke-width="4" stroke-linecap="round"/><path d="M${tl} 74H${tr}" stroke="#e9eef7" stroke-width="2.5"/>
      ${arm(-1)}${arm(1)}
      <rect x="-900" y="52" width="1080" height="20" rx="10" fill="url(#steel)" stroke="${INK}" stroke-width="2"/><rect x="-900" y="48" width="1000" height="28" rx="12" fill="url(#grip)" stroke="${INK}" stroke-width="2"/><path d="M34 50v24M46 50v24M58 50v24M70 50v24M82 50v24" stroke="#0c1020" stroke-width="2"/>
      <path d="M122 48h30q6 0 6 6v36q0 14-14 14h-6q-10 0-10-10z" fill="#333b5c" stroke="${INK}" stroke-width="2"/>
      <g transform="translate(142 92) rotate(${turn})"><path d="M8 -7Q-40 -1 -98 26q-9 6-5 12t13 2Q-40 14 6 9z" fill="url(#steel)" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><circle r="5.5" fill="#ffc83a" stroke="${INK}" stroke-width="2"/></g>
      ${label(w.handle, 60, 172, ...tip)}${label(w.pivot, 160, 172, 143, 96)}${label(w.cable, 200, 14, 222, 34)}${label(w.pad, 372, 40, 290 + 22 - 5 * p, 98, 'end')}`);
  };

  BIKE_PARTS.bolt = CLOSE.bolt;
}
