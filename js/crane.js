// The tower crane. h is how high the load hangs (0 on the ground, 1 at the top). The motor winds up
// rope at a steady pace, so with more strands the same rope lifts less far, but more gently.
{
  const { TAU, at, pt, deg, swing, stage, label, hub, soft, arrow } = CLOSE;
  const JIB = 40, H = 84, TOWER = 112, KEEP = { fresh: 0.76, squeak: 0.5, rust: 0.27 };
  const LOAD = { block: 30, tarp: 16 };

  const lattice = (x1, y1, x2, y2, n, across) => { let d = ''; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; d += across ? `M${x1 + (x2 - x1) * a} ${i % 2 ? y1 : y2}L${x1 + (x2 - x1) * b} ${i % 2 ? y2 : y1}` : `M${i % 2 ? x1 : x2} ${y1 + (y2 - y1) * a}L${i % 2 ? x2 : x1} ${y1 + (y2 - y1) * b}`; } return d; };
  const beams = (d, col = '#ffc83a') => `<path d="${d}" stroke="${INK}" stroke-width="6.5" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${col}" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
  const things = {
    block: `<rect x="-26" y="0" width="52" height="30" fill="#aab2c6" stroke="${INK}" stroke-width="2.5"/><path d="M-26 9h52M-9 0v9M9 0v9M-17 9v21M0 9v21M17 9v21M-26 20h52" stroke="#7f8baa" stroke-width="1.5"/>`,
    tarp: `<rect x="-28" y="0" width="56" height="16" rx="8" fill="#2456b8" stroke="${INK}" stroke-width="2.5"/><path d="M-12 1v14M12 1v14" stroke="#ffc83a" stroke-width="4"/>`,
  };
  const house = `<path d="M326 205v-82h64v82z" fill="#ff8a6e" stroke="${INK}" stroke-width="2.5"/><path d="M338 140h14v16h-14zM364 140h14v16h-14z" fill="#8fd3f4" stroke="${INK}" stroke-width="2"/><path d="M350 205v-30h16v30" fill="#8a5a34" stroke="${INK}" stroke-width="2"/><path d="M322 123h72" stroke="${INK}" stroke-width="5"/>`;
  const cloud = (x, rain) => `<g transform="translate(${x} 0)">${rain ? `<path d="${[0, 1, 2, 3, 4].map((i) => `M${-36 + i * 18} 84l-5 16M${-28 + i * 18} 104l-5 14`).join('')}" stroke="#2456b8" stroke-width="3" stroke-linecap="round"/>` : ''}<path d="M-46 78q-14-20 8-26q4-24 28-20q18-14 32 6q26-2 24 20q12 8 2 20z" fill="#8a93ad" stroke="${INK}" stroke-width="2.5"/></g>`;

  function crane(V) {
    const n = V.n, y = 205 - LOAD[V.load] - 16 - V.h * H + (V.strain || 0), x = V.x, wind = (V.h * H * n) / 10;
    const drops = n === 1 ? [0] : [-9, -3, 3, 9];
    const ropes = `M72 ${JIB - 9}H${x}${drops.map((d) => `M${x + d} ${JIB + 8}V${y - 8}`).join('')}`;
    return `<g stroke-linejoin="round"><path d="M88 205l8-12h32l8 12z" fill="#8a93ad" stroke="${INK}" stroke-width="2.5"/>${beams(`M102 194V46M122 194V46${lattice(102, 194, 122, 50, 9)}`)}
      <g transform="rotate(${V.dip || 0} ${TOWER} ${JIB})">${beams(`M34 ${JIB + 6}H392M34 ${JIB - 4}H392${lattice(34, JIB - 4, 392, JIB + 6, 26, true)}`)}${beams(`M${TOWER} ${JIB - 4}V6M${TOWER} 6L48 ${JIB - 4}M${TOWER} 6L250 ${JIB - 4}`, '#e9eef7')}
      <path d="M30 ${JIB + 2}h30v30h-30z" fill="#66718f" stroke="${INK}" stroke-width="2.5"/><path d="M30 ${JIB + 17}h30" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="74" cy="${JIB - 9}" r="10" fill="#d99a5b" stroke="${INK}" stroke-width="2.5"/><path d="M74 ${JIB - 9}L${pt(at(74, JIB - 9, 8, wind))}" stroke="${INK}" stroke-width="2.5"/><circle cx="74" cy="${JIB - 9}" r="2.5" fill="#fff"/><rect x="95" y="${JIB - 21}" width="24" height="15" rx="3" fill="#2456b8" stroke="${INK}" stroke-width="2"/></g>
      <rect x="124" y="${JIB + 8}" width="26" height="28" rx="4" fill="#cdeaf7" stroke="${INK}" stroke-width="2.5"/><g transform="translate(136 ${JIB + 26}) scale(.5)">${head(0, 0)}<path d="M-18 -4q0-17 19-17t18 17z" fill="#ff5a36" stroke="${INK}" stroke-width="3"/></g><path d="M124 ${JIB + 31}h26v5h-26z" fill="#ff5a36" stroke="${INK}" stroke-width="2"/>
      <path d="${ropes}" stroke="${INK}" stroke-width="2"/><rect x="${x - 15}" y="${JIB + 3}" width="30" height="8" rx="3" fill="#ff5a36" stroke="${INK}" stroke-width="2"/>
      <rect x="${x - 13}" y="${y - 9}" width="26" height="10" rx="4" fill="#ff5a36" stroke="${INK}" stroke-width="2"/><path d="M${x} ${y + 1}v5q7 1 5 7q-5 4-8-1" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M${x} ${y + 8}L${x - 22} ${y + 16}M${x} ${y + 8}L${x + 22} ${y + 16}" stroke="${INK}" stroke-width="2"/><g transform="translate(${x} ${y + 16})">${things[V.load]}</g></g>`;
  }

  const grooved = (x, y, r, a) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#gold)" stroke="${INK}" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="${r - 5}" fill="none" stroke="#a86c08" stroke-width="1.5"/><g transform="rotate(${deg(a)} ${x} ${y})"><circle cx="${x + r * 0.5}" cy="${y}" r="3" fill="#17306b"/><circle cx="${x - r * 0.5}" cy="${y}" r="3" fill="#17306b"/></g><circle cx="${x}" cy="${y}" r="4" fill="url(#steel)" stroke="${INK}" stroke-width="1.5"/>`;
  function gearwheel(x, y, n, m, rot, fill) {
    const R = (n * m) / 2, st = TAU / n;
    let d = '';
    for (let i = 0; i < n; i++) { const a = rot + i * st; d += [[R - m * 1.15, -0.27], [R, -0.235], [R + m * 0.9, -0.12], [R + m * 0.9, 0.12], [R, 0.235], [R - m * 1.15, 0.27]].map(([r, k], j) => `${i || j ? 'L' : 'M'}${pt(at(x, y, r, a + k * st))}`).join(''); }
    return `<path d="${d}Z" transform="translate(0 3)" fill="#0b1a40" opacity=".55"/><path d="${d}Z" fill="${fill}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="${(R * 0.72).toFixed(1)}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><path d="M${x} ${y}L${pt(at(x, y, R * 0.72, rot))}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${x} ${y}L${pt(at(x, y, R * 0.72, rot))}" stroke="#ff5a36" stroke-width="4" stroke-linecap="round"/>`;
  }

  const closeups = {
    // Four strands carry the load. When it rises one step, four steps of rope come out on the right.
    pulley(q, w) {
      const up = 32 * swing(q), r = 20, top = 44, low = 142 - up, k = up / r;
      const rope = `M92 ${top - 14}V${low}A${r - 2} ${r - 2} 0 0 0 128 ${low}V${top}A${r - 2} ${r - 2} 0 0 1 172 ${top}V${low}A${r - 2} ${r - 2} 0 0 0 208 ${low}V${top}A${r - 2} ${r - 2} 0 0 1 252 ${top}V${66 + 4 * up}`.replace(/A18 18/g, 'A20 20');
      return stage(`<rect x="70" y="4" width="206" height="14" rx="4" fill="url(#steel)" stroke="${INK}" stroke-width="2.5"/><path d="M150 18V${top}M230 18V${top}M92 18V${top - 10}" stroke="${INK}" stroke-width="7"/><path d="M150 18V${top}M230 18V${top}" stroke="#c3ccdf" stroke-width="3.5"/>
        ${grooved(150, top, r, 2 * k)}${grooved(230, top, r, 4 * k)}${grooved(110, low, r, -k)}${grooved(190, low, r, -3 * k)}
        <path d="${rope}" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="${rope}" fill="none" stroke="#f0d9a8" stroke-width="4" stroke-linecap="round"/>
        <path d="M110 ${low}V${low + 26}H190V${low}M150 ${low + 26}v12" fill="none" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><path d="M110 ${low}V${low + 26}H190V${low}M150 ${low + 26}v12" fill="none" stroke="#ff5a36" stroke-width="4.5" stroke-linejoin="round"/>
        <rect x="112" y="${low + 38}" width="76" height="40" rx="3" fill="url(#steel)" stroke="${INK}" stroke-width="2.5"/>
        <rect x="243" y="${62 + 4 * up}" width="18" height="12" rx="4" fill="#ff8a5c" stroke="${INK}" stroke-width="2"/>
        ${label(w.fixed, 336, 32, 238, top)}${label(w.loose, 44, 86, 104, low)}${label(w.rope, 330, 108, 252, 62 + 4 * up * 0.6, 'middle', w.long)}${label(w.load, 40, 206, 116, low + 60, 'middle', w.short)}`);
    },
    drum(q, w) {
      const p = swing(q / 2), turns = 7 * p, x0 = 142, step = 14, end = x0 + turns * step, C = 96, r = 40;
      let coils = '', teeth = '';
      for (let x = x0; x < end + 0.1; x += step) coils += `M${x} ${C - r}Q${x + 11} ${C} ${x + 5} ${C + r}`;
      for (let i = 0; i < 20; i++) { const a = turns * TAU + (i * TAU) / 20; if (Math.sin(a) > 0) teeth += `M88 ${(C - 66 * Math.cos(a)).toFixed(1)}h24`; }
      return stage(`<path d="M40 ${C}H360" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M42 ${C - 1}H358" stroke="#c3ccdf" stroke-width="11" stroke-linecap="round"/><path d="M42 ${C - 4}H358" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
        <rect x="126" y="${C - r}" width="140" height="${2 * r}" fill="url(#red)" stroke="${INK}" stroke-width="2.5"/>
        <path d="M${end + 5} ${C + r - 6}V400" stroke="${INK}" stroke-width="13"/><path d="${coils}" fill="none" stroke="${INK}" stroke-width="13.5"/><path d="${coils}" fill="none" stroke="#f0d9a8" stroke-width="9.5"/><path d="M${end + 5} ${C + r - 8}V400" stroke="#f0d9a8" stroke-width="9"/><path d="M${end + 5} ${C + r}V400" stroke="#c9a86a" stroke-width="2" stroke-dasharray="6 6" stroke-dashoffset="${(turns * 40).toFixed(1)}"/>
        <rect x="116" y="${C - 54}" width="13" height="108" rx="5" fill="url(#steel)" stroke="${INK}" stroke-width="2.5"/><rect x="264" y="${C - 54}" width="13" height="108" rx="5" fill="url(#steel)" stroke="${INK}" stroke-width="2.5"/>
        <rect x="88" y="${C - 68}" width="24" height="136" rx="3" fill="url(#gold)" stroke="${INK}" stroke-width="2.5"/><path d="${teeth}" stroke="${INK}" stroke-width="3"/>
        ${label(w.gear, 48, 24, 96, C - 48)}${label(w.drum, 220, 24, 246, C - 22)}${label(w.axle, 338, 24, 330, C - 2)}${label(w.rope, 338, 190, end + 7, 172)}`);
    },
    balance(q, w) {
      const p = swing(q), out = 250 + 80 * p, tip = 3.5 * p - 0.5, C = [170, 78];
      return stage(`<path d="M-900 199H1300V900H-900z" fill="#46507a"/><path d="M-900 199H1300" stroke="${INK}" stroke-width="3"/>${beams(`M158 198V92M182 198V92${lattice(158, 198, 182, 96, 6)}`)}<path d="M150 98L170 74L190 98z" fill="url(#red)" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <g transform="rotate(${tip.toFixed(2)} ${C[0]} ${C[1]})">${beams(`M62 64H372M62 76H372${lattice(62, 64, 372, 76, 22, true)}`)}<path d="M50 60h46v56h-46z" fill="url(#steel)" stroke="${INK}" stroke-width="2.5"/><path d="M50 79h46M50 97h46" stroke="${INK}" stroke-width="1.5"/>
        <rect x="${out - 14}" y="76" width="28" height="9" rx="3" fill="#ff5a36" stroke="${INK}" stroke-width="2"/></g>
        <g transform="translate(${out} ${78 + ((out - 170) * tip * Math.PI) / 180})"><path d="M0 8V52" stroke="${INK}" stroke-width="3"/><path d="M0 8V52" stroke="#f0d9a8" stroke-width="1.5"/><rect x="-20" y="52" width="40" height="28" fill="url(#gold)" stroke="${INK}" stroke-width="2.5"/></g>${hub(...C, 7)}
        ${label(w.weight, 74, 30, 73, 68)}${label(w.pivot, 182, 30, 170, 76)}${label(w.load, 318, 30, out, 82)}${soft(w.far, 270, 222)}`);
    },
    // Real teeth: when the small gear moves on by one tooth, so does the big one.
    gears(q, w) {
      const m = 6, a = q * 1.6, C = 104, x1 = 128, x2 = x1 + (10 + 25) * (m / 2);
      return stage(`<rect x="18" y="${C - 34}" width="92" height="68" rx="10" fill="#2456b8" stroke="${INK}" stroke-width="2.5"/><path d="M32 ${C - 22}h50M32 ${C - 11}h50M32 ${C}h50M32 ${C + 11}h50M32 ${C + 22}h50" stroke="#17306b" stroke-width="4" stroke-linecap="round"/><path d="M100 ${C}h26" stroke="${INK}" stroke-width="14"/><path d="M100 ${C}h26" stroke="#c3ccdf" stroke-width="9"/>
        ${gearwheel(x2, C, 25, m, Math.PI + Math.PI / 25 - (a * 10) / 25, 'url(#gold)')}${hub(x2, C, 12)}${gearwheel(x1, C, 10, m, a, 'url(#steel)')}${hub(x1, C, 7)}
        ${label(w.motor, 56, 34, 60, C - 30)}${label(w.small, 122, 178, x1, C + 24, 'middle', w.fast)}${label(w.big, 332, 14, x2 + 34, C - 46, 'middle', w.slow)}`);
    },
  };

  MACHINES.crane = {
    closeups,
    helpers: [{ id: 'pulley', at: [250, 145], pic: PIC.flag }, { id: 'drum', at: [71, 31], pic: PIC.spool }, { id: 'gears', at: [109, 25], pic: PIC.gears }, { id: 'balance', at: [44, 72], pic: PIC.board }],
    first: 'power',
    trail: ['plug', 'turbine', 'wind', 'sun'],
    rounds: { heavy: 'four', rain: 'one' },
    grounds: ['fresh', 'squeak', 'rust'],
    pose(S) {
      const rain = S.step === 3 && S.round === 'rain';
      return { s: 1, x: S.step === 4 ? 225 : 250, h: S.step === 3 ? 0 : S.step === 4 ? 1 : 0.12, n: S.step === 3 && S.pick === 'one' ? 1 : 4, load: rain ? 'tarp' : 'block', sky: 470, wet: false, bag: 0 };
    },
    draw(S, V, spots) {
      const rain = S.step === 3 && S.round === 'rain', roll = S.step === 4;
      let s = landscape('#e2c08a');
      if (rain) s += cloud(V.sky, V.wet) + house;
      if (roll) {
        s += `<path d="M300 205V${205 - H}" stroke="${INK}" stroke-width="3"/><path d="M293 ${205 - H}h14" stroke="${INK}" stroke-width="3"/>`;
        S.rolled.forEach((k) => { const y = 205 - H * KEEP[k]; s += `<path d="M293 ${y}h16" stroke="#ff5a36" stroke-width="5" stroke-linecap="round"/><text x="316" y="${y + 5}">${t(`machines.crane.friction.flags.${k}`)}</text>`; });
      }
      s += crane(V);
      return (roll ? s + thief(70, 203, V.bag) : s) + spots;
    },
    ride(S, V) {
      const v = 0.8, up = (u) => Math.min(1, (v * u) / V.n); // the same rope speed, shared by the strands
      if (S.round === 'heavy' && S.pick === 'one') return { dur: 1.7, frame(u) { V.dip = 0.8 * Math.abs(Math.sin(u * 9)); V.strain = -1.5 * Math.abs(Math.sin(u * 9)); } };
      if (S.round === 'heavy') return { dur: 4.2, frame(u) { V.h = 0.85 * Math.min(1, u / 4); } };
      return { dur: S.pick === 'one' ? 3 : 2.9, frame(u) { V.h = up(u); V.x = 250 + 108 * Math.max(0, Math.min(1, (u - 1.35) / 1.1)); V.x = S.pick === 'one' ? V.x : 250; V.sky = 470 - 112 * Math.min(1, u / 2.6); V.wet = u > 2.6; } };
    },
    // Going down, the load turns the motor and makes electricity. Going up again, that is never quite enough.
    coast(S, V) {
      const keep = KEEP[S.land], legs = [];
      for (let top = 1; top > 0.12; top *= keep) legs.push([top, 0], [0, top * keep]);
      legs.push([legs.at(-1)[1], 0]);
      const long = ([a, b]) => 0.18 + 0.42 * Math.sqrt(Math.max(a, b)), T = legs.reduce((sum, l) => sum + long(l), 0);
      return { dur: T, frame(u) {
        let r = u, i = 0;
        while (i < legs.length - 1 && r > long(legs[i])) r -= long(legs[i++]);
        const [a, b] = legs[i], k = Math.min(1, r / long(legs[i]));
        V.h = a + (b - a) * swing(k * Math.PI);
        V.bag = 1 - Math.max(a, b) * (i === legs.length - 1 ? 1 - k : 1);
      } };
    },
  };
}
