// The wheelbarrow. It turns around its axle at (0, 0); the handles are far behind it, on the left.
{
  const R = 18, HAND = [-130, -28], LOAD = { near: -40, far: -80 };
  const FAR = { oil: 160, dry: 90, flat: 38 };
  const turn = ([x, y], deg) => { const a = (deg * Math.PI) / 180; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; };

  const sack = (x) => `<g transform="translate(${x} -19) rotate(8)"><path d="M-19 0q-6-26 8-31h20q15 6 9 31z" fill="#d9b382" stroke="${INK}" stroke-width="2.5"/><path d="M-12 -31l-5-9h30l-5 9z" fill="#d9b382" stroke="${INK}" stroke-width="2.5"/><circle cx="-7" cy="-40" r="8" fill="#ff8a1f" stroke="${INK}" stroke-width="2"/><circle cx="7" cy="-41" r="8" fill="#ff8a1f" stroke="${INK}" stroke-width="2"/></g>`;
  const basket = (x, bite) => `<g transform="translate(${x} -19) rotate(8)">${bite ? '' : `<circle cx="0" cy="-24" r="7" fill="#ff5a36" stroke="${INK}" stroke-width="2"/>`}<circle cx="-8" cy="-18" r="7" fill="#ff5a36" stroke="${INK}" stroke-width="2"/><circle cx="8" cy="-18" r="7" fill="#ff5a36" stroke="${INK}" stroke-width="2"/><path d="M-17 -16h34l-5 16h-24z" fill="#ffc83a" stroke="${INK}" stroke-width="2.5"/><path d="M-14 -8h28" stroke="${INK}" stroke-width="1.5"/></g>`;

  function wheel(a, flat) {
    let s = '';
    for (let i = 0; i < 5; i++) { const q = a + (i * 2 * Math.PI) / 5; s += `M0 0L${(Math.cos(q) * 13).toFixed(1)} ${(Math.sin(q) * 13).toFixed(1)}`; }
    const tyre = flat ? `<path d="M-14 13A18 18 0 1 1 14 13Q20 17 15 18H-15Q-20 17-14 13z" fill="${INK}"/>` : `<circle r="18" fill="${INK}"/>`;
    return `${tyre}<circle r="12" fill="#ffc83a"/><path d="${s}" stroke="${INK}" stroke-width="2.5"/><circle r="3.5" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
  }
  function person(hand, walk, ghost) {
    const x = hand[0] - 23, hip = [x, -26], sh = [x + 3, -66];
    const leg = (p, far) => {
      const foot = [x + 13 * Math.sin(p), 14 - 6 * Math.max(0, Math.cos(p)) * (walk ? 1 : 0)], K = joint(hip, foot, 23, 22, 1);
      return `<path d="M${hip}L${K}" stroke="${far ? '#183f8a' : '#2456b8'}" stroke-width="13"/><path d="M${K}L${foot}" stroke="${far ? '#183f8a' : '#2456b8'}" stroke-width="10"/><path d="M${foot[0] - 3} ${foot[1] + 1}h10" stroke="${far ? '#8a2f1c' : '#ff5a36'}" stroke-width="8"/>`;
    };
    const E = joint([sh[0], sh[1] + 4], hand, 23, 23, -1), ph = 0.5 + walk / 11;
    return `<g opacity="${ghost ? 0.22 : 1}" fill="none" stroke-linecap="round" stroke-linejoin="round">${leg(ph + Math.PI, true)}${leg(ph)}<path d="M${hip[0]} ${hip[1] - 6}L${sh}" stroke="#12a564" stroke-width="22"/>
    ${head(x + 6, -92)}<path d="M${x - 9} -97q2-15 17-14t14 14z" fill="#ffc83a" stroke="${INK}" stroke-width="2.5"/><path d="M${x - 14} -96h43" stroke="${INK}" stroke-width="4"/>
    <path d="M${sh[0]} ${sh[1] + 4}L${E}L${hand}" stroke="#0d7f4c" stroke-width="9"/><circle cx="${hand[0]}" cy="${hand[1]}" r="5" fill="${SKIN}"/></g>`;
  }
  function barrow(S, V, spots) {
    const load = V.load === 'basket' ? basket(LOAD[V.at], V.bite) : sack(LOAD[V.at]);
    return `<g transform="rotate(${V.tilt})"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M-80 -17l-7 33h10l3 -32" fill="#8a93ad" stroke="${INK}" stroke-width="2.5"/></g>
    ${load}<path d="M-10 -34L-26 -8L-90 -20L-106 -40z" fill="#ff5a36" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-16 -29L-98 -35" stroke="#ff8a6e" stroke-width="3"/>
    <path d="M0 0L-112 -24" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M0 0L-112 -24" stroke="#d99a5b" stroke-width="4"/><path d="M-110 -24L-134 -29" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><circle cx="-60" cy="-19" r="3" fill="#fff" stroke="${INK}" stroke-width="1.5"/></g>
    ${wheel(V.wa, S.step === 4 && S.land === 'flat')}${person(turn(HAND, V.tilt), V.walk, S.step === 2)}${spots}`;
  }
  // Pip sits on a swing above the load. His beak hangs at the same height for both places.
  const PIP = 87;
  const pip = (x, happy) => `<g transform="translate(${x} ${PIP})" stroke="${INK}" stroke-width="2"><path d="M-14 -30V-400M22 -30V-400" stroke="#8a5a34" stroke-width="2.5"/><path d="M-18 -30h44" stroke="#8a5a34" stroke-width="5"/><path d="M8 -34q26-22 22-44l-20 14z" fill="#2456b8"/><path d="M-9 -14Q-14 -36 6 -50q22 4 12 24q-8 16-18 18z" fill="#12a564"/><path d="M6 -40q14 4 8 20q-10-2-8-20z" fill="#ffc83a"/><circle cx="-3" cy="-17" r="10" fill="#12a564"/><path d="M-9 -10L-4 ${happy ? 0 : 1}L3 -8z" fill="#ff8a1f"/><circle cx="-5" cy="-19" r="2" fill="#fff"/></g>`;

  const { TAU, at, pt, swing, stage, label, hub, arrow } = CLOSE;
  const pumpkin = (x, y, r) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="${r}" fill="#ff8a1f" stroke="${INK}" stroke-width="2"/><path d="M0 ${-r}Q${-r * 0.9} 0 0 ${r}M0 ${-r}Q${r * 0.9} 0 0 ${r}" fill="none" stroke="#c9600c" stroke-width="1.5"/><path d="M0 ${-r}q1-5 5-6" fill="none" stroke="#12a564" stroke-width="3.5" stroke-linecap="round"/></g>`;
  const wood = (d, w) => `<path d="${d}" stroke="${INK}" stroke-width="${w + 4}" stroke-linecap="round"/><path d="${d}" stroke="#d99a5b" stroke-width="${w}" stroke-linecap="round"/><path d="${d}" stroke="#f0c08a" stroke-width="${w * 0.25}" stroke-linecap="round" transform="translate(0 ${-w * 0.22})"/>`;

  const closeups = {
    // Both arcs belong to the same turn: far from the wheel it is long, near the wheel it is short.
    lever(q, w) {
      const C = [322, 162], tilt = 17 * swing(q), rest = Math.PI + 0.06, now = rest + (tilt * Math.PI) / 180, far = 262, near = 92;
      const arc = (r, col) => `<path d="M${pt(at(...C, r, rest))}A${r} ${r} 0 0 1 ${pt(at(...C, r, rest + 0.297))}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.5" stroke-dasharray="2 7" stroke-linecap="round"/>${tilt > 0.5 ? `<path d="M${pt(at(...C, r, rest))}A${r} ${r} 0 0 1 ${pt(at(...C, r, now))}" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round"/>` : ''}`;
      const hand = at(...C, far, now), load = at(...C, near, now);
      return stage(`<path d="M-900 197H1300V900H-900z" fill="#46507a"/><path d="M-900 197H1300" stroke="${INK}" stroke-width="3"/>
        <circle cx="${C[0]}" cy="${C[1]}" r="33" fill="#0c1020"/><circle cx="${C[0]}" cy="${C[1]}" r="29" fill="none" stroke="#3c4568" stroke-width="5"/><circle cx="${C[0]}" cy="${C[1]}" r="21" fill="url(#gold)" stroke="${INK}" stroke-width="2"/>
        <g transform="translate(${C}) rotate(${(3.4 + tilt).toFixed(2)})"><path d="M-34 -58L-56 -8L-150 -8L-172 -58z" fill="url(#red)" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M-142 6l-10 34h12l8 -34" fill="url(#rod)" stroke="${INK}" stroke-width="2"/>${wood('M0 0H-215', 10)}<path d="M-212 0H-270" stroke="${INK}" stroke-width="18" stroke-linecap="round"/><path d="M-214 -2H-268" stroke="#4a5378" stroke-width="7" stroke-linecap="round"/></g>
        ${arc(far, '#ff8a5c')}${arc(near, '#ffc83a')}${hub(...C, 9)}${pumpkin(load[0] + 6, load[1] - 20, 20)}${arrow(hand[0], hand[1] + 48, -Math.PI / 2, 30)}
        ${label(w.pivot, 322, 222, 322, 166)}${label(w.load, 262, 26, load[0] + 6, load[1] - 32, 'middle', w.short)}${label(w.handle, 92, 26, hand[0] + 4, hand[1] - 6, 'middle', w.long)}`);
    },
    wheel(q, w) {
      const C = [200, 104], R = 90;
      let tread = '', balls = '', spokes = '';
      for (let i = 0; i < 30; i++) { const a = q + (i * TAU) / 30; tread += `M${pt(at(...C, R - 7, a))}L${pt(at(...C, R + 1, a + 0.04))}`; }
      for (let i = 0; i < 5; i++) spokes += `M${pt(at(...C, 36, q + (i * TAU) / 5))}L${pt(at(...C, 60, q + (i * TAU) / 5))}`;
      // The balls roll between the turning ring and the axle, so they go round about half as fast.
      for (let i = 0; i < 9; i++) { const [x, y] = at(...C, 23, q * 0.4 + (i * TAU) / 9); balls += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6.6" fill="url(#steel)" stroke="${INK}" stroke-width="1.5"/><circle cx="${(x - 2).toFixed(1)}" cy="${(y - 2.4).toFixed(1)}" r="1.7" fill="#fff"/>`; }
      return stage(`<path d="M-900 195H1300V900H-900z" fill="#46507a"/><path d="M-900 195H1300" stroke="${INK}" stroke-width="3"/>
        <circle cx="200" cy="104" r="75" fill="none" stroke="#0c1020" stroke-width="31"/><circle cx="200" cy="104" r="77" fill="none" stroke="#3c4568" stroke-width="17"/><circle cx="200" cy="104" r="82" fill="none" stroke="#5b6794" stroke-width="2.5"/><path d="${tread}" stroke="#0c1020" stroke-width="4"/>
        <circle cx="200" cy="104" r="58" fill="none" stroke="${INK}" stroke-width="12"/><circle cx="200" cy="104" r="58" fill="none" stroke="#ffc83a" stroke-width="8"/><path d="${spokes}" stroke="${INK}" stroke-width="15"/><path d="${spokes}" stroke="#ffc83a" stroke-width="10.5"/>
        <circle cx="200" cy="104" r="36" fill="url(#gold)" stroke="${INK}" stroke-width="2.5"/><circle cx="200" cy="104" r="30.5" fill="#0f2149" stroke="${INK}" stroke-width="2"/>${balls}<circle cx="200" cy="104" r="15.5" fill="url(#steel)" stroke="${INK}" stroke-width="2"/><path d="M194 104h12M200 98v12" stroke="${INK}" stroke-width="2.5"/>
        ${label(w.tyre, 344, 34, ...at(...C, 80, -0.75))}${label(w.rim, 344, 176, ...at(...C, 58, 0.6))}${label(w.balls, 58, 34, ...at(...C, 23, -2.6))}${label(w.axle, 58, 176, 193, 110)}`);
    },
    // Tip it: the sloping front becomes a slide, and the pumpkins roll out by themselves.
    ramp(q, w) {
      const f = (((q / TAU / 1.4) % 1) + 1) % 1, ease = (a, b) => { const k = Math.max(0, Math.min(1, (f - a) / (b - a))); return k * k * (3 - 2 * k); };
      const tilt = 66 * (ease(0.12, 0.42) - ease(0.76, 0.96)), C = [212, 172];
      const spot = (x, y) => { const a = (tilt * Math.PI) / 180; return [C[0] + x * Math.cos(a) - y * Math.sin(a), C[1] + x * Math.sin(a) + y * Math.cos(a)]; };
      let load = '';
      if (f < 0.74) [[-32, 0.36], [-62, 0.41], [-92, 0.46]].forEach(([x, start], i) => {
        const k = Math.max(0, (f - start) / 0.2), drop = f < 0.08 ? (1 - f / 0.08) * 150 : 0, go = k * k * 230;
        // along the floor first, then up the sloping front, then over the edge
        const flat = Math.min(go, -x - 12), up = Math.min(Math.max(0, go - flat), 86), over = Math.max(0, go - flat - up);
        const [px, py] = spot(x + flat + up * 0.72, -38 - up * 0.69), ground = 180;
        load += pumpkin(px + over * 0.7, Math.min(ground, py + over * 1.1) - drop, 15 - i);
      });
      const wall = spot(28, -58);
      return stage(`<path d="M-900 197H1300V900H-900z" fill="#46507a"/><path d="M-900 197H1300" stroke="${INK}" stroke-width="3"/>
        <circle cx="${C[0]}" cy="${C[1]}" r="24" fill="#0c1020"/><circle cx="${C[0]}" cy="${C[1]}" r="15" fill="url(#gold)" stroke="${INK}" stroke-width="2"/>
        <g transform="translate(${C}) rotate(${tilt.toFixed(1)})"><path d="M-116 -22L-140 -84H62L0 -22z" fill="#8f2d17" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/></g>${load}
        <g transform="translate(${C}) rotate(${tilt.toFixed(1)})">${wood('M0 0L-150 -26', 8)}<path d="M-140 -84L-116 -22H0" fill="none" stroke="${INK}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/><path d="M-140 -84L-116 -22H0" fill="none" stroke="#ff5a36" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><path d="M0 -22L62 -84" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M0 -22L62 -84" stroke="#ffc83a" stroke-width="8.5" stroke-linecap="round"/></g>${hub(...C, 6)}
        ${label(w.wall, 326, 34, ...wall)}${label(w.pivot, 212, 222, C[0], C[1] + 3)}`);
    },
    bolt: CLOSE.bolt,
  };

  MACHINES.barrow = {
    closeups,
    helpers: [{ id: 'lever', at: [-122, -26], pic: PIC.lift }, { id: 'wheel', at: [0, 0], pic: PIC.car }, { id: 'ramp', at: [-14, -28], pic: PIC.slide }, { id: 'bolt', at: [-60, -19], pic: PIC.jar }],
    first: 'muscle',
    trail: ['arm', 'apple', 'tree', 'sun'],
    rounds: { heavy: 'near', high: 'far' },
    grounds: ['oil', 'dry', 'flat'],
    pose(S) {
      const small = S.step === 4;
      return { x: small ? 130 : S.step === 3 ? 290 : 322, s: small ? 0.75 : S.step === 3 ? 1.2 : 1.45, tilt: small ? 9 : 0, walk: 0, wa: 0.3, at: (S.step === 3 && S.pick) || 'near', load: S.step === 3 && S.round === 'high' ? 'basket' : 'sack', bag: 0, left: 1, bite: false };
    },
    draw(S, V, spots) {
      let s = landscape(S.step === 4 ? '#c9ccd6' : '#7cc35a');
      if (S.step === 4) S.rolled.forEach((k) => { s += flag(130 + FAR[k], t(`machines.barrow.friction.flags.${k}`)); });
      s += `<g transform="translate(${V.x} 205) scale(${V.s}) translate(0 -${R})">${barrow(S, V, spots)}</g>`;
      if (S.step === 3 && S.round === 'high') s += pip(V.x + turn([LOAD[V.at] + 6, -50], V.tilt)[0] * V.s, V.bite);
      if (S.step === 4) s += stock('apple', 210, 34, V.left) + thief(V.x + R + 14, 203, V.bag);
      return s;
    },
    ride(S, V) {
      if (S.round === 'heavy' && S.pick === 'far') return { dur: 1.6, frame(u) { V.tilt = 2.5 * Math.abs(Math.sin((3 * Math.PI * u) / 1.6)); } };
      if (S.round === 'heavy') return { dur: 2.6, frame(u) { V.tilt = 10 * Math.min(1, u); const d = Math.max(0, u - 1) * 45; V.x = 290 + d; V.walk = d; V.wa = 0.3 + d / (R * V.s); } };
      return { dur: 1.8, frame(u) { V.tilt = 26 * Math.min(1, u / 1.4); V.bite = S.pick === 'far' && u > 1.5; } };
    },
    // The same breakfast every time. The more friction takes on the way, the shorter the way.
    coast(S, V) {
      const d = FAR[S.land], T = 0.9 + d / 80;
      return { dur: T, frame(u) { const p = u / T; V.x = 130 + d * p; V.walk = d * p; V.wa = 0.3 + (d * p) / (R * V.s); V.left = 1 - p; V.bag = p; } };
    },
  };
}
