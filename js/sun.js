// The role of the sun: it sends the push, but nothing grows from light alone. Grain also needs water,
// air and minerals. Oil and gas also needed mud, pressure, warmth and a very long time.
{
  const { stage, label, soft, arrow, swing } = CLOSE;
  const { TURNER } = MACHINES.power.shared;
  const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const frac = (x) => ((x % 1) + 1) % 1, mix = (a, b, u) => a + (b - a) * u;
  const put = (inner, x, y, k = 1, r = 0) => `<g transform="translate(${(+x).toFixed(1)} ${(+y).toFixed(1)}) rotate(${r.toFixed(1)}) scale(${k})">${inner}</g>`;
  const EARTH = '#8a5a34', SEA = '#2f8fe0', GREEN = [60, 170, 80], PALE = [226, 200, 84];
  const blend = (a, b, u) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], u))).join(' ')})`;

  // Small things that travel, all drawn around (0, 0)
  const drop = `<path d="M0 -9q8 10 8 14a8 8 0 0 1-16 0q0-4 8-14z" fill="#5db8ff" stroke="${INK}" stroke-width="2"/>`;
  const puff = `<circle cx="-6" r="4.5" fill="#fff" stroke="${INK}" stroke-width="1.8"/><circle cx="6" r="4.5" fill="#fff" stroke="${INK}" stroke-width="1.8"/><circle r="5.5" fill="#8a93ad" stroke="${INK}" stroke-width="1.8"/>`;
  const sugar = `<rect x="-7" y="-7" width="14" height="14" rx="2.5" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M-3 -2h6M-3 2h4" stroke="#ffc83a" stroke-width="2"/>`;
  const grain = (i) => `<rect x="-5" y="-5" width="10" height="10" rx="2" transform="rotate(45)" fill="${['#ff8a5c', '#c77dff', '#ffe066'][i % 3]}" stroke="${INK}" stroke-width="1.8"/>`;
  const sunny = (r) => `<circle r="${r}" fill="#ffc83a" stroke="${INK}" stroke-width="3"/>${times(8, (i) => `<path d="M0 ${-r - 6}v${-r * 0.35}" transform="rotate(${i * 45})" stroke="#ffc83a" stroke-width="5" stroke-linecap="round"/>`)}`;
  const moon = (r) => `<circle r="${r}" fill="#f1ecd8" stroke="${INK}" stroke-width="3"/><g fill="#cfc9b2"><circle cx="${-r * 0.35}" cy="${-r * 0.2}" r="${r * 0.2}"/><circle cx="${r * 0.3}" cy="${r * 0.3}" r="${r * 0.26}"/><circle cx="${r * 0.3}" cy="${-r * 0.42}" r="${r * 0.13}"/></g>`;
  /** n things on the way from A to B */
  const flow = (q, A, B, n, what, speed = 0.12) => times(n, (i) => { const u = frac(q * speed + i / n); return `<g opacity="${Math.min(1, 6 * u, 6 * (1 - u)).toFixed(2)}">${put(typeof what === 'function' ? what(i) : what, mix(A[0], B[0], u), mix(A[1], B[1], u))}</g>`; });
  const rays = (q, A, B, n) => times(n, (i) => { const o = (i - (n - 1) / 2) * 22; return `<path d="M${A[0] + o} ${A[1] + Math.abs(o) * 0.1}L${B[0] + o} ${B[1]}" stroke="#ffe066" stroke-width="5" stroke-linecap="round" stroke-dasharray="14 12" stroke-dashoffset="${(-q * 30).toFixed(1)}"/>`; });
  const tiny = (i) => (i % 3 ? `<ellipse rx="7" ry="4.5" fill="${i % 2 ? '#7fe0b0' : '#4fc46a'}" stroke="${INK}" stroke-width="1.8"/><circle cx="2" r="1.5" fill="${INK}"/>` : `<path d="M4 -3q6-1 8-7M4 -3q7 2 10-2M-7 0l-6-3M-7 0l-6 3" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/><ellipse rx="8" ry="4.5" fill="#ff9a7d" stroke="${INK}" stroke-width="1.8"/><path d="M-3 -4v8M1 -4v8" stroke="${INK}" stroke-width="1.2"/><circle cx="5" cy="-1" r="1.5" fill="${INK}"/>`);

  /** A stalk of grain. droop 0..1 hangs its head, pale 0..1 turns it yellow, k is its size. */
  function stalk(x, y, k, droop = 0, pale = 0) {
    const c = blend(GREEN, PALE, pale), X = 26 * droop, Y = -64 + 16 * droop;
    const leaf = (s, h) => `<path d="M0 ${h}Q${s * 14} ${h - 20 + 14 * droop} ${s * 27} ${(h - 14 + 34 * droop).toFixed(1)}Q${s * 14} ${h - 8 + 16 * droop} 0 ${h}z" fill="${c}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
    const ear = times(4, (i) => `<g fill="#ffc83a" stroke="${INK}" stroke-width="1.8"><ellipse cx="-5" cy="${-3 - i * 8}" rx="4" ry="6.5" transform="rotate(-24 -5 ${-3 - i * 8})"/><ellipse cx="5" cy="${-3 - i * 8}" rx="4" ry="6.5" transform="rotate(24 5 ${-3 - i * 8})"/></g>`) + `<ellipse cy="-34" rx="4" ry="6.5" fill="#ffc83a" stroke="${INK}" stroke-width="1.8"/>`;
    return put(`<path d="M0 0Q0 -40 ${X.toFixed(1)} ${Y.toFixed(1)}" fill="none" stroke="${INK}" stroke-width="6"/><path d="M0 0Q0 -40 ${X.toFixed(1)} ${Y.toFixed(1)}" fill="none" stroke="${c}" stroke-width="3"/>${leaf(1, -12)}${leaf(-1, -22)}${put(ear, X, Y, 0.9, 115 * droop)}`, x, y, k);
  }
  const roots = (x, y, k = 1) => put(`<path d="M0 0V26M0 6Q-10 12 -14 24M0 6Q10 12 14 24M0 14Q-5 22 -5 32M0 14Q6 22 6 32" fill="none" stroke="#f0dcb0" stroke-width="2.5" stroke-linecap="round"/>`, x, y, k);
  const cloud = (x, y, k, color = '#fff') => put(`<path d="M-44 14q-4-18 14-20q8-20 28-12q22-8 26 12q18 2 14 20z" fill="${color}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`, x, y, k);
  const rain = (q, x, y, w, h, n) => times(n, (i) => { const u = frac(q * 0.9 + i * 0.37); return `<path d="M${(x + (w * i) / (n - 1)).toFixed(1)} ${(y + h * u).toFixed(1)}v9" stroke="${SEA}" stroke-width="3.5" stroke-linecap="round"/>`; });

  const closeups = {
    // The leaf as a kitchen: light, water and air in, sugar out
    light(q, w) {
      return stage(`${put(sunny(24), 74, 34)}${rays(q, [112, 58], [168, 100], 3)}
        <path d="M96 186Q120 156 150 142" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M96 186Q120 156 150 142" fill="none" stroke="#4fc46a" stroke-width="9" stroke-linecap="round"/>
        <path d="M144 146Q150 74 236 72Q292 74 316 96Q286 156 226 162Q172 166 144 146z" fill="#4fc46a" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M148 144Q220 118 304 98M190 130L196 96M226 120L238 86M206 126L226 152M246 114L268 134" fill="none" stroke="#2c8a45" stroke-width="3.5" stroke-linecap="round"/>
        ${flow(q, [100, 182], [176, 134], 3, drop)}${flow(q, [380, 62], [272, 96], 3, puff)}${flow(q, [232, 128], [286, 204], 3, sugar)}
        ${label(w.light, 160, 20, 140, 66)}${label(w.water, 58, 160, 104, 176)}${label(w.air, 338, 38, 340, 72)}${label(w.sugar, 340, 180, 282, 186)}<text class="tag" x="206" y="116" text-anchor="middle">${w.leaf}</text>`);
    },
    // Water climbs from the roots to the leaves and takes the minerals along
    water(q, w) {
      return stage(`<path d="M-900 160H1300V1500H-900z" fill="${EARTH}" stroke="${INK}" stroke-width="3.5"/>
        <path d="M200 150Q150 170 118 214M200 150Q250 170 282 214M200 150Q190 186 176 230M200 150Q212 186 226 230" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M200 150Q150 170 118 214M200 150Q250 170 282 214M200 150Q190 186 176 230M200 150Q212 186 226 230" fill="none" stroke="#f0dcb0" stroke-width="8" stroke-linecap="round"/>
        <path d="M200 74Q130 70 96 26Q176 6 200 74zM200 62Q270 58 304 14Q224 -6 200 62z" fill="#4fc46a" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><rect x="180" y="40" width="40" height="124" rx="16" fill="#cdf0c8" stroke="${INK}" stroke-width="4"/>
        ${flow(q, [200, 158], [200, 48], 4, drop, 0.14)}${flow(q, [126, 208], [190, 160], 2, drop, 0.14)}${flow(q, [274, 208], [210, 160], 2, drop, 0.14)}${flow(q, [186, 56], [120, 30], 2, drop, 0.14)}${flow(q, [214, 48], [280, 18], 2, drop, 0.14)}
        ${arrow(246, 140, -Math.PI / 2, 44)}${label(w.leaf, 60, 70, 122, 44)}${label(w.stem, 110, 122, 182, 112)}${label(w.root, 336, 190, 264, 192)}`);
    },
    // Under the magnifying glass: the leaf breathes through tiny holes
    air(q, w) {
      const o = 4 + 9 * swing(q * 0.8);
      const hole = (x, y, k, r) => put(`<ellipse rx="25" ry="${(9 + o).toFixed(1)}" fill="#2c8a45" stroke="${INK}" stroke-width="3"/><ellipse rx="17" ry="${o.toFixed(1)}" fill="#0f3a1e" stroke="${INK}" stroke-width="2.5"/>`, x, y, k, r);
      return stage(`<circle cx="176" cy="116" r="92" fill="#6fd07f" stroke="${INK}" stroke-width="9"/><circle cx="176" cy="116" r="92" fill="none" stroke="#d7deec" stroke-width="4"/><path d="M104 88Q140 70 174 88T250 82M96 146Q140 128 176 148T256 140" fill="none" stroke="#4fb062" stroke-width="3"/>
        ${hole(136, 72, 0.8, -12)}${hole(182, 116, 1.4, 6)}${hole(130, 162, 0.8, 14)}${hole(226, 168, 0.7, -8)}${flow(q, [366, 48], [186, 116], 5, puff, 0.1)}
        ${label(w.gas, 330, 26, 330, 58)}${label(w.hole, 330, 140, 214, 124)}${soft(w.note, 330, 156)}`);
    },
    // Roots drink water with dissolved minerals
    soil(q, w) {
      const R = [[60, 90], [110, 200], [310, 196], [346, 96]];
      return stage(`<rect x="-900" y="42" width="2200" height="1500" fill="${EARTH}" stroke="${INK}" stroke-width="3.5"/>${times(26, (i) => `<ellipse cx="${(i * 67) % 400}" cy="${62 + ((i * 41) % 170)}" rx="${7 + (i % 3) * 3}" ry="${5 + (i % 2) * 3}" fill="${i % 4 ? '#a97648' : '#b9bfd0'}" stroke="#5a3d26" stroke-width="2"/>`)}
        <path d="M200 10V120M200 66Q140 70 100 100M200 84Q250 84 306 112M200 120Q170 150 140 186M200 120Q236 150 272 182" fill="none" stroke="${INK}" stroke-width="19" stroke-linecap="round"/><path d="M200 10V120M200 66Q140 70 100 100M200 84Q250 84 306 112M200 120Q170 150 140 186M200 120Q236 150 272 182" fill="none" stroke="#f0dcb0" stroke-width="13" stroke-linecap="round"/>
        ${flow(q, R[0], [116, 92], 2, grain)}${flow(q, R[1], [148, 176], 2, grain)}${flow(q, R[2], [262, 172], 2, grain)}${flow(q, R[3], [294, 106], 2, grain)}${flow(q, [200, 116], [200, 20], 4, (i) => (i % 2 ? drop : grain(i)))}${flow(q, [60, 150], [128, 184], 2, drop)}${flow(q, [360, 150], [286, 180], 2, drop)}
        ${label(w.root, 110, 24, 192, 54)}<text class="tag" x="334" y="78" text-anchor="middle">${w.minerals}</text><text class="tag" x="200" y="222" text-anchor="middle">${w.from}</text>`);
    },
    // Three pictures of one very long story
    oil(q, w, mode) {
      const u = frac(q * 0.09);
      if (mode === 'deep') {
        const band = (y, c) => `<path d="M-900 ${y + 40}H40Q200 ${y - 40} 360 ${y + 40}H1300V1500H-900z" fill="${c}" stroke="${INK}" stroke-width="3"/>`;
        return stage(`<rect x="-900" y="-900" width="2200" height="930" fill="#2f8fe0"/>${`<path d="M-900 22H1300V1500H-900z" fill="#d9b27c" stroke="${INK}" stroke-width="3"/>`}${band(56, '#7b86a8')}${band(92, '#c99a62')}<path d="M116 106Q200 66 284 106Q200 92 116 106z" fill="#ffe9a6" stroke="${INK}" stroke-width="2.5"/><path d="M84 122Q100 112 116 106Q200 92 284 106Q300 112 316 122Q200 104 84 122z" fill="#2a2036" stroke="${INK}" stroke-width="2.5"/><path d="M-900 196H1300V1500H-900z" fill="#c2452a" stroke="${INK}" stroke-width="3"/>
          ${times(3, (i) => arrow(60 + i * 140, 26 + 5 * swing(q * 2), Math.PI / 2, 26))}${times(3, (i) => { const v = frac(q * 0.3 + i / 3); return `<path d="M${100 + i * 100} ${(190 - 24 * v).toFixed(1)}q-6-6 0-12t0-12" fill="none" stroke="#ffb347" stroke-width="5" stroke-linecap="round" opacity="${Math.sin(Math.PI * v).toFixed(2)}"/>`; })}
          <text class="tag" x="200" y="12" text-anchor="middle">${w.press}</text>${label(w.lid, 68, 78, 92, 88)}${label(w.gas, 334, 76, 226, 96)}${label(w.oil, 344, 146, 272, 112)}<text class="tag" x="200" y="222" text-anchor="middle">${w.warm}</text>`);
      }
      const mud = mode === 'mud', bed = mud ? 176 - 46 * u : 186;
      return stage(`<rect x="-900" y="${mud ? -900 : 44}" width="2200" height="2400" fill="#2f7fc4"/>${mud ? '' : `${put(sunny(20), 66, 14)}${rays(q, [96, 34], [150, 120], 4)}<path d="M-900 44H1300" stroke="#cdeaf7" stroke-width="4"/>`}
        ${times(mud ? 9 : 15, (i) => { const x = 24 + ((i * 83) % 360), y = mud ? mix(4, bed, frac(q * 0.12 + i * 0.29)) : 66 + ((i * 47) % 104) + 5 * Math.sin(q + i); return put(tiny(i), x + 5 * Math.sin(q * 0.8 + i * 2), y, 1.15, mud ? i * 40 : 0); })}
        ${mud ? times(12, (i) => { const v = frac(q * 0.16 + i * 0.23); return `<circle cx="${(12 + i * 33 + 8 * v).toFixed(1)}" cy="${mix(-14, bed, v).toFixed(1)}" r="2.6" fill="#d9b27c"/>`; }) : ''}
        <path d="M-900 ${bed.toFixed(1)}H1300V1500H-900z" fill="#b58a55" stroke="${INK}" stroke-width="3"/>${mud ? `<path d="M-900 ${(bed + 22).toFixed(1)}H1300V1500H-900z" fill="#94683c"/>` : ''}<path d="M-900 200H1300V1500H-900z" fill="#6b4a2c" stroke="${INK}" stroke-width="2.5"/>${times(12, (i) => put(tiny(i), 18 + i * 34, 194, 0.8, i * 50))}
        ${mud ? `${label(w.mud, 320, 56, 300, bed + 8)}${label(w.rest, 110, 226, 120, 198)}` : `<text class="tag" x="284" y="28" text-anchor="middle">${w.light}</text>${label(w.tiny, 316, 178, 330, 128)}`}`);
    },
    // Where a push comes from without our sun
    moon(q, w, mode) {
      if (mode === 'atom') return stage(`${times(9, (i) => `<circle cx="${16 + ((i * 97) % 372)}" cy="${6 + ((i * 53) % 90)}" r="${(1.5 + 1.5 * swing(q * 2 + i)).toFixed(1)}" fill="#fff"/>`)}
        ${put(`<path d="M0 -34L9 -10L34 0L9 10L0 34L-9 10L-34 0L-9 -10z" fill="#ffe066" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`, 84, 62, 1 + 0.12 * swing(q * 2))}${times(4, (i) => { const u = frac(q * 0.1 + i / 4); return `<circle cx="${mix(118, 240, u).toFixed(1)}" cy="${mix(72, 124, u).toFixed(1)}" r="4" fill="#7fe0b0" stroke="${INK}" stroke-width="1.5"/>`; })}
        <path d="M206 190L222 132L276 104L340 122L362 190z" fill="#8a93ad" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>${[[244, 150], [288, 132], [322, 164], [270, 174]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#12a564" stroke="${INK}" stroke-width="2.5"/>`).join('')}
        ${label(w.star, 90, 126, 86, 92)}${label(w.uran, 284, 216, 270, 184)}`);
      if (mode === 'earth') return stage(`<path d="M-900 88H1300V1500H-900z" fill="${EARTH}" stroke="${INK}" stroke-width="3.5"/><path d="M-900 176H1300V1500H-900z" fill="#ff5a36" stroke="${INK}" stroke-width="3.5"/>${times(6, (i) => `<circle cx="${30 + i * 68}" cy="${196 + (i % 2) * 16}" r="${(6 + 3 * swing(q * 2 + i)).toFixed(1)}" fill="#ffb347"/>`)}
        <path d="M112 60V164H260V88" fill="none" stroke="${INK}" stroke-width="24" stroke-linejoin="round"/><path d="M112 60V164H186" fill="none" stroke="#5db8ff" stroke-width="16" stroke-linejoin="round"/><path d="M186 164H260V80" fill="none" stroke="#e8eef8" stroke-width="16" stroke-linejoin="round"/>
        ${flow(q, [112, 64], [112, 156], 3, drop, 0.2)}${flow(q, [260, 158], [260, 74], 4, '<circle r="6" fill="#fff" opacity=".9"/>', 0.24)}${put(TURNER.steam(q * 2), 260, 44, 0.5)}
        ${label(w.down, 66, 34, 106, 74)}${label(w.up, 346, 110, 268, 116)}<text class="tag" x="200" y="222" text-anchor="middle">${w.hot}</text>`);
      const h = swing(q * 0.8), y = 150 - 44 * h;
      return stage(`${put(moon(26), 92, 32)}<path d="M-900 ${y.toFixed(1)}H1300V1500H-900z" fill="#2f8fe0"/><path d="M-900 ${y.toFixed(1)}H1300" stroke="#cdeaf7" stroke-width="4"/><path d="M-900 202H1300V1500H-900z" fill="#d9b27c" stroke="${INK}" stroke-width="3"/>
        <path d="M250 202V70H270V122H330V70H350V202" fill="#8a93ad" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="300" cy="164" r="33" fill="#0f2149" stroke="${INK}" stroke-width="4"/>${put(TURNER.water(3 * Math.sin(q * 0.8)), 300, 164, 0.48)}
        ${arrow(150, h > 0.5 ? 150 : 96, (Math.sin(q * 0.8) > 0 ? -1 : 1) * Math.PI / 2, 34)}${label(w.moon, 176, 22, 118, 30, 'start')}<text class="tag" x="96" y="190" text-anchor="middle">${w.sea}</text>${label(w.wheel, 340, 40, 308, 150)}`);
    },
  };

  // A field with its roots, and a sea with very old layers below it
  function scene(S, V, spots) {
    return `<rect x="-900" y="-900" width="2200" height="1200" fill="#8fd3f4"/>${put(sunny(22), 340, 30)}${put(moon(13), 30, 14, 0.9)}${cloud(128, 32, 0.8)}${rain(V.q, 102, 50, 52, 26, 5)}
      <g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"><path d="M206 62h34q9 0 9-8t-8-8M214 74h46q9 0 9 8t-8 8M200 86h26"/></g>
      <path d="M-900 146H248Q258 200 300 206H1300V1500H-900z" fill="${EARTH}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-900 146H248" stroke="#4fb062" stroke-width="7"/>
      <path d="M249 156H1300V206H300Q262 200 249 156z" fill="${SEA}"/><path d="M249 156H1300" stroke="#cdeaf7" stroke-width="3.5"/>${[[290, 176], [326, 188], [362, 172], [386, 192]].map(([x, y], i) => put(tiny(i), x, y, 0.7)).join('')}
      <path d="M288 226Q340 208 400 226Q340 236 288 226z" fill="#2a2036" stroke="${INK}" stroke-width="2.5"/>${times(7, (i) => `<circle cx="${20 + i * 34}" cy="${176 + (i % 3) * 18}" r="3.5" fill="${['#ff8a5c', '#c77dff', '#ffe066'][i % 3]}"/>`)}
      ${[26, 62, 98, 134, 170, 206].map((x, i) => roots(x, 148, 0.9) + stalk(x, 146, 0.8 + (i % 2) * 0.08)).join('')}${spots || ''}`;
  }

  /** Two fields that miss something. ride() shows what the choice changes. */
  function field(S, V) {
    const dry = S.round === 'dry', wet = V.wet, ground = dry ? blend([201, 154, 98], [122, 78, 44], wet) : V.food ? '#5a3d26' : '#b98a5a';
    return `<rect x="-900" y="-900" width="2200" height="1200" fill="#8fd3f4"/>${put(sunny(22 + 12 * V.hot), 334, 34)}${V.cloud ? cloud(170, 14, 1.5, '#d7deec') + rain(V.q, 112, 40, 118, 104, 9) : ''}
      <path d="M-900 172H1300V1500H-900z" fill="${ground}" stroke="${INK}" stroke-width="3"/>${dry && wet < 0.6 ? `<path d="M30 174l10 16l-6 14M120 174l-8 18l10 12M214 174l8 14l-6 18M320 174l-6 16l8 12" fill="none" stroke="${INK}" stroke-width="2.5" opacity="${(1 - wet).toFixed(2)}"/>` : ''}
      ${V.puddle ? `<g fill="${SEA}" stroke="${INK}" stroke-width="2.5">${[60, 190, 320].map((x) => `<ellipse cx="${x}" cy="182" rx="${(38 * V.puddle).toFixed(1)}" ry="${(7 * V.puddle).toFixed(1)}"/>`).join('')}</g>` : ''}
      ${V.food ? times(16, (i) => put(grain(i), 16 + i * 25, mix(120, 186 + (i % 3) * 14, Math.min(1, V.food * 1.6)), 0.8)) : ''}${[40, 90, 140, 190, 240, 290, 340].map((x, i) => stalk(x, 174, V.size * (1 + (i % 2) * 0.08), V.droop, V.pale)).join('')}`;
  }
  /** A sea floor over a very long time */
  function past(S, V) {
    const mud = S.pick === 'mud', u = V.age, y = 178 - (mud ? 62 * u : 0);
    return `<rect x="-900" y="-900" width="2200" height="2400" fill="#2f7fc4"/><path d="M-900 6H1300" stroke="#cdeaf7" stroke-width="4"/>${times(8, (i) => put(tiny(i), 30 + i * 48 + 6 * Math.sin(V.q + i), 30 + ((i * 29) % 46), 1))}
      <path d="M-900 ${y.toFixed(1)}H1300V1500H-900z" fill="#d9b27c" stroke="${INK}" stroke-width="3"/>${mud && u > 0.3 ? `<path d="M-900 ${(y + 22).toFixed(1)}H1300V1500H-900z" fill="#b58a55"/>` : ''}${mud && u > 0.6 ? `<path d="M-900 ${(y + 40).toFixed(1)}H1300V1500H-900z" fill="#7b86a8"/>` : ''}<path d="M-900 190H1300V1500H-900z" fill="#6b4a2c" stroke="${INK}" stroke-width="3"/>
      ${mud && u > 0.7 ? `<ellipse cx="200" cy="192" rx="${(330 * (u - 0.7) * 1.8).toFixed(1)}" ry="13" fill="#2a2036" stroke="${INK}" stroke-width="3"/>` : ''}${times(13, (i) => { const left = mud ? 1 - Math.max(0, (u - 0.6) / 0.4) : 1 - Math.min(1, u * 1.3); return `<g opacity="${left.toFixed(2)}">${put(tiny(i), 14 + i * 31, 184 - (mud ? 0 : (i % 3) * 10 * u), 0.95, i * 47)}</g>`; })}
      ${mud ? '' : times(3, (i) => (u > 0 && u < 1 ? put(`<path d="M-16 0q14-15 30 0q-16 15-30 0zM-14 0l-12-8v16z" fill="#ff8a5c" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="7" cy="-2" r="2" fill="${INK}"/>`, mix(-40, 440, frac(u * 1.4 + i / 3)), 160 - i * 14, 1.2) : ''))}
      ${put(`<circle r="22" fill="#fff" stroke="${INK}" stroke-width="3.5"/><path d="M0 0V-14" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" transform="rotate(${(u * 2160).toFixed(0)})"/><path d="M0 0V-10" stroke="#ff5a36" stroke-width="4.5" stroke-linecap="round" transform="rotate(${(u * 360).toFixed(0)})"/>`, 360, 34)}`;
  }

  // How much of the light ends up in the grain. Only shown as bars, never as numbers, and the
  // golden part is drawn larger than it really is, so that it can be seen.
  const PART = { lush: 0.09, dry: 0.03, poor: 0.045 }, LOOK = { lush: [0, 0], dry: [0.8, 0.35], poor: [0.1, 0.85] };
  function race(S, V) {
    return `<rect x="-900" y="-900" width="2200" height="2400" fill="#fff4d6"/>${['lush', 'dry', 'poor'].map((k, i) => {
      const y = 28 + i * 70, part = S.land === k && V.go > 0 ? V.go : S.rolled.includes(k) ? 1 : 0, W = 226 * part, cut = 148 + 226 * PART[k] * part;
      return `${put(sunny(11), 26, y - 2)}${[60, 80, 100].map((x) => stalk(x, y + 26, k === 'poor' ? 0.46 : 0.6, ...LOOK[k])).join('')}<text x="146" y="${y - 15}">${t(`machines.sun.friction.flags.${k}`)}</text><rect x="146" y="${y - 9}" width="230" height="20" rx="10" fill="#fff" stroke="${INK}" stroke-width="2.5"/>${part ? `<path d="M${cut.toFixed(1)} ${y - 6.5}H${(148 + W).toFixed(1)}v15H${cut.toFixed(1)}z" fill="#ff8a5c"/><path d="M148 ${y - 6.5}H${cut.toFixed(1)}v15H148z" fill="#ffc83a"/><path d="M${cut.toFixed(1)} ${y - 7.5}v17" stroke="${INK}" stroke-width="2"/>` : ''}`;
    }).join('')}`;
  }
  /** Two recipes: what it took besides the sun */
  function board() {
    const b = (k) => t(`machines.sun.board.${k}`), X = [40, 120, 200, 280], plus = (x, y) => `<path d="M${x - 7} ${y}h14M${x} ${y - 7}v14" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
    const layers = `<path d="M-20 -14H20V-4H-20z" fill="#d9b27c" stroke="${INK}" stroke-width="2.5"/><path d="M-20 -4H20V6H-20z" fill="#b58a55" stroke="${INK}" stroke-width="2.5"/><path d="M-20 6H20V16H-20z" fill="#7b86a8" stroke="${INK}" stroke-width="2.5"/>`;
    const clock = `<circle r="17" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M0 0V-11M0 0L8 5" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
    const line = (y, pics, words, end, name) => `<rect x="4" y="${y - 32}" width="392" height="84" rx="14" fill="#cdeaf7"/>${pics.map((p, i) => `${put(p, X[i], y)}<text x="${X[i]}" y="${y + 40}" text-anchor="middle">${b(words[i])}</text>${i < 3 ? plus(X[i] + 40, y) : ''}`).join('')}<path d="M306 ${y}h20m-7 -7l7 7l-7 7" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>${put(end, 360, y)}<text x="360" y="${y + 40}" text-anchor="middle">${b(name)}</text>`;
    return `<rect x="-900" y="-900" width="2200" height="2400" fill="#fff4d6"/>${line(48, [sunny(13), put(drop, 0, 0, 1.9), put(puff, 0, 0, 1.6), put(grain(0), -9, 4, 1.3) + put(grain(1), 9, 4, 1.3) + put(grain(2), 0, -9, 1.3)], ['sun', 'water', 'air', 'soil'], stalk(0, 22, 0.52), 'grain')}${line(162, [sunny(13), put(tiny(1), -9, -7, 1.3) + put(tiny(3), 10, 4, 1.3) + put(tiny(2), -8, 13, 1.3), layers, clock], ['sun', 'sea', 'mud', 'time'], '<path d="M0 -20q18 22 18 28a18 14 0 0 1-36 0q0-6 18-28z" fill="#2a2036" stroke="#1b2140" stroke-width="3"/><path d="M-9 8q1 6 7 7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>', 'oil')}`;
  }

  const pic = {
    hand: `${put(sunny(15), 92, 24)}<rect x="8" y="6" width="50" height="68" fill="#cdeaf7" stroke="${INK}" stroke-width="3"/><path d="M33 6v68M8 40h50" stroke="${INK}" stroke-width="3"/><path d="M44 74V56q0-8 8-8h26q6 0 6 5t-6 5H66v16z" fill="${SKIN}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
    celery: `<path d="M56 60Q52 34 40 14M62 60Q64 34 76 12" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M56 60Q52 34 40 14M62 60Q64 34 76 12" fill="none" stroke="#9fe08c" stroke-width="6" stroke-linecap="round"/><g fill="#4fc46a" stroke="${INK}" stroke-width="2.5"><circle cx="36" cy="13" r="9"/><circle cx="80" cy="12" r="9"/></g><path d="M38 34h44l-4 40H42z" fill="#fff" fill-opacity=".5" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M40 48h40l-3 25H43z" fill="#ff5a36" fill-opacity=".75"/>`,
    breath: `<path d="M8 74V34Q8 8 34 8q22 0 23 20l7 12-7 3v12q0 6-8 6h-7v13" fill="${SKIN}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="42" cy="28" r="2.5" fill="${INK}"/>${put(puff, 78, 46)}${put(puff, 102, 36)}${put(puff, 100, 60)}`,
    salt: `<path d="M34 28h52l-5 46H39z" fill="#cdeaf7" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M37 42h46l-4 31H41z" fill="#8fd3f4"/><path d="M96 6L62 50" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><g fill="#fff" stroke="${INK}" stroke-width="1.5">${[[50, 14], [58, 20], [46, 24], [52, 52], [66, 60], [58, 66]].map(([x, y]) => `<rect x="${x}" y="${y}" width="5" height="5"/>`).join('')}</g>`,
    covers: `${['#ff5a36', '#ffc83a', '#2456b8', '#12a564'].map((c, i) => `<rect x="${14 + i * 2}" y="${14 + i * 14}" width="${92 - i * 4}" height="15" rx="7" fill="${c}" stroke="${INK}" stroke-width="3"/>`).join('')}`,
    moon: `<rect x="2" y="2" width="116" height="76" rx="8" fill="#17306b"/>${put(moon(17), 84, 26)}<path d="M2 56q14-12 29 0t29 0t29 0t29 0v14q0 8-8 8H10q-8 0-8-8z" fill="${SEA}" stroke="#cdeaf7" stroke-width="3"/>`,
  };

  MACHINES.sun = {
    closeups,
    rubs: false, // its losses are not friction, so this story does not lead to the friction experiment
    helpers: [
      { id: 'light', at: [340, 30], pic: pic.hand }, { id: 'water', at: [128, 32], pic: pic.celery }, { id: 'air', at: [236, 68], pic: pic.breath }, { id: 'soil', at: [116, 190], pic: pic.salt },
      { id: 'oil', curious: true, at: [340, 214], pic: pic.covers, modes: ['sea', 'mud', 'deep'], also: ['engine/diesel'] }, { id: 'moon', curious: true, at: [30, 14], pic: pic.moon, modes: ['tide', 'earth', 'atom'], also: ['power/atom'] },
    ],
    first: 'corn',
    trail: ['corn', 'leaf', 'light', 'sun'],
    rounds: { dry: 'rain', poor: 'food', old: 'mud' },
    grounds: ['lush', 'dry', 'poor'],
    pose(S) {
      const poor = S.round === 'poor';
      return { s: 1, q: 0.4, go: 0, hot: 0, cloud: false, wet: poor ? 1 : 0, food: 0, puddle: 0, age: 0, size: poor ? 0.62 : 1, droop: S.step === 3 && !poor ? 0.8 : 0, pale: poor ? 0.8 : 0.1 };
    },
    draw(S, V, spots) { return S.step === 5 ? board() : S.step === 4 ? race(S, V) : S.step === 3 ? (S.round === 'old' ? past(S, V) : field(S, V)) : scene(S, V, spots); },
    ride(S, V) {
      if (S.round === 'old') return { dur: 4, frame(u) { V.q = 0.4 + u; V.age = u / 4; } };
      const { round, pick } = S;
      return { dur: 3, frame(u) {
        const k = u / 3, late = Math.max(0, (k - 0.35) / 0.65);
        V.q = 0.4 + u;
        if (pick === 'rain') V.cloud = true;
        if (round === 'dry') { if (pick === 'rain') { V.wet = Math.min(1, k * 2); V.droop = 0.8 * (1 - late); } else { V.hot = k; V.droop = 0.8 + 0.2 * k; V.pale = 0.1 + 0.6 * k; } } else if (pick === 'food') { V.food = k; V.pale = 0.8 * (1 - late); V.size = 0.62 + 0.4 * late; } else V.puddle = k;
      } };
    },
    coast(S, V) { return { dur: 2, frame(u) { V.go = u / 2; } }; },
  };
}
