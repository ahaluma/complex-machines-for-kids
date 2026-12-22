// Four engines with one idea: fuel burns, hot gas wants more room and pushes. Steam and diesel engines
// use the push to turn a wheel, jet and rocket engines throw the gas out backwards. Only the rough idea.
{
  const { TAU, at, pt, deg, stage, label, hub, soft, arrow } = CLOSE;
  const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const PUSH = '#7fe0b0';
  /** Puffs that drift from (x, y) by (dx, dy) and grow. */
  const puffs = (q, n, x, y, dx, dy, r, col = '#fff') => times(n, (i) => { const u = (((q + i / n) % 1) + 1) % 1; return `<circle cx="${(x + dx * u).toFixed(1)}" cy="${(y + dy * u).toFixed(1)}" r="${(r * (0.5 + u)).toFixed(1)}" fill="${col}" opacity="${(0.9 * (1 - u)).toFixed(2)}"/>`; });
  const flame = (x, y, k, a = 0) => `<g transform="translate(${x} ${y}) rotate(${deg(a)}) scale(${k})"><path d="M-14 0q-6 26 14 60q20-34 14-60z" fill="#ff5a36" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-7 0q-3 16 7 36q10-20 7-36z" fill="#ffc83a"/></g>`;
  const green = (x, y, a, len) => arrow(x, y, a, len).replace('#ff8a5c', PUSH);

  const closeups = {
    steam(q, w) {
      const a = q * 1.5, W = [318, 118], R = 26, P = at(...W, R, a), x = W[0] + R * Math.cos(a) - Math.sqrt(90 * 90 - (R * Math.sin(a)) ** 2), head = x - 62, right = Math.sin(a) < 0;
      return stage(`<path d="M58 134V72H${right ? 140 : 192}V94" fill="none" stroke="${INK}" stroke-width="17" stroke-linejoin="round"/><path d="M58 134V72H${right ? 140 : 192}V94" fill="none" stroke="#eef3ff" stroke-width="11" stroke-linejoin="round"/>
        <rect x="14" y="130" width="92" height="56" rx="12" fill="url(#steel)" stroke="${INK}" stroke-width="3"/><path d="M20 158h80v16q0 7-7 7H27q-7 0-7-7z" fill="#2f8fe0"/>${puffs(q * 0.5, 5, 60, 160, 0, -26, 5)}${[30, 60, 90].map((fx, i) => `<g transform="translate(${fx - 13} ${190 + Math.sin(q * 9 + i * 2)}) scale(.45)">${TRAIL.fire}</g>`).join('')}
        <rect x="126" y="92" width="84" height="54" rx="4" fill="#0f2149" stroke="${INK}" stroke-width="4"/><path d="${right ? `M129 95H${head}V143H129z` : `M${head + 12} 95H207V143H${head + 12}z`}" fill="#eef3ff"/><rect x="${head.toFixed(1)}" y="95" width="12" height="48" fill="url(#red)" stroke="${INK}" stroke-width="2.5"/>
        <circle cx="${W[0]}" cy="${W[1]}" r="56" fill="none" stroke="${INK}" stroke-width="15"/><circle cx="${W[0]}" cy="${W[1]}" r="56" fill="none" stroke="#ff5a36" stroke-width="9"/><path d="${times(6, (i) => `M${pt(W)}L${pt(at(...W, 52, a + (i * TAU) / 6))}`)}" stroke="${INK}" stroke-width="5"/>
        <path d="M${head + 12} 119H${x}L${pt(P)}" fill="none" stroke="${INK}" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"/><path d="M${head + 12} 119H${x}L${pt(P)}" fill="none" stroke="#c3ccdf" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>${hub(...W, 9)}<circle cx="${P[0]}" cy="${P[1]}" r="6" fill="#ffc83a" stroke="${INK}" stroke-width="2.5"/>
        ${label(w.steam, 60, 40, 100, 72)}${label(w.piston, 176, 192, head + 6, 132)}${label(w.boiler, 156, 226, 98, 178)}<text class="tag" x="318" y="206" text-anchor="middle">${w.wheel}</text>`);
    },
    // Four strokes: air in, squeeze, fire, exhaust out
    diesel(q, w) {
      const a = (((q * 1.4) % (2 * TAU)) + 2 * TAU) % (2 * TAU), now = Math.floor(a / Math.PI), C = [236, 190], R = 26, P = at(...C, R, a - TAU / 4), pin = P[1] - Math.sqrt(72 * 72 - (P[0] - C[0]) ** 2), top = pin - 18, k = (a % Math.PI) / Math.PI;
      const gas = ['#a9d4ff', k > 0.6 ? '#ff9a7d' : '#c9b8e8', k < 0.7 ? '#ffc83a' : '#ff9a7d', '#8a93ad'][now], valve = (x, open) => `<path d="M${x} 18V${open ? 56 : 48}" stroke="${INK}" stroke-width="5"/><path d="M${x - 11} ${open ? 58 : 50}h22" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`;
      return stage(`<path d="M150 26H214V46H150z" fill="#3f64b8" stroke="${INK}" stroke-width="3"/><path d="M322 26H258V46H322z" fill="#5b6794" stroke="${INK}" stroke-width="3"/>
        ${now === 0 ? puffs(q, 4, 152, 36, 46, 0, 5, '#a9d4ff') : ''}${now === 3 ? puffs(q, 4, 270, 36, 60, 0, 6, '#c3ccdf') : ''}
        <path d="M184 46h104v112H184z" fill="url(#steel)" stroke="${INK}" stroke-width="3.5"/><path d="M196 46h80v112h-80z" fill="#0f2149" stroke="${INK}" stroke-width="2.5"/><path d="M197 48h78V${top.toFixed(1)}h-78z" fill="${gas}"/>
        ${now === 2 && k < 0.75 ? `<g transform="translate(236 52) scale(${(0.5 + 0.7 * k).toFixed(2)})"><path d="M0 0l10 14l18-4l-8 16l12 12l-18 1l-4 17l-10-14l-10 14l-4-17l-18-1l12-12l-8-16l18 4z" fill="#ff5a36"/></g>` : ''}
        ${valve(206, now === 0)}${valve(266, now === 3)}<path d="M231 14h10v26l-5 10l-5-10z" fill="#ffc83a" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <circle cx="${C[0]}" cy="${C[1]}" r="38" fill="#3c4568" stroke="${INK}" stroke-width="3"/><path d="M${C[0]} ${pin.toFixed(1)}L${pt(P)}" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M${C[0]} ${pin.toFixed(1)}L${pt(P)}" stroke="#c3ccdf" stroke-width="9" stroke-linecap="round"/><path d="M198 ${top.toFixed(1)}h76v32h-76z" fill="url(#red)" stroke="${INK}" stroke-width="3"/><path d="M198 ${(top + 8).toFixed(1)}h76" stroke="${INK}" stroke-width="2.5"/>${hub(...C, 9)}<circle cx="${P[0].toFixed(1)}" cy="${P[1].toFixed(1)}" r="6" fill="#ffc83a" stroke="${INK}" stroke-width="2.5"/>
        ${[w.in, w.squeeze, w.fire, w.out].map((s, i) => `<text class="tag" x="24" y="${82 + i * 26}" opacity="${i === now ? 1 : 0.35}">${s}</text>`).join('')}${label(w.piston, 344, 96, 262, top + 20)}${label(w.wheel, 336, 224, 268, 200)}`);
    },
    // Drawn with the air going to the right, then mirrored: the plane flies to the right
    jet(q, w) {
      const disc = (x, h, col) => { let d = ''; for (let i = -1; i < (2 * h) / 13 + 1; i++) { const y = 104 - h + i * 13 + ((q * 34) % 13); if (y > 104 - h && y + 7 < 104 + h) d += `M${x - 5} ${y.toFixed(1)}l10 7`; } return `<rect x="${x - 6}" y="${104 - h}" width="12" height="${2 * h}" rx="3" fill="${col}" stroke="${INK}" stroke-width="2.5"/><path d="${d}" stroke="${INK}" stroke-width="2.5"/>`; };
      const flow = (n, x0, x1, spread, r, col) => times(n, (i) => { const u = (((q * 0.45 + i / n) % 1) + 1) % 1, s = ((i * 7) % 5) / 2 - 1; return `<circle cx="${(x0 + (x1 - x0) * u).toFixed(1)}" cy="${(104 + s * spread * (1 - 0.35 * u)).toFixed(1)}" r="${r}" fill="${col}"/>`; });
      return stage(`<g transform="translate(400 0) scale(-1 1)"><path d="M62 34Q120 22 300 50L342 66V142L300 158Q120 186 62 174z" fill="url(#steel)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M62 48Q130 40 200 62H262L342 78V130L262 146H200Q130 168 62 160z" fill="#0f2149" stroke="${INK}" stroke-width="2.5"/>
        <path d="M196 66H262L342 80V128L262 142H196z" fill="#ff5a36" opacity=".55"/>${flow(10, -20, 190, 48, 4, '#a9d4ff')}${flow(11, 262, 440, 26, 5, '#ffc83a')}
        <path d="M86 104H296" stroke="${INK}" stroke-width="13"/><path d="M86 104H296" stroke="#c3ccdf" stroke-width="7"/>${disc(88, 54, '#a9d4ff')}${disc(130, 46, '#c3ccdf')}${disc(152, 41, '#c3ccdf')}${disc(174, 36, '#c3ccdf')}${disc(278, 33, '#ffc83a')}${disc(298, 28, '#ffc83a')}
        ${[80, 128].map((y, i) => `<g transform="translate(${204 + Math.sin(q * 11 + i)} ${y}) scale(.8 .62)"><path d="M0 0q26-22 62 0q-36 22-62 0z" fill="#ff5a36" stroke="${INK}" stroke-width="2.5"/><path d="M4 0q18-11 38 0q-20 11-38 0z" fill="#ffc83a"/></g>`).join('')}</g>
        ${green(212, 212, 0, 52)}${label(w.fan, 344, 14, 312, 58)}${label(w.squeeze, 246, 12, 248, 66)}${label(w.fire, 158, 12, 168, 76)}${label(w.turbine, 72, 22, 114, 80)}${soft(w.back, 60, 216)}${soft(w.push, 324, 217)}`);
    },
    rocket(q, w) {
      const shake = Math.sin(q * 17) * 0.8;
      return stage(`${times(14, (i) => { const y = ((((q * 60 + i * 47) % 270) + 270) % 270) - 20; return `<path d="M${(i * 83) % 400} ${y.toFixed(1)}v12" stroke="#fff" stroke-opacity=".55" stroke-width="2.5" stroke-linecap="round"/>`; })}<g transform="translate(${shake.toFixed(2)} 0)">${flame(200, 180, 1.35 + 0.1 * Math.sin(q * 19))}
        <path d="M152 -60H248V140H152z" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M152 96l-34 54h34zM248 96l34 54h-34z" fill="url(#red)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <rect x="162" y="-10" width="76" height="52" rx="10" fill="#e08a4a" stroke="${INK}" stroke-width="3"/><rect x="162" y="48" width="76" height="52" rx="10" fill="#6fb7e8" stroke="${INK}" stroke-width="3"/>
        <path d="M172 42V112L190 124M228 100V112L210 124" fill="none" stroke="${INK}" stroke-width="7"/><path d="M172 42V112L190 124" fill="none" stroke="#e08a4a" stroke-width="3.5"/><path d="M228 100V112L210 124" fill="none" stroke="#6fb7e8" stroke-width="3.5"/>
        <path d="M184 118h32q8 14-6 30l18 36h-56l18-36q-14-16-6-30z" fill="url(#steel)" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M190 124h20q3 10-6 22h-8q-9-12-6-22z" fill="#ffc83a"/></g>
        ${green(318, 118, -TAU / 4, 56)}${soft(w.push, 330, 140)}${arrow(134, 176, TAU / 4, 40)}${soft(w.back, 76, 208)}${label(w.fuel, 72, 16, 170, 18)}${label(w.air, 74, 72, 206, 74)}${label(w.fire, 316, 196, 206, 136)}`);
    },
  };

  // Small machines for the scene. (0, 0) is on the ground, at the back.
  const wheel = (x, r, a, col = '#ffc83a') => `<circle cx="${x}" cy="${-r}" r="${r}" fill="${INK}"/><circle cx="${x}" cy="${-r}" r="${r * 0.62}" fill="${col}"/><path d="M${pt(at(x, -r, r * 0.55, a))}L${pt(at(x, -r, -r * 0.55, a))}" stroke="${INK}" stroke-width="2.5"/>`;
  const loco = (a = 0.4) => `<path d="M2 -14H112v-10H2z" fill="#c33a1b" stroke="${INK}" stroke-width="2.5"/><path d="M40 -60h56q12 6 12 18t-12 18H40z" fill="#2456b8" stroke="${INK}" stroke-width="2.5"/><path d="M4 -84h40v60H4z" fill="#ff5a36" stroke="${INK}" stroke-width="2.5"/><path d="M12 -76h22v20H12z" fill="#cdeaf7" stroke="${INK}" stroke-width="2"/><path d="M-1 -86h50" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M84 -60v-18h-5v-8h22v8h-5v18z" fill="#17306b" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M58 -60q8-14 16 0z" fill="#ffc83a" stroke="${INK}" stroke-width="2.5"/>${wheel(22, 14, a)}${wheel(58, 11, a)}${wheel(88, 11, a)}<path d="M${22 + 7 * Math.cos(a)} ${-14 + 7 * Math.sin(a)}L${88 + 6 * Math.cos(a)} ${-11 + 6 * Math.sin(a)}" stroke="#d7deec" stroke-width="4" stroke-linecap="round"/>`;
  const truck = (a = 0.4, jet = false) => `<path d="M0 -16h92v-6H0z" fill="#8a93ad" stroke="${INK}" stroke-width="2.5"/><path d="M58 -20v-40h20l16 20v20z" fill="#12a564" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M68 -42v-11h8l9 11z" fill="#cdeaf7" stroke="${INK}" stroke-width="2"/><path d="M0 -22v-14h54v14z" fill="#d99a5b" stroke="${INK}" stroke-width="2.5"/>${jet ? `<path d="M46 -62h40q6 9 0 18H46l-6-4v-10z" fill="#d7deec" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` : `<path d="M56 -22v-46" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`}${wheel(16, 11, a, '#d7deec')}${wheel(76, 11, a, '#d7deec')}`;
  const plane = `<g transform="translate(-60 -40)">${EXTRAS.places.air}<path d="M44 54h22q4 5 0 10H44l-4-3v-4z" fill="#d7deec" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/></g>`;
  const rocket = (fire) => `${fire ? flame(0, -8, 0.55 + 0.06 * Math.sin(fire * 40)) : ''}<path d="M-9 -14h18l5 10h-28z" fill="#8a93ad" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M-14 -44l-14 32h14zM14 -44l14 32h-14z" fill="#ff5a36" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M0 -112q17 18 15 50v50h-30v-50q-2-32 15-50z" fill="#fff" stroke="${INK}" stroke-width="2.5"/><path d="M-12 -84q4-18 12-28q8 10 12 28z" fill="#ff5a36" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><circle cy="-66" r="7" fill="#8fd3f4" stroke="${INK}" stroke-width="2.5"/>`;
  const put = (inner, x, y, k = 1, r = 0) => `<g transform="translate(${x.toFixed ? x.toFixed(1) : x} ${y.toFixed ? y.toFixed(1) : y}) rotate(${r}) scale(${k})">${inner}</g>`;

  const PAPER = '<rect x="-900" y="-900" width="2200" height="2400" fill="#fff4d6"/>';
  const go = (x, y) => `<path d="M${x - 9} ${y}h18m-6 -6l6 6l-6 6" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  const SMALL = { steam: (x, y) => put(loco(), x - 27, y + 22, 0.48), diesel: (x, y) => put(truck(), x - 24, y + 17, 0.5), jet: (x, y) => put(plane, x, y, 0.55), rocket: (x, y) => put(rocket(1), x, y + 17, 0.36) };

  /** All four side by side: in the middle what is the same, on the right how the push is used. */
  function board() {
    const b = (k) => t(`machines.engine.board.${k}`), Y = (i) => 36 + i * 52;
    const turn = (y) => `<path d="M300 ${y}h26" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M292 ${y - 10}h12v20h-12z" fill="#ff5a36" stroke="${INK}" stroke-width="2.5"/>${put(wheel(0, 15, 0.5, '#d7deec'), 344, y + 15)}`;
    const jump = (y) => `<g transform="translate(290 ${y})"><path d="M22 0H0m7-6l-7 6l7 6" fill="none" stroke="#ff5a36" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M38 0h36m-10-9l10 9l-10 9" fill="none" stroke="#12a564" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    return `${PAPER}<rect x="104" y="8" width="152" height="214" rx="12" fill="#ffdf85"/><rect x="274" y="8" width="112" height="106" rx="12" fill="#cdeaf7"/><rect x="274" y="120" width="112" height="102" rx="12" fill="#cfe8c8"/><text x="180" y="1" text-anchor="middle">${b('same')}</text><text x="330" y="1" text-anchor="middle">${b('diff')}</text>
      ${['steam', 'diesel', 'jet', 'rocket'].map((k, i) => `${SMALL[k](50, Y(i))}${go(94, Y(i))}${put(TRAIL.fire, 118, Y(i) - 18, 0.6)}${go(172, Y(i))}<g fill="#fff" stroke="${INK}" stroke-width="2.5"><circle cx="214" cy="${Y(i) + 4}" r="11"/><circle cx="230" cy="${Y(i) + 2}" r="9"/><circle cx="221" cy="${Y(i) - 8}" r="10"/></g>${go(264, Y(i))}${i < 2 ? turn(Y(i)) : jump(Y(i))}`).join('')}<text x="330" y="67" text-anchor="middle" font-size="12">${b('turn')}</text><text x="330" y="172" text-anchor="middle">${b('throw')}</text>`;
  }

  // Roughly how much of the heat becomes a push. Only shown as bars, never as numbers.
  const PART = { steam: 0.15, diesel: 0.42, jet: 0.36 };
  function race(S, V) {
    return PAPER + ['steam', 'diesel', 'jet'].map((k, i) => {
      const y = 28 + i * 70, part = S.land === k && V.go > 0 ? V.go : S.rolled.includes(k) ? 1 : 0, W = 176 * part, cut = 198 + W * PART[k];
      return `${SMALL[k](62, y)}${go(140, y)}<text x="198" y="${y - 15}">${t(`machines.engine.friction.flags.${k}`)}</text><rect x="196" y="${y - 9}" width="180" height="20" rx="10" fill="#fff" stroke="${INK}" stroke-width="2.5"/>${part ? `<path d="M198 ${y - 6.5}H${cut}v15H198z" fill="#7fe0b0"/><path d="M${cut} ${y - 6.5}H${198 + W}v15H${cut}z" fill="#ff8a5c"/><path d="M${cut} ${y - 7.5}v17" stroke="${INK}" stroke-width="2"/>` : ''}`;
    }).join('') + thief(362, 234, V.go);
  }

  const PUMPKINS = [[-52, -30], [-36, -32], [-20, -30], [-44, -44], [-28, -45]];
  function farm(V, jet) {
    const wagon = `<path d="M-8 -14H8" stroke="${INK}" stroke-width="5"/><path d="M-66 -24H-6v12H-66z" fill="#d99a5b" stroke="${INK}" stroke-width="2.5"/>${wheel(-52, 9, V.a)}${wheel(-20, 9, V.a)}`;
    const load = PUMPKINS.map(([x, y], i) => { const u = Math.max(0, V.fall - i * 0.12); return `<g transform="translate(${(x - 150 * u).toFixed(1)} ${Math.min(-8, y - 60 * u + 170 * u * u).toFixed(1)})"><circle r="8.5" fill="#ff8a2a" stroke="${INK}" stroke-width="2.5"/><path d="M0 -8v-5" stroke="#12a564" stroke-width="3.5"/></g>`; }).join('');
    return `${landscape('#7cc35a')}${put(`${wagon}${load}${jet && V.fall > 0 ? flame(40, -53, 0.7, TAU / 4) : ''}${truck(V.a, jet)}`, V.x, 205)}`;
  }
  function moon(V, S) {
    const line = 92;
    return `<rect x="-900" y="-900" width="2200" height="2400" fill="#17245c"/><rect x="-900" y="${line}" width="2200" height="400" fill="#8fd3f4"/><path d="M-900 ${line}H1300" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-dasharray="4 9" stroke-linecap="round"/><g fill="#fff"><circle cx="40" cy="20" r="2"/><circle cx="96" cy="50" r="1.6"/><circle cx="180" cy="8" r="2"/><circle cx="236" cy="58" r="1.6"/><circle cx="386" cy="70" r="2"/></g>
      <circle cx="338" cy="28" r="34" fill="#ffe89a" stroke="${INK}" stroke-width="3"/><g fill="#e8c96a"><circle cx="326" cy="18" r="6"/><circle cx="350" cy="36" r="8"/><circle cx="328" cy="44" r="4"/></g><path d="M-900 205H1300V1500H-900z" fill="#7cc35a"/><path d="M-900 205H1300" stroke="${INK}" stroke-width="3"/><text x="14" y="${line + 20}">${t('machines.engine.board.air')}</text>${S.pick === 'jet' ? put(plane, V.x, V.y, 0.9, V.r) : put(rocket(V.fire), V.x, V.y, V.k, V.r)}`;
  }

  MACHINES.engine = {
    closeups,
    helpers: [{ id: 'steam', at: [78, 162], pic: PIC.pot }, { id: 'diesel', at: [206, 178], pic: PIC.pump }, { id: 'jet', at: [196, 78], pic: PIC.dryer }, { id: 'rocket', at: [330, 184], pic: PIC.balloon }],
    first: 'gas',
    trail: ['fire', 'fuel', 'fern', 'sun'],
    rounds: { moon: 'rocket', farm: 'diesel' },
    grounds: ['steam', 'diesel', 'jet'],
    pose(S) {
      const jet = S.pick === 'jet';
      return S.step === 3 && S.round === 'moon' ? { s: 1, x: jet ? 90 : 110, y: jet ? 176 : 205, r: 0, k: 0.8, fire: 0, a: 0.4, go: 0 } : { s: 1, x: 80, y: 205, r: 0, k: 1, fire: 0, a: 0.4, fall: 0, go: 0 };
    },
    draw(S, V, spots) {
      if (S.step === 5) return board();
      if (S.step === 4) return race(S, V);
      if (S.step === 3) return S.round === 'moon' ? moon(V, S) : farm(V, S.pick === 'jet');
      return `${landscape('#7cc35a')}<g fill="#fff" stroke="${INK}" stroke-width="2"><circle cx="104" cy="108" r="8"/><circle cx="92" cy="94" r="11"/></g>${put(loco(), 14, 205)}${put(truck(), 166, 205)}${put(plane, 200, 66)}<path d="M296 205h70" stroke="${INK}" stroke-width="9"/>${put(rocket(0), 330, 201)}${spots}`;
    },
    ride(S, V) {
      if (S.round === 'moon' && S.pick === 'rocket') return { dur: 3.2, frame(u) { const k = (u / 3.2) ** 1.8; V.fire = u < 3.2 ? 1 + u : 0; V.x = 110 + 204 * k * k; V.y = 205 - 138 * k; V.r = 62 * k; V.k = 0.8 - 0.42 * k; } };
      if (S.round === 'moon') return { dur: 3.4, frame(u) { const k = u / 3.4, up = Math.sin(Math.PI * k); V.x = 90 + 210 * k; V.y = 176 - 78 * up; V.r = -34 * Math.cos(Math.PI * k) * Math.min(1, (1 - k) / 0.22); /* it glides down and lands flat */ } };
      const jet = S.pick === 'jet', T = jet ? 2 : 3.2;
      return { dur: T, frame(u) { const k = u / T, d = jet ? 210 * k * k : 210 * k; V.x = 80 + d; V.a = 0.4 + d / 11; V.fall = jet ? Math.max(0.01, u) : 0; } };
    },
    coast(S, V) { return { dur: 2, frame(u) { V.go = u / 2; } }; },
  };
}
