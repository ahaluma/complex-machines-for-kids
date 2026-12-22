// The battery car: the wind-up car with a battery, a switch and a motor instead of the key and the
// spring. The room, the cat and the car itself come from js/toy.js.
{
  const { at, stage, label, hub, gearwheel } = CLOSE;
  const old = MACHINES.toy, { spiral, room: { START, NOSE, S0, WAY, CAT, FAR } } = old.shared;
  const { TURNER, generator, bulb, wires, moving } = MACHINES.power.shared;
  const cell = (x, y, w, h, left) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#12a564" stroke="${INK}" stroke-width="3.5"/><path d="M${x + w} ${y + h * 0.3}h11v${h * 0.4}h-11z" fill="url(#steel)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="${x + 9}" y="${y + 9}" width="${w - 18}" height="${h - 18}" rx="3" fill="#0f2149"/><rect x="${x + 11}" y="${y + 11}" width="${((w - 22) * left).toFixed(1)}" height="${h - 22}" fill="#7fe0b0"/>`;

  const closeups = {
    // Both stores run down at the same pace, then both are filled again.
    battery(q, w) {
      const left = (1 + Math.cos(q * 0.8)) / 2, d = spiral(104, 104, 11, 64, left, 3 + 4 * left, 0.4), shown = (on) => (on ? 1 : 0.35);
      return stage(`<circle cx="104" cy="104" r="74" fill="url(#steel)" stroke="${INK}" stroke-width="3"/><circle cx="104" cy="104" r="67" fill="#0f2149" stroke="${INK}" stroke-width="2.5"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="url(#gold)" stroke-width="4" stroke-linejoin="round"/>${hub(104, 104, 11)}
        ${cell(228, 66, 130, 76, left)}
        <text class="tag" x="104" y="16" text-anchor="middle">${w.spring}</text><text class="tag" x="293" y="46" text-anchor="middle">${w.battery}</text>
        <text class="tag" x="64" y="206" text-anchor="middle" opacity="${shown(left > 0.5)}">${w.tight}</text><text class="tag" x="146" y="206" text-anchor="middle" opacity="${shown(left <= 0.5)}">${w.loose}</text>
        <text class="tag" x="262" y="172" text-anchor="middle" opacity="${shown(left > 0.5)}">${w.full}</text><text class="tag" x="326" y="172" text-anchor="middle" opacity="${shown(left <= 0.5)}">${w.empty}</text>`);
    },
    switch(q, w, mode) {
      const on = mode !== 'off', a = on ? 0 : -0.62, tip = at(166, 46, 62, a);
      return stage(`${wires('M92 116V46H160', on ? -q * 30 : null)}${wires('M234 46H302V92', on ? -q * 30 : null)}${wires('M302 164V198H92V172', on ? -q * 30 : null)}
        ${cell(40, 116, 104, 56, 0.8)}<g transform="translate(302 128) scale(.76)">${generator(on ? q * 2.2 : 0.5)}</g>
        <path d="M150 62h100v12H150z" fill="#d99a5b" stroke="${INK}" stroke-width="2.5"/><path d="M166 62V46M228 62V50" stroke="${INK}" stroke-width="6"/><path d="M166 46L${tip[0].toFixed(1)} ${tip[1].toFixed(1)}" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><path d="M166 46L${tip[0].toFixed(1)} ${tip[1].toFixed(1)}" stroke="${on ? '#7fe0b0' : '#d7deec'}" stroke-width="8" stroke-linecap="round"/>${hub(166, 46, 8)}
        <text class="tag" x="200" y="98" text-anchor="middle">${w.switch}</text><text class="tag" x="92" y="224" text-anchor="middle">${w.battery}</text><text class="tag" x="302" y="224" text-anchor="middle">${w.motor}</text>`);
    },
    // The same machine both ways round: electricity in and turning out, or the other way.
    motor(q, w, mode) {
      const back = mode === 'generator', on = !back || moving(q), a = q * 1.6, C = [176, 104];
      return stage(`${wires('M176 50V20H296V150H341V138M176 158V190H349V138', on ? (back ? 9 * Math.sin(a) : -q * 30) : null)}
        <path d="M66 104H176" stroke="${INK}" stroke-width="13"/><path d="M66 104H176" stroke="#c3ccdf" stroke-width="7"/><g transform="translate(${C}) scale(1.08)">${generator(a)}</g>
        <g transform="translate(66 104) scale(.86)">${TURNER.hand(a)}</g>${hub(66, 104, 9)}
        ${back ? bulb(345, 104, on ? 1 : 0) : `<g transform="translate(345 138) rotate(-90)">${cell(0, -24, 74, 48, 0.8)}</g>`}
        ${label(w.magnet, 116, 214, 168, 112)}${label(w.coil, 238, 218, 186, 146)}<text class="tag" x="52" y="36" text-anchor="middle">${w.wheel}</text><text class="tag" x="346" y="${back ? 62 : 32}" text-anchor="middle">${back ? w.lamp : w.battery}</text>`);
    },
    gears(q, w) {
      const m = 6, n1 = 9, n2 = 27, a = q * 1.6, x1 = 108, y = 100, x2 = x1 + ((n1 + n2) * m) / 2;
      return stage(`<circle cx="${x2}" cy="${y}" r="100" fill="#0c1020"/><circle cx="${x2}" cy="${y}" r="90" fill="#3c4568"/><path d="M-900 88H${x1}v24H-900z" fill="#2456b8" stroke="${INK}" stroke-width="3"/>
        ${gearwheel(x2, y, n2, m, Math.PI + Math.PI / n2 - (a * n1) / n2, 'url(#steel)')}${hub(x2, y, 12)}${gearwheel(x1, y, n1, m, a, 'url(#gold)')}${hub(x1, y, 7)}
        ${label(w.small, 82, 186, x1 - 6, y + 24)}${label(w.big, 306, 226, x2 + 20, y + 66)}`);
    },
  };

  MACHINES.ecar = {
    ...old,
    grew: 'toy',
    closeups,
    helpers: [{ id: 'battery', at: [24, -32], pic: PIC.torch }, { id: 'switch', at: [20, -64], pic: PIC.plugs, modes: ['on', 'off'] }, { id: 'motor', at: [-12, -24], pic: PIC.magnets, modes: ['motor', 'generator'] }, { id: 'gears', at: [0, 0], pic: PIC.gears }],
    first: 'battery',
    trail: ['battery', 'plug', 'turbine', 'sun'],
    rounds: { far: 'battery', cat: 'switch' },
    pose(S) {
      return { ...old.pose(S), electric: !(S.step === 3 && S.pick === 'spring'), charge: 1, on: S.step === 4, wind: 1 };
    },
    draw(S, V, spots) {
      if (S.step !== 5) return old.draw(S, V, spots);
      // Before and after, side by side
      const both = [['toy', 66, false], ['ecar', 262, true]].map(([k, x, electric]) => `<g transform="translate(${x} 205) translate(0 -15)">${old.shared.car({ ...V, wind: 0.6, electric })}</g><text x="${x + 24}" y="118" text-anchor="middle">${t(`machines.${k}.name`)}</text>`).join('');
      return room('#bfe3d0', '#e2ab6d') + both;
    },
    ride(S, V) {
      const spin = (d) => { V.x = START + d; V.wa = 0.4 + d / (15 * S0); }, way = WAY.many, ease = (k) => 1 - (1 - k) ** 1.7;
      if (S.round === 'cat') {
        const off = S.pick === 'switch', stop = off ? 128 : CAT - NOSE - START - 4, T = stop / 110;
        return { dur: T + 0.9, frame(u) { const k = Math.min(1, u / T); spin(stop * k); V.on = !off || k < 1; V.charge = 1 - 0.12 * k; V.awake = !off && k === 1; V.shake = V.awake ? Math.sin(u * 40) * 1.5 : 0; } };
      }
      if (S.pick === 'spring') return { dur: 3, frame(u) { const k = u / 3; spin(way * ease(k)); V.wind = 1 - k; V.key = 0.5 + 15 * (1 - k); } };
      return { dur: 4.4, frame(u) { const k = u / 4.4; spin(way * (k < 0.5 ? 2 * k : 2 - 2 * k)); V.charge = 1 - 0.35 * k; V.on = k < 1; } };
    },
    coast(S, V) {
      const d = FAR[S.land], T = 0.9 + d / 75;
      return { dur: T, frame(u) { const k = u / T, run = d * (k < 0.8 ? k * 1.1 : 1 - 0.12 * ((1 - k) / 0.2) ** 1.8); V.x = START + run; V.wa = 0.4 + run / (15 * S0); V.charge = 1 - k; V.on = k < 1; V.bag = k; } };
    },
  };
}
