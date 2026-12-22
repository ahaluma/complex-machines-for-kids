// The electric bicycle: the bicycle from js/bike.js with a battery, a motor in the front wheel and a
// sensor that only lets the motor help while the child pedals.
{
  const { TAU, at, pt, stage, label, hub } = CLOSE;
  const { bike, roll, ground, HILL } = MACHINES.bike.shared, { TURNER, generator, wires } = MACHINES.power.shared;
  const LAST = { flat: 1, wind: 0.55, hill: 0.3 };

  const closeups = {
    crank: BIKE_PARTS.crank,
    battery: MACHINES.power.closeups.battery,
    motor(q, w) {
      const C = [200, 106], a = q * 0.9;
      return stage(`<path d="M200 106L262 -60" stroke="${INK}" stroke-width="17"/><path d="M200 106L262 -60" stroke="#ff5a36" stroke-width="11"/><g transform="translate(${C}) scale(1.85)">${TURNER.hand(a)}</g><g transform="translate(${C}) scale(1.05)">${generator(a)}</g>${hub(...C, 8)}
        ${label(w.wheel, 50, 20, 118, 48)}${label(w.magnet, 344, 40, ...at(...C, 18, a))}${label(w.coil, 346, 196, 212, 146)}`);
    },
    // Pedals turn, the sensor notices, the control answers, the motor helps.
    sensor(q, w, mode) {
      const on = mode !== 'rest', a = on ? q * 1.3 : 0.6, C = [92, 92], P = at(...C, 58, a), Q = at(...C, -58, a), foot = (p) => `<path d="M${p[0] - 17} ${p[1]}h34" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M${p[0] - 17} ${p[1]}h34" stroke="#ffc83a" stroke-width="6.5" stroke-linecap="round"/>`;
      let dots = '';
      for (let i = 0; i < 8; i++) { const d = at(...C, 27, a + (i * TAU) / 8); dots += `<circle cx="${d[0].toFixed(1)}" cy="${d[1].toFixed(1)}" r="4" fill="#ff5a36" stroke="${INK}" stroke-width="1.5"/>`; }
      return stage(`${wires('M132 92H196', on ? -q * 34 : null)}${wires('M252 92H300', on ? -q * 34 : null)}
        <path d="M${pt(P)}L${pt(Q)}" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M${pt(P)}L${pt(Q)}" stroke="#c3ccdf" stroke-width="9" stroke-linecap="round"/><circle cx="${C[0]}" cy="${C[1]}" r="36" fill="url(#steel)" stroke="${INK}" stroke-width="3"/>${dots}${hub(...C, 11)}${foot(P)}${foot(Q)}
        <rect x="122" y="80" width="20" height="24" rx="4" fill="#2456b8" stroke="${INK}" stroke-width="3"/><circle cx="132" cy="92" r="4.5" fill="${on ? '#ffe066' : '#5b6794'}"/>
        <g transform="translate(164 52)">${EXTRAS.smart.decide}</g>${on ? '' : `<path d="M212 80l24 24M236 80l-24 24" stroke="#ff8a5c" stroke-width="6" stroke-linecap="round"/>`}
        <g transform="translate(332 92) scale(.72)">${generator(on ? q * 2.2 : 0.5)}</g>
        ${label(w.sensor, 150, 196, 134, 102)}<text class="tag" x="226" y="38" text-anchor="middle">${w.control}</text><text class="tag" x="332" y="162" text-anchor="middle">${w.motor}</text>`);
    },
  };

  /** How full the battery is, up in the sky. */
  const gauge = (left) => `<g transform="translate(24 8)"><rect width="104" height="30" rx="7" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M104 9h7v12h-7z" fill="#8a93ad" stroke="${INK}" stroke-width="2.5"/><rect x="5" y="5" width="${(94 * left).toFixed(1)}" height="20" rx="3" fill="${left > 0.3 ? '#12a564' : '#ff8a5c'}"/></g>`;

  MACHINES.ebike = {
    grew: 'bike',
    closeups,
    helpers: [{ id: 'crank', at: [58, 26], pic: PIC.knob }, { id: 'battery', at: [70, -22], pic: PIC.torch, modes: ['use', 'charge'] }, { id: 'motor', at: [112, 0], pic: PIC.magnets }, { id: 'sensor', at: [38, -2], pic: PIC.swing, modes: ['tread', 'rest'] }],
    first: 'both',
    trail: ['battery', 'plug', 'turbine', 'sun'],
    rounds: { hill: 'help', flat: 'legs' },
    grounds: ['flat', 'wind', 'hill'],
    pose(S) {
      return { ...MACHINES.bike.pose({ step: S.step }), cog: 9, electric: true, left: S.step === 3 && S.round === 'flat' ? 0.25 : 1, part: 0, blow: 0 };
    },
    draw(S, V, spots) {
      if (S.step === 5) {
        const one = (k, x, electric) => `<g transform="translate(${x} 205) scale(.92) translate(0 -39)">${bike({ ...V, electric }, true)}</g><text x="${x + 52}" y="28" text-anchor="middle">${t(`machines.${k}.name`)}</text>`;
        return `<rect x="-900" y="-900" width="2200" height="2400" fill="#cdeaf7"/><path d="M-900 205H1300V1500H-900z" fill="#7cc35a"/><path d="M-900 205H1300" stroke="${INK}" stroke-width="3"/>${one('bike', 48, false)}${one('ebike', 248, true)}`;
      }
      const drain = S.step === 4, up = (S.step === 3 && S.round === 'hill') || (drain && S.land === 'hill'), gy = ground(up);
      let s = landscape('#7cc35a', gy);
      if (drain && S.land === 'wind') for (let i = 0; i < 5; i++) s += `<path d="M${400 - ((V.blow * 170 + i * 97) % 480)} ${92 + i * 22}h46" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
      if (S.step === 3) s += gauge(V.left);
      if (drain) Object.keys(LAST).forEach((k, i) => {
        const part = S.land === k && V.part ? V.part : S.rolled.includes(k) ? 1 : 0, y = -4 + i * 22;
        s += `<rect x="8" y="${y}" width="172" height="19" rx="6" fill="#fff" stroke="${INK}" stroke-width="2"/><text x="15" y="${y + 14}">${t(`machines.ebike.friction.flags.${k}`)}</text>${part ? `<rect x="70" y="${y + 4}" width="${(104 * LAST[k] * part).toFixed(1)}" height="11" rx="3" fill="#12a564"/>` : ''}`;
      });
      s += `<g transform="translate(${V.x} ${gy(V.x)}) rotate(${up ? -14 : 0}) scale(${V.s}) translate(0 -39)">${bike(V, S.step === 2)}${spots}</g>`;
      return drain ? s + thief(V.x - 46 * V.s - 10, gy(V.x) - 2, V.bag) : s;
    },
    ride(S, V) {
      const help = S.pick === 'help';
      if (S.round === 'hill') {
        if (!help) return { dur: 2, frame(u) { const d = 26 * Math.sin((Math.PI * u) / 2); roll(V, d, true); V.x = 20 + d * Math.cos(HILL); } };
        return { dur: 3, frame(u) { const d = 75 * u; roll(V, d, true); V.x = 20 + d * Math.cos(HILL); V.left = 1 - 0.75 * (u / 3); } };
      }
      const v = help ? 100 : 78;
      return { dur: 235 / v, frame(u) { roll(V, v * u, true); V.x = 20 + v * u; if (help) V.left = 0.25 * (1 - (v * u) / 235); } };
    },
    coast(S, V) {
      const T = 0.8 + 3.2 * LAST[S.land], v = S.land === 'hill' ? 60 : 62;
      return { dur: T, frame(u) { const d = v * u; roll(V, d, true); V.x = 40 + d * (S.land === 'hill' ? Math.cos(HILL) : 1); V.part = Math.max(0.01, u / T); V.blow = u; V.bag = u / T; } };
    },
  };
}
