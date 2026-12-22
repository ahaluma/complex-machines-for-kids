// The scissors. The screw is at (0, 0), the blades point right, the rings are on the left.
// V.a is how far each half is turned away from the middle, in degrees.
{
  const OPEN = 16, AT = { near: 40, far: 90 }, RING = [-92, 20], LAP = 3; // LAP: how far the closed edges overlap
  const SNIPS = { oil: 9, rust: 4, glue: 2 }, PILE = { oil: 315, rust: 210, glue: 105 };
  const THING = { rope: { r: 7, soft: 1 }, noodle: { r: 17, soft: 0.35 } };
  const rad = (d) => (d * Math.PI) / 180;
  /** Angle at which the edges touch something of radius r at distance x from the screw. */
  const touch = (r, x) => (Math.asin(Math.min(1, (r + LAP) / x)) * 180) / Math.PI;

  const half = (a, up, metal) => `<g transform="rotate(${up ? -a : a}) scale(1 ${up ? 1 : -1})"><path d="M-6 ${LAP}L112 ${LAP}Q90 -13 40 -14L-6 -10z" fill="${metal}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M4 ${LAP - 3}H100" stroke="#fff" stroke-width="2"/><path d="M4 -4Q-40 0 -74 13" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><circle cx="${RING[0]}" cy="${RING[1]}" r="17" fill="none" stroke="${INK}" stroke-width="13"/><path d="M4 -4Q-40 0 -74 13" fill="none" stroke="#ff5a36" stroke-width="11" stroke-linecap="round"/><circle cx="${RING[0]}" cy="${RING[1]}" r="17" fill="none" stroke="#ff5a36" stroke-width="8"/></g>`;
  function hand(a, ghost) {
    const q = rad(a), x = RING[0] * Math.cos(q) + RING[1] * Math.sin(q), y = RING[1] * Math.cos(q) - RING[0] * Math.sin(q);
    return `<g opacity="${ghost ? 0.22 : 1}" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M-520 90L-205 24" stroke="#ffc83a" stroke-width="46"/><path d="M-192 20L-166 12" stroke="${SKIN}" stroke-width="32"/><path d="M-168 4Q-140 ${-y - 6} ${x + 5} ${-y}" stroke="${SKIN}" stroke-width="16"/><path d="M-164 20Q-140 ${y + 10} ${x + 5} ${y + 3}" stroke="#d99468" stroke-width="16"/><path d="M-164 16Q-136 ${y} ${x + 6} ${y - 5}" stroke="${SKIN}" stroke-width="14"/></g>`;
  }
  const face = (kind) => (kind === 'rope'
    ? `<circle r="7" fill="#d9b382" stroke="${INK}" stroke-width="2.5"/><path d="M-4 -3l8 6M-4 3l8 -6" stroke="#8a5a34" stroke-width="2"/>`
    : `<circle r="17" fill="#ff8ab0" stroke="${INK}" stroke-width="2.5"/><circle r="5" fill="#8f3a5c" stroke="${INK}" stroke-width="2"/>`);
  const scrap = (x, y, i) => `<path d="M-13 -4L10 -6L14 3L-10 5z" transform="translate(${x} ${y}) rotate(${((i * 47) % 40) - 20})" fill="${['#ffc83a', '#ff8ab0', '#fff'][i % 3]}" stroke="${INK}" stroke-width="2"/>`;
  const pile = (k, n) => Array.from({ length: n }, (_, i) => scrap(PILE[k] + ((i % 3) - 1) * 17, 199 - Math.floor(i / 3) * 9, i)).join('');

  const { at, pt, swing, stage, label, hub, soft, arrow } = CLOSE;
  const closeups = {
    lever(q, w) {
      const a = 3 + 15 * swing(q), C = [212, 104], s = 1.45, up = (d) => (d * Math.PI) / 180;
      const ring = at(...C, 94 * s, Math.PI + up(a) + 0.21), tip = at(...C, 108 * s, up(a)), top = at(...C, 118 * s, up(3));
      return stage(`<path d="M${pt(top)}A${118 * s} ${118 * s} 0 0 1 ${pt(at(...C, 118 * s, up(18)))}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.5" stroke-dasharray="2 7" stroke-linecap="round"/>
        <g transform="translate(${C}) scale(${s})"><g opacity=".38">${half(a, true, '#cfd6e6')}</g>${half(a, false, 'url(#steel)')}</g>${hub(...C, 10)}${arrow(ring[0], ring[1] - 66, Math.PI / 2, 30)}${arrow(tip[0] - 14, tip[1] + 44, -Math.PI / 2, 28)}
        ${label(w.handle, 176, 14, ring[0] + 22, ring[1] + 14, 'middle', w.push)}${label(w.pivot, 212, 200, C[0], C[1] + 3)}${label(w.blade, 318, 26, ...at(...C, 70 * s, up(a) - 0.03), 'middle', w.cut)}`);
    },
    // Under the magnifying glass: the thin edge goes in, the thick part pushes to both sides.
    wedge(q, w) {
      const d = 8 + 62 * swing(q), X = 200, top = 104, open = d * 0.3, tip = top + d;
      const block = (side) => {
        const x = (v) => (X + side * v).toFixed(1);
        let lines = '';
        for (let i = 1; i < 6; i++) { const y = top + i * 17, inner = y < tip + 12 ? open * Math.max(0, 1 - (y - top) / (d + 12)) : 0; lines += `M${x(inner + 2)} ${y}H${x(128 + open)}`; }
        return `<path d="M${x(open)} ${top}L${x(0)} ${(tip + 12).toFixed(1)}V206H${x(128 + open)}V${top}z" fill="#fff1c2" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="${lines}" stroke="#d9b36a" stroke-width="2"/>`;
      };
      const wide = (tip + 14) * 0.3;
      return stage(`${block(-1)}${block(1)}<path d="M${X} ${tip}L${X - wide} -14V-500H${X + wide}V-14z" fill="url(#rod)" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M${X - 1} ${tip - 8}L${X - wide * 0.45} -14" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>
        ${arrow(X, 14, Math.PI / 2, 34)}${arrow(X - 48 - open, 150, Math.PI, 18 + open)}${arrow(X + 48 + open, 150, 0, 18 + open)}
        ${label(w.blade, 314, 30, X + wide * 0.5, 40)}${label(w.paper, 70, 60, X - 90, top + 8)}${soft(w.apart, 200, 226)}`);
    },
    bolt: CLOSE.bolt,
  };

  MACHINES.scissors = {
    closeups,
    helpers: [{ id: 'lever', at: [-83, -44], pic: PIC.board }, { id: 'wedge', at: [74, -25], pic: PIC.pillows }, { id: 'bolt', at: [0, 0], pic: PIC.jar }],
    first: 'hand',
    trail: ['arm', 'bread', 'corn', 'sun'],
    rounds: { rope: 'near', noodle: 'far' },
    grounds: ['oil', 'rust', 'glue'],
    pose(S) {
      const small = S.step === 4;
      return { x: small ? 190 : S.step === 3 ? 215 : 238, y: small ? 96 : 118, s: small ? 0.72 : 1.15, a: OPEN, at: 120, squash: 1, fall: 0, n: 0, bag: 0, left: 1 };
    },
    draw(S, V, spots) {
      const metal = S.step === 4 && S.land === 'rust' ? '#c9824f' : '#cfd6e6', cut = S.step === 3, floor = (205 - V.y) / V.s;
      let s = landscape('#e2ab6d'), thing = '';
      if (cut) thing = `<g transform="translate(${V.at} 0) scale(1 ${V.squash})">${face(S.round)}</g>`;
      if (S.step === 4) {
        for (const k of ['glue', 'rust', 'oil']) {
          const now = k === S.land && V.n > 0, n = now ? V.n : S.rolled.includes(k) ? SNIPS[k] : 0;
          if (!n) continue;
          s += `${pile(k, n)}<text x="${PILE[k]}" y="226" text-anchor="middle">${t(`machines.scissors.friction.flags.${k}`)}</text>`;
        }
      }
      // The front piece drops once the blades are through.
      const drop = V.fall ? `<g transform="translate(${V.at + 6 * V.fall} ${(floor - THING[S.round].r) * V.fall * V.fall}) rotate(${70 * V.fall})">${face(S.round)}</g>` : '';
      const glue = S.step === 4 && S.land === 'glue' ? `<path d="M22 -3q5 16 9 2q5 20 10 1q4 11 9-1" fill="#b7e36b" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` : '';
      s += `<g transform="translate(${V.x} ${V.y}) scale(${V.s})">${hand(V.a, S.step === 2)}${half(V.a, false, metal)}${thing}${half(V.a, true, metal)}${glue}<circle r="6" fill="#ffc83a" stroke="${INK}" stroke-width="2.5"/><path d="M-3 -3l6 6" stroke="${INK}" stroke-width="2"/>${drop}${spots}</g>`;
      return S.step === 4 ? s + stock('bread', 345, 92, V.left) + thief(44, 203, V.bag) : s;
    },
    ride(S, V) {
      const { r, soft } = THING[S.round], goal = AT[S.pick], stop = Math.max(goal, (r + LAP) / Math.sin(rad(OPEN)));
      const slide = (u) => { V.at = 120 + (stop - 120) * Math.min(1, u / 0.7); };
      // Too thick for the gap this close to the screw: it bumps against the blades.
      if (stop > goal) return { dur: 1.7, frame(u) { slide(u); if (u > 0.7) V.at = stop + 7 * Math.abs(Math.sin((u - 0.7) * Math.PI * 2)); } };
      const hit = touch(r, goal);
      if (S.round === 'rope' && S.pick === 'far') return { dur: 2.4, frame(u) { slide(u); const p = Math.max(0, u - 0.7); V.a = Math.max(hit, OPEN - p * 22) - (p > 0.5 ? 0.5 * Math.abs(Math.sin(p * 14)) : 0); } };
      return { dur: 2.8, frame(u) {
        slide(u);
        V.a = Math.max(0, OPEN - Math.max(0, u - 0.7) * 13);
        V.squash = V.a > 0.5 ? Math.max(soft, Math.min(1, V.a / hit)) : 1;
        if (soft === 1) V.squash = 1;
        V.fall = Math.max(0, Math.min(1, (u - 2) / 0.6));
      } };
    },
    // The same bite of bread every time. The more friction takes per snip, the fewer snips.
    coast(S, V) {
      const n = SNIPS[S.land], each = { oil: 0.42, rust: 0.7, glue: 1.1 }[S.land], T = n * each;
      return { dur: T, frame(u) { const p = u / each; V.a = OPEN * Math.abs(Math.cos(Math.PI * p)); V.n = Math.min(n, Math.floor(p + 0.5)); V.left = 1 - u / T; V.bag = u / T; } };
    },
  };
}
