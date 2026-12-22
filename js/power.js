// Where electricity comes from: four generators with the same heart (a magnet turning beside a coil),
// a solar cell that turns nothing, and a battery that only stores. The other machines link here.
{
  const { TAU, at, pt, deg, swing, stage, label, hub, soft, belt } = CLOSE;
  const YELLOW = '#ffc83a', WIRE = '#c33a1b';
  const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

  const frac = (x) => ((x % 1) + 1) % 1;
  /** What turns the generator, 60 units in radius, around (0, 0). */
  const TURNER = {
    wind: (a) => `<g transform="rotate(${deg(a)})">${times(3, (i) => `<path d="M-5 0Q-15 -22 -3 -60Q12 -34 6 0z" transform="rotate(${i * 120})" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`)}</g>`,
    water: (a) => `<g transform="rotate(${deg(a)})">${times(10, (i) => `<path d="M-4 -40h8l6 -20h-9z" transform="rotate(${i * 36})" fill="#d99a5b" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`)}<circle r="41" fill="#b97a4a" stroke="${INK}" stroke-width="3"/><circle r="31" fill="#1f3f88" stroke="${INK}" stroke-width="2.5"/>${times(5, (i) => `<path d="M0 0V-32" transform="rotate(${i * 72})" stroke="${INK}" stroke-width="9"/><path d="M0 0V-32" transform="rotate(${i * 72})" stroke="#d99a5b" stroke-width="5"/>`)}</g>`,
    steam: (a) => `<g transform="rotate(${deg(a)})">${times(18, (i) => `<path d="M-3 -24Q-12 -42 1 -58L8 -56Q-1 -42 4 -24z" transform="rotate(${i * 20})" fill="${i ? '#c3ccdf' : '#ff5a36'}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`)}<circle r="26" fill="#8a93ad" stroke="${INK}" stroke-width="3"/></g>`,
    get atom() { return this.steam; }, // from the steam on, a nuclear power plant is a steam power plant
    hand: (a) => `<circle r="56" fill="#1f3f88" stroke="${INK}" stroke-width="9"/><circle r="49" fill="none" stroke="#d7deec" stroke-width="4"/><g transform="rotate(${deg(a)})">${times(12, (i) => `<path d="M0 0V-48" transform="rotate(${i * 30})" stroke="${i ? '#d7deec' : '#ff5a36'}" stroke-width="${i ? 1.8 : 4}"/>`)}</g>`,
  };
  /** The heart of every generator: a magnet (red and grey) that turns between two copper coils. */
  const coil = (y) => `<rect x="-17" y="${y - 8}" width="34" height="16" rx="3" fill="#e08a4a" stroke="${INK}" stroke-width="2.5"/><path d="M-11 ${y - 7}l3 14M-4 ${y - 7}l3 14M3 ${y - 7}l3 14M10 ${y - 7}l3 14" stroke="#8a4a1c" stroke-width="2"/>`;
  const generator = (a) => `<circle r="50" fill="#0f2149" stroke="${INK}" stroke-width="10"/><circle r="50" fill="none" stroke="#8a93ad" stroke-width="5"/>${coil(-37)}${coil(37)}<g transform="rotate(${deg(a)})"><path d="M0 -10H-22q-5 0-5 5V5q0 5 5 5H0z" fill="#ff5a36"/><path d="M0 -10H22q5 0 5 5V5q0 5-5 5H0z" fill="#d7deec"/><rect x="-27" y="-10" width="54" height="20" rx="5" fill="none" stroke="${INK}" stroke-width="2.5"/></g>`;
  /** A light bulb with its base at the bottom. lit 0..1 */
  const bulb = (x, y, lit) => `<g transform="translate(${x} ${y})">${lit > 0.02 ? `<circle r="${36 + 14 * lit}" fill="#ffe89a" opacity="${(0.4 * lit).toFixed(2)}"/>` : ''}<path d="M-9 20Q-9 14 -15 9A20 20 0 1 1 15 9Q9 14 9 20z" fill="#7b88b0" stroke="${INK}" stroke-width="2.5"/><path d="M-9 20Q-9 14 -15 9A20 20 0 1 1 15 9Q9 14 9 20z" fill="#ffe066" opacity="${lit.toFixed(2)}"/><path d="M-5 18L-6 2l6 5l6-5l-1 16" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M-9 20h18v13h-18z" fill="#d7deec" stroke="${INK}" stroke-width="2.5"/><path d="M-9 26h18" stroke="${INK}" stroke-width="2"/></g>`;
  /** Wires with little sparks. at: how far they have moved, null: no current. */
  const wires = (d, move) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="7.5" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${WIRE}" stroke-width="4.5" stroke-linejoin="round"/>${move === null ? '' : `<path d="${d}" fill="none" stroke="#ffe89a" stroke-width="4" stroke-dasharray="0.1 14" stroke-dashoffset="${move.toFixed(1)}" stroke-linecap="round"/>`}`;

  // The lamp only shines while the magnet moves, so remember where it was in the last picture.
  let before = null;
  const moving = (q) => { const m = before !== null && before !== q; before = q; return m; };

  const streaks = (d, phase, col) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round" stroke-dasharray="34 22" stroke-dashoffset="${(-phase).toFixed(1)}"/>`;
  const EXTRA = {
    wind: (q) => `<path d="M95 96h10l6 400H89z" fill="url(#rod)" stroke="${INK}" stroke-width="2.5"/>${streaks('M-300 60H30M-300 100H20M-300 140H34', q * 60, '#cfe4ff')}`,
    water: (q) => `<path d="M-900 26H104Q158 28 161 86V196" fill="none" stroke="#2f8fe0" stroke-width="13"/>${streaks('M-300 25H104Q158 28 161 86V196', q * 60, '#cdeaf7')}<path d="M-900 34H92" stroke="${INK}" stroke-width="5"/><path d="M-900 194H190V900H-900z" fill="#2f8fe0"/><path d="M190 190V900" stroke="${INK}" stroke-width="5"/>`,
    steam: (q) => `<path d="M8 172h74v32H8z" fill="url(#steel)" stroke="${INK}" stroke-width="3"/><path d="M12 188h66v13H12z" fill="#2f8fe0"/><g transform="translate(25 ${204 + Math.sin(q * 9)}) scale(.62)">${TRAIL.fire}</g><path d="M30 173V148h18v25" fill="#8a93ad" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${times(5, (i) => { const u = (q * 0.8 + i / 5) % 1; return `<circle cx="${(39 + 7 * Math.sin(u * 5)).toFixed(1)}" cy="${(146 - 100 * u).toFixed(1)}" r="${(5 + 9 * u).toFixed(1)}" fill="#fff" opacity="${(0.85 * (1 - u)).toFixed(2)}"/>`; })}`,
    // The vessel holds rods with uranium instead of standing on a fire
    atom: (q) => `<path d="M30 160V140h18v20" fill="#8a93ad" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="6" y="154" width="76" height="58" rx="18" fill="url(#steel)" stroke="${INK}" stroke-width="4"/><path d="M13 176h62v18q0 11-11 11H24q-11 0-11-11z" fill="#2f8fe0"/>${times(4, (i) => `<path d="M${23 + i * 14} 180v18" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M${23 + i * 14} 180v18" stroke="#7fe0b0" stroke-width="5" stroke-linecap="round"/>`)}${times(5, (i) => { const u = frac(q * 0.8 + i / 5); return `<circle cx="${(39 + 7 * Math.sin(u * 5)).toFixed(1)}" cy="${(138 - 92 * u).toFixed(1)}" r="${(5 + 9 * u).toFixed(1)}" fill="#fff" opacity="${(0.85 * (1 - u)).toFixed(2)}"/>`; })}`,
    hand: () => `<path d="M100 96L70 -60" stroke="${INK}" stroke-width="13"/><path d="M100 96L70 -60" stroke="#2456b8" stroke-width="8"/>`,
  };
  const heart = (kind) => (q, w) => {
    const on = moving(q), T = [100, 96], G = [238, 104], a = q * 1.1, g = (a * 22) / 9;
    const front = kind !== 'wind' && kind !== 'hand';
    // The label follows the wing that is nearest to it
    const wing = [0, 1, 2].map((i) => at(...T, 62, a - TAU / 4 + (i * TAU) / 3)).sort((x, y) => x[0] + x[1] - y[0] - y[1])[0];
    return stage(`${front ? '' : EXTRA[kind](a)}<g transform="translate(${T}) scale(${kind === 'wind' ? 1.3 : 1})">${TURNER[kind](a)}</g>${front ? EXTRA[kind](a) : ''}
      <rect x="176" y="42" width="124" height="124" rx="14" fill="#ffc83a22" stroke="${YELLOW}" stroke-width="2.5" stroke-dasharray="7 6"/>
      ${wires('M238 58V34H318V130H341V122M238 150V180H349V122', on ? 9 * Math.sin(g) : null)}
      <g transform="translate(${G})">${generator(g)}</g>${belt(G, 9, T, 22, a)}${hub(...T, 20)}${hub(...G, 8)}${bulb(345, 88, on ? 1 : 0)}
      ${label(w.turn, 46, 8, ...{ wind: wing, water: [70, 62], steam: [80, 56], atom: [80, 56], hand: [62, 60] }[kind])}<text class="tag" x="238" y="20" text-anchor="middle">${w.same}</text>
      ${label(w.magnet, 206, 212, 222, 112)}${label(w.coil, 296, 212, 250, 143)}<text class="tag" x="352" y="52" text-anchor="middle">${w.lamp}</text>${soft(w.drive, ...{ wind: [44, 166], water: [84, 228], steam: [128, 228], atom: [152, 229], hand: [84, 200] }[kind])}${w.rods ? `<text class="tag" x="44" y="230" text-anchor="middle">${w.rods}</text>` : ''}`);
  };

  /** A nucleus as a heap of balls. torn 0..1: how far its two halves have moved apart. */
  const BALLS = [[-24, -12], [-16, 14], [-30, 4], [-10, -24], [-8, -4], [24, 12], [16, -14], [30, -4], [10, 24], [8, 4], [-2, 14], [4, -14]];
  const nucleus = (x, y, k, torn = 0) => `<g transform="translate(${x} ${y}) scale(${k})">${BALLS.map(([bx, by], i) => `<circle cx="${(bx + (bx < 0 ? -1 : 1) * torn * 34).toFixed(1)}" cy="${(by + (bx < 0 ? 1 : -1) * torn * 46).toFixed(1)}" r="12" fill="${i % 2 ? '#7fe0b0' : '#12a564'}" stroke="${INK}" stroke-width="2.5"/>`).join('')}</g>`;
  /** One tiny particle hits, the heap splits, heat appears and new particles fly on to the next heaps. */
  function split(q, w) {
    const u = frac(q * 0.16), hit = 0.28, k = Math.max(0, (u - hit) / (1 - hit)), C = [140, 100], wob = u > hit && u < 0.36 ? 3 * Math.sin(u * 300) : 0;
    const dot = (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6" fill="#ffe066" stroke="${INK}" stroke-width="2.5"/>`, torn = Math.min(1, Math.max(0, (u - 0.36) / 0.3)), fly = Math.max(0, (u - 0.38) / 0.62);
    const next = [[330, 40], [348, 112], [318, 178]];
    return stage(`${k > 0 ? `<circle cx="${C[0]}" cy="${C[1]}" r="${(50 + 50 * torn).toFixed(1)}" fill="url(#glow)" opacity="${(1 - 0.5 * fly).toFixed(2)}"/>` : ''}${next.map(([x, y]) => nucleus(x, y, 0.62)).join('')}
      ${nucleus(C[0] + wob, C[1], 1, torn)}${u < hit ? dot(-10 + (110 * u) / hit, 100) : ''}${u > 0.38 ? next.map(([x, y]) => dot(C[0] + (x - 26 - C[0]) * fly, C[1] + (y - C[1]) * fly)).join('') : ''}
      ${u < 0.36 ? label(w.core, 140, 26, 142, 72) : ''}${soft(w.tiny, 48, 76)}<text class="tag" x="140" y="212" text-anchor="middle" opacity="${torn > 0 ? 1 : 0.3}">${w.heat}</text><text class="tag soft" x="326" y="226" text-anchor="middle">${w.next}</text>`);
  }

  const closeups = {
    wind: heart('wind'), water: heart('water'), steam: heart('steam'), hand: heart('hand'),
    atom: (q, w, mode) => (mode === 'split' ? split(q, w) : heart('atom')(q, w)),
    // No turning here: light pushes tiny particles. A cloud drifts by and makes the lamp weaker.
    solar(q, w) {
      const cx = 250 - 190 * swing(q * 0.6), lit = 1 - 0.8 * Math.max(0, 1 - Math.abs(cx - 62) / 46);
      const P = (u, v) => pt([72 + 124 * u + 42 * (1 - v), 86 + 74 * v]);
      return stage(`<circle cx="62" cy="34" r="25" fill="${YELLOW}" stroke="${INK}" stroke-width="3"/><g opacity="${lit.toFixed(2)}">${streaks('M84 54L128 98M70 64L100 116M96 42L176 98', q * 55, '#ffe066')}</g>
        <path d="M150 158V240M118 238h64" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M150 158V240" stroke="#8a93ad" stroke-width="5"/>
        <path d="M${P(0, 0)}L${P(1, 0)}L${P(1, 1)}L${P(0, 1)}z" fill="#142a66" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/><path d="M${P(0, 0)}L${P(1, 0)}L${P(1, 1)}L${P(0, 1)}z" fill="#2456b8" stroke="#d7deec" stroke-width="4.5" stroke-linejoin="round"/>
        <path d="${times(3, (i) => `M${P((i + 1) / 4, 0)}L${P((i + 1) / 4, 1)}`)}${times(2, (i) => `M${P(0, (i + 1) / 3)}L${P(1, (i + 1) / 3)}`)}" stroke="#8fb4ff" stroke-width="2"/>
        ${times(12, (i) => { const u = (q * 0.25 + i * 0.29) % 1, v = ((i % 3) + 0.5) / 3; const p = P(0.04 + 0.92 * u, v).split(' '); return `<circle cx="${p[0]}" cy="${p[1]}" r="3.4" fill="#ffe066" opacity="${lit.toFixed(2)}"/>`; })}
        ${wires('M226 104H282V130H341V122M200 150V180H349V122', -q * 30)}${bulb(345, 88, lit)}
        <g transform="translate(${cx.toFixed(1)} 40)"><path d="M-34 14q-16-2-12-16q4-12 18-9q10-18 28-7q18-6 22 9q14 2 10 15q-3 8-12 8z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></g>
        ${label(w.cell, 44, 206, 92, 146)}${soft(w.still, 250, 214)}${label(w.sun, 62, 92, 74, 58)}<text class="tag" x="352" y="52" text-anchor="middle">${w.lamp}</text>`);
    },
    battery(q, w, mode) {
      const p = ((q * 0.16) % 1 + 1) % 1, use = mode !== 'charge', left = use ? Math.max(0, 1 - p * 1.15) : Math.min(1, p * 1.15), on = use ? left > 0 : left < 1;
      const d = 'M112 62V34H318V130H341V122M222 100H262V180H349V122', move = on ? (use ? -1 : 1) * q * 40 : null;
      return stage(`${wires(d, move)}
        <rect x="42" y="62" width="168" height="78" rx="10" fill="#12a564" stroke="${INK}" stroke-width="3.5"/><path d="M210 86h14v30h-14z" fill="url(#steel)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M54 74h68v54H54z" fill="#e08a4a" stroke="${INK}" stroke-width="2.5"/><path d="M130 74h68v54h-68z" fill="#8f7fd0" stroke="${INK}" stroke-width="2.5"/><path d="M126 74v54" stroke="#fff" stroke-width="3" stroke-dasharray="4 4"/>
        ${times(9, (i) => { const inA = i < Math.round(9 * left), x = (inA ? 66 : 142) + (i % 3) * 22, y = 84 + Math.floor(i / 3) * 17; return `<circle cx="${(x + 1.5 * Math.sin(q * 3 + i)).toFixed(1)}" cy="${y}" r="5" fill="#ffe066" stroke="${INK}" stroke-width="1.8"/>`; })}
        <rect x="66" y="168" width="120" height="20" rx="6" fill="#0f2149" stroke="#fff" stroke-width="2.5"/>${times(5, (i) => `<path d="M${72 + i * 22.4} 173h18v10h-18z" fill="${left * 5 > i + 0.05 ? '#7fe0b0' : '#33457f'}"/>`)}
        ${use ? bulb(345, 88, on ? 0.35 + 0.65 * Math.min(1, left * 2) : 0) : `<g transform="translate(318 62)"><rect width="54" height="60" rx="8" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M29 10L13 33h11l-4 17l20-25H28l5-15z" fill="${YELLOW}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/></g>`}
        ${label(w.one, 62, 20, 76, 80)}${label(w.two, 180, 20, 172, 80)}<text class="tag" x="126" y="210" text-anchor="middle">${w.store}</text><text class="tag" x="${use ? 352 : 338}" y="${use ? 52 : 24}" text-anchor="middle">${use ? w.lamp : w.plug}</text>`);
    },
  };

  const small = (inner, x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${inner}</g>`;
  const icon = (id, x, y, k) => small(TRAIL[id], x - 30 * k, y - 30 * k, k);
  const go = (x, y) => `<path d="M${x - 9} ${y}h18m-6 -6l6 6l-6 6" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  const PAPER = `<rect x="-900" y="-900" width="2200" height="2400" fill="#fff4d6"/>`;
  const KINDS = ['wind', 'water', 'steam', 'atom', 'hand'], FROM = { wind: 'wind', water: 'drop', steam: 'fire', atom: 'atom', hand: 'legs' };
  const panel = (x, y) => `<path d="M${x - 22} ${y + 11}l8-22h36l-8 22z" fill="#2456b8" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M${x - 10} ${y + 11}l8-22M${x + 2} ${y + 11}l8-22M${x - 18} ${y}h36" stroke="#8fb4ff" stroke-width="1.5"/>`;

  /** All sources side by side: on the left what differs, on the right what is always the same. */
  function board() {
    const Y = (i) => 25 + i * 31 + (i > 4 ? 7 : 0), b = (k) => t(`machines.power.board.${k}`);
    return `${PAPER}<rect x="20" y="8" width="164" height="158" rx="12" fill="#cdeaf7"/><rect x="204" y="8" width="176" height="158" rx="12" fill="#ffdf85"/><text x="102" y="2" text-anchor="middle">${b('diff')}</text><text x="292" y="2" text-anchor="middle">${b('same')}</text>
      ${KINDS.map((k, i) => icon(FROM[k], 56, Y(i), 0.52) + go(98, Y(i)) + small(TURNER[k](0.3), 146, Y(i), 0.23) + go(194, Y(i)) + small(generator(0.6), 246, Y(i), 0.26) + go(296, Y(i)) + small(bulb(0, 0, 1), 342, Y(i) - 2, 0.48)).join('')}
      ${icon('sun', 56, Y(5), 0.52)}${go(98, Y(5))}${panel(150, Y(5))}<text x="238" y="${Y(5) + 5}" text-anchor="middle">${b('still')}</text>${go(304, Y(5))}${small(bulb(0, 0, 1), 342, Y(5) - 2, 0.48)}
      ${icon('plug', 56, Y(6), 0.52)}${go(98, Y(6))}${icon('battery', 150, Y(6), 0.7)}<text x="238" y="${Y(6) + 5}" text-anchor="middle">${b('store')}</text>${go(304, Y(6))}${small(bulb(0, 0, 1), 342, Y(6) - 2, 0.48)}`;
  }

  // How the sources compare. good, half and bad only colour the answer, the words are in the language.
  const COMPARE = {
    fumes: { solar: 'good', wind: 'good', water: 'good', steam: 'bad', atom: 'good' },
    always: { solar: 'bad', wind: 'bad', water: 'half', steam: 'good', atom: 'good' },
    supply: { solar: 'good', wind: 'good', water: 'good', steam: 'bad', atom: 'bad' },
    waste: { solar: 'good', wind: 'good', water: 'good', steam: 'half', atom: 'bad' },
    space: { solar: 'half', wind: 'half', water: 'bad', steam: 'half', atom: 'good' },
  };
  const FACE = { good: ['#7fe0b0', 'M-6 3q6 7 12 0'], half: ['#ffd76a', 'M-6 5h12'], bad: ['#ff8a5c', 'M-6 7q6 -7 12 0'] };
  function compared(q) {
    return PAPER + Object.entries(COMPARE[q]).map(([k, v], i) => {
      const y = 22 + i * 46, [col, mouth] = FACE[v];
      return `<rect x="12" y="${y - 20}" width="376" height="40" rx="12" fill="#fff"/><rect x="216" y="${y - 20}" width="172" height="40" rx="12" fill="${col}"/>${k === 'solar' ? panel(42, y) : k === 'steam' || k === 'atom' ? icon(FROM[k], 42, y, 0.55) : small(TURNER[k](0.3), 42, y, 0.28)}<text x="70" y="${y + 5}">${t(`machines.power.helpers.items.${k}.name`)}</text><g transform="translate(238 ${y})"><circle r="13" fill="#fff" stroke="${INK}" stroke-width="2.5"/><circle cx="-5" cy="-3" r="1.8" fill="${INK}"/><circle cx="5" cy="-3" r="1.8" fill="${INK}"/><path d="${mouth}" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/></g><text x="260" y="${y + 5}">${t(`machines.power.book.compare.items.${q}.marks.${k}`)}</text>`;
    }).join('');
  }

  // Roughly how much of the push becomes electricity. Only shown as bars, never as numbers.
  const PART = { wind: 0.45, water: 0.88, steam: 0.4 };
  function race(S, V) {
    return PAPER + ['wind', 'water', 'steam'].map((k, i) => {
      const y = 28 + i * 70, now = S.land === k && V.go > 0, part = now ? V.go : S.rolled.includes(k) ? 1 : 0, W = 176 * part;
      return small(TURNER[k](now ? V.q : 0.3), 46, y, 0.46) + go(90, y) + small(generator(now ? V.q * 2.4 : 0.6), 132, y, 0.46) + go(174, y)
        + `<text x="198" y="${y - 15}">${t(`machines.power.friction.flags.${k}`)}</text><rect x="196" y="${y - 9}" width="180" height="20" rx="10" fill="#fff" stroke="${INK}" stroke-width="2.5"/>${part ? `<path d="M198 ${y - 6.5}h${W * PART[k]}v15h${-W * PART[k]}z" fill="${YELLOW}"/><path d="M${198 + W * PART[k]} ${y - 6.5}h${W * (1 - PART[k])}v15h${-W * (1 - PART[k])}z" fill="#ff8a5c"/><path d="M${198 + W * PART[k]} ${y - 7.5}v17" stroke="${INK}" stroke-width="2"/>` : ''}`;
    }).join('') + thief(362, 234, V.go);
  }

  const LINES = { sun: ['solar'], air: ['wind'], mix: ['water', 'wind', 'solar', 'battery'] }; // the choices for the village
  const AT = { water: 47, wind: 150, hand: 205, steam: 262, solar: 352, battery: 306 };
  function scene(S, V) {
    const n = V.night, dim = (o) => (o * n).toFixed(2);
    let s = `<rect x="-900" y="-900" width="2200" height="1200" fill="#8fd3f4"/><rect x="-900" y="-900" width="2200" height="1200" fill="#17245c" opacity="${dim(0.94)}"/>`;
    s += `<circle cx="345" cy="${34 + 170 * n}" r="22" fill="${YELLOW}" opacity="${(1 - n * 0.9).toFixed(2)}"/><g opacity="${dim(1)}" fill="#fff"><path d="M88 6a17 17 0 1 0 15 26a14 14 0 0 1-15-26z" fill="#ffe89a"/><circle cx="30" cy="20" r="2"/><circle cx="205" cy="14" r="2"/><circle cx="238" cy="52" r="1.6"/><circle cx="288" cy="20" r="2"/><circle cx="378" cy="30" r="1.8"/><circle cx="60" cy="62" r="1.6"/></g>`;
    s += `<path d="M-900 205V170Q-700 120-500 165T-100 160Q40 110 170 165T430 150T1300 160V205z" fill="#a9dcae"/><path d="M-900 205V170Q-700 120-500 165T-100 160Q40 110 170 165T430 150T1300 160V205z" fill="#17245c" opacity="${dim(0.55)}"/><path d="M-900 205H1300V1500H-900z" fill="#7cc25a"/>`;
    // The stream comes over the rock and falls onto the wheel
    // The nuclear power plant stands far away on the hill
    s += `<g transform="translate(108 166)"><path d="M-16 0q7-22 3-44h22q-4 22 3 44z" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><g fill="#fff" stroke="${INK}" stroke-width="2"><circle cx="0" cy="${-52 - 1.5 * Math.sin(V.air)}" r="7"/><circle cx="10" cy="-62" r="9"/></g><path d="M8 0v-14a11 11 0 0 1 22 0v14z" fill="#d7deec" stroke="${INK}" stroke-width="2.5"/></g>`;
    s += `<path d="M-900 126H28V205H-900z" fill="#8a93ad" stroke="${INK}" stroke-width="3"/><path d="M-900 121H44Q72 122 74 152V204H112" fill="none" stroke="#2f8fe0" stroke-width="9" stroke-linejoin="round"/><path d="M-300 121H44Q72 122 74 152V204H112" fill="none" stroke="#cdeaf7" stroke-width="2.5" stroke-dasharray="16 12" stroke-dashoffset="${(-V.flow * 40).toFixed(1)}"/><path d="M34 205l13-41l13 41" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${small(TURNER.water(V.flow), 47, 164, 0.5)}<circle cx="47" cy="164" r="4" fill="${YELLOW}" stroke="${INK}" stroke-width="2"/>`;
    s += `<path d="M146 78h8l3 127h-14z" fill="#d7deec" stroke="${INK}" stroke-width="2.5"/>${small(TURNER.wind(V.air), 150, 76, 0.92)}<circle cx="150" cy="76" r="6" fill="${YELLOW}" stroke="${INK}" stroke-width="2.5"/>`;
    s += `<g transform="translate(192 187)" fill="none" stroke-linejoin="round" stroke-linecap="round"><circle r="15" stroke="${INK}" stroke-width="4"/><circle cx="36" r="15" stroke="${INK}" stroke-width="4"/><path d="M0 0L10 -20H29L16 0zM29 -20L36 0M10 -20L16 0M27 -27h8M5 -24h10" stroke="#ff5a36" stroke-width="3.5"/><circle cx="16" r="3.5" fill="${YELLOW}" stroke="${INK}" stroke-width="2"/></g>`;
    s += `<path d="M276 205l4-78h14l4 78z" fill="#ff9a86" stroke="${INK}" stroke-width="2.5"/><path d="M244 205v-42h36v42z" fill="#d99a5b" stroke="${INK}" stroke-width="2.5"/><path d="M241 163h42" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M252 205v-16h12v16z" fill="#ff5a36" stroke="${INK}" stroke-width="2"/><g fill="#fff" stroke="${INK}" stroke-width="2"><circle cx="286" cy="${117 - 2 * Math.sin(V.air)}" r="7"/><circle cx="277" cy="104" r="9"/></g>`;
    s += `<path d="M326 205v-62h56v62z" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M314 146L354 104L394 146z" fill="#ff5a36" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M322 139L348 111L352 121L334 141z" fill="#2456b8" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M335 126l6 7M329 132l6 6" stroke="#8fb4ff" stroke-width="1.5"/>`;
    s += `<path d="M298 205v-23h16v23z" fill="#12a564" stroke="${INK}" stroke-width="2.5"/><path d="M302 177h8v5h-8z" fill="#8a93ad" stroke="${INK}" stroke-width="2"/><path d="M301 ${202 - 17 * V.charge}h10v${17 * V.charge}h-10z" fill="#ffe066"/>`;
    s += `<rect x="-900" y="-900" width="2200" height="2400" fill="#0d1540" opacity="${dim(0.38)}"/><path d="M-900 205H1300" stroke="${INK}" stroke-width="3"/>`;
    s += `${V.lamp ? `<circle cx="354" cy="170" r="44" fill="#ffe066" opacity="${0.15 + 0.3 * n}"/>` : ''}<rect x="340" y="156" width="28" height="28" fill="${V.lamp ? '#ffe066' : n > 0.5 ? '#26336b' : '#cdeaf7'}" stroke="${INK}" stroke-width="2.5"/><path d="M354 156v28M340 170h28" stroke="${INK}" stroke-width="2"/>`;
    // Cables run under the grass, only the connected one carries sparks
    const cable = (x, y) => `M${x} 206V${y}H376V206`;
    s += V.on.map((k) => wires(cable(AT[k], 224), V.spark === null ? null : -V.spark)).join('');
    return s;
  }

  MACHINES.power = {
    shared: { TURNER, generator, bulb, wires, moving },
    compare: COMPARE,
    closeups,
    helpers: [
      { id: 'wind', at: [150, 76], pic: PIC.pinwheel }, { id: 'water', at: [47, 164], pic: PIC.tap }, { id: 'steam', at: [264, 150], pic: PIC.pot },
      { id: 'atom', curious: true, before: 'steam', at: [112, 146], pic: PIC.marbles, modes: ['plant', 'split'] }, { id: 'hand', at: [208, 187], pic: PIC.lamp }, { id: 'solar', at: [342, 124], pic: PIC.calc }, { id: 'battery', at: [306, 194], pic: PIC.torch, modes: ['use', 'charge'] },
    ],
    first: 'gen',
    trail: ['gen', 'turbine', 'wind', 'sun'],
    rounds: { night: 'water', evening: 'battery', village: 'mix' },
    grounds: ['wind', 'water', 'steam'],
    pose(S) {
      const trade = S.step === 3, village = trade && S.round === 'village', night = trade && S.round === 'night';
      return { s: 1, air: 0.35, flow: 0.2, q: 0, go: 0, night: night ? 1 : 0, lamp: !trade, spark: trade ? null : 0, on: trade ? (S.pick ? LINES[S.pick] || [S.pick] : []) : ['wind'], charge: trade && S.round !== 'night' ? (village ? 0.3 : 0) : 1 };
    },
    draw(S, V, spots) { return S.step === 5 ? (S.compare ? compared(S.compare) : board()) : S.step === 4 ? race(S, V) : scene(S, V) + spots; },
    ride(S, V) {
      const store = S.pick === 'battery';
      if (S.round === 'night') return { dur: 2.6, frame(u) { V.flow = 0.2 + u * 1.8; V.lamp = S.pick === 'water' && u > 0.6; V.spark = S.pick === 'water' ? u * 40 : null; } };
      // The village: the wind blows, then it is calm, then it gets dark
      if (S.round === 'village') return { dur: 4.8, frame(u) {
        const n = Math.max(0, Math.min(1, (u - 2.8) / 0.9)), blow = Math.min(u, 1.7), mix = S.pick === 'mix';
        V.air = 0.35 + blow * 1.6; V.flow = 0.2 + u; V.night = n; V.lamp = mix || (S.pick === 'sun' ? n < 0.5 : u < 1.7);
        V.charge = mix ? 0.3 + 0.5 * Math.min(1, u / 2.8) - 0.3 * n * Math.min(1, (u - 2.8) / 2) : 0.3; V.spark = V.lamp ? u * 40 : null;
      } };
      // One day: sun up, sun down, evening
      return { dur: 4.4, frame(u) {
        const day = Math.min(1, u / 1.8), n = Math.max(0, Math.min(1, (u - 1.8) / 1)), eve = Math.max(0, u - 2.8);
        V.air = 0.35 + u; V.flow = 0.2 + u; V.night = n; V.on = store ? ['battery'] : ['solar'];
        V.charge = store ? day - Math.min(0.4, eve * 0.25) : 0;
        V.lamp = store && u > 2.4; V.spark = (store && u > 2.4) || (!store && n < 0.6) ? u * 40 : null;
      } };
    },
    coast(S, V) { return { dur: 2.2, frame(u) { V.q = 0.3 + u * 4; V.go = u / 2.2; } }; },
  };
}
