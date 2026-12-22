// The wind-up car. The spring gives back what the key has put in: more turns, a longer way.
{
  const { TAU, at, pt, swing, stage, label, hub, arrow, gearwheel } = CLOSE;
  const START = 34, NOSE = 78, S0 = 0.82; // where the car starts, and how far its nose is ahead of the rear wheel
  const TURNS = { few: 2, many: 5 }, WAY = { few: 85, many: 215 }, CAT = 300;
  const FAR = { wood: 215, carpet: 112, sand: 44 }, FLOOR = { wood: '#e2ab6d', carpet: '#b56fa8', sand: '#f2d48b' };

  /** A spiral spring. full 0..1: loose coils lie at the wall, tight coils around the middle. */
  function spiral(x, y, r0, r1, full, turns, end) {
    const g = 0.45 + 1.9 * full, n = turns * 26;
    let d = '';
    for (let i = 0; i <= n; i++) { const u = i / n; d += `${i ? 'L' : 'M'}${pt(at(x, y, r0 + (r1 - r0) * u ** g, end - (1 - u) * turns * TAU))}`; }
    return d;
  }
  function wheel(x, a) {
    return `<circle cx="${x}" r="15" fill="${INK}"/><circle cx="${x}" r="9" fill="#ffc83a"/><path d="M${pt(at(x, 0, 8, a))}L${pt(at(x, 0, -8, a))}M${pt(at(x, 0, 8, a + TAU / 4))}L${pt(at(x, 0, -8, a + TAU / 4))}" stroke="${INK}" stroke-width="2.5"/><circle cx="${x}" r="3" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`;
  }
  /** The car. With V.electric it has a battery, a motor and a switch instead of the key and the spring. */
  function car(V) {
    const k = Math.cos(V.key), h = 17 * Math.abs(k) + 2.5;
    const key = `<path d="M-46 -22h24" stroke="${INK}" stroke-width="7"/><path d="M-46 -22h24" stroke="#d7deec" stroke-width="3.5"/><ellipse cx="-49" cy="${-22 - h * 0.55}" rx="5" ry="${h * 0.55}" fill="#ffc83a" stroke="${INK}" stroke-width="2.5"/><ellipse cx="-49" cy="${-22 + h * 0.55}" rx="5" ry="${h * 0.55}" fill="#e0a51c" stroke="${INK}" stroke-width="2.5"/>`;
    const spring = `<circle cx="16" cy="-31" r="19" fill="#17306b" stroke="${INK}" stroke-width="3"/><path d="${spiral(16, -31, 3, 15.5, V.wind, 3 + 2 * V.wind, 0.5)}" fill="none" stroke="#ffc83a" stroke-width="2.2"/><circle cx="16" cy="-31" r="3" fill="#fff"/>`;
    const electric = () => `<path d="M10 -58v-7h20v7z" fill="#17306b" stroke="${INK}" stroke-width="2.5"/><circle cx="${V.on ? 25 : 15}" cy="-65" r="4.5" fill="${V.on ? '#12a564' : '#8a93ad'}" stroke="${INK}" stroke-width="2"/><path d="M8 -31H-10V-20" fill="none" stroke="${INK}" stroke-width="5"/><path d="M8 -31H-10V-20" fill="none" stroke="#ffe89a" stroke-width="2.5"/><rect x="6" y="-42" width="32" height="21" rx="3" fill="#17306b" stroke="${INK}" stroke-width="2.5"/><path d="M38 -36h4v9h-4z" fill="#d7deec" stroke="${INK}" stroke-width="2"/><rect x="9" y="-39" width="${26 * V.charge}" height="15" fill="#7fe0b0"/><circle cx="-10" cy="-21" r="9" fill="#2456b8" stroke="${INK}" stroke-width="2.5"/><path d="M${pt(at(-10, -21, 6, V.wa * 3))}L${pt(at(-10, -21, -6, V.wa * 3))}" stroke="#ffc83a" stroke-width="3"/>`;
    return `${V.electric ? '' : key}<path d="M-24 -4V-30q0-6 7-7l12-1q8-22 26-22h16q16 0 24 21l24 4q9 2 9 11v18z" fill="#ff5a36" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M42 -54h-3v16h29q-6-16-20-16z" fill="#cdeaf7" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M84 -28h9v7h-9z" fill="#ffe89a" stroke="${INK}" stroke-width="2"/><path d="M-22 -9H92" stroke="#c33a1b" stroke-width="3"/>
    ${V.electric ? electric() : spring}
    ${wheel(0, V.wa)}${wheel(66, V.wa)}`;
  }
  const cat = (awake) => `<g transform="translate(${CAT + 32} 205)" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path d="M28 -6q22 4 18-16" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M28 -6q22 4 18-16" fill="none" stroke="#8a93ad" stroke-width="5.5" stroke-linecap="round"/><path d="M-26 0q-4-30 28-30t30 30z" fill="#8a93ad"/><g transform="translate(-16 ${awake ? -32 : -14})"><path d="M-13 -6l-1-14 9 6h8l9-6-1 14z" fill="#8a93ad"/><circle r="13" fill="#8a93ad"/>${awake ? `<circle cx="-5" cy="-2" r="3.5" fill="#fff"/><circle cx="5" cy="-2" r="3.5" fill="#fff"/><circle cx="-5.5" cy="-2" r="1" fill="${INK}"/><circle cx="4.5" cy="-2" r="1" fill="${INK}"/><circle cx="0" cy="6" r="2.5" fill="${INK}"/>` : `<path d="M-8 -1q3 3 6 0M3 -1q3 3 6 0M-2 5h4" fill="none" stroke-width="2" stroke-linecap="round"/>`}</g>${awake ? '' : `<path d="M-6 -44h9l-9 10h9M10 -62h12l-12 13h12" fill="none" stroke-width="2.5"/>`}</g>`;

  const closeups = {
    // Seen from behind: the wide wings turn a thin rod.
    key(q, w) {
      const C = [200, 104], L = 78, a = q * 0.9;
      return stage(`<circle cx="200" cy="104" r="${L + 10}" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="2 7" stroke-linecap="round"/><path d="M${pt(at(...C, L + 10, a - 1))}A${L + 10} ${L + 10} 0 0 1 ${pt(at(...C, L + 10, a))}" fill="none" stroke="#ff8a5c" stroke-width="5" stroke-linecap="round"/>
        <g transform="translate(${C}) rotate(${(a * 180) / Math.PI})"><path d="M0 -12Q26 -14 44 -31Q84 -36 84 0Q84 36 44 31Q26 14 0 12Q-26 14 -44 31Q-84 36 -84 0Q-84 -36 -44 -31Q-26 -14 0 -12z" fill="url(#gold)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="60" r="13" fill="#1f3f88" stroke="${INK}" stroke-width="2.5"/><circle cx="-60" r="13" fill="#1f3f88" stroke="${INK}" stroke-width="2.5"/><path d="M-30 -17Q0 -6 30 -17" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.5" stroke-linecap="round"/></g>
        <circle cx="200" cy="104" r="16" fill="none" stroke="#ff8a5c" stroke-width="3.5"/>${hub(200, 104, 10)}
        ${label(w.wing, 344, 26, ...at(...C, 80, a), 'middle', w.easy)}${label(w.rod, 52, 186, 196, 107, 'middle', w.thin)}`);
    },
    spring(q, w) {
      const p = swing(q * 0.8), C = [186, 104], end = 0.4, turns = 4 + 4 * p, d = spiral(...C, 13, 79, p, turns, end), inner = at(...C, 13, end - turns * TAU);
      return stage(`<circle cx="186" cy="104" r="90" fill="url(#steel)" stroke="${INK}" stroke-width="3"/><circle cx="186" cy="104" r="82" fill="#0f2149" stroke="${INK}" stroke-width="2.5"/>
        <path d="${d}" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="url(#gold)" stroke-width="4" stroke-linejoin="round"/>
        <circle cx="186" cy="104" r="13" fill="url(#steel)" stroke="${INK}" stroke-width="2.5"/><path d="M186 104L${pt(inner)}" stroke="#ff5a36" stroke-width="5" stroke-linecap="round"/><circle cx="${at(...C, 79, end)[0]}" cy="${at(...C, 79, end)[1]}" r="5" fill="#ff5a36" stroke="${INK}" stroke-width="2"/>
        ${label(w.spring, 344, 26, ...at(...C, 13 + 66 * 0.6 ** (0.45 + 1.9 * p), -0.6))}${label(w.rod, 44, 26, 180, 98)}${label(w.fixed, 344, 186, ...at(...C, 79, end))}<text class="tag" x="44" y="186" text-anchor="middle" opacity="${p > 0.6 ? 1 : 0.35}">${w.tight}</text><text class="tag" x="44" y="206" text-anchor="middle" opacity="${p < 0.4 ? 1 : 0.35}">${w.loose}</text>`);
    },
    // Fast and slow: three turns of the small gear for one turn of the big one.
    gears(q, w) {
      const m = 6, a = q * 0.6, x1 = 122, y = 100, x2 = x1 + (27 + 9) * (m / 2), b = Math.PI + Math.PI / 9 - (a * 27) / 9;
      let tread = '';
      for (let i = 0; i < 24; i++) tread += `M${pt(at(x2, y, 62, b + (i * TAU) / 24))}L${pt(at(x2, y, 69, b + (i * TAU) / 24))}`;
      return stage(`<circle cx="${x2}" cy="${y}" r="70" fill="#0c1020"/><circle cx="${x2}" cy="${y}" r="61" fill="#3c4568"/><path d="${tread}" stroke="#5b6794" stroke-width="4"/><circle cx="${x2}" cy="${y}" r="46" fill="url(#red)" stroke="${INK}" stroke-width="3"/><circle cx="${at(x2, y, 38, b)[0]}" cy="${at(x2, y, 38, b)[1]}" r="4" fill="#fff"/>
        ${gearwheel(x1, y, 27, m, a, 'url(#gold)')}${hub(x1, y, 12)}${gearwheel(x2, y, 9, m, b, 'url(#steel)')}${hub(x2, y, 7)}
        ${label(w.big, 92, 212, x1 - 20, y + 66, 'middle')}${label(w.small, 232, 14, x2 - 6, y - 20)}${label(w.wheel, 340, 206, x2 + 38, y + 52)}`);
    },
  };

  MACHINES.toy = {
    shared: { car, spiral, room: { START, NOSE, S0, WAY, CAT, FAR } },
    closeups,
    helpers: [{ id: 'key', at: [-49, -22], pic: PIC.knob }, { id: 'spring', at: [16, -31], pic: PIC.band }, { id: 'gears', at: [0, 0], pic: PIC.gears }],
    first: 'finger',
    trail: ['arm', 'bowl', 'corn', 'sun'],
    rounds: { far: 'many', cat: 'few' },
    grounds: ['wood', 'carpet', 'sand'],
    pose(S) {
      const big = S.step < 3 || S.step === 5;
      return { x: big ? 160 : START, s: big ? 1.7 : S0, wa: 0.4, key: 0.5, wind: big ? 0.55 : 0, awake: false, bag: 0, shake: 0 };
    },
    draw(S, V, spots) {
      const roll = S.step === 4, land = S.land || 'wood', mat = roll ? land : 'wood';
      let s = room('#bfe3d0', FLOOR[mat]);
      s += `<g stroke="${INK}" stroke-width="3"><rect x="296" y="18" width="72" height="66" fill="#8fd3f4"/><circle cx="350" cy="38" r="9" fill="#ffc83a" stroke="none"/><path d="M332 18v66M296 51h72" stroke="#fff" stroke-width="5"/><rect x="296" y="18" width="72" height="66" fill="none"/></g>`;
      if (mat === 'wood') s += `<path d="M-900 222H1300M-900 242H1300M60 205v17M210 205v17M330 205v17M130 222v20M280 222v20" stroke="#b97a4a" stroke-width="2"/>`;
      if (mat === 'carpet') for (let x = -300; x < 700; x += 9) s += `<path d="M${x} 206v-6" stroke="#8c4a80" stroke-width="3.5" stroke-linecap="round"/>`;
      if (mat === 'sand') for (let x = -300; x < 700; x += 27) s += `<circle cx="${x}" cy="${214 + ((((x * 7) % 18) + 18) % 18)}" r="2" fill="#b98f3d"/>`;
      if (roll) S.rolled.forEach((k) => { s += flag(START + NOSE + FAR[k], t(`machines.toy.friction.flags.${k}`)); });
      if (S.step === 3) s += S.round === 'far' ? `<path d="M318 205v-74" stroke="${INK}" stroke-width="4"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${320 + (i % 4) * 9}" y="${131 + Math.floor(i / 4) * 9}" width="9" height="9" fill="${(i + Math.floor(i / 4)) % 2 ? '#fff' : INK}"/>`).join('')}<rect x="320" y="131" width="36" height="18" fill="none" stroke="${INK}" stroke-width="2"/>` : cat(V.awake);
      s += `<g transform="translate(${V.x + V.shake} 205) scale(${V.s}) translate(0 -15)" stroke-linecap="butt">${car(V)}${spots}</g>`;
      return roll ? s + thief(V.x - 62, 203, V.bag) : s;
    },
    // First the key turns, then the spring drives the car and turns the key back.
    ride(S, V) {
      const n = TURNS[S.pick], wind = n * 0.38, way = WAY[S.pick], go = 0.7 + way / 110, stop = S.round === 'cat' ? CAT - NOSE - START - 4 : 999;
      return { dur: wind + go, frame(u) {
        const w = Math.min(1, u / wind), k = Math.max(0, Math.min(1, (u - wind) / go)), d = way * (1 - (1 - k) ** 1.7), run = Math.min(d, stop);
        V.wind = (n / 5) * (w - k); V.key = 0.5 + n * TAU * (w - k) * 0.5;
        V.x = START + run; V.wa = 0.4 + run / (15 * S0); V.awake = d > stop; V.shake = d > stop && k < 1 ? Math.sin(u * 40) * 1.5 : 0;
      } };
    },
    coast(S, V) {
      const d = FAR[S.land], wind = 0.8, go = 0.8 + d / 90;
      return { dur: wind + go, frame(u) {
        const w = Math.min(1, u / wind), k = Math.max(0, Math.min(1, (u - wind) / go)), run = d * (1 - (1 - k) ** 1.7);
        V.wind = w - k; V.key = 0.5 + 4 * TAU * (w - k) * 0.5; V.x = START + run; V.wa = 0.4 + run / (15 * S0); V.bag = k;
      } };
    },
  };
}
