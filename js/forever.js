// The forever machine: a wheel with rolling balls that is said to turn by itself. The child looks for
// the hidden push. Two exhibits: the wheel runs on a hidden battery, the pinwheel on a draught.
{
  const { TAU, at, pt, stage, label, hub, soft, arrow, belt } = CLOSE;
  const C = [205, 92], POCKETS = 10, LAST = { oil: 0.62, squeak: 0.25, glass: 1 };

  /** Curved pockets; in each one the ball rolls to the lower end. */
  function ballwheel(x, y, R, rot, fine) {
    let pockets = '', balls = '';
    for (let i = 0; i < POCKETS; i++) {
      const a = rot + (i * TAU) / POCKETS, inner = at(0, 0, R * 0.36, a), outer = at(0, 0, R * 0.84, a + 0.62), mid = at(0, 0, R * 0.68, a + 0.12);
      pockets += `M${pt(at(0, 0, R * 0.22, a))}Q${pt(mid)} ${pt(at(0, 0, R * 0.95, a + 0.68))}`;
      const k = 1 / (1 + Math.exp((inner[1] - outer[1]) / (R * 0.07))), j = 1 - k;
      const p = [0, 1].map((n) => j * j * inner[n] + 2 * j * k * mid[n] + k * k * outer[n]);
      balls += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${R * 0.115}" fill="${fine ? 'url(#steel)' : '#d7deec'}" stroke="${INK}" stroke-width="2"/>`;
    }
    return `<g transform="translate(${x} ${y})"><circle r="${R}" fill="${fine ? '#0f2149' : '#cdeaf7'}" stroke="${INK}" stroke-width="${R * 0.13}"/><circle r="${R}" fill="none" stroke="${fine ? 'url(#gold)' : '#ffc83a'}" stroke-width="${R * 0.075}"/><path d="${pockets}" fill="none" stroke="${INK}" stroke-width="${R * 0.07}" stroke-linecap="round"/><path d="${pockets}" fill="none" stroke="#ff5a36" stroke-width="${R * 0.035}" stroke-linecap="round"/>${balls}<circle r="${R * 0.13}" fill="#ffc83a" stroke="${INK}" stroke-width="2.5"/></g>`;
  }
  const pinwheel = (rot) => `<path d="M205 178V84" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M205 178V84" stroke="#d99a5b" stroke-width="3.5" stroke-linecap="round"/><g transform="translate(205 84) rotate(${(rot * 180) / Math.PI})">${['#ff5a36', '#ffc83a', '#2456b8', '#12a564'].map((c, i) => `<path d="M0 0L0 -52Q34 -46 30 -18z" transform="rotate(${i * 90})" fill="${c}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`).join('')}<circle r="6" fill="#fff" stroke="${INK}" stroke-width="2.5"/></g>`;
  const inventor = `<g><path d="M26 205q-4-78 34-80t38 80z" fill="#6b4fa3" stroke="${INK}" stroke-width="2.5"/><path d="M61 128v70" stroke="${INK}" stroke-width="2"/><circle cx="66" cy="148" r="2.5" fill="#ffc83a"/><circle cx="66" cy="166" r="2.5" fill="#ffc83a"/><path d="M84 146q22 2 30-18" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M84 146q22 2 30-18" fill="none" stroke="#7d5fb8" stroke-width="10.5" stroke-linecap="round"/><circle cx="115" cy="124" r="6" fill="${SKIN}" stroke="${INK}" stroke-width="1.5"/><g transform="translate(62 108)"><circle r="18" fill="${SKIN}"/><circle cx="8" cy="-3" r="2.2" fill="${INK}"/><path d="M4 7q8-6 18 0q-8 6-18 0z" fill="#8a5a34"/><path d="M-22 -11h42" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M-14 -12v-26h27v26z" fill="${INK}"/><path d="M-14 -18h27" stroke="#ff5a36" stroke-width="5"/></g></g>`;
  function table(lift, battery) {
    const y = 205 - 27 * lift;
    let folds = '';
    for (let x = 132; x < 290; x += 24) folds += `M${x} 184V${y - 2}`;
    const box = battery ? `<path d="M205 178v8h-18" fill="none" stroke="#ff5a36" stroke-width="3"/><rect x="152" y="184" width="36" height="17" rx="3" fill="#12a564" stroke="${INK}" stroke-width="2.5"/><path d="M188 189h5v7h-5z" fill="#8a93ad" stroke="${INK}" stroke-width="2"/><path d="M171 186l-6 7h5l-2 6 8-8h-5l2-5z" fill="#ffc83a"/><rect x="222" y="183" width="24" height="18" rx="4" fill="#2456b8" stroke="${INK}" stroke-width="2.5"/><path d="M193 193h29" stroke="#ff5a36" stroke-width="3"/>` : '';
    return `<path d="M124 180h162v25H124z" fill="#3a2a4a"/>${box}<path d="M118 180h174V${y}q-11 6-22 0t-22 0t-22 0t-22 0t-22 0t-22 0t-22 0t-20 0z" fill="#2456b8" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="${lift > 0.5 ? '' : folds}" stroke="#17306b" stroke-width="2"/><rect x="112" y="172" width="186" height="10" rx="3" fill="#d99a5b" stroke="${INK}" stroke-width="2.5"/>`;
  }
  const windowed = (open) => `<g stroke="${INK}" stroke-width="3"><rect x="322" y="42" width="60" height="78" fill="#8fd3f4"/><circle cx="366" cy="60" r="8" fill="#ffc83a" stroke="none"/><path d="${open > 0.05 ? `M322 42l${-26 * open} 10v72l${26 * open} -4z` : ''}" fill="#dff3fb"/>${open < 0.95 ? `<path d="M352 42v78M322 81h60" stroke="#fff" stroke-width="${5 * (1 - open)}"/>` : ''}<rect x="322" y="42" width="60" height="78" fill="none"/><path d="M316 122h72" stroke-width="6"/></g>`;
  const breeze = (k, ph) => (k < 0.05 ? '' : `<g fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity="${k}" transform="translate(${-8 * Math.sin(ph)} 0)"><path d="M312 66h-34q-8 0-8-7t7-6"/><path d="M308 82h-42"/><path d="M312 98h-30q-8 0-8 7t7 6"/></g>`);

  const closeups = {
    // Few balls far out on the right, many close in on the left: both sides pull equally hard.
    wheel(q, w) {
      return stage(`<path d="M200 -500V600" stroke="#fff" stroke-opacity=".5" stroke-width="2.5" stroke-dasharray="3 8" stroke-linecap="round"/>${ballwheel(200, 100, 82, 0.2 + 0.28 * Math.sin(q * 1.6), true)}
        ${arrow(326, 84, Math.PI / 2, 40)}${arrow(74, 84, Math.PI / 2, 40)}
        <text class="tag" x="338" y="40" text-anchor="middle">${w.right}</text>${soft(w.far, 338, 56)}<text class="tag" x="62" y="40" text-anchor="middle">${w.left}</text>${soft(w.near, 62, 56)}<text class="tag" x="200" y="220" text-anchor="middle">${w.even}</text>`);
    },
    magnet(q, w) {
      const k = Math.sin(q * 3) * 1.2, len = 34 + 5 * Math.sin(q * 2);
      const tyre = (x) => `<circle cx="${x}" cy="170" r="19" fill="#0c1020"/><circle cx="${x}" cy="170" r="11" fill="url(#gold)" stroke="${INK}" stroke-width="2"/>${hub(x, 170, 4)}`;
      return stage(`<path d="M-900 189H1300V900H-900z" fill="#46507a"/><path d="M-900 189H1300" stroke="${INK}" stroke-width="3"/><g transform="translate(${k.toFixed(2)} 0)">
        <path d="M62 120q0-10 10-10h34l14-26h44q14 0 14 14v12h34q8 0 8 8v46H62z" fill="url(#red)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M118 110l9-17h30q8 0 8 8v9z" fill="#cdeaf7" stroke="${INK}" stroke-width="2.5"/>${tyre(98)}${tyre(184)}
        <path d="M146 84V40H312V104" fill="none" stroke="${INK}" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"/><path d="M146 84V40H312V104" fill="none" stroke="#d99a5b" stroke-width="6.5" stroke-linejoin="round" stroke-linecap="round"/>
        <rect x="220" y="120" width="16" height="40" rx="2" fill="url(#steel)" stroke="${INK}" stroke-width="2.5"/>
        <path d="M296 108h30a30 30 0 0 1 0 60h-30v-19h30a11 11 0 0 0 0-22h-30z" fill="url(#red)" stroke="${INK}" stroke-width="2.5"/><path d="M296 108h13v19h-13zM296 149h13v19h-13z" fill="url(#steel)" stroke="${INK}" stroke-width="2.5"/>
        ${arrow(242, 140, 0, len - 12)}${arrow(290, 140, Math.PI, len - 12)}</g>
        ${label(w.magnet, 346, 76, 340, 118)}${label(w.iron, 254, 76, 229, 122)}${soft(w.forward, 118, 214)}${soft(w.back, 292, 214)}`);
    },
    motor(q, w) {
      const s = (q * 26) % 22, wire = 'M118 148V188H250V166';
      const wheelR = 34, m = [250, 142], a = [306, 54];
      return stage(`<rect x="38" y="108" width="82" height="44" rx="6" fill="#12a564" stroke="${INK}" stroke-width="3"/><path d="M42 114h72" stroke="#7fe0b0" stroke-width="4" stroke-linecap="round"/><path d="M120 120h9v20h-9z" fill="url(#steel)" stroke="${INK}" stroke-width="2.5"/><path d="M84 114l-18 20h14l-6 15 22-23H82l7-12z" fill="#ffc83a" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
        <path d="${wire}" fill="none" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/><path d="${wire}" fill="none" stroke="#c33a1b" stroke-width="5.5" stroke-linejoin="round"/><path d="${wire}" fill="none" stroke="#ffe89a" stroke-width="3.5" stroke-dasharray="1 21" stroke-dashoffset="${(-s).toFixed(1)}" stroke-linecap="round"/>
        <circle cx="${a[0]}" cy="${a[1]}" r="${wheelR}" fill="url(#gold)" stroke="${INK}" stroke-width="3"/><circle cx="${a[0]}" cy="${a[1]}" r="${wheelR - 9}" fill="#1f3f88" stroke="${INK}" stroke-width="2"/><path d="M${pt(at(...a, 25, q / 1.7))}L${pt(at(...a, -25, q / 1.7))}M${pt(at(...a, 25, q / 1.7 + TAU / 4))}L${pt(at(...a, -25, q / 1.7 + TAU / 4))}" stroke="#ffc83a" stroke-width="6"/>${hub(...a, 7)}
        <circle cx="${m[0]}" cy="${m[1]}" r="28" fill="#2456b8" stroke="${INK}" stroke-width="3"/><circle cx="${m[0]}" cy="${m[1]}" r="20" fill="none" stroke="#17306b" stroke-width="3" stroke-dasharray="7 5"/>
        ${belt(m, 11, a, wheelR, q)}<circle cx="${m[0]}" cy="${m[1]}" r="11" fill="url(#steel)" stroke="${INK}" stroke-width="2"/><path d="M${pt(m)}L${pt(at(...m, 9, q * 1.9))}" stroke="#ff5a36" stroke-width="3.5" stroke-linecap="round"/>
        ${label(w.battery, 70, 72, 74, 112)}${label(w.wire, 170, 222, 176, 188)}${label(w.motor, 340, 190, 268, 158)}${label(w.belt, 214, 62, 266, 92)}`);
    },
  };

  /** The way of the push from the hidden battery to the wheel. The bars stay equally long: what the push loses is warmth. */
  function board() {
    const b = (k) => t(`machines.forever.board.${k}`), LEFT = { battery: 1, current: 0.92, motor: 0.68, wheel: 0.5 }, PICS = { battery: TRAIL.battery, current: TRAIL.plug, motor: TRAIL.motor };
    const key = (x, color, k) => `<rect x="${x}" y="219" width="14" height="14" rx="3" fill="${color}" stroke="${INK}" stroke-width="2"/><text x="${x + 21}" y="231">${b(k)}</text>`;
    return `<rect x="-900" y="-900" width="2200" height="2400" fill="#fff4d6"/>${Object.entries(LEFT).map(([k, left], i) => {
      const x = 53 + i * 98, cut = 96 + 92 * (1 - left);
      return `${PICS[k] ? `<g transform="translate(${x - 27} 8) scale(.9)">${PICS[k]}</g>` : ballwheel(x, 35, 29, 0.2)}<path d="M${x - 20} 96h40v92h-40z" fill="#7fe0b0"/><path d="M${x - 20} 96h40V${cut}h-40z" fill="#ff8a5c"/><rect x="${x - 20}" y="96" width="40" height="92" fill="none" stroke="${INK}" stroke-width="3"/>${left < 1 ? `<path d="M${x - 20} ${cut}h40" stroke="${INK}" stroke-width="2"/>` : ''}<text x="${x}" y="86" text-anchor="middle">${b(k)}</text>${i < 3 ? `<path d="M${x + 38} 142h20m-7-7l7 7l-7 7" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` : ''}`;
    }).join('')}${key(96, '#7fe0b0', 'push')}${key(206, '#ff8a5c', 'warm')}`;
  }

  MACHINES.forever = {
    closeups,
    helpers: [{ id: 'wheel', at: [205, 58], pic: PIC.board }, { id: 'magnet', at: [150, 158], pic: PIC.shoe }, { id: 'motor', at: [230, 192], pic: PIC.torch }],
    first: 'hidden',
    trail: ['battery', 'plug', 'turbine', 'sun'],
    rounds: { battery: 'cloth', wind: 'window' },
    grounds: ['oil', 'squeak', 'glass'],
    pose(S) { return { s: 1, rot: 0.2, lift: 0, open: 1, ph: 0, left: 0, bag: 0 }; },
    draw(S, V, spots) {
      if (S.step === 5) return board();
      const pin = S.step === 3 && S.round === 'wind', roll = S.step === 4, glass = roll && S.land === 'glass';
      let s = '';
      for (let x = -880; x < 1300; x += 80) s += `<path d="M${x} -900h40V205h-40z" fill="#ff9a86"/>`;
      s = `<rect x="-900" y="-900" width="2200" height="1200" fill="#ffe7c2"/>${s}<path d="M-900 205H1300V1500H-900z" fill="#c98f58"/><path d="M-900 205H1300" stroke="${INK}" stroke-width="3"/>`;
      if (!roll) s += windowed(V.open) + breeze(V.open, V.ph);
      s += inventor + table(V.lift, S.step !== 4 && !pin);
      s += pin ? pinwheel(V.rot) : `<path d="M178 174L205 92L232 174" fill="none" stroke="${INK}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/><path d="M178 174L205 92L232 174" fill="none" stroke="#d99a5b" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round"/>${ballwheel(...C, 62, V.rot)}`;
      if (S.step === 2) s += `<g transform="translate(134 146)"><path d="M0 0h16a13 13 0 0 1 0 26H0v-8h16a5 5 0 0 0 0-10H0z" fill="#ff5a36" stroke="${INK}" stroke-width="2.5"/><path d="M0 0h6v8H0zM0 18h6v8H0z" fill="#fff" stroke="${INK}" stroke-width="2"/></g>`;
      if (glass) s += `<path d="M134 172V92a71 71 0 0 1 142 0V172z" fill="#ffffff44" stroke="#fff" stroke-width="4"/><path d="M148 96a56 56 0 0 1 30-46" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="205" cy="16" r="6" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
      if (roll) {
        // How long each wheel kept turning
        ['squeak', 'oil', 'glass'].forEach((k, i) => {
          const now = S.land === k && V.left > 0, part = now ? V.left : S.rolled.includes(k) ? 1 : 0;
          if (!part) return;
          const y = 44 + i * 40;
          s += `<text x="304" y="${y}">${t(`machines.forever.friction.flags.${k}`)}</text><rect x="304" y="${y + 6}" width="84" height="10" rx="5" fill="#fff" stroke="${INK}" stroke-width="2"/><rect x="306" y="${y + 8}" width="${80 * LAST[k] * part}" height="6" rx="3" fill="#ff5a36"/>`;
        });
        s += thief(322, 203, V.bag);
      }
      return s + spots;
    },
    ride(S, V) {
      const cloth = S.pick === 'cloth', pin = S.round === 'wind', found = M_ANSWER[S.round] === S.pick;
      return { dur: 3, frame(u) {
        const act = Math.min(1, u / 0.8), slow = found ? Math.max(0, u - 0.9) : 0, T = 1.6;
        if (cloth) V.lift = act; else V.open = 1 - act;
        const run = Math.min(u, 0.9) + (found ? Math.min(slow, T) - Math.min(slow, T) ** 2 / (2 * T) : Math.max(0, u - 0.9));
        V.rot = 0.2 + run * (pin ? 5 : 2.2); V.ph = u * 5;
      } };
    },
    coast(S, V) {
      const T = 6 * LAST[S.land] + 0.4;
      return { dur: T, frame(u) { const k = u / T; V.rot = 0.2 + 3.4 * (u - (u * u) / (2 * T)); V.left = Math.max(0.01, k); V.bag = k; } };
    },
  };
  const M_ANSWER = MACHINES.forever.rounds;
}
