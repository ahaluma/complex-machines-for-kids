// The way of the electricity: from the power plant over transformers and high power lines to the
// socket, with a pumped storage lake that keeps a push for later. Follows js/power.js.
{
  const { stage, label, hub, soft, arrow } = CLOSE;
  const { TURNER, generator, bulb, wires } = MACHINES.power.shared;
  const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const frac = (x) => ((x % 1) + 1) % 1;
  const YELLOW = '#ffc83a', PAPER = '<rect x="-900" y="-900" width="2200" height="2400" fill="#fff4d6"/>';
  const put = (inner, x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${inner}</g>`;
  const spark = `<path d="M4 -15L-10 4h8l-4 12L10 -4H2z" fill="${YELLOW}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
  const socket = `<rect x="-25" y="-25" width="50" height="50" rx="9" fill="#fff" stroke="${INK}" stroke-width="3"/><circle r="16" fill="#d7deec" stroke="${INK}" stroke-width="2.5"/><circle cx="-6" r="2.6" fill="${INK}"/><circle cx="6" r="2.6" fill="${INK}"/>`;
  /** A steel tower, 100 high, standing on (0, 0). */
  const tower = `<path d="M-15 0L-5 -100H5L15 0M-13 -18L9 -46M13 -18L-9 -46M-9 -46L6 -74M9 -46L-6 -74" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M-27 -80H27M-20 -96H20" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M-25 -78v7M25 -78v7" stroke="#8a93ad" stroke-width="4"/>`;
  const house = (lit) => `<path d="M-26 0v-44h52v44z" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M-36 -42L0 -76L36 -42z" fill="#ff5a36" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-10 -32h20v20h-20z" fill="${lit ? '#ffe066' : '#5b6794'}" stroke="${INK}" stroke-width="2.5"/>`;
  const box2 = `<rect x="-19" y="-30" width="38" height="30" rx="4" fill="#12a564" stroke="${INK}" stroke-width="3"/><path d="M-11 -30v-9M0 -30v-9M11 -30v-9" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M-10 -22v14M0 -22v14M10 -22v14" stroke="#7fe0b0" stroke-width="3"/>`;

  /** A coil of n turns around a leg of the iron ring at x. */
  const legCoil = (x, n) => times(n, (i) => { const y = 104 + (i - (n - 1) / 2) * 11; return `<path d="M${x - 19} ${y - 3}q19 9 38 0" fill="none" stroke="${INK}" stroke-width="9.5" stroke-linecap="round"/><path d="M${x - 19} ${y - 3}q19 9 38 0" fill="none" stroke="#e08a4a" stroke-width="6" stroke-linecap="round"/>`; });
  /** Sparks: many slow ones side by side, or few that dash. */
  const crowd = (q, x0, x1, y, many) => times(many ? 14 : 3, (i) => { const n = many ? 14 : 3, x = x0 + (x1 - x0) * frac(q * (many ? 0.05 : 0.22) + i / n), dy = many ? ((i % 3) - 1) * 6 : 0; return `${many ? '' : `<path d="M${(x - 20).toFixed(1)} ${y}h12" stroke="#ffe066" stroke-width="3" stroke-linecap="round"/>`}<circle cx="${x.toFixed(1)}" cy="${y + dy}" r="4" fill="#ffe066" stroke="${INK}" stroke-width="1.5"/>`; });
  const heat = (q, n, x, y, gap) => times(n, (i) => { const u = frac(q * 0.35 + i * 0.37); return `<path d="M${x + i * gap} ${(y - 20 * u).toFixed(1)}q-5 -5 0 -10t0 -10" fill="none" stroke="#ff8a5c" stroke-width="4" stroke-linecap="round" opacity="${Math.sin(Math.PI * u).toFixed(2)}"/>`; });

  const closeups = {
    // Two coils around one iron ring. No wire joins them, only the magnet that keeps changing.
    trafo(q, w, mode) {
      const up = mode !== 'down', s = Math.sin(q * 4), [a, b] = up ? [4, 11] : [11, 4];
      return stage(`<path d="M118 28H282V180H118zM156 62H244V146H156z" fill-rule="evenodd" fill="url(#steel)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <rect x="137" y="45" width="126" height="118" rx="6" fill="none" stroke="#ffe066" stroke-width="7" stroke-dasharray="16 14" stroke-dashoffset="${(-q * 26).toFixed(1)}" opacity="${(0.35 + 0.6 * Math.abs(s)).toFixed(2)}"/>
        ${wires(`M-40 ${104 - a * 5.5}H118M-40 ${104 + a * 5.5}H118`, 9 * s)}${wires(`M282 ${104 - b * 5.5}H440M282 ${104 + b * 5.5}H440`, 9 * s)}${legCoil(137, a)}${legCoil(263, b)}
        ${label(w.iron, 200, 12, 200, 40)}<text class="tag" x="52" y="108" text-anchor="middle">${up ? w.weak : w.strong}</text><text class="tag" x="346" y="108" text-anchor="middle">${up ? w.strong : w.weak}</text>
        <text class="tag" x="137" y="206" text-anchor="middle">${up ? w.few : w.many}</text><text class="tag" x="263" y="206" text-anchor="middle">${up ? w.many : w.few}</text>`);
    },
    // The same work in two wires: a slow crowd that rubs, or a few with a strong push
    line(q, w) {
      const cable = (y, hot) => `<rect x="-20" y="${y - 15}" width="440" height="30" fill="${hot ? '#ff5a36' : '#8a93ad'}" stroke="${INK}" stroke-width="3.5"/><path d="M-20 ${y - 9}H420" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>`;
      return stage(`${cable(74, true)}${crowd(q, -20, 420, 76, true)}${heat(q, 9, 40, 52, 40)}${cable(166, false)}${crowd(q, -20, 420, 168, false)}${heat(q, 1, 200, 144, 40)}
        <text class="tag" x="200" y="10" text-anchor="middle">${w.crowd}</text><text class="tag" x="200" y="118" text-anchor="middle">${w.few}</text>${soft(w.same, 200, 212)}`);
    },
    // Store: the motor pumps water up. Give: the water falls and turns the same machine as a generator.
    lake(q, w, mode) {
      const store = mode !== 'give', p = frac(q * 0.07), full = store ? 0.25 + 0.7 * p : 0.95 - 0.7 * p, a = q * (store ? -2 : 2), T = [226, 170];
      const pipe = 'M96 62L196 158H250Q262 158 262 178V200';
      return stage(`<path d="M-900 44H26V88H108L214 206H-900z" fill="#8a5a34" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M-900 206H232V228H440V600H-900z" fill="#8a5a34" stroke="${INK}" stroke-width="3.5"/>
        <path d="M28 ${(86 - 38 * full).toFixed(1)}H104V86H28z" fill="#2f8fe0"/><path d="M26 42V88H106V42" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M250 ${(196 + 18 * full).toFixed(1)}H440V227H236z" fill="#2f8fe0"/>
        <path d="M100 78L196 170H226" fill="none" stroke="${INK}" stroke-width="22" stroke-linejoin="round"/><path d="M100 78L196 170H226" fill="none" stroke="#2f8fe0" stroke-width="14" stroke-linejoin="round"/><path d="M100 78L196 170H226" fill="none" stroke="#cdeaf7" stroke-width="4" stroke-dasharray="12 14" stroke-dashoffset="${((store ? 1 : -1) * q * 50).toFixed(1)}" stroke-linejoin="round"/><path d="M240 180L262 214" stroke="${INK}" stroke-width="20"/><path d="M240 180L262 216" stroke="#2f8fe0" stroke-width="13"/>
        <circle cx="${T[0]}" cy="${T[1]}" r="33" fill="#0f2149" stroke="${INK}" stroke-width="4"/>${put(TURNER.water(a), ...T, 0.48)}
        <path d="M${T[0]} ${T[1]}V96" stroke="${INK}" stroke-width="10"/><path d="M${T[0]} ${T[1]}V96" stroke="#c3ccdf" stroke-width="5"/>${put(generator(a), T[0], 86, 0.8)}
        ${wires('M266 86H330V62', store ? q * 40 : -q * 40)}${store ? put(`<circle r="21" fill="${YELLOW}" stroke="${INK}" stroke-width="3"/>${times(8, (i) => `<path d="M0 -26v-7" transform="rotate(${i * 45})" stroke="${YELLOW}" stroke-width="5" stroke-linecap="round"/>`)}`, 330, 44) : put(bulb(0, 0, 1), 330, 34)}
        <text class="tag" x="66" y="30" text-anchor="middle">${w.top}</text><text class="tag" x="346" y="190" text-anchor="middle">${w.low}</text><text class="tag" x="226" y="24" text-anchor="middle">${store ? w.pump : w.gen}</text>${arrow(...(store ? [150, 104, -2.38] : [122, 76, 0.76]), 40)}
        <text class="tag" x="${store ? 340 : 346}" y="${store ? 106 : 106}" text-anchor="middle">${store ? w.sun : w.night}</text>`);
    },
    // A socket needs two wires: there and back
    circuit(q, w, mode) {
      const on = mode !== 'open';
      return stage(`${wires('M96 82H176', on ? -q * 30 : null)}${wires('M232 82H314V112', on ? -q * 30 : null)}${wires('M314 118V166H96', on ? -q * 30 : null)}
        <rect x="26" y="52" width="82" height="144" rx="14" fill="#fff" stroke="${INK}" stroke-width="4"/>${put(socket, 67, 124, 1.35)}<path d="M96 82h12M96 166h12" stroke="${INK}" stroke-width="7"/>
        ${put(bulb(0, 0, on ? 1 : 0), 314, 84, 1.25)}<path d="M168 98h72v12h-72z" fill="#d99a5b" stroke="${INK}" stroke-width="2.5"/><path d="M176 98V82M232 98V84" stroke="${INK}" stroke-width="6"/><g transform="rotate(${on ? 0 : -34} 176 82)"><path d="M176 82H232" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M176 82H232" stroke="${on ? '#7fe0b0' : '#d7deec'}" stroke-width="7" stroke-linecap="round"/></g>${hub(176, 82, 8)}
        <text class="tag" x="204" y="134" text-anchor="middle">${w.switch}</text>${soft(w.there, 142, 66)}${soft(w.back, 206, 190)}<text class="tag" x="67" y="40" text-anchor="middle">${w.socket}</text>`);
    },
    // Too much at once: the fuse opens before the wire gets too hot
    fuse(q, w, mode) {
      const much = mode === 'much', p = much ? frac(q * 0.16) : 0, off = much && p > 0.55, hot = much && !off ? p / 0.55 : 0;
      const thing = (x, y, on) => `<rect x="${x - 21}" y="${y - 15}" width="42" height="30" rx="8" fill="${on ? '#ff5a36' : '#8a93ad'}" stroke="${INK}" stroke-width="3"/><path d="M${x - 11} ${y}h22" stroke="${on ? '#ffe066' : '#5b6794'}" stroke-width="5" stroke-linecap="round"/>${on ? heat(q, 2, x - 8, y - 20, 16) : ''}`;
      const n = much ? 4 : 1;
      return stage(`${hot > 0 ? `<path d="M168 104H262V34M262 104V176" fill="none" stroke="#ff5a36" stroke-width="${(8 + 14 * hot).toFixed(1)}" opacity="${(0.7 * hot).toFixed(2)}"/>` : ''}${wires('M-40 104H70', off ? null : -q * (much ? 70 : 24))}${wires(`M150 104H262M262 ${much ? 34 : 104}V${much ? 176 : 80}M262 ${much ? 34 : 80}H320${much ? 'M262 80H320M262 128H320M262 176H320' : ''}`, off ? null : -q * (much ? 70 : 24))}
        <rect x="62" y="44" width="96" height="120" rx="12" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M62 104h22M136 104h22" stroke="${INK}" stroke-width="7"/><g transform="rotate(${off ? -42 : 0} 84 104)"><path d="M84 104H136" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><path d="M84 104H136" stroke="${off ? '#ff8a5c' : '#7fe0b0'}" stroke-width="8" stroke-linecap="round"/></g>${hub(84, 104, 8)}
        ${times(n, (i) => thing(340, much ? 34 + i * 48 : 80, !off))}<text class="tag" x="110" y="188" text-anchor="middle">${w.fuse}</text><text class="tag" x="110" y="30" text-anchor="middle">${off ? w.off : w.on}</text>${soft(w.things, 326, much ? 218 : 124)}`);
    },
  };

  // The chain from left to right: wind, transformer, towers, transformer, house. The lake is on the hill.
  function scene(S, V, spots) {
    const n = V.night || 0, dim = (o) => (o * n).toFixed(2);
    return `${landscape('#7cc25a')}<path d="M128 206L150 88H228L262 206z" fill="#a9845c" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M156 88q33 16 66 0z" fill="#2f8fe0" stroke="${INK}" stroke-width="2.5"/><path d="M190 95V190" stroke="#2f8fe0" stroke-width="5" stroke-dasharray="7 5"/><rect x="178" y="180" width="26" height="25" rx="3" fill="#d7deec" stroke="${INK}" stroke-width="2.5"/>
      <path d="M22 205l3 -108h7l3 108z" fill="#d7deec" stroke="${INK}" stroke-width="2.5"/>${put(TURNER.wind(V.air), 28, 96, 0.72)}<circle cx="28" cy="96" r="5" fill="${YELLOW}" stroke="${INK}" stroke-width="2"/>
      ${put(tower, 104, 205, 1.25)}${put(tower, 284, 205, 1.25)}${put(box2, 64, 205)}${put(box2, 312, 205, 0.85)}
      <path d="M104 107Q194 142 284 107M64 168Q74 120 79 107M309 107Q314 140 312 172M330 190H346" fill="none" stroke="${INK}" stroke-width="2.5"/>${put(house(V.lamp), 364, 205, 0.9)}
      <rect x="-900" y="-900" width="2200" height="2400" fill="#0d1540" opacity="${dim(0.45)}"/>${n && V.lamp ? `<rect x="355" y="176" width="18" height="18" fill="#ffe066"/>` : ''}${spots || ''}`;
  }

  /** Round 1: the same current over a long way. Round 2: noon and evening with a lake on the hill. */
  function far(V, S) {
    const high = S.pick === 'high', k = V.k, hot = !high && k > 0 ? k : 0;
    return `${landscape('#7cc25a')}<path d="M22 205l3 -108h7l3 108z" fill="#d7deec" stroke="${INK}" stroke-width="2.5"/>${put(TURNER.wind(V.air), 28, 96, 0.72)}${high ? put(box2, 66, 205) + put(box2, 316, 205, 0.85) : ''}
      ${[108, 194, 280].map((x) => put(tower, x, 205, high ? 1.15 : 0.8)).join('')}${hot ? `<path d="M34 160L108 141Q150 158 194 141Q238 158 280 141L340 172" fill="none" stroke="#ff5a36" stroke-width="${4 + 12 * hot}" opacity=".45"/>${heat(V.q, 7, 90, 128, 32)}` : ''}
      ${S.pick ? wires(high ? 'M66 168L108 113Q150 138 194 113Q238 138 280 113L316 172' : 'M34 160L108 141Q150 158 194 141Q238 158 280 141L340 172', k > 0 ? -V.q * 40 : null) : ''}
      ${V.lamp ? `<circle cx="364" cy="184" r="${high ? 48 : 20}" fill="#ffe066" opacity="${high ? 0.45 : 0.2}"/>` : ''}${put(house(V.lamp), 364, 205, 0.9)}${V.lamp && !high ? '<rect x="355" y="176" width="18" height="18" fill="#3a2f55" opacity=".6"/>' : ''}`;
  }
  function keep(V, S) {
    const n = V.night, lake = S.pick === 'lake', full = V.full;
    return `<rect x="-900" y="-900" width="2200" height="1200" fill="#8fd3f4"/><rect x="-900" y="-900" width="2200" height="1200" fill="#17245c" opacity="${n.toFixed(2)}"/><circle cx="${(230 + 60 * n).toFixed(1)}" cy="${(24 + 200 * n).toFixed(1)}" r="22" fill="${YELLOW}"/><path d="M-900 205H1300V1500H-900z" fill="#7cc25a"/><path d="M-900 205H1300" stroke="${INK}" stroke-width="3"/>
      <path d="M-40 206L-10 66H112L190 206z" fill="#a9845c" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${lake || !S.pick ? `<path d="M10 66V98H92V66" fill="#5a3d26" stroke="${INK}" stroke-width="3"/><path d="M12 ${(97 - 29 * full).toFixed(1)}H90V97H12z" fill="#2f8fe0"/><path d="M84 90L146 192" stroke="${INK}" stroke-width="10"/><path d="M84 90L146 192" stroke="#2f8fe0" stroke-width="5"/><rect x="132" y="176" width="34" height="29" rx="4" fill="#d7deec" stroke="${INK}" stroke-width="3"/>${put(TURNER.water(V.air), 149, 191, 0.17)}<path d="M176 198H226V206H176z" fill="#2f8fe0" stroke="${INK}" stroke-width="2.5"/>` : ''}
      <path d="M246 205L262 160H306L290 205z" fill="#2456b8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M261 205L277 160M276 205L292 160M254 183H298" stroke="#8fb4ff" stroke-width="2"/>
      ${wires('M270 206V224H364V206', V.sunny ? -V.q * 40 : null)}${lake ? wires('M150 206V224H270', V.sunny ? V.q * 40 : V.lamp ? -V.q * 40 : null) : ''}<rect x="-900" y="-900" width="2200" height="2400" fill="#0d1540" opacity="${(0.35 * n).toFixed(2)}"/>${V.lamp ? `<circle cx="364" cy="184" r="40" fill="#ffe066" opacity="${(0.15 + 0.3 * n).toFixed(2)}"/>` : ''}${put(house(V.lamp), 364, 205, 0.9)}`;
  }

  // Roughly what is left after each part. Only shown as bars, never as numbers.
  const PART = { trafo: 0.97, line: 0.92, lake: 0.76 };
  const SMALL = { trafo: (x, y) => put(box2, x, y + 20, 0.95), line: (x, y) => put(tower, x, y + 24, 0.5), lake: (x, y) => put(`<path d="M-40 22L-24 -14H12L36 22z" fill="#a9845c" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-20 -14h28v10h-28z" fill="#2f8fe0" stroke="${INK}" stroke-width="2.5"/>`, x, y, 0.9) };
  const go = (x, y) => `<path d="M${x - 9} ${y}h18m-6 -6l6 6l-6 6" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  function race(S, V) {
    return PAPER + ['trafo', 'line', 'lake'].map((k, i) => {
      const y = 28 + i * 70, part = S.land === k && V.go > 0 ? V.go : S.rolled.includes(k) ? 1 : 0, W = 176 * part, cut = 198 + W * PART[k];
      return `${put(spark, 28, y)}${go(56, y)}${SMALL[k](112, y)}${go(172, y)}<text x="198" y="${y - 15}">${t(`machines.grid.friction.flags.${k}`)}</text><rect x="196" y="${y - 9}" width="180" height="20" rx="10" fill="#fff" stroke="${INK}" stroke-width="2.5"/>${part ? `<path d="M198 ${y - 6.5}H${cut}v15H198z" fill="${YELLOW}"/><path d="M${cut} ${y - 6.5}H${198 + W}v15H${cut}z" fill="#ff8a5c"/><path d="M${cut} ${y - 7.5}v17" stroke="${INK}" stroke-width="2"/>` : ''}`;
    }).join('') + thief(362, 234, V.go);
  }
  /** The whole way as a row of stations */
  function board() {
    const b = (k) => t(`machines.grid.board.${k}`), X = [44, 122, 200, 278, 356];
    const pic = [put(TURNER.wind(0.3), 0, 84, 0.42), put(box2, 0, 104, 0.9), put(tower, 0, 108, 0.6), put(box2, 0, 104, 0.7), put(house(true), 0, 108, 0.62)];
    return `${PAPER}<rect x="12" y="32" width="376" height="92" rx="14" fill="#cdeaf7"/>${pic.map((p, i) => `<g transform="translate(${X[i]} 0)">${p}</g>${i < 4 ? go((X[i] + X[i + 1]) / 2, 82) : ''}`).join('')}
      ${['plant', 'up', 'line', 'down', 'home'].map((k, i) => `<text x="${X[i]}" y="${i % 2 ? 20 : 144}" text-anchor="middle">${b(k)}</text>`).join('')}<path d="M200 156V172m-6 -6l6 6l6 -6M212 172V156m-6 6l6 -6l6 6" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${put(SMALL.lake(0, 0), 206, 196, 0.95)}<text x="254" y="204">${b('store')}</text>`;
  }

  MACHINES.grid = {
    closeups,
    helpers: [
      { id: 'trafo', curious: true, at: [64, 190], pic: PIC.gears, modes: ['up', 'down'] }, { id: 'line', curious: true, at: [104, 112], pic: PIC.crowd }, { id: 'lake', at: [190, 142], pic: PIC.bucket, modes: ['store', 'give'] },
      { id: 'fuse', at: [364, 140], pic: PIC.sleeve, modes: ['one', 'much'] }, { id: 'circuit', at: [364, 186], pic: PIC.track, modes: ['closed', 'open'] },
    ],
    first: 'plant',
    trail: ['plug', 'turbine', 'wind', 'sun'],
    rounds: { far: 'high', keep: 'lake' },
    grounds: ['trafo', 'line', 'lake'],
    pose(S) { return { s: 1, q: 0.5, k: 0, air: 0.35, lamp: S.step !== 3, go: 0, night: 0, full: 0.15, sunny: false }; },
    draw(S, V, spots) { return S.step === 5 ? board() : S.step === 4 ? race(S, V) : S.step === 3 ? (S.round === 'far' ? far(V, S) : keep(V, S)) : scene(S, V, spots); },
    ride(S, V) {
      if (S.round === 'far') return { dur: 3, frame(u) { V.q = 0.5 + u; V.air = 0.35 + u * 2; V.k = u / 3; V.lamp = u > 1; } };
      const lake = S.pick === 'lake';
      return { dur: 4.4, frame(u) {
        const n = Math.max(0, Math.min(1, (u - 2) / 0.8));
        V.q = 0.5 + u; V.night = n; V.sunny = n < 0.6; V.lamp = V.sunny || lake; V.air = lake ? 0.35 + (V.sunny ? -u : u) * 2.5 : 0.35;
        V.full = lake ? 0.15 + 0.8 * Math.min(1, u / 2.2) - 0.45 * Math.max(0, (u - 2.8) / 1.6) : 0.15;
      } };
    },
    coast(S, V) { return { dur: 2, frame(u) { V.go = u / 2; } }; },
  };
}
