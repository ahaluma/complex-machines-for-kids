// What electricity can do. Five things at home, but only three tricks: it makes a wire warm, it makes
// light, and it turns a coil into a magnet (motor, bell and loudspeaker). Follows js/power.js.
{
  const { TAU, at, pt, deg, swing, stage, label, hub, soft, arrow } = CLOSE;
  const { generator, bulb, wires } = MACHINES.power.shared;
  const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const frac = (x) => ((x % 1) + 1) % 1;
  const YELLOW = '#ffc83a', PAPER = '<rect x="-900" y="-900" width="2200" height="2400" fill="#fff4d6"/>';
  const put = (inner, x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${inner}</g>`;

  /** Warm air: n wavy lines that rise from y and fade. */
  const warm = (q, n, x, y, gap, col = '#ff8a5c') => times(n, (i) => { const u = frac(q * 0.35 + i * 0.37); return `<path d="M${x + i * gap} ${(y - 26 * u).toFixed(1)}q-6 -6 0 -12t0 -12" fill="none" stroke="${col}" stroke-width="4.5" stroke-linecap="round" opacity="${Math.sin(Math.PI * u).toFixed(2)}"/>`; });
  /** Sound: arcs that run from (x, y) to the left (dir -1) or right (dir 1). */
  const waves = (q, x, y, dir, col = '#ffe89a') => times(4, (i) => { const u = frac(q * 0.5 + i / 4), r = 12 + 62 * u; return `<path d="M${pt(at(x, y, r, dir > 0 ? -0.7 : Math.PI - 0.7))}A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${pt(at(x, y, r, dir > 0 ? 0.7 : Math.PI + 0.7))}" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round" opacity="${(1 - u).toFixed(2)}"/>`; });
  const blades = (a, r) => `<g transform="rotate(${deg(a)})">${times(4, (i) => `<path d="M0 0Q${-0.62 * r} ${-0.5 * r} ${-0.2 * r} ${-0.95 * r}Q${0.42 * r} ${-0.95 * r} 0 0z" transform="rotate(${i * 90})" fill="${i ? '#a9d4ff' : '#ff8a5c'}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`)}</g>`;
  const socket = (x, y) => put(`<rect x="-25" y="-25" width="50" height="50" rx="9" fill="#fff" stroke="${INK}" stroke-width="3"/><circle r="16" fill="#d7deec" stroke="${INK}" stroke-width="2.5"/><circle cx="-6" r="2.6" fill="${INK}"/><circle cx="6" r="2.6" fill="${INK}"/>`, x, y);
  const winding = (x0, x1, y, h, n, col) => times(n, (i) => { const x = x0 + ((x1 - x0) * i) / (n - 1); return `<path d="M${x.toFixed(1)} ${y - h}q7 ${h} 0 ${2 * h}" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M${x.toFixed(1)} ${y - h}q7 ${h} 0 ${2 * h}" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round"/>`; });

  const closeups = {
    // A toaster cut open. The lens shows the thin wire from very near.
    heat(q, w) {
      const zig = (x) => `M${x} 52${times(5, (i) => `L${x + (i % 2 ? 0 : 18)} ${64 + i * 20}`)}L${x + 9} 164`;
      const glow = (x) => `<path d="${zig(x)}" fill="none" stroke="#ff5a36" stroke-width="15" opacity="${(0.25 + 0.15 * swing(q * 3)).toFixed(2)}" stroke-linejoin="round"/><path d="${zig(x)}" fill="none" stroke="#ff5a36" stroke-width="6" stroke-linejoin="round"/><path d="${zig(x)}" fill="none" stroke="#ffe066" stroke-width="2.5" stroke-linejoin="round"/>`;
      return stage(`<rect x="28" y="38" width="172" height="142" rx="20" fill="url(#steel)" stroke="${INK}" stroke-width="4"/><path d="M42 38h144v136H42z" fill="#0f2149"/>
        <path d="M84 172V50q-9-5-4-16q8-11 34-11t34 11q5 11-4 16v122z" fill="#e9b872" stroke="#8a5a34" stroke-width="6" stroke-linejoin="round"/>${glow(53)}${glow(157)}
        ${warm(q, 3, 88, 20, 26)}${wires('M-40 204H62V166', -q * 30)}${wires('M166 166V222H-40', -q * 30)}
        <path d="M172 104L238 74M172 112L238 146" stroke="#fff" stroke-width="2"/><circle cx="296" cy="108" r="66" fill="#0f2149" stroke="#fff" stroke-width="4"/>
        <path d="M233 88H359Q363 108 359 128H233Q229 108 233 88z" fill="#ff5a36" stroke="${INK}" stroke-width="3"/><path d="M234 92H358" stroke="#ffb199" stroke-width="3"/>
        ${times(8, (i) => `<circle cx="${(246 + (i % 4) * 33 + 2.2 * Math.sin(q * 13 + i * 2)).toFixed(1)}" cy="${((i < 4 ? 99 : 118) + 1.6 * Math.cos(q * 15 + i)).toFixed(1)}" r="6.5" fill="#ffb199" stroke="${INK}" stroke-width="2"/>`)}
        ${times(7, (i) => { const u = frac(q * 0.22 + i / 7); return `<circle cx="${(238 + 116 * u).toFixed(1)}" cy="${(108 + 9 * Math.sin(u * 24 + i)).toFixed(1)}" r="4" fill="#ffe066" stroke="${INK}" stroke-width="1.5"/>`; })}
        ${label(w.wire, 270, 10, 172, 66)}${soft(w.crowd, 296, 200)}<text class="tag" x="114" y="110" text-anchor="middle" style="fill:#5a3417;stroke:none">${w.bread}</text>`);
    },
    // An old lamp and an LED side by side in one place: light in yellow, warmth in orange
    light(q, w, mode) {
      const led = mode === 'led', X = 180, Y = 88;
      const rays = times(12, (i) => { const a = Math.PI * 0.75 + (i * TAU * 0.75) / 11, d = 4 * swing(q * 3 + i); return `<path d="M${pt(at(X, Y, 76 + d, a))}L${pt(at(X, Y, 92 + d, a))}" stroke="#ffe066" stroke-width="5" stroke-linecap="round"/>`; });
      const inside = led
        ? `<path d="M148 132V104h64v28z" fill="url(#steel)" stroke="${INK}" stroke-width="3"/><path d="M144 96h72v11h-72z" fill="#fff" stroke="${INK}" stroke-width="3"/>${times(4, (i) => `<rect x="${149 + i * 17}" y="87" width="12" height="9" rx="2" fill="#ffe066" stroke="${INK}" stroke-width="2.5"/>`)}`
        : `<path d="M166 146L156 86M194 146L204 86" stroke="${INK}" stroke-width="4"/><path d="M156 86${times(6, () => 'q-2 -16 5 -15t3 15')}" fill="none" stroke="#ff5a36" stroke-width="8" opacity=".5"/><path d="M156 86${times(6, () => 'q-2 -16 5 -15t3 15')}" fill="none" stroke="#c33a1b" stroke-width="3.5" stroke-linecap="round"/>`;
      return stage(`<circle cx="${X}" cy="${Y}" r="100" fill="#ffe89a" opacity=".22"/>${rays}<path d="M152 158Q152 142 136 128A58 58 0 1 1 224 128Q208 142 208 158z" fill="#fff6c8" stroke="${INK}" stroke-width="4"/>${inside}
        <path d="M152 158h56v44q-28 14-56 0z" fill="url(#steel)" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M152 172h56M152 186h56" stroke="${INK}" stroke-width="3"/>
        ${led ? warm(q, 1, 318, 176, 22) : warm(q, 5, 276, 176, 21)}<text class="tag" x="318" y="204" text-anchor="middle">${led ? w.little : w.much}</text>
        ${led ? label(w.chip, 330, 40, 208, 91) : label(w.wire, 330, 40, 204, 80)}${soft(w.light, 56, 34)}`);
    },
    // The motor of the battery car once more, here with a fan. The coils take turns as magnets.
    motor(q, w) {
      const a = q * 1.8, G = [208, 104], up = Math.sin(a) > 0;
      const pull = (y, on) => `<ellipse cx="208" cy="${y}" rx="34" ry="19" fill="#ffe066" opacity="${on ? 0.75 : 0.1}"/>`;
      return stage(`${wires('M208 50V20H316V84M208 158V190H330V112', -q * 30)}<path d="M84 104H208" stroke="${INK}" stroke-width="13"/><path d="M84 104H208" stroke="#c3ccdf" stroke-width="7"/>
        ${put(generator(a), ...G, 1.08)}${pull(64, up)}${pull(144, !up)}
        <circle cx="84" cy="104" r="66" fill="none" stroke="#d7deec" stroke-width="3"/>${put(blades(a, 60), 84, 104)}${hub(84, 104, 10)}${socket(325, 100)}
        ${label(w.magnet, 152, 214, 198, 112)}${label(w.coil, 268, 218, 220, 146)}<text class="tag" x="84" y="20" text-anchor="middle">${w.fan}</text><text class="tag" x="352" y="60" text-anchor="middle">${w.plug}</text>`);
    },
    // Pressed: the coil is a magnet, pulls the iron and the hammer hits the gong. Let go: the spring wins.
    bell(q, w, mode) {
      const on = mode !== 'off', r = on ? -9 : 3, P = [196, 200], end = at(...P, 62, -TAU / 4 + (r * Math.PI) / 180), d1 = 'M66 150H28V22H332V72', d2 = 'M66 170H44V220H332V136', move = on ? -q * 30 : null;
      let coil = `M${pt([end[0] + 4, end[1]])}`;
      for (let i = 1; i <= 8; i++) coil += `L${(end[0] + 4 + ((250 - end[0]) * i) / 9).toFixed(1)} ${(end[1] + (i % 2 ? -8 : 8)).toFixed(1)}`;
      return stage(`${wires(d1, move)}${wires(d2, move)}${on ? waves(q, 58, 74, -1) : ''}
        <circle cx="${106 + (on ? 1.5 * Math.sin(q * 30) : 0)}" cy="74" r="42" fill="url(#gold)" stroke="${INK}" stroke-width="4"/><circle cx="106" cy="74" r="8" fill="${INK}"/>
        ${on ? '<ellipse cx="112" cy="160" rx="72" ry="34" fill="#ffe066" opacity=".45"/>' : ''}<rect x="58" y="150" width="110" height="20" rx="3" fill="url(#steel)" stroke="${INK}" stroke-width="3"/>${winding(76, 144, 160, 17, 8, '#e08a4a')}
        <path d="${coil}L256 ${end[1].toFixed(1)}" fill="none" stroke="#d7deec" stroke-width="3.5" stroke-linejoin="round"/><path d="M256 112v52" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
        <g transform="rotate(${r} ${P})"><path d="M196 200V74H176" fill="none" stroke="${INK}" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/><path d="M196 200V74H176" fill="none" stroke="#8a93ad" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><circle cx="174" cy="74" r="10" fill="#ff5a36" stroke="${INK}" stroke-width="3"/></g>${hub(...P, 8)}
        <rect x="302" y="72" width="60" height="64" rx="10" fill="#fff" stroke="${INK}" stroke-width="3.5"/><circle cx="332" cy="104" r="${on ? 15 : 19}" fill="${on ? '#c33a1b' : '#ff5a36'}" stroke="${INK}" stroke-width="3"/>
        ${label(w.magnet, 118, 212, 112, 180)}${label(w.gong, 196, 44, 134, 56)}<text class="tag" x="272" y="186" text-anchor="middle">${w.spring}</text><text class="tag" x="332" y="${160}" text-anchor="middle">${w.button}</text>`);
    },
    // The coil sits on the cone. Magnet next to magnet: pull, push, pull, push.
    sound(q, w) {
      const s = Math.sin(q * 5), x = 9 * s, right = s > 0;
      return stage(`${times(9, (i) => { const u = i / 9, X = 118 - 128 * u + 8 * Math.sin(q * 5 + u * 9); return `<g fill="#cfe4ff" opacity="${(1 - u * 0.75).toFixed(2)}">${times(5, (j) => `<circle cx="${X.toFixed(1)}" cy="${56 + j * 24}" r="4"/>`)}</g>`; })}
        <path d="M276 52h76v104h-76v-24h34V76h-34z" fill="url(#steel)" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M262 90h52v28h-52z" fill="#ff5a36" stroke="${INK}" stroke-width="3"/>
        <path d="M150 14H168L276 60M150 194H168L276 148" fill="none" stroke="${INK}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>
        <g transform="translate(${x.toFixed(1)} 0)"><path d="M150 22L238 80V128L150 186Q174 104 150 22z" fill="#8f7fd0" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M238 82h34M238 126h34" stroke="${INK}" stroke-width="5"/>${[82, 126].map((y) => times(4, (i) => `<circle cx="${246 + i * 8}" cy="${y}" r="5" fill="#e08a4a" stroke="${INK}" stroke-width="2"/>`)).join('')}</g>
        ${wires(`M${(258 + x).toFixed(1)} 134V212H400`, 9 * s)}${arrow(right ? 182 : 214, 104, right ? 0 : Math.PI, 28)}
        ${label(w.magnet, 344, 26, 300, 92)}${label(w.coil, 316, 192, 268 + x, 130)}${label(w.cone, 196, 214, 176 + x, 164)}${soft(w.air, 64, 200)}`);
    },
  };

  // The things of the home, small. (0, 0) is in the middle of where they stand or hang.
  const toaster = (hot = true) => `<path d="M-20 -32q0-8 20-8t20 8v10h-40z" fill="#e9b872" stroke="#8a5a34" stroke-width="3"/><rect x="-32" y="-29" width="64" height="29" rx="9" fill="url(#steel)" stroke="${INK}" stroke-width="3"/><path d="M-20 -14h40" stroke="${hot ? '#ff5a36' : '#8a93ad'}" stroke-width="5" stroke-linecap="round"/><path d="M32 -18h7" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
  const radio = (q = 0) => `<path d="M-18 -36L10 -58" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><rect x="-30" y="-37" width="60" height="37" rx="6" fill="#ff5a36" stroke="${INK}" stroke-width="3"/><circle cx="-10" cy="-18" r="${(12 + Math.sin(q * 9)).toFixed(1)}" fill="#8f7fd0" stroke="${INK}" stroke-width="3"/><circle cx="-10" cy="-18" r="4" fill="${INK}"/><path d="M10 -26h13M10 -18h13" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`;
  const fan = (a) => `<path d="M0 -50V-3" stroke="${INK}" stroke-width="8"/><path d="M-20 -3h40" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>${put(`<circle r="33" fill="#fff" stroke="${INK}" stroke-width="3"/>${blades(a, 29)}<circle r="6" fill="${YELLOW}" stroke="${INK}" stroke-width="2.5"/>`, 0, -62)}`;
  const gong = `<rect x="-18" y="2" width="36" height="13" rx="4" fill="#d7deec" stroke="${INK}" stroke-width="2.5"/><circle r="13" fill="${YELLOW}" stroke="${INK}" stroke-width="3"/><circle r="3" fill="${INK}"/>`;
  const hanging = (lit) => `<g transform="rotate(180)">${bulb(0, 0, lit)}</g>`;

  function home(S, V, spots) {
    return `${room('#cfe6f5', '#e2ab6d')}<path d="M312 205V78h64V205z" fill="#d99a5b" stroke="${INK}" stroke-width="3"/><path d="M322 90h44v44h-44zM322 146h44v46h-44z" fill="none" stroke="#a86c35" stroke-width="3"/><circle cx="321" cy="140" r="4" fill="${YELLOW}" stroke="${INK}" stroke-width="2"/>${put(gong, 344, 48)}
      <path d="M168 -900V6" stroke="${INK}" stroke-width="4"/>${put(hanging(1), 168, 42, 0.95)}
      <path d="M16 205V136H196V205z" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M106 140V205" stroke="${INK}" stroke-width="2.5"/><path d="M92 164v14M120 164v14" stroke="#8a93ad" stroke-width="5" stroke-linecap="round"/><path d="M8 134H204" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M9 133H203" stroke="#12a564" stroke-width="4" stroke-linecap="round"/>
      ${warm(0.9, 2, 46, 84, 22)}${put(toaster(), 58, 129)}${put(radio(), 148, 129)}${put(fan(0.5), 250, 204, 1.1)}<g transform="translate(272 172) scale(.36)">${socket(0, 0)}</g>${spots}`;
  }

  // One night in a tent with one full battery
  function tent(S, V) {
    const n = V.night, cold = S.round === 'cold', shake = V.shiver || 0;
    const body = `<path d="M148 200H196" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M148 200H196" stroke="#2456b8" stroke-width="10" stroke-linecap="round"/><path d="M134 203V174q0-12 13-12t13 12v29z" fill="${YELLOW}" stroke="${INK}" stroke-width="2.5"/>${head(147, 146)}<path d="M132 143q2-16 16-16t15 13q-14 2-20-5q-3 7-11 8z" fill="#8a5a34"/>`;
    const book = `<path d="M152 180L172 176" stroke="${SKIN}" stroke-width="7" stroke-linecap="round"/><path d="M168 182l5-20l22 4l-5 20z" fill="#ff5a36" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
    const cover = `<path d="M122 206q-2-38 18-47q18-5 26 14q34 10 42 33z" fill="#8f7fd0" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M130 182l26-16M136 200l38-22M166 204l22-16" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".7"/>`;
    const heater = `<rect x="222" y="160" width="44" height="42" rx="6" fill="#d7deec" stroke="${INK}" stroke-width="3"/><path d="M230 172h28M230 181h28M230 190h28" stroke="${V.on ? '#ff5a36' : '#8a93ad'}" stroke-width="5" stroke-linecap="round"/>${V.on ? warm(V.q, 3, 230, 154, 14) : ''}`;
    const level = Math.max(0, V.left), used = S.pick && S.pick !== 'blanket';
    return `<rect x="-900" y="-900" width="2200" height="1200" fill="#8fd3f4"/><rect x="-900" y="-900" width="2200" height="1200" fill="#17245c" opacity="${n.toFixed(2)}"/><g opacity="${n.toFixed(2)}" fill="#fff"><circle cx="30" cy="70" r="2"/><circle cx="82" cy="22" r="2"/><circle cx="330" cy="86" r="2"/><circle cx="300" cy="8" r="1.8"/><circle cx="386" cy="56" r="1.8"/></g>
      <circle cx="${(40 + 330 * V.t).toFixed(1)}" cy="${(24 + 60 * (2 * V.t - 1) ** 2).toFixed(1)}" r="15" fill="#ffe89a" stroke="${INK}" stroke-width="2.5" opacity="${n.toFixed(2)}"/><circle cx="372" cy="${(180 - 100 * (1 - n)).toFixed(1)}" r="21" fill="${YELLOW}" opacity="${(1 - n).toFixed(2)}"/>
      <path d="M-900 205H1300V1500H-900z" fill="#7cc25a"/><path d="M-900 205H1300V1500H-900z" fill="#17245c" opacity="${(0.5 * n).toFixed(2)}"/><path d="M-900 205H1300" stroke="${INK}" stroke-width="3"/>
      <path d="M182 8L52 205H312z" fill="#ff8a5c" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M182 34L76 205H288z" fill="${V.lamp || n < 0.5 ? '#ffe9b0' : '#5b5f8f'}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      ${cold ? '' : put(hanging(V.lamp ? 1 : 0), 182, 74, 0.8)}<g transform="translate(${shake.toFixed(1)} 0)">${body}${cold ? '' : book}${cold && S.pick === 'blanket' ? cover : ''}</g>${cold && S.pick === 'heater' ? heater : ''}
      ${used ? wires(cold ? 'M266 194H338' : 'M182 46V36H262V194H338', V.on ? -V.q * 40 : null) : ''}<path d="M344 144h24v8h-24z" fill="#8a93ad" stroke="${INK}" stroke-width="2.5"/><rect x="332" y="152" width="48" height="53" rx="6" fill="#12a564" stroke="${INK}" stroke-width="3"/><rect x="339" y="159" width="34" height="39" rx="3" fill="#0f2149"/><rect x="341" y="${(161 + 35 * (1 - level)).toFixed(1)}" width="30" height="${(35 * level).toFixed(1)}" fill="#7fe0b0"/>`;
  }

  const go = (x, y) => `<path d="M${x - 9} ${y}h18m-6 -6l6 6l-6 6" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  const spark = (x, y) => put(`<path d="M4 -15L-10 4h8l-4 12L10 -4H2z" fill="${YELLOW}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`, x, y);
  // Small versions around (x, y) for the race and the board
  const SMALL = {
    heat: (x, y) => put(toaster(), x, y + 12, 0.58), light: (x, y) => put(bulb(0, 0, 1), x, y - 3, 0.5), led: (x, y) => put(bulb(0, 0, 1), x, y - 4, 0.75),
    fan: (x, y, q = 0.5) => put(fan(q), x, y + 24, 0.52), motor: (x, y) => put(fan(0.5), x, y + 18, 0.38), bell: (x, y) => put(gong, x, y - 2, 0.95), sound: (x, y) => put(radio(), x, y + 14, 0.55), radio: (x, y, q = 0) => put(radio(q), x, y + 18, 0.75),
  };

  /** Five things, three tricks: on the right the ones that share a trick share a colour. */
  function board() {
    const b = (k) => t(`machines.use.board.${k}`), Y = (i) => 28 + i * 45;
    const group = (y, h, col, k) => `<rect x="222" y="${y}" width="164" height="${h}" rx="12" fill="${col}"/><text x="304" y="${y + h / 2 + 5}" text-anchor="middle">${b(k)}</text>`;
    return `${PAPER}<rect x="14" y="8" width="62" height="220" rx="12" fill="#ffdf85"/><text x="45" y="1" text-anchor="middle">${b('same')}</text><text x="304" y="1" text-anchor="middle">${b('diff')}</text>
      ${group(8, 40, '#ffc2ab', 'warm')}${group(53, 40, '#fff', 'bright')}${group(98, 130, '#cdeaf7', 'magnet')}
      ${['heat', 'light', 'motor', 'bell', 'sound'].map((k, i) => spark(45, Y(i)) + go(94, Y(i)) + SMALL[k](146, Y(i)) + go(200, Y(i))).join('')}`;
  }

  // Roughly how much becomes what we want. Only shown as bars, never as numbers.
  const PART = { led: 0.4, fan: 0.55, radio: 0.05 };
  function race(S, V) {
    return PAPER + ['led', 'fan', 'radio'].map((k, i) => {
      const y = 28 + i * 70, now = S.land === k && V.go > 0, part = now ? V.go : S.rolled.includes(k) ? 1 : 0, W = 176 * part, cut = 198 + W * PART[k];
      return `${spark(34, y)}${go(64, y)}${SMALL[k](116, y, now ? V.q : 0.5)}${go(170, y)}<text x="198" y="${y - 15}">${t(`machines.use.friction.flags.${k}`)}</text><rect x="196" y="${y - 9}" width="180" height="20" rx="10" fill="#fff" stroke="${INK}" stroke-width="2.5"/>${part ? `<path d="M198 ${y - 6.5}H${cut}v15H198z" fill="#7fe0b0"/><path d="M${cut} ${y - 6.5}H${198 + W}v15H${cut}z" fill="#ff8a5c"/><path d="M${cut} ${y - 7.5}v17" stroke="${INK}" stroke-width="2"/>` : ''}`;
    }).join('') + thief(362, 234, V.go);
  }

  MACHINES.use = {
    grew: 'power',
    closeups,
    helpers: [
      { id: 'heat', at: [58, 110], pic: PIC.toast }, { id: 'light', at: [168, 42], pic: PIC.bulb, modes: ['glow', 'led'] },
      { id: 'motor', at: [250, 136], pic: PIC.fan, also: ['ecar/motor', 'ebike/motor', 'crane'] }, { id: 'bell', at: [344, 48], pic: PIC.magnets, modes: ['on', 'off'] }, { id: 'sound', at: [148, 110], pic: PIC.drum },
    ],
    first: 'current',
    trail: ['plug', 'turbine', 'wind', 'sun'],
    rounds: { lamp: 'led', cold: 'blanket' },
    grounds: ['led', 'fan', 'radio'],
    pose() { return { s: 1, q: 0.5, go: 0, night: 1, t: 0, left: 1, lamp: false, on: false, shiver: 0 }; },
    draw(S, V, spots) { return S.step === 5 ? board() : S.step === 4 ? race(S, V) : S.step === 3 ? tent(S, V) : home(S, V, spots); },
    // One night in a few seconds. lasts: which part of the night the battery holds out.
    ride(S, V) {
      const lasts = { glow: 0.4, led: 1.6, heater: 0.16, blanket: Infinity }[S.pick], T = 4;
      return { dur: lasts < 1 ? 0.62 * T : T, // an empty battery ends the night early, while it is still dark
        frame(u) {
        const k = u / T;
        V.q = 0.5 + u; V.t = Math.min(1, k * 1.1); V.night = 1 - Math.max(0, Math.min(1, (k - 0.8) / 0.2)); V.left = 1 - k / lasts;
        V.on = S.pick !== 'blanket' && V.left > 0; V.lamp = S.round === 'lamp' && V.on;
        V.shiver = S.pick === 'heater' && !V.on && k < 1 ? 1.6 * Math.sin(u * 45) : 0;
      } };
    },
    coast(S, V) { return { dur: 2.2, frame(u) { V.q = 0.5 + u * 5; V.go = u / 2.2; } }; },
  };
}
