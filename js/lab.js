// The lab: one simple machine at a time, always with the same stone, so that settings can be compared.
// gain(set) says how much stronger the push arrives than it went in. The way shrinks by just as much:
// the page shows both only as bars. For the wedge and the screw the order of the settings is right,
// but a real screw helps far more than its bars could show.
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
  LAB.gears = {
    set: { mine: ['small', 'middle', 'big'], other: ['small', 'middle', 'big'], link: ['chain', 'teeth'] },
    start: { mine: 'small', other: 'big', link: 'chain' },
    gain: ({ mine, other }) => TEETH[other] / TEETH[mine],
    effects: (s, g) => [...bigger(g), ...(s.link === 'teeth' ? ['turn'] : [])],
    says: (s) => [bigger(TEETH[s.other] / TEETH[s.mine])[0], s.link],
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

  /** The four questions about the push, each with experiments that show it. */
  LAB.QUESTIONS = {
    more: ['lever/near', 'pulley/four', 'ramp/flat', 'axle/wide', 'screw/fine', 'gears/small/big/chain'],
    less: ['lever/far', 'axle/tiny', 'gears/big/small/chain'],
    turn: ['pulley/one', 'lever/middle', 'wedge/middle', 'gears/middle/middle/teeth'],
    share: ['pulley/four', 'wedge/wide'],
  };
  /** Which parts of the machines above can be tried out here. */
  LAB.PARTS = {
    'bike/crank': 'axle', 'bike/gears': 'gears', 'bike/chain': 'gears', 'bike/brake': 'lever', 'bike/bolt': 'screw',
    'barrow/lever': 'lever', 'barrow/ramp': 'ramp', 'barrow/bolt': 'screw', 'scissors/lever': 'lever', 'scissors/wedge': 'wedge', 'scissors/bolt': 'screw',
    'crane/pulley': 'pulley', 'crane/drum': 'axle', 'crane/gears': 'gears', 'crane/balance': 'lever', 'toy/key': 'axle', 'toy/gears': 'gears/big/small/teeth',
    'ecar/gears': 'gears/small/big/teeth', 'ebike/crank': 'axle',
  };
  LAB.ids = Object.keys(LAB).filter((k) => LAB[k].draw);
  /** Settings from an address such as lever/near. Anything missing takes its first or start value. */
  LAB.settings = (id, given = []) => Object.fromEntries(Object.entries(LAB[id].set).map(([k, all], i) => [k, all.includes(given[i]) ? given[i] : LAB[id].start?.[k] || all[0]]));
}
