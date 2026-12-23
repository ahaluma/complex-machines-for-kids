// The lab: one simple machine at a time, always with the same stone, so that settings can be compared.
// gain(set) says how much stronger the push arrives than it went in. The way shrinks by just as much:
// the page shows both only as bars. For the wedge and the screw the order of the settings is right,
// but a real screw helps far more than its bars could show. Optional: weight(set) for a heavier load,
// way(set) and time(set) for their bars, unit for the length of the bars, bars(set) for other bars.
// Every page lets the child change one thing only. Where a drawing knows more settings, page() makes
// several pages of it. The rest stays fixed. LAB.STATIONS says which pages stand at which station.
// Below the experiments are the tasks (LAB.TASKS): something has to work, and only one part does it.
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
  const rock = (x, y) => `<g transform="translate(${pt([x, y])})"><path d="M-22 0q-5-14 1-25q7-10 22-9q17-2 21 10q5 12 0 24z" fill="#8a93ad" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-13 -21q5-7 13-6" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/></g>`;
  let cargo = rock; // what hangs or stands where the stone usually is
  const stone = (x, y) => cargo(x, y);
  /** Draws with something else in place of the stone */
  const swapped = (thing, draw) => { cargo = thing; try { return draw(); } finally { cargo = rock; } };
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
        const flip = r1 > r2, P = [flip ? X2 : X1, y], B = [flip ? X1 : X2, y], r = Math.min(r1, r2), R = Math.max(r1, r2), d = flip ? Math.PI : 0, k = Math.acos((r - R) / 180);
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

  /** A bell that hangs at (x, y). When it rings, it shows. */
  const bell = (x, y, rings, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})${rings ? ' rotate(9)' : ''}"><circle cx="0" cy="-22" r="5" fill="none" stroke="${INK}" stroke-width="3"/><path d="M-20 0q5-4 5-12q1-11 15-11t15 11q0 8 5 12z" fill="url(#gold)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-5 3a5 5 0 0 0 10 0" fill="${INK}"/>${rings ? `<path d="M-28-20q-6 9-2 19M28-20q6 9 2 19" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>` : ''}</g>`;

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
        ${two ? `<circle cx="${rx + 15}" cy="${top - 14}" r="12" fill="url(#red)" stroke="${INK}" stroke-width="3"/>${hub(rx + 15, top - 14, 4)}` : ''}${stones}${s.bare ? '' : clock}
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

  // A seesaw: a big stone near the middle, a small one that can move
  const SEAT = { inner: 45, middle: 90, outer: 140 };
  LAB.seesaw = {
    set: { seat: ['inner', 'middle', 'outer'] },
    gain: () => 1,
    bars: ({ seat }) => [['big', 0.9, 'load'], ['bigway', 45 / 150, 'load'], ['small', 0.45, 'you'], ['smallway', SEAT[seat] / 150, 'you']],
    effects: ({ seat }) => [seat === 'middle' ? 'level' : 'tips'],
    says: (s) => [s.seat],
    draw(q, w, s) {
      const d = SEAT[s.seat], to = { inner: -0.3, middle: 0, outer: 0.3 }[s.seat], u = ((q % 5) + 5) % 5, k = Math.min(1, u / 1.1), a = to * k * k * (3 - 2 * k) + (to ? 0 : 0.05 * Math.sin(q * 2.5));
      const X = 200, Y = 146;
      return stage(`${FLOOR}<path d="M${X} ${Y + 4}l28 ${201 - Y}h-56z" fill="url(#red)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><g transform="rotate(${deg(a)} ${X} ${Y})">${beam(`M42 ${Y}H358`)}<g transform="translate(155 ${Y - 6}) scale(1.35)">${rock(0, 0)}</g><g transform="translate(${X + d} ${Y - 6}) scale(.8)">${rock(0, 0)}</g></g>${hub(X, Y, 7)}
        <text class="tag" x="96" y="${40}" text-anchor="middle">${w.big}</text><text class="tag" x="306" y="40" text-anchor="middle">${w.small}</text>${label(w.pivot, X, 230, X, 192)}`);
    },
  };

  // A wheelbarrow: a lever that turns at one end
  const TRAY = { near: 130, middle: 190, far: 260 };
  LAB.cart = {
    set: { load: ['near', 'middle', 'far'] },
    unit: 20,
    gain: ({ load }) => (340 - 70) / (TRAY[load] - 70),
    effects: (s, g) => bigger(g),
    says: (s) => [s.load],
    draw(q, w, s) {
      const C = [70, 178], a = 0.04 - 0.2 * swing(q), g = this.gain(s), S = at(...C, TRAY[s.load] - 70, a), H = at(...C, 270, a), leg = at(...C, 215, a), foot = at(...leg, 24, a + TAU / 4);
      return stage(`${FLOOR}${beam(`M${pt(leg)}L${pt(foot)}`, 6, '#d7deec')}${beam(`M${pt(C)}L${pt(H)}`, 9, '#ff5a36')}<circle cx="${C[0]}" cy="${C[1]}" r="26" fill="#333b5c" stroke="${INK}" stroke-width="3"/><circle cx="${C[0]}" cy="${C[1]}" r="17" fill="#d7deec" stroke="${INK}" stroke-width="2.5"/>${hub(...C, 7)}<g transform="translate(${pt(S)}) rotate(${deg(a)})">${stone(0, -6)}</g>
        ${push(S[0], S[1] - 48, UP, 1, LOAD)}${fist(H[0] - 6, H[1] - 5)}${push(H[0] + 28, H[1] + 34, UP, 1 / g, YOU)}${label(w.pivot, 70, 232, 70, 184)}`);
    },
  };

  // A wheel rolls over a step. Seen from the step, a small wheel meets a wall, a big one a ramp.
  const ROUND = { small: 24, middle: 40, big: 60 }, STEP = 20;
  const reach = (r) => Math.sqrt(2 * r * STEP - STEP * STEP);
  LAB.bump = {
    set: { size: ['small', 'middle', 'big'] },
    gain: ({ size }) => reach(ROUND[size]) / STEP,
    effects: (s, g) => bigger(g),
    says: (s) => [s.size],
    draw(q, w, s) {
      const r = ROUND[s.size], g = this.gain(s), d = reach(r), E = 200, x = 70 + 160 * swing(q), y = x < E - d ? 205 - r : x < E ? 205 - STEP - Math.sqrt(r * r - (E - x) ** 2) : 205 - STEP - r, a = (x - 70) / r, top = y - r - 7;
      return stage(`${FLOOR}<path d="M${E} 205v${-STEP}H1300V205z" fill="#8a93ad" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${beam(`M${x} ${y}V${top}`, 5, '#d7deec')}<circle cx="${x}" cy="${y}" r="${r - 3}" fill="none" stroke="${INK}" stroke-width="11"/><circle cx="${x}" cy="${y}" r="${r - 3}" fill="none" stroke="#8f7fd0" stroke-width="6"/><circle cx="${x}" cy="${y}" r="${r - 8}" fill="none" stroke="#ffc83a" stroke-width="3"/>${[0, 1, 2].map((i) => `<path d="M${pt(at(x, y, r - 8, a + (i * TAU) / 6))}L${pt(at(x, y, 8 - r, a + (i * TAU) / 6))}" stroke="${i ? '#fff' : '#ff5a36'}" stroke-width="3"/>`).join('')}${beam(`M${x - 28} ${top}H${x + 28}`, 6)}${hub(x, y, 6)}${stone(x, top - 5)}
        ${rope(`M${x} ${y}H${x + r + 26}`)}${fist(x + r + 30, y, TAU / 4)}${push(x + r + 38, y - 26, 0, 1 / g, YOU)}${label(w.step, 236, 234, E + 10, 194)}`);
    },
  };

  // A gear pushes a straight bar with teeth: turning becomes pushing
  const PINION = { small: 8, middle: 12, big: 18 };
  LAB.rack = {
    set: { gear: ['small', 'middle', 'big'] },
    gain: ({ gear }) => 50 / (PINION[gear] * 2.5),
    effects: (s, g) => [...bigger(g), 'turn'],
    says: (s) => [s.gear],
    draw(q, w, s) {
      const n = PINION[s.gear], m = 5, r = (n * m) / 2, g = this.gain(s), Y = 146, X = 250, C = [X - r, Y], turn = 1.5 * swing(q), up = r * turn, H = at(...C, 50, Math.PI + 0.75 - turn), pitch = Math.PI * m;
      let teeth = '';
      for (let k = -5; k < 8; k++) { const y = Y + pitch / 2 + k * pitch - up; if (y > 112 - up && y < 204 - up) teeth += `M${X + 6} ${(y - 6).toFixed(1)}L${X - 5} ${(y - 2.5).toFixed(1)}V${(y + 2.5).toFixed(1)}L${X + 6} ${(y + 6).toFixed(1)}z`; }
      return stage(`${FLOOR}<path d="${teeth}M${X + 5} ${106 - up}h18v${98}h-18z" fill="url(#steel)" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>${beam(`M${X - 14} ${104 - up}H${X + 42}`, 6)}${stone(X + 14, 99 - up)}${gearwheel(...C, n, m, Math.PI / n - turn, 'url(#gold)')}<path d="M${X + 30} 128h16v62h-16z" fill="#5b6794" stroke="${INK}" stroke-width="3"/>
        ${beam(`M${pt(C)}L${pt(H)}`, 6, '#ff5a36')}${hub(...C, 7)}${fist(H[0], H[1] + 6)}${push(C[0] - 84, 96, DOWN, 1 / g, YOU)}${push(X + 74, 100, UP, 1, LOAD)}${label(w.rack, 338, 160, X + 16, 170 - up)}${label(w.gear, 130, 226, C[0] - r * 0.4, Y + r * 0.7)}`);
    },
  };

  // Two gears shaped like cut-off cones pass the turning on round a corner
  LAB.corner = {
    set: { side: ['left', 'right'] },
    gain: () => 1,
    effects: () => ['same', 'turn'],
    says: (s) => [s.side],
    draw(q, w, s) {
      const a = q * 1.3, dir = s.side === 'left' ? 1 : -1, X = 200, Y = 148, i = 18, o = 44, d = -dir, ink = `stroke="${INK}" stroke-width="3" stroke-linejoin="round"`;
      const lines = (rot, spot) => { let p = ''; for (let k = 0; k < 14; k++) { const f = (((rot + (k * TAU) / 14) % TAU) + TAU) % TAU; if (Math.cos(f) > 0.05) p += `M${pt(spot(i, Math.sin(f)))}L${pt(spot(o, Math.sin(f)))}`; } return `<path d="${p}" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`; };
      const h = 34 * Math.cos(a), arm = [76, Y + 34 * Math.sin(a)], flat = dir * a, b = 58 * Math.cos(flat);
      return stage(`${FLOOR}<path d="M${X - 5} 36h10V${Y - o}h-10z" fill="url(#rod)" ${ink}/><path d="M76 ${Y - 5}H${dir > 0 ? X - o : X + i}v10H76z" fill="url(#steel)" ${ink}/><path d="M112 ${Y + 6}h20l6 51h-32z" fill="#5b6794" ${ink}/>
        <path d="M${X - i} ${Y - i}H${X + i}L${X + o} ${Y - o}H${X - o}z" fill="url(#steel)" ${ink}/>${lines(flat, (r, k) => [X + r * k, Y - r])}<path d="M${X + d * i} ${Y - i}V${Y + i}L${X + d * o} ${Y + o}V${Y - o}z" fill="url(#gold)" ${ink}/>${lines(a, (r, k) => [X + d * r, Y + r * k])}
        ${beam(`M76 ${Y}L${pt(arm)}`, 7, '#ff5a36')}${beam(`M${pt(arm)}h-22`, 6, '#d99a5b')}${fist(arm[0] - 20, arm[1] + 6)}
        <ellipse cx="${X}" cy="34" rx="62" ry="15" fill="url(#red)" ${ink}/>${[0, 1, 2].map((k) => { const f = flat + (k * TAU) / 3, p = [X + 50 * Math.sin(f), 32 + 10 * Math.cos(f)]; return `<g opacity="1"><circle cx="${p[0].toFixed(1)}" cy="${(p[1] - 9).toFixed(1)}" r="8" fill="${k ? '#ffc83a' : '#fff'}" stroke="${INK}" stroke-width="2.5"/></g>`; }).join('')}
        ${push(X - dir * 30, 72, dir > 0 ? 0 : Math.PI, 0.7, dir > 0 ? CW : CCW)}${label(w.top, 330, 24, X + 56, 34)}${label(w.crank, 60, 232, 74, Y + 8)}`);
    },
  };

  // A disc with noses: every nose lifts the rod once in a turn
  const NOSES = { one: 1, two: 2, three: 3 };
  LAB.cam = {
    set: { noses: ['one', 'two', 'three'] },
    gain: () => 1,
    bars: ({ noses }) => [['turn', 1 / 3.1, 'you'], ['knocks', NOSES[noses] / 3.1, 'load']],
    effects: () => ['turn'],
    says: (s) => [s.noses],
    draw(q, w, s) {
      const n = NOSES[s.noses], C = [200, 148], a = q * 1.6, R = (f) => { const part = TAU / n, d = Math.abs(((((f - a) % part) + part * 1.5) % part) - part / 2); return 32 + 20 * Math.cos(Math.min(TAU / 4, d * 1.8)) ** 2; };
      const shape = Array.from({ length: 72 }, (_, i) => `${i ? 'L' : 'M'}${pt(at(...C, R((i * TAU) / 72), (i * TAU) / 72))}`).join('') + 'z', lift = R(UP + TAU), foot = C[1] - lift, hit = lift > 49;
      return stage(`${motor(...C, 58)}<path d="${shape}" fill="url(#gold)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${pt(C)}L${pt(at(...C, 24, a))}" stroke="#ff5a36" stroke-width="5" stroke-linecap="round"/>${hub(...C, 8)}
        <path d="M${C[0] - 5} ${foot - 58}h10v${52}h-10z" fill="url(#rod)" stroke="${INK}" stroke-width="2.5"/><circle cx="${C[0]}" cy="${foot - 6}" r="6" fill="#d7deec" stroke="${INK}" stroke-width="2.5"/><circle cx="${C[0]}" cy="${foot - 60}" r="7" fill="url(#red)" stroke="${INK}" stroke-width="2.5"/><path d="M168 58h22v14h-22zM210 58h22v14h-22z" fill="#5b6794" stroke="${INK}" stroke-width="2.5"/>
        ${bell(200, 22, hit)}${label(w.nose, 326, 120, ...at(...C, 42, a))}${label(w.rod, 96, 84, 196, foot - 30)}<text class="tag" x="200" y="230" text-anchor="middle">${w.motor}</text>`);
    },
  };

  // ------------------------------------------------------------------------------------------ tasks
  // A task has a few parts to choose from. ends says how it ends with each of them: only one 'works'.
  // Before it runs, the child is asked what will happen (LAB.ENDS). draw(q, w, o) shows it with part o, from q = 0 on; without o it shows where a part is missing (at).
  const run = (q, time = 2) => Math.max(0, Math.min(1, q / time));
  /** Too heavy: everything trembles for a while, but nothing moves */
  const shake = (q) => (q > 0 && q < 2.5 ? (Math.sin(q * 45) + 1) / 2 : 0);
  /** The turn at which swing() stands at p */
  const back = (p) => Math.acos(1 - 2 * p);
  const hole = (x, y, r = 26) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffc83a" stroke="${INK}" stroke-width="3" stroke-dasharray="7 5"/><path d="M${x - r * 0.28} ${y - r * 0.2}q0-${r * 0.36} ${r * 0.28}-${r * 0.36}t${r * 0.28} ${r * 0.32}q0 ${r * 0.2}-${r * 0.28} ${r * 0.4}v${r * 0.1}M${x} ${y + r * 0.52}v.1" fill="none" stroke="${INK}" stroke-width="${r * 0.17}" stroke-linecap="round"/>`;
  /** A dashed line that has to be reached, with a word */
  const goal = (x1, x2, y, text, tx = (x1 + x2) / 2, ty = y - 9) => `<path d="M${x1} ${y}H${x2}" stroke="#7fe0b0" stroke-width="4" stroke-dasharray="9 7" stroke-linecap="round"/><text class="tag" x="${tx}" y="${ty}" text-anchor="middle">${text}</text>`;
  const cross = (x, y) => `<path d="M${x - 11} ${y - 11}l22 22m0-22l-22 22" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M${x - 11} ${y - 11}l22 22m0-22l-22 22" stroke="#ff5a36" stroke-width="6.5" stroke-linecap="round"/>`;
  const sack = (x, y) => `<path d="M${x - 17} ${y}q-9-17 6-28l-6-9h34l-6 9q15 11 6 28z" fill="#e9d3a6" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${x - 11} ${y - 28}h22" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
  const buoy = (x, y) => `<circle cx="${x}" cy="${y - 17}" r="13" fill="none" stroke="${INK}" stroke-width="13"/><circle cx="${x}" cy="${y - 17}" r="13" fill="none" stroke="#fff" stroke-width="8"/><circle cx="${x}" cy="${y - 17}" r="13" fill="none" stroke="#ff5a36" stroke-width="8" stroke-dasharray="10.2 10.2"/>`;
  const basket = (x, y) => `<path d="M${x - 12} ${y - 17}q12-26 24 0" fill="none" stroke="${INK}" stroke-width="4"/><path d="M${x - 13} ${y - 26}h16v14h-16zM${x} ${y - 23}h14v12h-14z" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M${x - 19} ${y - 17}h38l-5 17h-28z" fill="#d99a5b" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  const barrel = (x, y, a) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="16" fill="#d99a5b" stroke="${INK}" stroke-width="3"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10" fill="none" stroke="${INK}" stroke-width="1.8"/><path d="M${pt(at(x, y, 9, a))}L${pt(at(x, y, -9, a))}" stroke="${INK}" stroke-width="2.5"/>`;
  /** A clock that shows how much time is left: f from 0 to 1 */
  const timer = (x, y, f, text) => { const e = Math.min(0.999, f), p = at(x, y, 19, UP + e * TAU); return `<circle cx="${x}" cy="${y}" r="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>${f > 0 ? `<path d="M${x} ${y}V${y - 19}A19 19 0 ${e > 0.5 ? 1 : 0} 1 ${pt(p)}z" fill="${YOU}"/>` : ''}<path d="M${x} ${y}L${pt(p)}" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><text class="tag" x="${x}" y="${y + 42}" text-anchor="middle">${text}</text>`; };

  /** A board over a wooden block, a stone on its left end. The end that is lower lies on the ground. */
  const plank = (q, o, heavy, size, under, over) => {
    if (!o) return stage(`${FLOOR}${under}${beam('M50 198H350')}<g transform="translate(66 192) scale(${size})">${rock(0, 0)}</g>${fist(334, 190)}${hole(200, 158)}${over}`);
    const x = PIVOT[o], h = 34, p = heavy.includes(o) ? 0.02 * shake(q) : run(q), a0 = -Math.asin(h / (x - 60)), a1 = Math.asin(h / (340 - x)), a = a0 + (a1 - a0) * p, L = at(x, 171, 60 - x, a), R = at(x, 171, 340 - x, a);
    return stage(`${FLOOR}${under}<path d="M${x} 175l17 30h-34z" fill="url(#red)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${beam(`M${pt(at(x, 171, 46 - x, a))}L${pt(at(x, 171, 354 - x, a))}`)}<g transform="translate(${pt([L[0] + 4, L[1] - 6])}) scale(${size})">${rock(0, 0)}</g>${fist(R[0], R[1] - 7)}${push(R[0] + 28, R[1] - 60, DOWN, 1, YOU)}${over}`);
  };

  const DRY = { short: 20, middle: 50, long: 88 }, BOARD = { short: 46, middle: 150 }, SLAB = { short: 38, middle: 95, long: 160 };
  /** A stone on the rope of a drum at (292, 104) that has turned this far */
  const winch = (turn) => `<circle cx="292" cy="104" r="16" fill="#d99a5b" stroke="${INK}" stroke-width="3"/>${hub(292, 104, 6)}${rope(`M276 104V${173 - 14 * turn}`)}${rock(276, 203 - 14 * turn)}`;
  const bricks = (d) => `<path d="${d}" fill="#b06a4a" stroke="${INK}" stroke-width="3"/>`;
  /** All ways a task can end, in the order in which the question names them */
  LAB.ENDS = ['works', 'heavy', 'low', 'near', 'over', 'wall', 'rope', 'unfit', 'slow', 'wrong', 'apart'];
  LAB.TASKS = {
    net: {
      ends: { near: 'works', middle: 'heavy', far: 'heavy' },
      draw: (q, w, o) => plank(q, o, ['middle', 'far'], 1.4, `<path d="M20 203H112M24 196H108M32 190v15M46 190v15M60 190v15M74 190v15M88 190v15M102 190v15" stroke="#7fe0b0" stroke-width="2.5"/>`, `${label(w.net, 60, 232, 40, 202)}`),
    },
    chest: {
      ends: { near: 'low', middle: 'works', far: 'heavy' },
      draw: (q, w, o) => plank(q, o, ['far'], 1.1, '', goal(16, 150, 143, w.goal, 78, 92)),
    },
    well: {
      ends: { short: 'heavy', middle: 'works', long: 'wall' },
      draw(q, w, o) {
        const C = [180, 62], r = DRY[o] || 0, turn = !o ? 0 : o === 'short' ? 0.05 * shake(q) : o === 'middle' ? 4.9 * run(q, 2.6) : 3.42 * run(q, 1.8), a = 2.05 + turn, up = 12 * turn, foot = 203 - up, H = at(...C, r, a);
        return stage(`${FLOOR}<path d="M246 -900H1300V205H246z" fill="#b06a4a" stroke="${INK}" stroke-width="3"/><path d="M246 20H400M246 66H400M246 112H400M246 158H400M300 20v46M340 66v46M290 112v46M350 158v46" stroke="${INK}" stroke-width="2" opacity=".5"/>${beam('M128 200V48', 7)}${beam('M232 200V48', 7)}
          ${rope(`M168 62V${foot - 24}`)}<path d="M154 ${foot - 24}h28l-4 26h-20z" fill="#8fd3f4" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${beam('M122 62H238', 12)}<path d="M136 170h64v35h-64z" fill="#8a93ad" stroke="${INK}" stroke-width="3"/><path d="M136 187h64M158 170v17M178 187v18" stroke="${INK}" stroke-width="2"/>
          ${o ? `<circle cx="${C[0]}" cy="${C[1]}" r="${r}" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="2 7" stroke-linecap="round"/>${beam(`M${pt(C)}L${pt(H)}`, 7, '#ff5a36')}${hub(...C, 8)}${fist(H[0], H[1] + 6)}${o === 'long' && run(q, 1.8) === 1 ? cross(246, H[1]) : ''}` : hole(...C)}${label(w.wall, 330, 232, 300, 180)}${label(w.bucket, 60, 150, 160, Math.min(186, foot - 10))}`);
      },
    },
    lift: {
      ends: { one: 'heavy', two: 'works', four: 'rope' },
      draw(q, w, o) {
        const p = !o ? 0 : o === 'one' ? 0.02 * shake(q) : run(q, 2.4);
        return swapped(sack, () => LAB.pulley.draw(back(p), { carry: '', ...w }, { ropes: o || 'one' })) + goal(14, 96, 153, w.goal, 52) + (o ? (o === 'four' && p === 1 ? cross(250, 196) : '') : hole(178, 88, 34));
      },
    },
    barrel: {
      ends: { short: 'heavy', middle: 'works', long: 'unfit' },
      draw(q, w, o) {
        const top = 135, b = BOARD[o], ok = o === 'middle', lever = o === 'lever', rocks = !w.rock ? '' : `<path d="M-900 205V60L-40 70L30 92L84 100L102 205z" fill="#8a93ad" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
        const quay = `<path d="M300 ${top}H1300V205H300z" fill="#d99a5b" stroke="${INK}" stroke-width="3"/><path d="M300 152H400M300 170H400M300 188H400" stroke="${INK}" stroke-width="1.8"/><path d="M352 ${top}V60H1300V${top}z" fill="#ff9a7d" stroke="${INK}" stroke-width="3"/>`;
        let board = '', B = [146, 189], a = 0;
        if (b) {
          const t = Math.atan2(-70, b), p = ok ? run(q, 2.4) : 0.06 + 0.03 * shake(q), n = [Math.sin(t), -Math.cos(t)], way = p * 1.0, x0 = 300 - b, end = [326, top - 16];
          board = beam(`M${x0} 203L302 ${top}`, 7);
          B = ok && p > 0.86 ? [0, 1].map((i) => { const s = [x0 + b * 0.96 + 20 * n[0], 205 - 70 * 0.96 + 20 * n[1]][i]; return s + (end[i] - s) * ((p - 0.86) / 0.14); }) : [x0 + b * (way / 0.86) * 0.96 + 20 * n[0], 205 - 70 * (way / 0.86) * 0.96 + 20 * n[1]];
          a = p * 9;
        } else if (lever) {
          // The barrel lies on the short end of a lever, the hand presses on the long one
          const p = run(q), h = 18, a0 = Math.asin(h / 72), t = a0 - (a0 + Math.asin(h / 92)) * p, L = at(200, 187, -92, t), R = at(200, 187, 72, t);
          B = [R[0], R[1] - 22]; a = 0.2 * p;
          board = `<path d="M200 189l11 16h-22z" fill="url(#red)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${beam(`M${pt(at(200, 187, -106, t))}L${pt(at(200, 187, 88, t))}`, 7)}${fist(L[0], L[1] - 6)}${push(L[0] - 28, L[1] - 58, DOWN, 1, YOU)}`;
        } else if (o) board = beam(`M72 96L330 ${top - 3}`, 7);
        return stage(`${FLOOR}${quay}${rocks}${board}${barrel(...B, a)}${o === 'long' ? cross(84, 82) : lever ? '' : b ? push(B[0] - 58, B[1] - 6, ok ? -0.35 : -0.6, 0.9, YOU) : hole(222, 130)}${label(w.rock, 48, 232, 50, 180)}<text class="tag" x="350" y="232" text-anchor="middle">${w.quay}</text>`);
      },
    },
    slab: {
      ends: { short: 'heavy', middle: 'works', long: 'wall' },
      draw(q, w, o) {
        const L = SLAB[o] || 95, H = 40, T = !o ? 190 : o === 'short' ? 191 + shake(q) : 190 + 96 * run(q, 2.2), up = Math.max(0, Math.min(H, ((T - 190) / L) * H)), t = Math.asin(up / 100);
        return stage(`${FLOOR}<path d="M292 -900H1300V205H292z" fill="#b06a4a" stroke="${INK}" stroke-width="3"/><path d="M292 40H400M292 86H400M292 132H400M292 178H400M340 40v46M320 86v46M350 132v46" stroke="${INK}" stroke-width="2" opacity=".5"/>${o ? `<path d="M${T} 204H${T - L}V${204 - H}z" fill="url(#red)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` : ''}<g transform="rotate(${deg(t)} 290 204)"><path d="M190 204V164q0-6 6-6h88q6 0 6 6v40z" fill="#8a93ad" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M202 168h30" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/></g>
          ${o ? `${fist(T - L - 4, 186, -TAU / 4)}${push(Math.max(8, T - L - 62), 146, 0, 1, YOU)}` : hole(130, 176)}${goal(110, 190, 165, w.goal, 150, 116)}${o === 'long' && run(q, 2.2) === 1 ? cross(292, 196) : ''}${label(w.wall, 344, 232, 320, 190)}`);
      },
    },
    jack: {
      ends: { fine: 'works', middle: 'heavy', coarse: 'heavy' },
      draw: (q, w, o) => LAB.screw.draw(back(!o ? 0 : o === 'fine' ? run(q, 3) : 0.008 * shake(q)), w, { thread: o || 'fine' }) + (o ? '' : hole(200, 154, 30)),
    },
    flour: {
      ends: { small: 'works', middle: 'heavy', big: 'heavy' },
      draw: (q, w, o) => swapped(sack, () => LAB.gears.draw(back(!o ? 0 : o === 'small' ? run(q, 3) : 0.004 * shake(q)), { mine: '', other: '' }, { mine: o || 'middle', other: 'middle', link: 'chain' })) + (o ? '' : hole(88, 72, 44)),
    },
    rescue: {
      ends: { small: 'slow', middle: 'slow', big: 'works' },
      // The hand always turns equally fast: the smaller its gear, the longer it takes
      draw(q, w, o) {
        const t = run(q, 1.8), way = { small: 4.8, middle: 3, big: 2 }[o];
        return swapped(buoy, () => LAB.gears.draw(back(o ? Math.min(1, (2 * t) / way) : 0), { mine: '', other: '' }, { mine: o || 'middle', other: 'middle', link: 'chain' })) + goal(250, 330, 143, '') + timer(366, 26, t, w.time) + (o ? '' : hole(88, 72, 44));
      },
    },
    hoist: {
      ends: { bigopen: 'works', smallopen: 'heavy', bigcross: 'wrong' },
      draw(q, w, o) {
        const [other, wheel] = [o === 'smallopen' ? 'small' : 'big', { bigopen: 'open', smallopen: 'open', bigcross: 'crossed' }[o]], turn = o === 'smallopen' ? 0.01 * shake(q) : o ? run(q, 2.6) * 3.6 : 0, down = o === 'bigcross', up = down ? 0 : 14 * turn * (DISC.middle / DISC.big), slack = down ? 14 * turn * 0.65 : 0, x = 276, foot = 203 - up;
        const pull = `<circle cx="292" cy="104" r="16" fill="#d99a5b" stroke="${INK}" stroke-width="3"/>${hub(292, 104, 6)}${rope(slack > 2 ? `M${x} 104V140q${-slack} 14 0 ${foot - 172}` : `M${x} 104V${foot - 30}`)}${rock(x, foot)}`;
        return LAB.belt.draw(turn / 1.4, { first: '', last: '', belt: '' }, { run: wheel || 'open', other: o ? other : 'middle' }) + `${FLOOR}<text class="tag" x="96" y="232" text-anchor="middle">${w.motor}</text>` + (o ? pull : rock(276, 204) + hole(292, 104, 44));
      },
    },
    post: {
      ends: { none: 'works', one: 'slow', two: 'slow' },
      draw(q, w, o) {
        const t = run(q, 0.95);
        return swapped(basket, () => LAB.works.draw(0.95 * t, { ...w, time: '' }, { pairs: o || 'none', ropes: 'one', load: 'light', bare: true })) + goal(216, 300, 156, '') + timer(356, 50, t, w.time) + (o ? '' : hole(180, 118, 28));
      },
    },
    bell: {
      ends: { short: 'near', middle: 'near', long: 'works' },
      draw(q, w, o) {
        const r = PIN[o || 'short'], reachTo = Math.cos((q + 2) * 1.6) * r;
        return LAB.crank.draw(q + 2, { ...w, path: '', slider: '' }, { pin: o || 'short' }) + bell(336, 82, o === 'long' && reachTo > 36, 1.25) + (o ? '' : hole(104, 100, 34));
      },
    },
    parcel: {
      ends: { carpet: 'near', wood: 'works', tile: 'over' },
      draw(q, w, o) {
        const end = 0.55 + 2.6 * (SLIDE.cloth[o] || 0);
        return LAB.friction.draw(o ? Math.max(0, Math.min(q, end + 0.2)) : 0, { push: w.push, warm: '' }, { floor: o || 'wood', under: 'cloth' }) + `<path d="M160 180H226" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M160 180H226" stroke="#7fe0b0" stroke-width="6" stroke-linecap="round"/><path d="M226 178V96" stroke="${INK}" stroke-width="4"/><path d="M226 96h34l-8 11 8 11h-34z" fill="#7fe0b0" stroke="${INK}" stroke-width="2.5"/>` + (o ? '' : `<rect x="-20" y="188" width="440" height="60" fill="#17306b"/>${hole(200, 214, 24)}`);
      },
    },
    // Which machine helps? Two machines to choose from.
    top: {
      ends: { lever: 'low', ramp: 'works' },
      draw: (q, w, o) => LAB.TASKS.barrel.draw(q, w, o === 'ramp' ? 'middle' : o),
    },
    shed: {
      ends: { crank: 'wall', pulley: 'works' },
      draw(q, w, o) {
        const walls = bricks('M-900 -900H98V205H-900z') + bricks('M292 -900H1300V205H292z') + `<path d="M0 46H98M0 98H98M0 150H98M50 -6v52M30 46v52M60 98v52M36 150v54M292 46H400M292 98H400M292 150H400M340 -6v52M360 46v52M330 98v52M356 150v54" stroke="${INK}" stroke-width="2" opacity=".5"/>`;
        if (!o) return stage(`${FLOOR}${walls}${sack(195, 203)}${hole(195, 76, 40)}${label(w.wall, 344, 232, 330, 190)}`);
        if (o === 'pulley') return swapped(sack, () => LAB.pulley.draw(back(run(q, 2.4)), { carry: '', wheel: '' }, { ropes: 'two' })) + walls + label(w.wall, 344, 232, 330, 190);
        const C = [195, 60], turn = 0.86 * run(q, 1.6), H = at(...C, 108, 1.75 + turn), foot = 203 - 12 * turn;
        return stage(`${FLOOR}${walls}${beam('M195 -40V60', 5, '#d7deec')}${rope(`M183 60V${foot - 34}`)}${sack(183, foot)}<circle cx="195" cy="60" r="14" fill="#d99a5b" stroke="${INK}" stroke-width="3"/><circle cx="195" cy="60" r="108" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="2 7" stroke-linecap="round"/>${beam(`M${pt(C)}L${pt(H)}`, 7, '#ff5a36')}${hub(...C, 8)}${fist(H[0], H[1] + 6)}${run(q, 1.6) === 1 ? cross(98, H[1]) : ''}${label(w.wall, 344, 232, 330, 190)}`);
      },
    },
    slate: {
      ends: { cart: 'heavy', wedge: 'works' },
      draw(q, w, o) {
        if (o !== 'cart') return LAB.TASKS.slab.draw(q, w, o ? 'middle' : null);
        const up = 2.5 * shake(q);
        return LAB.TASKS.slab.draw(0, w, null).replace(hole(130, 176), '') + `${beam('M128 196V178', 5, '#d7deec')}${beam('M44 184L156 168', 8, '#ff5a36')}<path d="M54 178l10-34h62l-14 26z" fill="#ff9a7d" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="44" cy="186" r="18" fill="#333b5c" stroke="${INK}" stroke-width="3"/>${hub(44, 186, 8)}<g transform="translate(0 ${-up})">${fist(196, 164)}</g>${push(196, 112, UP, 1, YOU)}`;
      },
    },
    tower: {
      ends: { rack: 'low', drum: 'works' },
      draw(q, w, o) {
        const p = run(q, 2.6), frame = `${FLOOR}<path d="M120 -40H300V-4H120z" fill="#8a93ad" stroke="${INK}" stroke-width="3"/>`, line = goal(236, 330, 44, w.goal, 316, 32);
        if (!o) return stage(`${frame}${bell(214, 198, false)}${hole(214, 110, 36)}${line}`);
        if (o === 'rack') {
          const up = 34 * p, C = [178, 170]; let teeth = '';
          for (let k = 0; k < 4; k++) { const y = 146 + k * 15.7 - up; teeth += `M206 ${y - 6}L195 ${y - 2.5}V${y + 2.5}L206 ${y + 6}z`; }
          const a = -up / 20, H = at(...C, 44, Math.PI + 0.6 + a);
          return stage(`${frame}<path d="${teeth}M205 ${136 - up}h18v68h-18z" fill="url(#steel)" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>${bell(214, 128 - up, false)}${gearwheel(...C, 8, 5, a, 'url(#gold)')}${beam(`M${pt(C)}L${pt(H)}`, 6, '#ff5a36')}${hub(...C, 6)}${fist(H[0], H[1] + 6)}${line}${p === 1 ? cross(214, 186) : ''}`);
        }
        const up = 158 * p, a = -9 * p + 2.4, C = [120, 160], H = at(...C, 36, a), y = 202 - up;
        return stage(`${frame}${beam('M214 -10V8', 4, '#d7deec')}${rope(`M108 160L205 8A9 9 0 0 1 223 8`)}${rope(`M214 8V${y - 26}`)}<circle cx="214" cy="8" r="9" fill="url(#red)" stroke="${INK}" stroke-width="3"/>${bell(214, y, p === 1)}<path d="M104 205l10-45h12l10 45z" fill="#5b6794" stroke="${INK}" stroke-width="3"/><circle cx="${C[0]}" cy="${C[1]}" r="18" fill="#d99a5b" stroke="${INK}" stroke-width="3"/>${beam(`M${pt(C)}L${pt(H)}`, 6, '#ff5a36')}${hub(...C, 6)}${fist(H[0], H[1] + 6)}${line}`);
      },
    },
    far: {
      ends: { gears: 'apart', belt: 'works' },
      draw(q, w, o) {
        const turn = o ? 3.6 * run(q, 2.6) : 0, text = `<text class="tag" x="96" y="232" text-anchor="middle">${w.motor}</text>`;
        if (o === 'belt') return LAB.belt.draw(turn / 1.4, { first: '', last: '', belt: '' }, { run: 'open', other: 'middle' }) + FLOOR + text + winch(turn * 0.9);
        return stage(`${FLOOR}${motor(96, 104, 50)}${o ? `${gearwheel(96, 104, 14, 5, turn, 'url(#gold)')}${hub(96, 104, 7)}${gearwheel(292, 104, 14, 5, 0, 'url(#steel)')}` : ''}${winch(0)}${o ? (run(q, 2.6) === 1 ? cross(192, 104) : '') : hole(192, 104, 34)}${text}`);
      },
    },
  };

  /** The questions about the push, each with experiments that show it. */
  LAB.QUESTIONS = {
    more: ['lever/near', 'pulley/four', 'ramp/flat', 'axle/wide', 'cart/near', 'bump/big', 'screw/fine', 'gears/small', 'wheels/two', 'ropes/two'],
    less: ['lever/far', 'axle/tiny', 'gears/big', 'crank/long'],
    turn: ['pulley/one', 'lever/middle', 'wedge/middle', 'link/teeth', 'train/two', 'belt/crossed', 'rack/middle', 'corner/left', 'cam/one', 'crank/middle'],
    share: ['pulley/four', 'wedge/wide', 'split/three'],
    rubs: ['friction/carpet', 'under/rubber'],
  };
  /** Which parts of the machines above can be tried out here. */
  LAB.PARTS = {
    'bike/crank': 'axle', 'bike/gears': 'gears', 'bike/chain': 'link/chain', 'bike/brake': 'lever', 'bike/bolt': 'screw',
    'barrow/lever': 'cart', 'barrow/ramp': 'ramp', 'barrow/bolt': 'screw', 'scissors/lever': 'lever', 'scissors/wedge': 'wedge', 'scissors/bolt': 'screw',
    'crane/pulley': 'pulley', 'crane/drum': 'axle', 'crane/gears': 'gears', 'crane/balance': 'lever', 'toy/key': 'axle', 'toy/gears': 'gears/big',
    'ecar/gears': 'gears/small', 'ebike/crank': 'axle',
    'engine/steam': 'crank', 'engine/diesel': 'crank', 'clock/gears': 'gears/small',
    'digger/brake': 'under/rubber', 'car/gears': 'gears/small', 'car/tires': 'under/rubber', 'car/steering': 'axle', 'car/brake': 'under/rubber',
  };
  /** The stations and their pages: first the experiments, then the tasks. A station is called like its first page. */
  LAB.STATIONS = {
    lever: ['lever', 'seesaw', 'cart', 'net', 'chest'],
    axle: ['axle', 'bump', 'well'],
    pulley: ['pulley', 'lift'],
    ramp: ['ramp', 'barrel'],
    wedge: ['wedge', 'slab'],
    screw: ['screw', 'jack'],
    gears: ['gears', 'link', 'train', 'last', 'rack', 'corner', 'flour', 'rescue'],
    belt: ['belt', 'disc', 'hoist'],
    works: ['works', 'wheels', 'ropes', 'split', 'post'],
    crank: ['crank', 'cam', 'bell'],
    friction: ['friction', 'under', 'parcel'],
    top: ['top', 'shed', 'slate', 'tower', 'far'], // only tasks: which machine helps?
  };
  LAB.pages = Object.values(LAB.STATIONS).flat();
  LAB.ids = Object.keys(LAB).filter((k) => LAB[k].draw);
  /** Settings from an address such as lever/near. Anything missing takes its first or start value. */
  LAB.settings = (id, given = []) => ({ ...LAB[id].fixed, ...Object.fromEntries(Object.entries(LAB[id].set).map(([k, all], i) => [k, all.includes(given[i]) ? given[i] : LAB[id].start?.[k] || all[0]])) });
}
