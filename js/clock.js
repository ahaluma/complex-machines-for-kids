// The pendulum clock: a spring pushes, gears share it out, the escapement lets one tooth pass at a
// time, and the pendulum says when. The spring is the one from js/toy.js.
{
  const { TAU, at, pt, deg, stage, label, hub, soft, gearwheel } = CLOSE;
  const { spiral } = MACHINES.toy.shared;
  const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const YELLOW = '#ffc83a', WOOD = '#a86c35', PAPER = '<rect x="-900" y="-900" width="2200" height="2400" fill="#fff4d6"/>';
  const put = (inner, x, y, k = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${inner}</g>`;
  /** A rod with a disc, hanging from (0, 0). a: how far it swings out, in radians */
  const pendulum = (len, a, r = 15) => `<g transform="rotate(${deg(a)})"><path d="M0 0V${len}" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M0 0V${len}" stroke="#d7deec" stroke-width="4" stroke-linecap="round"/><circle cy="${len}" r="${r}" fill="url(#gold)" stroke="${INK}" stroke-width="3"/><circle cy="${len}" r="${r}" fill="${YELLOW}" stroke="${INK}" stroke-width="3"/></g>`;
  /** A clock face. m, h: turns of the two hands since twelve */
  const dial = (r, m, h) => `<circle r="${r}" fill="#fff" stroke="${INK}" stroke-width="3.5"/>${times(12, (i) => `<path d="M0 ${-r * 0.88}V${-r * (i % 3 ? 0.78 : 0.68)}" transform="rotate(${i * 30})" stroke="${INK}" stroke-width="${i % 3 ? 1.6 : 3}"/>`)}<path d="M0 0V${-r * 0.48}" transform="rotate(${(h * 360).toFixed(1)})" stroke="#ff5a36" stroke-width="${r * 0.15}" stroke-linecap="round"/><path d="M0 0V${-r * 0.72}" transform="rotate(${(m * 360).toFixed(1)})" stroke="${INK}" stroke-width="${r * 0.1}" stroke-linecap="round"/><circle r="${r * 0.09}" fill="${INK}"/>`;

  /** The escape wheel moves half a tooth with every swing: a quick jump, then it waits. */
  const N = 12, jump = (p) => Math.floor(p) + Math.min(1, (p - Math.floor(p)) * 5);
  const closeups = {
    spring(q, w) {
      const left = (1 + Math.cos(q * 0.5)) / 2, a = -left * 5, d = spiral(200, 104, 12, 60, left, 3 + 4 * left, 0.4);
      return stage(`${gearwheel(200, 104, 24, 7.4, a, 'url(#gold)')}<circle cx="200" cy="104" r="69" fill="#0f2149" stroke="${INK}" stroke-width="4"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#c3ccdf" stroke-width="4" stroke-linejoin="round"/>${hub(200, 104, 13)}<path d="M194 98h12v12h-12z" fill="#333b5c" stroke="${INK}" stroke-width="2"/>
        ${label(w.spring, 60, 40, 158, 92)}${label(w.drum, 330, 28, 264, 66)}<text class="tag" x="56" y="196" text-anchor="middle" opacity="${left > 0.5 ? 1 : 0.35}">${w.tight}</text><text class="tag" x="344" y="196" text-anchor="middle" opacity="${left > 0.5 ? 0.35 : 1}">${w.loose}</text>`);
    },
    // Two pairs, each small on big. The hands sit on the first and the last wheel.
    gears(q, w) {
      const m = 5, s = 9, b = 27, a = q * 2.4, X = [108, 198, 288], y = 100, half = Math.PI / b, a2 = Math.PI + half - (a * s) / b, a3 = Math.PI + half - (a2 * s) / b;
      const hand = (x, r, len, col) => `<g transform="rotate(${deg(r)} ${x} ${y})"><path d="M${x} ${y}h${len}l-9 -7m9 7l-9 7" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M${x} ${y}h${len}l-9 -7m9 7l-9 7" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>`;
      return stage(`${gearwheel(X[1], y, b, m, a2, 'url(#steel)')}${gearwheel(X[0], y, s, m, a, 'url(#gold)')}${gearwheel(X[2], y, b, m, a3, 'url(#red)')}${gearwheel(X[1], y, s, m, a2, 'url(#gold)')}${hub(X[1], y, 7)}
        ${hand(X[0], a, 66, '#fff')}${hub(X[0], y, 8)}${hand(X[2], a3, 46, YELLOW)}${hub(X[2], y, 9)}<text class="tag" x="96" y="212" text-anchor="middle">${w.fast}</text><text class="tag" x="296" y="194" text-anchor="middle">${w.slow}</text>`);
    },
    anchor(q, w) {
      const p = q * 1.1 + 40, tilt = 0.11 * Math.cos(Math.PI * p), C = [200, 142], turn = (jump(p + 0.5) * TAU) / N / 2, tick = Math.floor(p + 0.5) % 2 === 0;
      const teeth = times(N, (i) => { const g = turn + (i * TAU) / N; return `${i ? 'L' : 'M'}${pt(at(...C, 40, g - 0.2))}L${pt(at(...C, 64, g + 0.1))}L${pt(at(...C, 40, g + 0.12))}`; });
      return stage(`<path d="${teeth}z" fill="url(#gold)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${pt(C)}L${pt(at(...C, 36, turn))}" stroke="#ff5a36" stroke-width="5" stroke-linecap="round"/>${hub(...C, 11)}
        <g transform="rotate(${deg(tilt)} 200 38)"><path d="M200 38V-60" stroke="${INK}" stroke-width="7"/><path d="M200 26Q246 34 262 92L248 102Q240 62 200 52Q160 62 152 102L138 92Q154 34 200 26z" fill="url(#steel)" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M200 38V300" stroke="${INK}" stroke-width="7" opacity=".28"/></g>${hub(200, 38, 8)}
        ${label(w.anchor, 312, 34, 244, 58)}${label(w.wheel, 330, 196, 240, 166)}<text class="tag" x="70" y="92" text-anchor="middle" font-size="22" style="font-size:22px" opacity="${tick ? 1 : 0.25}">${w.tick}</text><text class="tag" x="70" y="130" text-anchor="middle" style="font-size:22px" opacity="${tick ? 0.25 : 1}">${w.tack}</text>`);
    },
    // The dots count the swings: the short one fills them sooner
    pendulum(q, w, mode) {
      const long = mode !== 'short', len = long ? 164 : 74, f = 2.2 / Math.sqrt(len / 74), p = q * f, a = 0.36 * Math.cos(p), n = Math.floor(p / Math.PI) % 8;
      return stage(`<path d="M120 14h110" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M${pt(at(175, 18, len, TAU / 4 - 0.36))}A${len} ${len} 0 0 1 ${pt(at(175, 18, len, TAU / 4 + 0.36))}" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="5 7" opacity=".6"/>${put(pendulum(len, a, 20), 175, 18)}${hub(175, 18, 8)}
        ${times(8, (i) => `<circle cx="${302 + (i % 4) * 22}" cy="${92 + Math.floor(i / 4) * 24}" r="8" fill="${i <= n ? YELLOW : '#1f3f88'}" stroke="${INK}" stroke-width="2.5"/>`)}<text class="tag" x="335" y="70" text-anchor="middle">${w.beat}</text>
        ${label(w.turn, 292, 46, 188, 20)}<text class="tag" x="60" y="${long ? 190 : 100}" text-anchor="middle">${w.bob}</text>`);
    },
  };

  const key = `<path d="M0 -14V20M0 20h10M0 12h8" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M0 -14V20" stroke="${YELLOW}" stroke-width="3"/><g fill="${YELLOW}" stroke="${INK}" stroke-width="3"><circle cx="-8" cy="-18" r="8"/><circle cx="8" cy="-18" r="8"/></g>`;
  /** The tall clock, standing on (200, 205). len: length of the pendulum */
  const tall = (V, len) => `<path d="M156 205V-2Q200 -34 244 -2V205z" fill="${WOOD}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M148 205h104v-12H148zM150 0h100" fill="#7d4c22" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/><rect x="166" y="80" width="68" height="106" rx="8" fill="#3b2415" stroke="${INK}" stroke-width="3"/>
    ${gear(189, 92, 9, 8, YELLOW)}${gear(212, 92, 7, 7, '#d7deec')}${put(pendulum(len, V.swing, 12), 200, 88)}${put(dial(34, V.m, V.h), 200, 38)}`;
  function parlour(V, len = 74, extra = '') {
    return `${room('#cfe8d8', '#c98f56')}<ellipse cx="200" cy="222" rx="130" ry="11" fill="#ff8a5c" stroke="${INK}" stroke-width="2.5"/>${tall(V, len)}${extra}`;
  }
  const sofa = `<path d="M18 205V148q0 -12 12 -12h78q12 0 12 12v57z" fill="#2456b8" stroke="${INK}" stroke-width="3"/><path d="M8 205v-34q0 -10 11 -10t11 10v12h78v-12q0 -10 11 -10t11 10v34z" fill="#4f7fe0" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  const hook = `<path d="M296 84v10" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>${put(key, 296, 118)}`;
  const plant = `<path d="M330 205l-6 -30h44l-6 30z" fill="#ff8a5c" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M346 175q-26 -8 -26 -30q24 2 26 30zM346 175q0 -34 14 -40q10 22 -14 40zM346 175q14 -22 34 -18q-6 20 -34 18z" fill="#12a564" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;

  /** Round 2: two gears drive the small hand of a big dial */
  function hour(S, V) {
    const m = 7, big = 24, small = 8, up = S.pick === 'up', n1 = up ? big : small, n2 = up ? small : big, d = ((n1 + n2) * m) / 2, x1 = 22 + (n1 * m) / 2 + 6, x2 = x1 + d, a = -V.m * TAU, b = -a * (n1 / n2), y = 104;
    return `${PAPER}${S.pick ? `${gearwheel(x1, y, n1, m, a, '#d7deec')}${gearwheel(x2, y, n2, m, Math.PI + Math.PI / n2 + b, '#ffc83a')}${hub(x1, y, 8)}${hub(x2, y, 8)}` : `<text x="110" y="112" text-anchor="middle" font-size="40">?</text>`}
      <path d="M${S.pick ? x2 : 200} ${y}H312" stroke="${INK}" stroke-width="6" stroke-dasharray="2 9" stroke-linecap="round"/>${put(dial(72, V.m, S.pick ? (V.m * n1) / n2 : 0), 312, y)}`;
  }

  // How long each clock runs on one winding. Only shown as bars.
  const RUN = { dusty: 0.3, dry: 0.55, oiled: 0.92 };
  function race(S, V) {
    return PAPER + ['dusty', 'dry', 'oiled'].map((k, i) => {
      const y = 28 + i * 70, now = S.land === k && V.go > 0, part = now ? Math.min(1, V.go / RUN[k]) : S.rolled.includes(k) ? 1 : 0, sw = now ? 0.45 * Math.cos(V.go * 34) * (1 - part) : 0;
      const mark = { dusty: `<g fill="#b9a58c" stroke="${INK}" stroke-width="1.5"><circle cx="-26" cy="-12" r="4"/><circle cx="-31" cy="0" r="3"/><circle cx="27" cy="-2" r="4"/></g>`, dry: '', oiled: `<path d="M30 -20q9 11 7 16a7 7 0 0 1 -14 0q-2 -5 7 -16z" fill="#ffb52e" stroke="${INK}" stroke-width="2"/>` }[k];
      return `<g transform="translate(74 ${y - 6})">${put(pendulum(27, sw, 6), 0, 6)}<path d="M-20 14V-14Q0 -30 20 -14V14z" fill="${WOOD}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${put(dial(14, 0.1 + part * RUN[k] * 3, 0.8), 0, -2)}${mark}</g>
        <text x="146" y="${y - 15}">${t(`machines.clock.friction.flags.${k}`)}</text><rect x="144" y="${y - 9}" width="232" height="20" rx="10" fill="#fff" stroke="${INK}" stroke-width="2.5"/>${part ? `<path d="M146 ${y - 6.5}h${(228 * RUN[k] * part).toFixed(1)}v15h${(-228 * RUN[k] * part).toFixed(1)}z" fill="#7fe0b0"/>` : ''}`;
    }).join('') + thief(362, 234, V.go);
  }

  const go = (x, y) => `<path d="M${x - 9} ${y}h18m-6 -6l6 6l-6 6" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  function board() {
    const b = (k) => t(`machines.clock.board.${k}`), coil = spiral(0, 0, 4, 24, 0.8, 5, 0.4);
    return `${PAPER}<rect x="16" y="6" width="368" height="106" rx="14" fill="#ffdf85"/><rect x="146" y="126" width="160" height="104" rx="14" fill="#cdeaf7"/>
      ${put(`<circle r="29" fill="${YELLOW}" stroke="${INK}" stroke-width="3"/><path d="${coil}" fill="none" stroke="${INK}" stroke-width="3.5"/>`, 72, 48)}${go(134, 48)}${gear(188, 52, 19, 9, '#ff5a36')}${gear(219, 40, 10, 7, '#d7deec')}${go(266, 48)}${put(dial(30, 0.1, 0.8), 328, 48)}
      <text x="72" y="100" text-anchor="middle">${b('spring')}</text><text x="200" y="100" text-anchor="middle">${b('gears')}</text><text x="328" y="100" text-anchor="middle">${b('hands')}</text>
      <path d="M200 136V108m-6 8l6 -8l6 8" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${put(`<path d="M0 -14Q26 -10 32 18L24 22Q18 0 0 -2Q-18 0 -24 22L-32 18Q-26 -10 0 -14z" fill="#8a93ad" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`, 200, 156)}${put(pendulum(38, 0.35, 9), 268, 144)}
      <text x="136" y="180" text-anchor="end">${b('stop')}</text><text x="226" y="222" text-anchor="middle">${b('swing')}</text>`;
  }

  MACHINES.clock = {
    closeups,
    helpers: [
      { id: 'spring', at: [296, 114], pic: PIC.band, also: ['toy/spring'] }, { id: 'gears', at: [200, 38], pic: PIC.gears }, { id: 'anchor', curious: true, at: [200, 94], pic: PIC.turnstile }, { id: 'pendulum', at: [200, 160], pic: PIC.swing, modes: ['long', 'short'] },
    ],
    first: 'hand',
    trail: ['arm', 'bread', 'corn', 'sun'],
    rounds: { early: 'longer', hour: 'down' },
    grounds: ['dusty', 'dry', 'oiled'],
    pose(S) { return { s: 1, swing: 0.16, m: S.step === 3 ? 0 : 0.12, h: S.step === 3 ? 0 : 0.84, right: 0, go: 0 }; },
    draw(S, V, spots) {
      if (S.step === 5) return board();
      if (S.step === 4) return race(S, V);
      if (S.step === 3 && S.round === 'hour') return hour(S, V);
      const trade = S.step === 3, len = trade ? { shorter: 52, longer: 80 }[S.pick] || 66 : 74;
      return parlour(V, len, trade ? `${sofa}${put(dial(40, V.right, V.right / 12), 326, 50)}<path d="M306 98l12 12l26 -28" fill="none" stroke="#12a564" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>` : `${sofa}${hook}${plant}`) + (spots || '');
    },
    ride(S, V) {
      if (S.round === 'hour') return { dur: 3.6, frame(u) { V.m = u * 0.5; } };
      const fast = S.pick === 'shorter' ? 1.6 : 1;
      return { dur: 4.4, frame(u) { V.right = u / 6; V.m = (u / 6) * fast; V.h = V.m / 12; V.swing = 0.2 * Math.cos(u * 6 * fast); } };
    },
    coast(S, V) { return { dur: 2.6, frame(u) { V.go = u / 2.6; } }; },
  };
}
