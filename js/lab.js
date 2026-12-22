// The lab: one simple machine at a time, always with the same stone, so that settings can be compared.
// gain(set) says how much stronger the push arrives than it went in. The way shrinks by just as much:
// the page shows both only as bars. For the wedge and the screw the order of the settings is right,
// but a real screw helps far more than its bars could show. Optional: weight(set) for a heavier load,
// way(set) and time(set) for their bars, unit for the length of the bars, bars(set) for other bars.
// Every page lets the child change one thing only. Where a drawing knows more settings, page() makes
// several pages of it. The rest stays fixed, and LAB.SERIES keeps the pages together.
const LAB = {};
{
  const { TAU, at, pt, deg, swing, stage, label, hub, soft, gearwheel } = CLOSE;
  const YOU = '#ff8a5c', LOAD = '#7fe0b0';

  /** An arrow for a push: the stronger, the thicker and longer. (x, y) is its tail. */
  const push = (x, y, a, f, col) => {
    const w = 3 + 3.6 * f, len = 20 + 11 * f, h = 5 + 2.6 * f, d = `M0 0H${len}M${len - h} ${-h}L${len} 0L${len - h} ${h}`;
    return `<g transform="translate(${pt([x, y])}) rotate(${deg(a)})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="${INK}" stroke-width="${w + 5}"/><path d="${d}" stroke="${col}" stroke-width="${w}"/></g>`;
  };
  const UP = -TAU / 4, DOWN = TAU / 4;
  /** The stone, standing on (x, y). */
  const stone = (x, y) => `<g transform="translate(${pt([x, y])})"><path d="M-22 0q-5-14 1-25q7-10 22-9q17-2 21 10q5 12 0 24z" fill="#8a93ad" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-13 -21q5-7 13-6" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/></g>`;
  /** A hand at (x, y) with the arm coming from above, turned by a. */
  const fist = (x, y, a = 0) => `<g transform="translate(${pt([x, y])}) rotate(${deg(a)})"><path d="M-8 -44h16v32H-8z" fill="#2456b8" stroke="${INK}" stroke-width="2.5"/><rect x="-11" y="-16" width="22" height="18" rx="8" fill="${SKIN}" stroke="${INK}" stroke-width="2.5"/><path d="M-4 -6v7M3 -6v7" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/></g>`;
  const rope = (d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="6"/><path d="${d}" fill="none" stroke="#ffc83a" stroke-width="3"/>`;
  const beam = (d, w = 9, col = '#d99a5b') => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 5}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const FLOOR = `<path d="M-900 205H1300V1500H-900z" fill="#46507a"/><path d="M-900 205H1300" stroke="${INK}" stroke-width="3"/>`;
  /** One page of a drawing with several settings: only `free` can be changed. */
  const page = (all, free, fixed, more = {}) => ({ ...all, set: { [free]: all.set[free] }, fixed, ...more });
  const bigger = (g) => (g > 1.05 ? ['more'] : g < 0.95 ? ['less'] : ['same']);

  const PIVOT = { near: 130, middle: 200, far: 270 };
  LAB.lever = {
    set: { pivot: ['near', 'middle', 'far'] },
    gain: ({ pivot }) => (340 - PIVOT[pivot]) / (PIVOT[pivot] - 60),
    effects: (s, g) => [...bigger(g), 'turn'],
    says: (s) => [s.pivot],
    draw(q, w, s) {
      const x = PIVOT[s.pivot], g = this.gain(s), top = 50 / Math.max(x - 60, 340 - x), a = Math.asin(top) * (2 * swing(q) - 1);
      const L = at(x, 150, 60 - x, a), R = at(x, 150, 340 - x, a);
      return stage(`${FLOOR}<path d="M${x} 155l24 50h-48z" fill="url(#red)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${beam(`M${pt(at(x, 150, 42 - x, a))}L${pt(at(x, 150, 358 - x, a))}`)}${hub(x, 150, 7)}
        ${stone(L[0], L[1] - 6)}${fist(R[0], R[1] - 7)}${push(L[0], L[1] - 48, UP, 1, LOAD)}${push(R[0] + 28, R[1] - 62, DOWN, 1 / g, YOU)}${label(w.pivot, x, 230, x, 190)}`);
    },
  };

  LAB.pulley = {
    set: { ropes: ['one', 'two', 'four'] },
    gain: ({ ropes }) => ({ one: 1, two: 2, four: 4 })[ropes],
    effects: (s, g) => [...bigger(g), 'turn', ...(g > 1 ? ['share'] : [])],
    says: (s) => [s.ropes],
    draw(q, w, s) {
      const n = this.gain(s), p = swing(q), pull = 100, h = (pull / n) * p, foot = 203 - h, hand = 68 + pull * p, y = 36;
      const wheel = (x, wy, r) => `<circle cx="${x}" cy="${wy}" r="${r}" fill="url(#red)" stroke="${INK}" stroke-width="3"/>${hub(x, wy, r * 0.35)}`;
      const hang = foot - 62, lifts = { 1: [166], 2: [150, 182], 4: [94, 126, 158, 190] }[n], x = { 1: 166, 2: 166, 4: 142 }[n], end = { 1: 246, 2: 242, 4: 250 }[n], last = { 1: [206, 40], 2: [212, 30], 4: [220, 30] }[n];
      const path = { 1: `M166 ${foot - 32}V${y}A40 40 0 0 1 246 ${y}V${hand}`, 2: `M150 4V${hang}A16 16 0 0 0 182 ${hang}V${y}A30 30 0 0 1 242 ${y}V${hand}`, 4: `M94 4V${hang}A16 16 0 0 0 126 ${hang}V${y}A16 16 0 0 1 158 ${y}V${hang}A16 16 0 0 0 190 ${hang}V${y}A30 30 0 0 1 250 ${y}V${hand}` }[n];
      const low = n === 1 ? '' : (n === 2 ? [166] : [110, 174]).map((wx) => wheel(wx, hang, 13)).join('') + beam(n === 2 ? `M166 ${hang}V${foot - 34}` : `M110 ${hang}L142 ${foot - 36}L174 ${hang}`, 3, '#d7deec');
      return stage(`${FLOOR}<path d="M60 -40H290V4H60z" fill="#8a93ad" stroke="${INK}" stroke-width="3"/>${beam(`M${last[0]} 4V${y}${n === 4 ? `M142 4V${y}` : ''}`, 3, '#d7deec')}${wheel(...[last[0], y], last[1] - 3)}${n === 4 ? wheel(142, y, 13) : ''}${rope(path)}${low}${stone(x, foot)}
        ${n === 1 ? push(118, foot, UP, 1, LOAD) : lifts.map((lx) => push(lx, (y + hang) / 2 + 16, UP, 1 / n, LOAD)).join('')}${fist(end, hand - 6, Math.PI)}${push(end + 30, hand - 26, DOWN, 1 / n, YOU)}${label(w.wheel, 338, 24, last[0] + last[1] * 0.5, y - 10)}${n === 1 ? '' : soft(w.carry, 142, 226)}`);
    },
  };

  const BASE = { steep: 52, middle: 130, flat: 262 };
  LAB.ramp = {
    set: { slope: ['steep', 'middle', 'flat'] },
    gain: ({ slope }) => Math.hypot(BASE[slope], 90) / 90,
    effects: (s, g) => [...bigger(g), 'turn'],
    says: (s) => [s.slope],
    draw(q, w, s) {
      const b = BASE[s.slope], g = this.gain(s), a = Math.atan2(-90, b), p = swing(q), x0 = 306 - b, k = 0.08 + 0.8 * p;
      const S = [x0 + b * k, 205 - 90 * k], n = [Math.sin(a), -Math.cos(a)], away = [S[0] + 17 * n[0], S[1] + 17 * n[1]], H = [away[0] + 62 * Math.cos(a), away[1] + 62 * Math.sin(a)];
      return stage(`${FLOOR}<path d="M${x0} 205L306 115H1300V205z" fill="url(#gold)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M322 201V121m-6 8l6-9l6 9M316 193l6 9l6-9" stroke="#fff" stroke-width="2.5" fill="none" stroke-linejoin="round"/><path d="M${x0} 214L306 214" stroke="#fff" stroke-opacity="0"/>
        ${rope(`M${pt(away)}L${pt(H)}`)}<g transform="translate(${pt(S)}) rotate(${deg(a)})">${stone(0, -2)}</g>${fist(H[0], H[1], a - TAU / 4 + Math.PI)}
        ${push(away[0] + 34 * n[0], away[1] + 34 * n[1], a, 1 / g, YOU)}${push(52, 90, UP, 1, LOAD)}${soft(w.straight, 62, 112)}${label(w.path, x0 + b * 0.35 - 6, 232, x0 + b * 0.35, 205 - 90 * 0.35 + 8)}<text class="tag" x="362" y="166" text-anchor="middle">${w.height}</text>`);
    },
  };

  const HAND = { wide: 70, same: 28, tiny: 13 };
  LAB.axle = {
    set: { grip: ['wide', 'same', 'tiny'] },
    gain: ({ grip }) => HAND[grip] / 28,
    effects: (s, g) => bigger(g),
    says: (s) => [s.grip],
    draw(q, w, s) {
      const r = HAND[s.grip], g = this.gain(s), C = [190, 82], turn = 2.2 * swing(q), a = Math.PI + 0.9 - turn, foot = 203 - 28 * turn, H = at(...C, r, a);
      const wheel = r > 28 ? `<circle cx="${C[0]}" cy="${C[1]}" r="${r}" fill="none" stroke="${INK}" stroke-width="13"/><circle cx="${C[0]}" cy="${C[1]}" r="${r}" fill="none" stroke="#ff5a36" stroke-width="8"/>${beam([0, 1, 2, 3].map((i) => `M${pt(C)}L${pt(at(...C, r - 4, a + (i * TAU) / 4))}`).join(''), 4, '#ff9a7d')}` : '';
      return stage(`<path d="M184 82h12l12 123h-36z" fill="#d99a5b" stroke="${INK}" stroke-width="3"/>${FLOOR}${wheel}${rope(`M218 82V${foot - 32}`)}<circle cx="${C[0]}" cy="${C[1]}" r="28" fill="url(#gold)" stroke="${INK}" stroke-width="3"/><path d="M${pt(C)}L${pt(at(...C, 24, a))}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>${hub(...C, 8)}${stone(218, foot)}
        <circle cx="${C[0]}" cy="${C[1]}" r="${r}" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="2 7" stroke-linecap="round"/>${push(C[0] - Math.max(r, 28) - 30, 62, DOWN, 1 / g, YOU)}${fist(H[0], H[1] + 8)}${push(262, foot + 2, UP, 1, LOAD)}
        ${label(w.circle, 326, 20, ...at(...C, r, -0.5))}${label(w.drum, 344, 76, 208, 88)}`);
    },
  };

  const HALF = { slim: 12, middle: 22, wide: 38 };
  LAB.wedge = {
    set: { shape: ['slim', 'middle', 'wide'] },
    gain: ({ shape }) => 84 / (2 * HALF[shape]),
    effects: (s, g) => [...bigger(g), 'turn', 'share'],
    says: (s) => [s.shape],
    draw(q, w, s) {
      const half = HALF[s.shape], g = this.gain(s), p = 0.12 + 0.88 * swing(q), tip = 112 + 84 * p, open = half * p, top = tip - 84;
      const clay = (side) => `<path d="M${200 + side * open} 112L${200 + side * (open + 86)} 112q${side * 10} 0 ${side * 10} 10V203H${200 + side * open}z" fill="#6fb7e8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
      return stage(`${FLOOR}${clay(-1)}${clay(1)}<path d="M${200 - half} ${top}H${200 + half}L200 ${tip}z" fill="url(#red)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${fist(200, top - 3)}
        ${push(236 + half * 0.4, top - 46, DOWN, 1 / g, YOU)}${push(200 + open + 28, 160, 0, 0.8, LOAD)}${push(200 - open - 28, 160, Math.PI, 0.8, LOAD)}${label(w.wedge, 92, 60, 200 - half * 0.6, top + 16)}`);
    },
  };

  const PITCH = { fine: 7, middle: 12, coarse: 17 };
  LAB.screw = {
    set: { thread: ['fine', 'middle', 'coarse'] },
    gain: ({ thread }) => 28 / PITCH[thread],
    effects: (s, g) => [...bigger(g), 'turn'],
    says: (s) => [s.thread],
    draw(q, w, s) {
      const g = this.gain(s), step = PITCH[s.thread], turns = 3.5 * swing(q), rise = turns * step, y = 128 - rise, a = turns * TAU + 0.4, bx = 72 * Math.cos(a), by = 9 * Math.sin(a);
      let thread = '';
      for (let i = 0; i * step < 160; i++) { const ty = y + 12 + i * step; if (ty > y + 8 && ty + step * 0.5 < 166) thread += `M183 ${ty.toFixed(1)}L217 ${(ty + step * 0.5).toFixed(1)}`; }
      const bar = beam(`M${200 - bx} ${y + 4 - by}L${200 + bx} ${y + 4 + by}`, 6, '#d7deec'), back = by < 0;
      return stage(`${FLOOR}<path d="M186 ${y}h28V200h-28z" fill="url(#rod)" stroke="${INK}" stroke-width="2.5"/><path d="${thread}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="${thread}" stroke="#ffc83a" stroke-width="2.6" stroke-linecap="round"/><path d="M150 205l14-38h72l14 38z" fill="url(#red)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        ${back ? bar : ''}<path d="M172 ${y - 7}h56v16h-56z" fill="url(#steel)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${back ? '' : bar}${stone(200, y - 8)}${push(200, y - 48, UP, 1, LOAD)}${fist(200 + bx, y + 6 + by, Math.PI)}${push(330, 176, Math.PI, 1 / g, YOU)}${soft(w.turn, 330, 204 + 22)}${label(w.thread, 76, 190, 188, 158)}`);
    },
  };

  const TEETH = { small: 10, middle: 16, big: 24 };
  const GEARS = {
    set: { mine: ['small', 'middle', 'big'], other: ['small', 'middle', 'big'], link: ['chain', 'teeth'] },
    gain: ({ mine, other }) => TEETH[other] / TEETH[mine],
    effects: (s, g) => [...bigger(g), ...(s.link === 'teeth' ? ['turn'] : [])],
    draw(q, w, s) {
      const n1 = TEETH[s.mine], n2 = TEETH[s.other], g = n2 / n1, m = 5, r1 = (n1 * m) / 2, r2 = (n2 * m) / 2, chain = s.link === 'chain', y = 72;
      const X2 = 268, X1 = chain ? 88 : X2 - r1 - r2, b = 3 * Math.min(1, 6 / (3 * g)) * swing(q), dir = chain ? -1 : 1, a = dir * b * g;
      const foot = 203 - 20 * b, rot2 = chain ? -b : Math.PI + Math.PI / n2 - b, H = at(X1, y, 20, a + 0.6);
      let loop = '';
      if (chain) {
        const swap = r1 > r2, P = [swap ? X2 : X1, y], B = [swap ? X1 : X2, y], r = Math.min(r1, r2), R = Math.max(r1, r2), d = swap ? Math.PI : 0, k = Math.acos((r - R) / 180);
        const path = `M${pt(at(...P, r, d - k))}L${pt(at(...B, R, d - k))}A${R} ${R} 0 1 1 ${pt(at(...B, R, d + k))}L${pt(at(...P, r, d + k))}A${r} ${r} 0 0 1 ${pt(at(...P, r, d - k))}z`;
        loop = `<path d="${path}" fill="none" stroke="${INK}" stroke-width="8"/><path d="${path}" fill="none" stroke="#d7deec" stroke-width="4.5" stroke-dasharray="9 5" stroke-dashoffset="${(b * r2).toFixed(1)}"/>`;
      }
      return stage(`${FLOOR}${gearwheel(X1, y, n1, m, a, 'url(#gold)')}${gearwheel(X2, y, n2, m, rot2, 'url(#steel)')}${loop}<circle cx="${X2}" cy="${y}" r="20" fill="#d99a5b" stroke="${INK}" stroke-width="3"/>${hub(X2, y, 7)}${rope(`M${X2 + 20} ${y}V${foot - 32}`)}${stone(X2 + 20, foot)}${push(X2 + 66, foot, UP, 1, LOAD)}
        ${beam(`M${X1} ${y}L${pt(H)}`, 6, '#ff5a36')}${hub(X1, y, 6)}${fist(H[0], H[1] - 6, Math.PI)}${push(...at(X1, y, r1 + 24, dir < 0 ? Math.PI + 0.5 : Math.PI - 0.5), dir < 0 ? TAU / 4 : -TAU / 4, 1 / g, YOU)}
        ${!w.mine ? '' : label(w.mine, 70, 188, X1 - r1 * 0.4, y + r1 * 0.7) + label(w.other, 200, 230, X2 - r2 * 0.4, y + r2 * 0.75)}`);
    },
  };
  LAB.gears = page(GEARS, 'mine', { other: 'middle', link: 'chain' }, { says: (s) => bigger(TEETH[s.other] / TEETH[s.mine]) });
  LAB.link = page(GEARS, 'link', { mine: 'middle', other: 'middle' }, { says: (s) => [s.link] });

  const CW = '#ffc83a', CCW = '#a9d4ff';
  /** Which way a wheel turns: a bent arrow above it. dir 1 is clockwise. The two ways have their own colours. */
  const way = (x, y, r, dir) => {
    const a = UP - dir * 0.75, b = UP + dir * 0.75, tip = at(x, y, r, b), back = at(x, y, r, b - (dir * 11) / r), d = `M${pt(at(x, y, r, a))}A${r} ${r} 0 0 ${dir > 0 ? 1 : 0} ${pt(tip)}M${pt([back[0] + 7 * Math.cos(b), back[1] + 7 * Math.sin(b)])}L${pt(tip)}L${pt([back[0] - 7 * Math.cos(b), back[1] - 7 * Math.sin(b)])}`;
    return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${dir > 0 ? CW : CCW}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  };
  /** A motor seen from the front, its shaft at (x, y) */
  const motor = (x, y, r = 34) => `<path d="M${x - r * 0.8} ${y + r * 0.7}h${r * 1.6}l6 ${r * 0.55}h${-r * 1.6 - 12}z" fill="#5b6794" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#steel)" stroke="${INK}" stroke-width="3.5"/>${[0, 1, 2, 3].map((i) => { const p = at(x, y, r * 0.8, 0.785 + (i * TAU) / 4); return `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3" fill="${INK}"/>`; }).join('')}`;
  /** The turn of a gear with n teeth that is pushed by one with k teeth on its left, turned by rot */
  const meshed = (rot, k, n) => Math.PI + Math.PI / n - (rot * k) / n;

  const ROW = { two: 0, three: 1, four: 2 };
  const TRAIN = {
    set: { count: ['two', 'three', 'four'], last: ['small', 'middle', 'big'], drive: ['motor', 'crank'] },
    gain: ({ last }) => TEETH[last] / TEETH.middle,
    effects: (s, g) => [...bigger(g), ...(ROW[s.count] % 2 ? [] : ['turn'])],
    draw(q, w, s) {
      const m = 5, n = [TEETH.middle, ...Array(ROW[s.count]).fill(12), TEETH[s.last]], wide = n.reduce((sum, k) => sum + k * m, 0), y = 104;
      let x = 200 - wide / 2, rot = q * 1.3, out = '', arrows = '', first = 0, end = 0;
      n.forEach((k, i) => {
        const r = (k * m) / 2;
        x += r; if (i) rot = meshed(rot, n[i - 1], k); else first = x;
        end = x;
        out += gearwheel(x, y, k, m, rot, i === 0 ? 'url(#gold)' : i === n.length - 1 ? 'url(#steel)' : '#8f7fd0') + hub(x, y, 7);
        arrows += way(x, y, r + 15, i % 2 ? -1 : 1);
        x += r;
      });
      const H = at(first, y, 26, q * 1.3), near = end - first < 110;
      return stage(`${s.drive === 'motor' ? motor(first, y, 46) : ''}${out}${arrows}${s.drive === 'crank' ? `${beam(`M${first} ${y}L${pt(H)}`, 6, '#ff5a36')}${hub(first, y, 6)}${fist(H[0], H[1] - 6, Math.PI)}` : ''}
        <text class="tag" x="${near ? 186 : first}" y="206" text-anchor="${near ? 'end' : 'middle'}">${w.first}</text><text class="tag" x="${near ? 204 : end}" y="${s.last === 'big' ? 190 : 206}" text-anchor="${near ? 'start' : 'middle'}">${w.last}</text>`);
    },
  };
  LAB.train = page(TRAIN, 'count', { last: 'middle', drive: 'crank' }, { says: (s) => [ROW[s.count] % 2 ? 'odd' : 'even'] });
  LAB.last = page(TRAIN, 'last', { count: 'three', drive: 'motor' }, { says: (s) => [s.last] });

  const DISC = { small: 22, middle: 40, big: 62 };
  const BELT = {
    set: { run: ['open', 'crossed'], other: ['small', 'middle', 'big'] },
    gain: ({ other }) => DISC[other] / DISC.middle,
    effects: (s, g) => [...bigger(g), ...(s.run === 'crossed' ? ['turn'] : [])],
    draw(q, w, s) {
      const r = DISC.middle, R = DISC[s.other], P = [96, 104], B = [292, 104], D = B[0] - P[0], a = q * 1.4, cross = s.run === 'crossed', b = ((cross ? -1 : 1) * a * r) / R;
      const k = Math.acos((cross ? r + R : r - R) / D);
      // Along the belt: over the first wheel clockwise, then to the second one
      const path = cross
        ? `M${pt(at(...P, r, k))}A${r} ${r} 0 1 1 ${pt(at(...P, r, -k))}L${pt(at(...B, R, Math.PI - k))}A${R} ${R} 0 1 0 ${pt(at(...B, R, Math.PI + k))}z`
        : `M${pt(at(...P, r, k))}A${r} ${r} 0 ${k < TAU / 4 ? 1 : 0} 1 ${pt(at(...P, r, -k))}L${pt(at(...B, R, -k))}A${R} ${R} 0 ${k > TAU / 4 ? 1 : 0} 1 ${pt(at(...B, R, k))}z`;
      const disc = (C, rad, rot, fill) => `<circle cx="${C[0]}" cy="${C[1]}" r="${rad}" fill="${fill}" stroke="${INK}" stroke-width="3"/>${[0, 1, 2].map((i) => `<path d="M${pt(C)}L${pt(at(...C, rad * 0.76, rot + (i * TAU) / 3))}" stroke="${i ? '#fff' : '#ff5a36'}" stroke-width="5" stroke-linecap="round" ${i ? 'opacity=".6"' : ''}/>`).join('')}${hub(...C, 7)}`;
      return stage(`${motor(P[0], P[1], 50)}${disc(P, r, a, 'url(#gold)')}${disc(B, R, b, 'url(#steel)')}<path d="${path}" fill="none" stroke="#0c1020" stroke-width="9" stroke-linejoin="round"/><path d="${path}" fill="none" stroke="#ff9a7d" stroke-width="4" stroke-dasharray="11 7" stroke-dashoffset="${(-a * r).toFixed(1)}"/>
        ${way(...P, 66, 1)}${way(...B, R + 18, cross ? -1 : 1)}<text class="tag" x="${P[0]}" y="206" text-anchor="middle">${w.first}</text><text class="tag" x="${B[0]}" y="206" text-anchor="middle">${w.last}</text>${soft(w.belt, 192, 184)}`);
    },
  };
  LAB.belt = page(BELT, 'run', { other: 'middle' }, { says: (s) => [s.run] });
  LAB.disc = page(BELT, 'other', { run: 'open' }, { says: (s) => [s.other] });

  // A motor that always turns at the same speed. Pairs of wheels and a second rope make it stronger and slower.
  const PAIRS = { none: 0, one: 1, two: 2 };
  const WORKS = {
    set: { pairs: ['none', 'one', 'two'], ropes: ['one', 'two'], load: ['light', 'heavy'] },
    unit: 11,
    gain: ({ pairs, ropes }) => 2 ** PAIRS[pairs] * (ropes === 'two' ? 2 : 1),
    weight: ({ load }) => (load === 'heavy' ? 4 : 1),
    time(s) { return this.gain(s) < this.weight(s) ? 0 : this.gain(s); },
    effects: (s, g) => [...bigger(g), ...(s.ropes === 'two' ? ['share'] : [])],
    draw(q, w, s) {
      const g = this.gain(s), stuck = g < this.weight(s), n = PAIRS[s.pairs], need = 0.8 * g, u = (((q % (need + 1.3)) + need + 1.3) % (need + 1.3)), k = Math.min(1, u / need), m = 5, Y = 62, X = 236;
      const turned = stuck ? 0.05 * Math.sin(q * 40) : 3.2 * g * k, drumTurn = turned / 2 ** n, up = stuck ? 0.8 * Math.sin(q * 40) : 45 * k, foot = 203 - up, dir = n % 2 ? 1 : -1;
      const motorTurn = dir * drumTurn * 2 ** n;
      let wheels = '', rot = motorTurn, x = X - 60 * n; const mx = x;
      if (n) wheels += gearwheel(x, Y, 8, m, rot, 'url(#gold)') + hub(x, Y, 6);
      for (let i = 0; i < n; i++) { rot = meshed(rot, 8, 16); x += 60; wheels += gearwheel(x, Y, 16, m, rot, 'url(#steel)'); if (i < n - 1) wheels += gearwheel(x, Y, 8, m, rot, 'url(#gold)') + hub(x, Y, 6); }
      const rx = X + 15, two = s.ropes === 'two', sx = two ? rx + 15 : rx, stones = this.weight(s) > 1 ? `${stone(sx - 23, foot)}${stone(sx + 23, foot)}${stone(sx, foot - 26)}` : stone(sx, foot), top = foot - (this.weight(s) > 1 ? 58 : 32);
      const line = two ? `M${rx} ${Y}V${top - 14}A15 15 0 0 0 ${rx + 30} ${top - 14}V4` : `M${rx} ${Y}V${top}`;
      const clock = `<circle cx="356" cy="62" r="27" fill="#fff" stroke="${INK}" stroke-width="3.5"/>${!stuck && k > 0 ? (() => { const f = Math.min(0.999, (u < need ? u : need) / 6.6), p = at(356, 62, 22, UP + f * TAU); return `<path d="M356 62V40A22 22 0 ${f > 0.5 ? 1 : 0} 1 ${pt(p)}z" fill="${YOU}"/><path d="M356 62L${pt(p)}" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`; })() : `<path d="M356 62V42" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`}`;
      return stage(`${FLOOR}<path d="M20 -40H310V4H20z" fill="#8a93ad" stroke="${INK}" stroke-width="3"/>${motor(mx, Y, 30)}${wheels}${rope(line)}<circle cx="${X}" cy="${Y}" r="15" fill="#d99a5b" stroke="${INK}" stroke-width="3"/><path d="M${X} ${Y}L${pt(at(X, Y, 12, -drumTurn))}" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>${hub(X, Y, 5)}
        ${two ? `<circle cx="${rx + 15}" cy="${top - 14}" r="12" fill="url(#red)" stroke="${INK}" stroke-width="3"/>${hub(rx + 15, top - 14, 4)}` : ''}${stones}${clock}
        <text class="tag" x="${mx - 38}" y="67" text-anchor="end">${w.motor}</text>${n ? label(w.wheel1, n > 1 ? 76 : 120, 142, X - 60 * (n - 1) - 12, 92) : ''}${n > 1 ? label(w.wheel2, 150, 180, X - 16, 92) : ''}<text class="tag" x="356" y="112" text-anchor="middle">${w.time}</text>`);
    },
  };
  LAB.works = page(WORKS, 'load', { pairs: 'none', ropes: 'one' }, { says: (s) => [s.load] });
  LAB.wheels = page(WORKS, 'pairs', { ropes: 'one', load: 'heavy' }, { says: (s) => [s.pairs] });
  LAB.ropes = page(WORKS, 'ropes', { pairs: 'one', load: 'heavy' }, { says: (s) => [s.ropes] });

  const SPLIT = { one: 1, two: 2, three: 3 };
  LAB.split = {
    set: { count: ['one', 'two', 'three'] },
    start: { count: 'three' },
    gain: ({ count }) => 1 / SPLIT[count],
    way: () => 1,
    effects: (s) => (s.count === 'one' ? ['same', 'turn'] : ['share', 'turn']),
    says: (s) => [s.count],
    draw(q, w, s) {
      const k = SPLIT[s.count], m = 5, n = 14, r = (n * m) / 2, C = [200, 128], a = q * 1.2, spots = [0, Math.PI, UP].slice(0, k);
      return stage(`${motor(...C, 46)}${gearwheel(...C, n, m, a, 'url(#gold)')}${hub(...C, 8)}${spots.map((d) => {
        const P = at(...C, 2 * r, d), f = 1 / k, [side, to] = d === UP ? [[P[0] + 16, P[1] - 50], Math.PI] : d ? [[P[0] - 52, P[1] - 16], DOWN] : [[P[0] + 52, P[1] + 16], UP];
        return `${gearwheel(...P, n, m, 2 * d + Math.PI + Math.PI / n - a, 'url(#steel)')}${hub(...P, 7)}${d === UP ? '' : way(...P, r + 16, -1)}${push(...side, to, f * 1.1, LOAD)}`;
      }).join('')}${k === 3 ? '' : way(...C, 58, 1)}<text class="tag" x="200" y="216" text-anchor="middle">${w.motor}</text>`);
    },
  };

  const PIN = { short: 14, middle: 28, long: 44 };
  LAB.crank = {
    set: { pin: ['short', 'middle', 'long'] },
    start: { pin: 'middle' },
    gain: ({ pin }) => PIN.middle / PIN[pin],
    effects: (s, g) => [...bigger(g), 'turn'],
    says: (s) => [s.pin],
    draw(q, w, s) {
      const r = PIN[s.pin], C = [104, 100], a = q * 1.6, H = at(...C, r, a), x = H[0] + Math.sqrt(118 ** 2 - (C[1] - H[1]) ** 2), g = this.gain(s), right = Math.sin(a) < 0, mid = C[0] + 118;
      return stage(`${motor(...C, 66)}<circle cx="${C[0]}" cy="${C[1]}" r="54" fill="url(#gold)" stroke="${INK}" stroke-width="3.5"/><circle cx="${C[0]}" cy="${C[1]}" r="${r}" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="2 7" stroke-linecap="round"/>${hub(...C, 8)}
        <path d="M172 76H344M172 124H344" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M172 76H344M172 124H344" stroke="#8a93ad" stroke-width="4" stroke-linecap="round"/><path d="M${(x - 18).toFixed(1)} 82h64v36h-64z" fill="url(#red)" stroke="${INK}" stroke-width="3.5"/>${beam(`M${pt(H)}L${pt([x, C[1]])}`, 8, '#d7deec')}${hub(...H, 7)}${hub(x, C[1], 6)}
        ${push(right ? mid - 14 : mid + 42, 152, right ? 0 : Math.PI, Math.min(1.6, g) * 0.9, LOAD)}<path d="M${mid - r} 182H${mid + r}M${mid - r} 175v14M${mid + r} 175v14" stroke="#fff" stroke-width="3" stroke-linecap="round"/>${soft(w.path, mid, 210)}${way(...C, 78, 1)}${label(w.rod, 196, 34, (H[0] + x) / 2, (H[1] + C[1]) / 2)}<text class="tag" x="316" y="54" text-anchor="middle">${w.slider}</text><text class="tag" x="${C[0]}" y="216" text-anchor="middle">${w.motor}</text>`);
    },
  };

  // Friction trades nothing, so it has its own bars: always the same shove, but not the same way.
  const SLIDE = { rubber: { carpet: 0.08, wood: 0.1, tile: 0.14 }, cloth: { carpet: 0.2, wood: 0.42, tile: 0.64 }, wheels: { carpet: 0.5, wood: 0.85, tile: 1 } };
  const GROUND = { carpet: '#b56fa8', wood: '#e2ab6d', tile: '#e6eefc' };
  const FRICTION = {
    set: { floor: ['carpet', 'wood', 'tile'], under: ['cloth', 'rubber', 'wheels'] },
    gain: () => 1,
    slide: ({ floor, under }) => SLIDE[under][floor],
    bars(s) { return [['push', 0.7, 'you'], ['way', this.slide(s), 'load'], ['heat', 0.7, 'time']]; },
    effects(s) { return [this.slide(s) < 0.45 ? 'rubs' : 'glides']; },
    draw(q, w, s) {
      // The same shove every time: same speed at the start, then friction slows the box down evenly
      const D = this.slide(s), run = 2.6 * D, all = 0.5 + run + 1.5, u = ((q % all) + all) % all, shove = Math.min(1, u / 0.5), k = Math.max(0, Math.min(1, (u - 0.5) / run)), done = k === 1;
      const X = 82, x = X - 24 * (1 - shove) + 254 * D * (1 - (1 - k) ** 2), Y = 178, top = { cloth: Y - 6, rubber: Y - 9, wheels: Y - 16 }[s.under], turn = (x - X) / 8;
      const floor = { carpet: `<path d="M-900 ${Y + 1}H1300" stroke="#d9a3cf" stroke-width="9" stroke-dasharray="3 3"/>`, wood: `<path d="M-900 ${Y + 18}H1300M-900 ${Y + 36}H1300M60 ${Y}v18M210 ${Y}v18M340 ${Y}v18M130 ${Y + 18}v18M280 ${Y + 18}v18" stroke="#b97a4a" stroke-width="2.5"/>`, tile: `<path d="M-900 ${Y + 24}H1300M-20 ${Y}v80M50 ${Y}v80M120 ${Y}v80M190 ${Y}v80M260 ${Y}v80M330 ${Y}v80M400 ${Y}v80" stroke="#9fb0d8" stroke-width="2.5"/>` }[s.floor];
      const under = { cloth: `<path d="M${x - 32} ${Y - 6}h64l4 6h-72z" fill="#ff5a36" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`, rubber: `<path d="M${x - 28} ${Y - 9}h56v9h-56z" fill="#333b5c" stroke="${INK}" stroke-width="2.5"/>`, wheels: [-17, 17].map((d) => `<circle cx="${x + d}" cy="${Y - 9}" r="9" fill="#ffc83a" stroke="${INK}" stroke-width="3"/><path d="M${pt(at(x + d, Y - 9, 6, turn))}L${pt(at(x + d, Y - 9, -6, turn))}" stroke="${INK}" stroke-width="2.5"/>`).join('') }[s.under];
      // Warmth lies along the way. A short way gets just as much, so it glows more.
      const warm = x - X > 1 ? `<path d="M${X} ${Y + 5}H${x.toFixed(1)}" stroke="#ff5a36" stroke-width="10" stroke-linecap="round" opacity="${(0.95 - 0.6 * D).toFixed(2)}"/>` : '';
      const waves = k > 0 && !done ? [0, 1, 2].map((i) => { const v = (((q * 1.6 + i / 3) % 1) + 1) % 1; return `<path d="M${x - 40 - i * 9} ${(Y - 4 - 24 * v).toFixed(1)}q-5 -5 0 -10t0 -10" fill="none" stroke="#ff8a5c" stroke-width="4" stroke-linecap="round" opacity="${Math.sin(Math.PI * v).toFixed(2)}"/>`; }).join('') : '';
      return stage(`<path d="M-900 ${Y}H1300V1500H-900z" fill="${GROUND[s.floor]}"/>${floor}<path d="M-900 ${Y}H1300" stroke="${INK}" stroke-width="3"/>${warm}${waves}${done ? thief(x - 46, Y, 0.8) : ''}${under}
        <rect x="${(x - 25).toFixed(1)}" y="${top - 44}" width="50" height="44" rx="4" fill="#d99a5b" stroke="${INK}" stroke-width="3"/><path d="M${x - 25} ${top - 30}h50M${x} ${top - 44}v14" stroke="${INK}" stroke-width="2.5"/>${fist(X - 24 * (1 - shove) - 27 - 16 * k, top - 16, -TAU / 4)}
        ${push(20, 74, 0, 1, YOU)}<text class="tag" x="76" y="79">${w.push}</text><path d="M${X} ${Y - 78}V${Y}" stroke="#fff" stroke-width="2.5" stroke-dasharray="2 6" stroke-linecap="round"/>${done ? `<path d="M${X} 222H${x.toFixed(1)}M${X} 215v14M${x.toFixed(1)} 215v14" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>` : ''}<text class="tag" x="288" y="24" text-anchor="middle" opacity="${done ? 1 : 0.35}">${w.warm}</text>`);
    },
  };
  LAB.friction = page(FRICTION, 'floor', { under: 'cloth' }, { says: (s) => [s.floor] });
  LAB.under = page(FRICTION, 'under', { floor: 'wood' }, { says: (s) => [s.under] });

  /** The questions about the push, each with experiments that show it. */
  LAB.QUESTIONS = {
    more: ['lever/near', 'pulley/four', 'ramp/flat', 'axle/wide', 'screw/fine', 'gears/small', 'wheels/two', 'ropes/two'],
    less: ['lever/far', 'axle/tiny', 'gears/big', 'crank/long'],
    turn: ['pulley/one', 'lever/middle', 'wedge/middle', 'link/teeth', 'train/two', 'belt/crossed', 'crank/middle'],
    share: ['pulley/four', 'wedge/wide', 'split/three'],
    rubs: ['friction/carpet', 'under/rubber'],
  };
  /** Which parts of the machines above can be tried out here. */
  LAB.PARTS = {
    'bike/crank': 'axle', 'bike/gears': 'gears', 'bike/chain': 'link/chain', 'bike/brake': 'lever', 'bike/bolt': 'screw',
    'barrow/lever': 'lever', 'barrow/ramp': 'ramp', 'barrow/bolt': 'screw', 'scissors/lever': 'lever', 'scissors/wedge': 'wedge', 'scissors/bolt': 'screw',
    'crane/pulley': 'pulley', 'crane/drum': 'axle', 'crane/gears': 'gears', 'crane/balance': 'lever', 'toy/key': 'axle', 'toy/gears': 'gears/big',
    'ecar/gears': 'gears/small', 'ebike/crank': 'axle',
    'engine/steam': 'crank', 'engine/diesel': 'crank', 'clock/gears': 'gears/small',
    'digger/brake': 'under/rubber', 'car/gears': 'gears/small', 'car/tires': 'under/rubber', 'car/steering': 'axle', 'car/brake': 'under/rubber',
  };
  /** Pages that belong together, in this order. */
  LAB.SERIES = [['gears', 'link'], ['train', 'last'], ['belt', 'disc'], ['works', 'wheels', 'ropes'], ['friction', 'under']];
  LAB.ids = Object.keys(LAB).filter((k) => LAB[k].draw);
  /** Settings from an address such as lever/near. Anything missing takes its first or start value. */
  LAB.settings = (id, given = []) => ({ ...LAB[id].fixed, ...Object.fromEntries(Object.entries(LAB[id].set).map(([k, all], i) => [k, all.includes(given[i]) ? given[i] : LAB[id].start?.[k] || all[0]])) });
}
