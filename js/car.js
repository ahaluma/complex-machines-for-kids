// The car: the last story, where everything from the others comes together. At the end the child
// answers the three detective questions (clues) instead of reading the notebook.
{
  const { TAU, at, pt, deg, stage, label, hub, soft, arrow, gearwheel } = CLOSE;
  const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const { ground, HILL } = MACHINES.bike.shared, { wires } = MACHINES.power.shared;
  const LAST = { road: 1, roof: 0.7, city: 0.55 }; // how long a full tank lasts, only shown as bars

  const closeups = {
    // Four cylinders take turns: one is always burning
    motor(q, w) {
      const a = q * 1.7, R = 17, Y = 176, X = [76, 142, 208, 274], late = [0, 3, 1, 2];
      const cylinder = (x, i) => {
        const p = (((a - late[i] * Math.PI) % (2 * TAU)) + 2 * TAU) % (2 * TAU), now = Math.floor(p / Math.PI), k = (p % Math.PI) / Math.PI, pin = Y - R * Math.cos(p), top = pin - 92;
        return `<path d="M${x - 26} 34h52v84h-52z" fill="#0f2149" stroke="${INK}" stroke-width="3"/><path d="M${x - 24} 36h48V${top.toFixed(1)}h-48z" fill="${['#a9d4ff', '#c9b8e8', '#ffc83a', '#8a93ad'][now]}"/>${now === 2 && k < 0.7 ? `<g transform="translate(${x - 15} ${28 + 10 * k}) scale(.5)">${TRAIL.fire}</g>` : ''}
          <path d="M${x} ${(top + 12).toFixed(1)}V${pin.toFixed(1)}" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M${x} ${(top + 12).toFixed(1)}V${pin.toFixed(1)}" stroke="#c3ccdf" stroke-width="7" stroke-linecap="round"/><path d="M${x - 24} ${top.toFixed(1)}h48v24h-48z" fill="url(#red)" stroke="${INK}" stroke-width="2.5"/><path d="M${x - 13} ${Y - 7}V${pin.toFixed(1)}h26V${Y - 7}" fill="none" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/><path d="M${x - 13} ${Y - 7}V${pin.toFixed(1)}h26V${Y - 7}" fill="none" stroke="#ffc83a" stroke-width="4" stroke-linejoin="round"/>`;
      };
      return stage(`<path d="M40 22H310V126H40z" fill="url(#steel)" stroke="${INK}" stroke-width="3.5"/><path d="M34 ${Y}H352" stroke="${INK}" stroke-width="15"/><path d="M34 ${Y}H352" stroke="#ffc83a" stroke-width="9"/>${X.map(cylinder).join('')}
        <rect x="340" y="${Y - 40}" width="20" height="80" rx="4" fill="url(#steel)" stroke="${INK}" stroke-width="3"/><path d="M340 ${(Y - 34 + ((((a * 12) % 68) + 68) % 68)).toFixed(1)}h20" stroke="#ff5a36" stroke-width="5"/>
        ${label(w.piston, 350, 40, 290, 78)}${label(w.crank, 108, 226, 108, Y + 4)}<text class="tag" x="306" y="231" text-anchor="middle">${w.out}</text>`);
    },
    // Two pairs of wheels between the same two shafts
    gears(q, w, mode) {
      const low = mode !== 'high', m = 5, n1 = low ? 9 : 21, n2 = 36 - n1, a = q * 1.7, x1 = 152, x2 = x1 + 90, y = 102;
      return stage(`${gearwheel(x1, y, n1, m, a, 'url(#gold)')}${gearwheel(x2, y, n2, m, Math.PI + Math.PI / n2 - (a * n1) / n2, 'url(#steel)')}${hub(x1, y, 8)}${hub(x2, y, 10)}
        ${label(w.motor, 58, 32, x1 - 4, y - 8)}${label(w.wheels, 340, 24, x2 + 6, y - 8)}${soft(low ? w.strong : w.fast, 200, 218)}`);
    },
    // The road is pushed back, so the car goes forward
    tires(q, w) {
      const a = q * 1.1, C = [200, 66], R = 112, Y = C[1] + R;
      return stage(`<path d="M-900 ${Y}H1300V1500H-900z" fill="#5b6794"/><path d="M-900 ${Y}H1300" stroke="${INK}" stroke-width="4"/><path d="M-900 ${Y + 13}H1300" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-dasharray="16 22" stroke-dashoffset="${(a * R).toFixed(1)}"/>
        <circle cx="${C[0]}" cy="${C[1]}" r="${R}" fill="#0c1020"/><path d="${times(36, (i) => `M${pt(at(...C, R - 12, a + (i * TAU) / 36))}L${pt(at(...C, R - 1, a + (i * TAU) / 36))}`)}" stroke="#5b6794" stroke-width="5"/><circle cx="${C[0]}" cy="${C[1]}" r="74" fill="url(#steel)" stroke="${INK}" stroke-width="3"/>${times(5, (i) => `<circle cx="${at(...C, 46, a + (i * TAU) / 5)[0].toFixed(1)}" cy="${at(...C, 46, a + (i * TAU) / 5)[1].toFixed(1)}" r="14" fill="${i ? '#1f3f88' : '#ff5a36'}" stroke="${INK}" stroke-width="2.5"/>`)}${hub(...C, 14)}
        ${arrow(164, Y + 32, Math.PI, 64)}${arrow(326, 100, 0, 50).replace('#ff8a5c', '#7fe0b0')}${soft(w.back, 252, Y + 37)}${soft(w.forward, 348, 134)}${label(w.tire, 50, 34, ...at(...C, R - 8, Math.PI * 1.12))}`);
    },
    // Seen from above: the wheel turns a small gear, and that one moves a bar with teeth
    steering(q, w) {
      const s = Math.sin(q * 0.9), C = [86, 98], P = [290, 104], d = -15 * s;
      const front = (x) => `<path d="M${x} 58L${x + d} 136" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><g transform="translate(${x} 58) rotate(${(24 * s).toFixed(1)})"><rect x="-13" y="-36" width="26" height="72" rx="7" fill="#0c1020" stroke="${INK}" stroke-width="2"/><path d="M-9 -26h18M-9 -13h18M-9 0h18M-9 13h18M-9 26h18" stroke="#5b6794" stroke-width="4"/></g>`;
      return stage(`<path d="M${pt(C)}L${pt(P)}" stroke="${INK}" stroke-width="13"/><path d="M${pt(C)}L${pt(P)}" stroke="#c3ccdf" stroke-width="7"/><path d="M222 58H358" stroke="${INK}" stroke-width="10"/><path d="M222 58H358" stroke="#5b6794" stroke-width="5"/>${front(222)}${front(358)}
        <g transform="translate(${d.toFixed(1)} 0)"><path d="M222 136H358" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M222 136H358" stroke="#ffc83a" stroke-width="10" stroke-linecap="round"/><path d="${times(9, (i) => `M${240 + i * 12.5} 124v8`)}" stroke="${INK}" stroke-width="4"/></g>${gearwheel(...P, 8, 4, s, 'url(#red)')}${hub(...P, 6)}
        <g transform="translate(${C}) rotate(${deg(s * 1.9)})"><circle r="62" fill="none" stroke="${INK}" stroke-width="20"/><circle r="62" fill="none" stroke="#5b6794" stroke-width="13"/><path d="M-56 0H56M0 0V56" stroke="${INK}" stroke-width="15"/><path d="M-56 0H56M0 0V56" stroke="#8a93ad" stroke-width="9"/><path d="M-9 -62h18" stroke="#ff5a36" stroke-width="13"/></g>${hub(...C, 13)}
        ${label(w.wheel, 86, 206, 86, 162)}${label(w.gear, 244, 190, P[0] - 8, P[1] + 8)}${label(w.rack, 344, 206, 330, 138)}`);
    },
    brake: (q, w, mode) => MACHINES.digger.closeups.brake(q, w, mode),
    // A ring of teeth passes the sensor. The control watches how fast, and tells the brake what to do.
    control(q, w) {
      const C = [84, 98];
      return stage(`${wires('M150 98H196', -q * 34)}${wires('M252 98H296', -q * 34)}<circle cx="${C[0]}" cy="${C[1]}" r="72" fill="#0c1020"/>${gearwheel(...C, 20, 5, q * 1.1, 'url(#steel)')}${hub(...C, 12)}
        <rect x="140" y="86" width="22" height="24" rx="4" fill="#2456b8" stroke="${INK}" stroke-width="3"/><circle cx="151" cy="98" r="5" fill="${Math.sin(q * 22) > 0 ? '#ffe066' : '#5b6794'}"/><g transform="translate(164 58)">${EXTRAS.smart.decide}</g><g transform="translate(290 62) scale(.86)">${PIC.squeeze}</g>
        ${label(w.sensor, 164, 206, 152, 108)}<text class="tag" x="224" y="44" text-anchor="middle">${w.control}</text><text class="tag" x="342" y="156" text-anchor="middle">${w.brake}</text><text class="tag" x="84" y="14" text-anchor="middle">${w.wheel}</text>`);
    },
  };

  const wheel = (x, a, disc) => `<circle cx="${x}" cy="-20" r="20" fill="${INK}"/><circle cx="${x}" cy="-20" r="13" fill="#d7deec"/>${disc ? `<circle cx="${x}" cy="-20" r="9" fill="#8a93ad" stroke="${INK}" stroke-width="1.5"/><path d="M${x - 9} -30h18v7h-18z" fill="#ff5a36" stroke="${INK}" stroke-width="1.5"/>` : ''}<path d="M${pt(at(x, -20, 11, a))}L${pt(at(x, -20, -11, a))}M${pt(at(x, -20, 11, a + TAU / 4))}L${pt(at(x, -20, -11, a + TAU / 4))}" stroke="${INK}" stroke-width="2.5"/><circle cx="${x}" cy="-20" r="4" fill="#ffc83a" stroke="${INK}" stroke-width="1.5"/>`;
  /** The car, cut open. (0, 0) is on the ground at its back; the nose is at NOSE. */
  const NOSE = 230;
  function car(V) {
    return `${V.roof ? `<path d="M84 -104q2-18 20-18h32q14 0 16 18z" fill="#8f7fd0" stroke="${INK}" stroke-width="2.5"/>` : ''}
      <path d="M4 -20V-54q0-9 10-11l42-6 26-31q4-4 10-4h40q7 0 11 5l25 32 46 6q15 3 16 16v29z" fill="#6fb7e8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M64 -70l22-26q3-3 7-3h37q5 0 8 4l19 25z" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M96 -40q-2-24 12-24t14 24z" fill="#ff5a36" stroke="${INK}" stroke-width="2"/>${head(108, -78)}
      <path d="M14 -60h42v18H14z" fill="#ffc83a" stroke="${INK}" stroke-width="2.5"/><path d="M17 -${(42 + 15 * V.tank).toFixed(1)}h36V-44H17z" fill="#ff8a5c"/><path d="M35 -42V-34H176V-44" fill="none" stroke="#ff8a5c" stroke-width="3"/>
      <path d="M48 -20H168V-42" fill="none" stroke="${INK}" stroke-width="7"/><path d="M48 -20H168V-42" fill="none" stroke="#d7deec" stroke-width="3.500"/><path d="M118 -66L146 -76" stroke="#17306b" stroke-width="7" stroke-linecap="round"/><path d="M137 -87L148 -64" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M143 -75L176 -30" stroke="${INK}" stroke-width="4"/>
      <rect x="178" y="-66" width="38" height="28" rx="3" fill="#ff5a36" stroke="${INK}" stroke-width="2.5"/><path d="M185 -60v14M194 -60v14M203 -60v14" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
      <rect x="132" y="-42" width="38" height="26" rx="4" fill="#17306b" stroke="${INK}" stroke-width="2.5"/>${gear(144, -29, 6, 7, '#ffc83a')}${gear(159, -29, 6, 7, '#d7deec')}
      <rect x="74" y="-50" width="24" height="16" rx="3" fill="#12a564" stroke="${INK}" stroke-width="2"/><path d="M80 -42l4 4l8-8" fill="none" stroke="#fff" stroke-width="2.5"/>
      <path d="M222 -50h9v9h-9z" fill="#ffe89a" stroke="${INK}" stroke-width="2"/><path d="M0 -52h7v10H0z" fill="${V.red ? '#ff2a1a' : '#c33a1b'}" stroke="${INK}" stroke-width="2"/>${wheel(48, V.a)}${wheel(188, V.a, true)}`;
  }
  const put = (V, y, extra = '', tilt = 0) => `<g transform="translate(${V.x.toFixed(1)} ${y.toFixed(1)}) rotate(${tilt}) scale(${V.s})">${car(V)}${extra}</g>`;
  const light = (x, red) => `<path d="M${x} 205V96" stroke="${INK}" stroke-width="6"/><rect x="${x - 12}" y="46" width="24" height="54" rx="6" fill="#17306b" stroke="${INK}" stroke-width="2.5"/><circle cx="${x}" cy="60" r="8" fill="${red ? '#ff5a36' : '#5b2a2a'}"/><circle cx="${x}" cy="84" r="8" fill="${red ? '#1f4a3a' : '#7fe0b0'}"/>`;
  const STREET = `<path d="M-900 205H1300V1500H-900z" fill="#8a93ad"/><path d="M-900 205H1300" stroke="${INK}" stroke-width="3"/>`;
  const LINE = 300, FROM = { hill: 14, stop: 6, coast: 20 };

  MACHINES.car = {
    closeups,
    helpers: [
      { id: 'motor', at: [197, -56], pic: PIC.pump, also: ['engine/diesel'] }, { id: 'gears', at: [151, -29], pic: PIC.gears, modes: ['low', 'high'] }, { id: 'tires', at: [48, -20], pic: PIC.shoe },
      { id: 'steering', at: [142, -76], pic: PIC.knob }, { id: 'brake', at: [188, -18], pic: PIC.squeeze, modes: ['on', 'off'], also: ['digger/brake'] }, { id: 'control', at: [86, -42], pic: PIC.swing, also: ['ebike/sensor'] },
    ],
    first: 'fuel',
    trail: ['motor', 'fuel', 'fern', 'sun'],
    rounds: { hill: 'low', stop: 'brake' },
    grounds: ['road', 'city', 'roof'],
    clues: { push: 'sun', helper: 'gears', thief: 'motor' },
    pose(S) {
      const V = { x: 44, s: 1.35, a: 0.4, tank: 1, red: false, roof: false, part: 0, bag: 0, blow: 0 };
      if (S.step === 3) Object.assign(V, S.round === 'hill' ? { x: FROM.hill, s: 0.62 } : { x: FROM.stop, s: 0.6 });
      if (S.step === 4) Object.assign(V, { x: FROM.coast, s: 0.6, roof: S.land === 'roof' });
      if (S.step === 5) Object.assign(V, { x: 58, s: 1.24 });
      return V;
    },
    draw(S, V, spots) {
      if (S.step === 5) {
        // One badge for each question, golden when it is answered
        const badge = (k, i, [x, y]) => { const on = S.clues.includes(k); return `<path d="M${x} ${y}V${y + 34}" stroke="${INK}" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="17" fill="${on ? '#ffc83a' : '#fff'}" stroke="${INK}" stroke-width="3"/>${on ? `<path d="M${x - 8} ${y}l6 7l11-13" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` : `<text x="${x}" y="${y + 5}" text-anchor="middle">?</text>`}`; };
        const all = S.clues.length === 3;
        return `${landscape('#7cc35a')}${STREET}${put(V, 205)}${badge('push', 0, [102, 72])}${badge('helper', 1, [246, 54])}${badge('thief', 2, [306, 76])}${all ? thief(38, 205, 1) : ''}`;
      }
      if (S.step === 3 && S.round === 'hill') { const gy = ground(true); return landscape('#7cc35a', gy) + put(V, gy(V.x), '', -14); }
      let s = `${landscape('#7cc35a')}${STREET}`;
      if (S.step === 3) return `${s}<path d="M${LINE} 207v24" stroke="#fff" stroke-width="7"/>${light(LINE + 34, true)}${put(V, 205)}`;
      if (S.step === 4) {
        if (S.land === 'city') s += `<path d="M206 205V120h46v85M262 205V98h50v107" fill="#ffe7a8" stroke="${INK}" stroke-width="2.5"/>${light(346, V.red)}`;
        if (S.land === 'roof') for (let i = 0; i < 4; i++) s += `<path d="M${420 - ((V.blow * 260 + i * 117) % 500)} ${100 + i * 16}h52" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
        Object.keys(LAST).forEach((k, i) => {
          const part = S.land === k && V.part ? V.part : S.rolled.includes(k) ? 1 : 0, y = -4 + i * 22;
          s += `<rect x="8" y="${y}" width="206" height="19" rx="6" fill="#fff" stroke="${INK}" stroke-width="2"/><text x="15" y="${y + 14}">${t(`machines.car.friction.flags.${k}`)}</text>${part ? `<rect x="104" y="${y + 4}" width="${(104 * LAST[k] * part).toFixed(1)}" height="11" rx="3" fill="#12a564"/>` : ''}`;
        });
        return s + put(V, 205) + thief(Math.max(20, V.x - 12), 203, V.bag);
      }
      return s + put(V, 205, spots);
    },
    ride(S, V) {
      const x0 = FROM[S.round], roll = (d) => { V.x = x0 + d; V.a = 0.4 + d / (20 * V.s); };
      if (S.round === 'hill') {
        // In the wrong gear the motor only shakes, and then it stops
        if (S.pick === 'high') return { dur: 2, frame(u) { const d = 9 * Math.sin((Math.PI * u) / 2) + (u < 1.8 ? 1.6 * Math.sin(u * 45) : 0); roll(d); } };
        return { dur: 3.4, frame(u) { const d = 62 * u; roll(d * Math.cos(HILL)); V.a = 0.4 + d / (20 * V.s); } };
      }
      const brake = S.pick === 'brake', far = brake ? LINE - 10 - NOSE * V.s - x0 : 226, T = brake ? 2.3 : 4;
      return { dur: T, frame(u) { const k = Math.min(1, u / T); roll(far * (1 - (1 - k) ** 2)); V.red = brake; } };
    },
    coast(S, V) {
      const T = 0.8 + 3.2 * LAST[S.land], x0 = FROM.coast, far = 200 * LAST[S.land] + 20;
      return { dur: T, frame(u) {
        const k = u / T;
        // In town the car stops and starts again
        const go = S.land === 'city' ? k - 0.9 * Math.sin(k * 3 * TAU) / (3 * TAU) : k;
        V.x = x0 + far * go; V.a = 0.4 + (far * go) / (20 * V.s) * 3; V.part = Math.max(0.01, k); V.tank = 1 - k; V.blow = u; V.bag = k; V.red = S.land === 'city' && Math.cos(k * 3 * TAU) > 0.4;
      } };
    },
  };
}
