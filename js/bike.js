// The bicycle. Sizes are in drawing units, and every turn on screen follows from them.
{
  const R = 38, RING = 11, COG = { small: 6, big: 14 }, HILL = (14 * Math.PI) / 180;
  const FAR = { path: 225, grass: 110, sand: 42 }, COL = { path: '#c9ccd6', grass: '#7cc35a', sand: '#f2d48b' };
  const ground = (hill) => (x) => (hill ? 238 - x * Math.tan(HILL) : 205);
  const isHill = (S) => S.step === 3 && S.round === 'hill';

  function wheel(x, a) {
    let s = '';
    for (let i = 0; i < 8; i++) { const q = a + (i * Math.PI) / 4; s += `M${x} 0l${(Math.cos(q) * 34).toFixed(1)} ${(Math.sin(q) * 34).toFixed(1)}`; }
    return `<circle cx="${x}" r="35" fill="#ffffff55" stroke="${INK}" stroke-width="6"/><circle cx="${x}" r="31" fill="none" stroke="#e9eef7" stroke-width="2.5"/><path d="${s}" stroke="#5a6280" stroke-width="1.2"/><circle cx="${x + Math.cos(a) * 30}" cy="${Math.sin(a) * 30}" r="3" fill="#ff5a36"/><circle cx="${x}" r="4" fill="${INK}"/>`;
  }
  function leg(a, far) {
    const P = [46 + 15 * Math.cos(a), 4 + 15 * Math.sin(a)], H = [32, -54], K = joint(H, [P[0], P[1] - 5], 41, 37, 1);
    return `<path d="M46 4L${P}" stroke="${INK}" stroke-width="4"/><path d="M${K}L${P[0]} ${P[1] - 6}" stroke="${far ? '#c98a62' : SKIN}" stroke-width="9"/><path d="M${H}L${K}" stroke="${far ? '#183f8a' : '#2456b8'}" stroke-width="13"/><path d="M${P[0] - 6} ${P[1] - 4}h15" stroke="#fff" stroke-width="7"/><path d="M${P[0] - 7} ${P[1]}h17" stroke="${INK}" stroke-width="3"/>`;
  }
  function chain(rr) {
    const q = Math.atan2(4, 46), b = Math.acos((rr - RING) / Math.hypot(46, 4));
    const p = (x, y, r, a) => `${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)}`;
    return `<path d="M${p(0, 0, rr, q - b)}L${p(46, 4, RING, q - b)}M${p(0, 0, rr, q + b)}L${p(46, 4, RING, q + b)}" stroke="${INK}" stroke-width="2.5" stroke-dasharray="3 1.5"/>`;
  }
  const cog = (x, y, r, a) => `<g transform="rotate(${(a * 180) / Math.PI} ${x} ${y})"><circle cx="${x}" cy="${y}" r="${r}" fill="#ffc83a" stroke="${INK}" stroke-width="2.5" stroke-dasharray="2.6 1.2"/><circle cx="${x + r * 0.55}" cy="${y}" r="1.6" fill="${INK}"/></g>`;
  function bike(V, ghost) {
    const frame = 'M0 0L46 4L32 -40L0 0M34 -34L90 -42L46 4M88 -50L93 -34L112 0', body = ghost ? 0.22 : 1;
    return `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g opacity="${body}">${leg(V.ca + Math.PI, true)}</g>${wheel(0, V.wa)}${wheel(112, V.wa)}
    <path d="${frame}" stroke="${INK}" stroke-width="9"/><path d="${frame}" stroke="#ff5a36" stroke-width="5"/>
    ${V.electric ? `<path d="M57 -8L79 -31" stroke="${INK}" stroke-width="15"/><path d="M57 -8L79 -31" stroke="#12a564" stroke-width="10"/><path d="M64 -21l5 1l0 -5l5 1" stroke="#ffe066" stroke-width="2.5"/><circle cx="112" r="11" fill="#2456b8" stroke="${INK}" stroke-width="3"/><path d="M112 0l${(7 * Math.cos(V.wa)).toFixed(1)} ${(7 * Math.sin(V.wa)).toFixed(1)}" stroke="#ffc83a" stroke-width="3.5"/>` : ''}
    <path d="M32 -40l-2 -8" stroke="${INK}" stroke-width="4"/><path d="M20 -50h22" stroke="${INK}" stroke-width="8"/><path d="M88 -50l-2 -12h13" stroke="${INK}" stroke-width="5"/><path d="M97 -59l9 5" stroke="#8a93ad" stroke-width="3.5"/>
    ${cog(0, 0, V.cog, V.wa)}${cog(46, 4, RING, V.ca)}${chain(V.cog)}
    <g opacity="${body}"><path d="M32 -58L58 -94" stroke="#ffc83a" stroke-width="24"/>${leg(V.ca)}<path d="M59 -92L74 -70L95 -63" stroke="#f0b21c" stroke-width="9"/><circle cx="95" cy="-63" r="5" fill="${SKIN}"/>
    ${head(70, -117)}<path d="M52 -118q0-20 19-20t18 17z" fill="#ff5a36" stroke="${INK}" stroke-width="2.5"/><path d="M58 -118l4 16" stroke="${INK}" stroke-width="2"/></g></g>`;
  }
  const dog = (x) => `<g transform="translate(${x} 205)" stroke="${INK}" stroke-width="2"><path d="M4 0v-12M10 0v-12M28 0v-12M34 0v-12" stroke="#8a5a34" stroke-width="5"/><path d="M4 -18l-9 -9" stroke="#8a5a34" stroke-width="4" stroke-linecap="round"/><rect x="0" y="-24" width="38" height="14" rx="7" fill="#b97a4a"/><circle cx="41" cy="-29" r="9" fill="#b97a4a"/><path d="M36 -36l-5 12l8 -2z" fill="#6b4020"/><circle cx="44" cy="-31" r="1.2" fill="${INK}"/><circle cx="52" cy="-25" r="5" fill="#ff5a36"/></g>`;

  // Rolling a distance turns the wheels; with pedalling the chain turns the crank along.
  function roll(V, dist, pedal) {
    const w = dist / (R * V.s);
    V.wa = 0.3 + w;
    if (pedal) V.ca = 0.8 + (w * V.cog) / RING;
  }

  MACHINES.bike = {
    shared: { bike, roll, ground, HILL },
    helpers: [{ id: 'crank', at: [59, 18], pic: PIC.knob }, { id: 'gears', at: [-4, 0], pic: PIC.gears }, { id: 'chain', at: [25, 1], pic: PIC.rope, modes: ['chain', 'belt'] }, { id: 'wheel', at: [112, 0], pic: PIC.pencils }, { id: 'brake', at: [100, -64], pic: PIC.seesaw }, { id: 'bolt', at: [35, -34], pic: PIC.jar }],
    closeups: BIKE_PARTS,
    first: 'legs',
    trail: ['legs', 'bowl', 'corn', 'sun'],
    rounds: { hill: 'big', flat: 'small' },
    grounds: ['path', 'grass', 'sand'],
    pose(S) {
      const big = S.step < 3 || S.step === 5;
      return { x: big ? 133 : 20, s: big ? 1.18 : 0.55, ca: 0.8, wa: 0.3, cog: (S.step === 3 && COG[S.pick]) || 9, dog: 170, bag: 0 };
    },
    draw(S, V, spots) {
      const hill = isHill(S), rolling = S.step === 4, land = S.land || 'path', gy = ground(hill);
      let s = landscape(rolling ? COL[land] : COL.grass, gy);
      if (rolling && land === 'grass') for (let x = -300; x < 700; x += 17) s += `<path d="M${x} 205l-3-8m3 8l3-9" stroke="#3f8f3a" stroke-width="2.5"/>`;
      if (rolling && land === 'sand') for (let x = -300; x < 700; x += 29) s += `<circle cx="${x}" cy="${214 + ((((x * 7) % 18) + 18) % 18)}" r="2" fill="#b98f3d"/>`;
      if (rolling) S.rolled.forEach((k) => { s += flag(20 + FAR[k] + 112 * V.s, t(`machines.bike.friction.flags.${k}`)); });
      if (S.step === 3 && !hill) s += dog(V.dog);
      s += `<g transform="translate(${V.x} ${gy(V.x)}) rotate(${hill ? -14 : 0}) scale(${V.s}) translate(0 -39)">${bike(V, S.step === 2)}${spots}</g>`;
      return rolling ? s + thief(V.x - 46 * V.s - 10, 203, V.bag) : s;
    },
    // The legs always turn at the same pace, so the gear decides how far each turn goes.
    ride(S, V) {
      const v = ((4 * RING) / V.cog) * R * V.s;
      if (isHill(S) && S.pick === 'small') return { dur: 1.8, frame(u) { const d = 16 * Math.sin((Math.PI * u) / 1.8); roll(V, d, true); V.x = 20 + d * Math.cos(HILL); } };
      if (isHill(S)) return { dur: 225 / v, frame(u) { roll(V, v * u, true); V.x = 20 + v * u * Math.cos(HILL); } };
      return { dur: S.pick === 'small' ? 1.12 : 2.8, frame(u) { roll(V, v * u, true); V.x = 20 + v * u; V.dog = 170 + 95 * u; } };
    },
    coast(S, V) {
      const v = 130, T = (2 * FAR[S.land]) / v;
      return { dur: T, frame(u) { const d = v * u - (v * u * u) / (2 * T); roll(V, d); V.x = 20 + d; V.bag = u / T; } };
    },
  };
}
