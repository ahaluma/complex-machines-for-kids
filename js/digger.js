// Hydraulics: a push that travels through oil. An excavator with its press trick, pump, cylinder and
// valve, and the brake of a car, which works the same way.
{
  const { TAU, at, pt, deg, swing, stage, label, hub, soft, arrow, gearwheel } = CLOSE;
  const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const OIL = '#ffb52e', PAPER = '<rect x="-900" y="-900" width="2200" height="2400" fill="#fff4d6"/>';
  const put = (inner, x, y, k = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${inner}</g>`;
  /** A pipe filled with oil. Little drops show where it moves. */
  const pipe = (d, move, w = 14) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 7}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${OIL}" stroke-width="${w}" stroke-linejoin="round"/>${move === null ? '' : `<path d="${d}" fill="none" stroke="#fff2c2" stroke-width="4" stroke-dasharray="0.1 16" stroke-dashoffset="${move.toFixed(1)}" stroke-linecap="round"/>`}`;
  const stone = (x, y, k = 1) => put(`<path d="M-30 0L-34 -20L-18 -38L12 -40L32 -22L30 0z" fill="#8a93ad" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M-20 -20l10 -9M8 -28l10 8" stroke="#d7deec" stroke-width="3.5" stroke-linecap="round"/>`, x, y, k);

  const closeups = {
    // Small piston, long way. Big piston, short way, but a strong push.
    press(q, w) {
      const k = swing(q), a = 60 + 66 * k, b = 128 - 17 * k;
      return stage(`<path d="M66 40V206H334V84H226V174H110V40z" fill="${OIL}"/><path d="M66 30V${a.toFixed(1)}h44V30z" fill="#1f3f88"/><path d="M226 70V${b.toFixed(1)}h108V70z" fill="#1f3f88"/>
        <path d="M66 30V206H334V70M110 30V174H226V70" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><path d="M100 190H240" stroke="#fff2c2" stroke-width="4" stroke-dasharray="0.1 16" stroke-dashoffset="${(-k * 60).toFixed(1)}" stroke-linecap="round"/>
        <path d="M88 ${a}V${a - 62}" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M88 ${a}V${a - 62}" stroke="#c3ccdf" stroke-width="7" stroke-linecap="round"/><rect x="69" y="${a}" width="38" height="14" rx="3" fill="url(#red)" stroke="${INK}" stroke-width="3"/>
        <rect x="229" y="${b}" width="102" height="16" rx="3" fill="url(#red)" stroke="${INK}" stroke-width="3"/>${stone(280, b, 1.15)}
        ${arrow(38, 50, TAU / 4, 70)}<g transform="translate(356 126)">${arrow(0, 0, -TAU / 4, 24)}</g>${label(w.small, 160, 24, 108, a + 6)}${label(w.big, 168, 92, 232, b + 9)}${soft(w.oil, 168, 228)}`);
    },
    // Two gears in a tight housing carry the oil around their outside
    pump(q, w) {
      const m = 8, n = 11, R = (n * m) / 2, a = q * 1.5, X = 200, y1 = 104 - R, y2 = 104 + R;
      const pocket = (y, dir) => times(n, (i) => { const g = (dir > 0 ? a : Math.PI / n - a) + (i * TAU) / n, p = at(X, y, R + 2, g); return Math.sin(g) * (y < 104 ? -1 : 1) > -0.55 ? `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="6.5" fill="${OIL}"/>` : ''; });
      return stage(`${pipe('M-40 104H150', -q * 24, 30)}${pipe('M250 104H440', -q * 24, 30)}<path d="M${X - 56} ${y1}a56 56 0 0 1 112 0V${y2}a56 56 0 0 1 -112 0z" fill="#0f2149" stroke="${INK}" stroke-width="7"/><path d="M${X - 54} 88h34v32h-34zM${X + 20} 88h34v32h-34z" fill="${OIL}"/>
        ${pocket(y1, 1)}${pocket(y2, -1)}${gearwheel(X, y1, n, m, a + Math.PI / n, 'url(#steel)')}${hub(X, y1, 10)}${gearwheel(X, y2, n, m, -a, 'url(#gold)')}${hub(X, y2, 10)}
        ${label(w.drive, 330, 24, X + 12, y1)}<text class="tag" x="70" y="72" text-anchor="middle">${w.in}</text><text class="tag" x="330" y="72" text-anchor="middle">${w.out}</text>${soft(w.around, 66, 204)}`);
    },
    // Oil on one side pushes the piston out, oil on the other side brings it back
    arm(q, w, mode) {
      // Shows the chosen direction over and over
      const out = mode !== 'in', u = (((q * 0.22) % 1) + 1) % 1, e = u < 0.75 ? u / 0.75 : 1, X = out ? 100 + 100 * e : 200 - 100 * e, go = u < 0.75;
      return stage(`${pipe(`M104 150V214H-40`, go ? (out ? 1 : -1) * q * 30 : null)}${pipe(`M236 150V228H-40`, go ? (out ? -1 : 1) * q * 30 : null)}
        <rect x="80" y="70" width="182" height="82" rx="10" fill="url(#steel)" stroke="${INK}" stroke-width="4"/><path d="M92 82H250V140H92z" fill="#0f2149"/><path d="M92 82H${X.toFixed(1)}V140H92z" fill="${OIL}"/><path d="M${(X + 16).toFixed(1)} 82H250V140H${(X + 16).toFixed(1)}z" fill="#ffd98a"/>
        <path d="M${X + 8} 111H${X + 176}" stroke="${INK}" stroke-width="22"/><path d="M${X + 8} 111H${X + 176}" stroke="#eef3ff" stroke-width="14"/><rect x="${X}" y="80" width="16" height="62" rx="3" fill="url(#red)" stroke="${INK}" stroke-width="3"/><circle cx="${X + 184}" cy="111" r="14" fill="#8a93ad" stroke="${INK}" stroke-width="4"/><circle cx="${X + 184}" cy="111" r="5" fill="${INK}"/><path d="M80 111H52" stroke="${INK}" stroke-width="18"/><circle cx="50" cy="111" r="13" fill="#8a93ad" stroke="${INK}" stroke-width="4"/>
        ${label(w.piston, 170, 24, X + 8, 90)}${label(w.rod, 330, 60, X + 130, 106)}<text class="tag" x="176" y="196" text-anchor="middle">${out ? w.push : w.back}</text>${put(arrow(0, 0, out ? 0 : Math.PI, 40), out ? 296 : 336, 158)}`);
    },
    // The valve decides which way the oil may go
    valve(q, w, mode) {
      const up = mode !== 'down', on = -q * 30;
      return stage(`${pipe('M200 240V150', on)}${pipe('M140 70V-40', up ? on : null)}${pipe('M260 70V-40', up ? null : on)}<rect x="88" y="66" width="224" height="88" rx="10" fill="url(#steel)" stroke="${INK}" stroke-width="4"/><path d="M100 86H300V134H100z" fill="#0f2149"/>
        <path d="M200 154V110H${up ? 140 : 260}V66" fill="none" stroke="${OIL}" stroke-width="20" stroke-linejoin="round"/><path d="M200 154V110H${up ? 140 : 260}V66" fill="none" stroke="#fff2c2" stroke-width="4" stroke-dasharray="0.1 16" stroke-dashoffset="${on.toFixed(1)}" stroke-linecap="round"/>
        <rect x="${up ? 226 : 104}" y="88" width="70" height="44" rx="5" fill="url(#red)" stroke="${INK}" stroke-width="3.5"/><path d="M300 110H352" stroke="${INK}" stroke-width="12"/><g transform="rotate(${up ? -16 : 16} 356 150)"><path d="M356 150V62" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><circle cx="356" cy="58" r="14" fill="#ff5a36" stroke="${INK}" stroke-width="3.5"/></g>${hub(356, 150, 9)}
        <text class="tag" x="84" y="16" text-anchor="middle" opacity="${up ? 1 : 0.35}">${w.up}</text><text class="tag" x="316" y="16" text-anchor="middle" opacity="${up ? 0.35 : 1}">${w.down}</text><text class="tag" x="352" y="188" text-anchor="middle">${w.lever}</text>${soft(w.pump, 262, 214)}`);
    },
    // The same trick in a car: a foot pushes, oil passes it on, pads squeeze the disc
    brake(q, w, mode) {
      const on = mode !== 'off', a = on ? q * 0.25 : q * 1.6, g = on ? 0 : 7, p = on ? 12 : 0, C = [294, 110];
      return stage(`${pipe(`M150 78H214V26H294V44`, null)}<rect x="84" y="58" width="74" height="40" rx="6" fill="url(#steel)" stroke="${INK}" stroke-width="3.5"/><path d="M${98 + p} 66H150V90H${98 + p}z" fill="${OIL}"/><rect x="${90 + p}" y="64" width="11" height="28" rx="2" fill="url(#red)" stroke="${INK}" stroke-width="2.5"/>
        <path d="M${92 + p} 78H${50 + p}" stroke="${INK}" stroke-width="9"/><path d="M44 30L${50 + p} 78L${40 + p * 1.6} 176" fill="none" stroke="${INK}" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"/><path d="M${28 + p * 1.6} 180l22 -9" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>${on ? arrow(6, 168, 0, 24) : ''}
        <circle cx="${C[0]}" cy="${C[1]}" r="80" fill="#0c1020" opacity=".5"/><circle cx="${C[0]}" cy="${C[1]}" r="70" fill="url(#steel)" stroke="${INK}" stroke-width="4"/><g transform="rotate(${deg(a)} ${C})">${times(10, (i) => `<circle cx="${at(...C, 54, (i * TAU) / 10)[0].toFixed(1)}" cy="${at(...C, 54, (i * TAU) / 10)[1].toFixed(1)}" r="5" fill="${i ? '#5b6794' : '#ff5a36'}"/>`)}</g>${hub(...C, 22)}
        <path d="M258 30H330V84H258z" fill="#2456b8" stroke="${INK}" stroke-width="4"/><path d="M270 ${52 - g}h48v${on ? 26 : 22}h-48z" fill="${on ? '#ff5a36' : '#5b3a26'}" stroke="${INK}" stroke-width="3"/>${on ? times(4, (i) => { const u = (((q * 0.4 + i * 0.29) % 1) + 1) % 1; return `<path d="M${342 + i * 12} ${(60 - 26 * u).toFixed(1)}q-5 -5 0 -10t0 -10" fill="none" stroke="#ff8a5c" stroke-width="4" stroke-linecap="round" opacity="${Math.sin(Math.PI * u).toFixed(2)}"/>`; }) : ''}
        <text class="tag" x="122" y="124" text-anchor="middle">${w.oil}</text><text class="tag" x="62" y="214" text-anchor="middle">${w.pedal}</text>${label(w.pad, 200, 156, 274, 70)}<text class="tag" x="294" y="212" text-anchor="middle">${w.disc}</text>`);
    },
  };

  /** The excavator. lift 0..1 raises the arm, thick: how fat its cylinder is, load: what hangs in the shovel. */
  function digger(lift, thick, load = '') {
    const P = [34, -56], b = -0.35 - 0.55 * lift, E = at(...P, 84, b), c = b + 1.75 + 0.1 * lift, B = at(...E, 62, c), H = [50, -36], J = at(...P, 46, b + 0.05);
    const limb = (p, r, w) => `<path d="M${pt(p)}L${pt(r)}" stroke="${INK}" stroke-width="${w + 6}" stroke-linecap="round"/><path d="M${pt(p)}L${pt(r)}" stroke="${YEL}" stroke-width="${w}" stroke-linecap="round"/>`;
    const mid = [H[0] + (J[0] - H[0]) * 0.55, H[1] + (J[1] - H[1]) * 0.55];
    return `<rect x="-52" y="-22" width="112" height="22" rx="11" fill="#333b5c" stroke="${INK}" stroke-width="3"/>${[-40, -18, 4, 26, 48].map((x) => `<circle cx="${x}" cy="-11" r="6" fill="#8a93ad" stroke="${INK}" stroke-width="2"/>`).join('')}
      ${load ? `<g transform="translate(${B[0].toFixed(1)} ${(B[1] + 12).toFixed(1)})">${load}</g>` : ''}${limb(E, B, 9)}${limb(P, E, 13)}
      <path d="M${pt(H)}L${pt(J)}" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M${pt(H)}L${pt(J)}" stroke="#eef3ff" stroke-width="4" stroke-linecap="round"/><path d="M${pt(H)}L${pt(mid)}" stroke="${INK}" stroke-width="${thick + 6}"/><path d="M${pt(H)}L${pt(mid)}" stroke="#ff5a36" stroke-width="${thick}"/>
      <g transform="translate(${B[0].toFixed(1)} ${B[1].toFixed(1)})"><path d="M-10 -6L12 -4Q14 18 -6 22Q-26 20 -28 6L-18 10z" fill="#8a93ad" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></g>
      <path d="M-50 -24V-58H4V-84H44V-24z" fill="${YEL}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M11 -77H37V-50H11z" fill="#cdeaf7" stroke="${INK}" stroke-width="2.5"/><path d="M-42 -48h28M-42 -40h28" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M-34 -58v-16" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
  }
  const YEL = '#ffc83a';
  const ground = landscape('#d9a968');
  const car = `<path d="M0 -14V-32q0 -5 6 -5h10l12 -20h38l16 20h14q8 0 8 7v16z" fill="#2456b8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M26 -37l8 -13h12v13zM52 -37v-13h11l10 13z" fill="#cdeaf7" stroke="${INK}" stroke-width="2"/>${[24, 80].map((x) => `<circle cx="${x}" cy="-13" r="13" fill="${INK}"/><circle cx="${x}" cy="-13" r="6.5" fill="#d7deec"/>`).join('')}`;

  const go = (x, y) => `<path d="M${x - 9} ${y}h18m-6 -6l6 6l-6 6" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  /** One chain for both machines: push, small piston, oil, big piston, work */
  function board() {
    const b = (k) => t(`machines.digger.board.${k}`), X = [48, 124, 200, 276, 352];
    const cyl = (r) => `<path d="M-14 ${-r}h28v${2 * r}h-28z" fill="${OIL}" stroke="${INK}" stroke-width="3"/><path d="M-14 ${-r}h9v${2 * r}h-9z" fill="#ff5a36" stroke="${INK}" stroke-width="2.5"/><path d="M-26 0h12" stroke="${INK}" stroke-width="6"/>`;
    const drop = `<path d="M0 -18q16 20 13 28a13 13 0 0 1 -26 0q-3 -8 13 -28z" fill="${OIL}" stroke="${INK}" stroke-width="3"/>`;
    const line = (y, first, last) => `${first}${put(cyl(9), X[1], y)}${put(drop, X[2], y)}${put(cyl(24), X[3], y)}${last}${times(4, (i) => go((X[i] + X[i + 1]) / 2 + (i === 0 ? -4 : 0), y))}`;
    return `${PAPER}<rect x="98" y="14" width="208" height="196" rx="12" fill="#ffdf85"/><text x="200" y="6" text-anchor="middle">${b('same')}</text>
      ${line(62, put(TRAIL.motor, 18, 32), put(digger(0.5, 9), 340, 92, 0.42))}${line(162, put(TRAIL.legs, 22, 132), put(car, 326, 180, 0.52))}
      <text x="124" y="116" text-anchor="middle">${b('small')}</text><text x="200" y="116" text-anchor="middle">${b('oil')}</text><text x="276" y="116" text-anchor="middle">${b('big')}</text><text x="48" y="112" text-anchor="middle">${b('motor')}</text><text x="48" y="212" text-anchor="middle">${b('foot')}</text>`;
  }

  // Roughly how much of the push arrives. Only shown as bars, never as numbers.
  const PART = { cold: 0.45, warm: 0.8, leak: 0.25 };
  function race(S, V) {
    return PAPER + ['cold', 'warm', 'leak'].map((k, i) => {
      const y = 28 + i * 70, now = S.land === k, part = now && V.go > 0 ? V.go : S.rolled.includes(k) ? 1 : 0, W = 176 * part, cut = 198 + W * PART[k];
      return `${pipe(`M20 ${y}H150`, now && V.go > 0 ? -V.go * 90 * PART[k] : 0, 16)}${k === 'cold' ? `<path d="M74 ${y - 34}v18M66 ${y - 30}l16 10M82 ${y - 30}l-16 10" stroke="#2f8fe0" stroke-width="3" stroke-linecap="round"/>` : k === 'warm' ? `<circle cx="74" cy="${y - 25}" r="8" fill="${YEL}" stroke="${INK}" stroke-width="2.5"/>` : `<path d="M80 ${y + 12}q9 12 7 17a7 7 0 0 1 -14 0q-2 -5 7 -17z" fill="${OIL}" stroke="${INK}" stroke-width="2.5"/>`}${go(174, y)}
        <text x="198" y="${y - 15}">${t(`machines.digger.friction.flags.${k}`)}</text><rect x="196" y="${y - 9}" width="180" height="20" rx="10" fill="#fff" stroke="${INK}" stroke-width="2.5"/>${part ? `<path d="M198 ${y - 6.5}H${cut}v15H198z" fill="#7fe0b0"/><path d="M${cut} ${y - 6.5}H${198 + W}v15H${cut}z" fill="#ff8a5c"/><path d="M${cut} ${y - 7.5}v17" stroke="${INK}" stroke-width="2"/>` : ''}`;
    }).join('') + thief(362, 234, V.go);
  }

  const leaves = `<g stroke="${INK}" stroke-width="2"><path d="M-22 6q4 -14 16 -12q14 -8 18 6q4 8 -8 8h-22z" fill="#ff8a2a"/><path d="M-10 -2l6 6M4 -4l-4 8" fill="none"/></g>`;
  MACHINES.digger = {
    closeups,
    helpers: [
      { id: 'pump', at: [98, 158], pic: PIC.tube, also: ['engine/diesel'] }, { id: 'valve', at: [146, 142], pic: PIC.tap, modes: ['up', 'down'] }, { id: 'arm', at: [172, 128], pic: PIC.syringe, modes: ['out', 'in'] },
      { id: 'press', at: [234, 184], pic: PIC.syringes }, { id: 'brake', at: [366, 192], pic: PIC.squeeze, modes: ['on', 'off'] },
    ],
    first: 'motor',
    trail: ['motor', 'fuel', 'fern', 'sun'],
    rounds: { heavy: 'thick', quick: 'thin' },
    grounds: ['cold', 'warm', 'leak'],
    pose(S) { return { s: 1, lift: S.step === 3 ? 0 : 0.35, go: 0, t: 0, heap: 0, clock: 0, gone: false }; },
    draw(S, V, spots) {
      if (S.step === 5) return board();
      if (S.step === 4) return race(S, V);
      const x = 122, trade = S.step === 3, thick = trade ? { thick: 17, thin: 6 }[S.pick] || 9 : 11, heavy = S.round === 'heavy';
      const load = trade ? (heavy ? stone(-8, 44, 0.95) : V.gone ? '' : put(leaves, -8, 4)) : '';
      const smoke = times(3, (i) => { const u = (((V.t * 0.8 + i / 3) % 1) + 1) % 1; return `<circle cx="${(x - 36 - 18 * u).toFixed(1)}" cy="${(124 - 34 * u).toFixed(1)}" r="${(4 + 6 * u).toFixed(1)}" fill="#fff" stroke="${INK}" stroke-width="1.5" opacity="${(1 - u).toFixed(2)}"/>`; });
      return `${ground}${trade ? '' : put(car, 292, 205)}${trade && !heavy ? `<path d="M296 205V166H386V205z" fill="#12a564" stroke="${INK}" stroke-width="3"/><path d="M288 164H394" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M302 162q8 -${(6 + 22 * V.heap).toFixed(0)} 40 -${(4 + 20 * V.heap).toFixed(0)}t40 ${(4 + 18 * V.heap).toFixed(0)}z" fill="#ff8a2a" stroke="${INK}" stroke-width="2.5"/><circle cx="230" cy="20" r="22" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M230 20V3M230 20L${pt(at(230, 20, 15, -TAU / 4 + V.clock * TAU))}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` : ''}
        ${smoke}${put(digger(V.lift, thick, load), x, 205 + (V.shake || 0))}${spots || ''}`;
    },
    ride(S, V) {
      const thick = S.pick === 'thick';
      // The heavy stone: a thin cylinder only trembles. The leaves: a thick one takes too long to fill.
      if (S.round === 'heavy') return { dur: 3.2, frame(u) { const k = u / 3.2; V.t = u; V.lift = thick ? k : 0.03 * Math.min(1, u); V.shake = thick || k === 1 ? 0 : 1.2 * Math.sin(u * 50); } };
      const loads = thick ? 1 : 5, T = 4;
      return { dur: T, frame(u) { const k = Math.min(1, u / T), p = k * loads, i = Math.min(loads - 1, Math.floor(p)), f = p - i; V.t = u; V.clock = k; V.lift = f < 0.5 ? 2 * f : k === 1 ? 0 : 2 - 2 * f; V.gone = f >= 0.5; V.heap = (i + (f >= 0.5 ? 1 : 0)) / 5; } };
    },
    coast(S, V) { return { dur: 2.2, frame(u) { V.go = u / 2.2; } }; },
  };
}
