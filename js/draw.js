// Drawing parts that the machines share. Everything returns SVG as text. No words in here except
// the ones passed in, so that pictures work in every language.
const MACHINES = {};
const INK = '#1b2140', SKIN = '#e8a77c';
const box = (inner) => `<svg viewBox="0 0 60 60" aria-hidden="true">${inner}</svg>`;

function gear(x, y, r, n, col) {
  let s = '';
  for (let i = 0; i < n; i++) s += `<rect x="${x - 3}" y="${y - r - 5}" width="6" height="9" transform="rotate(${(i * 360) / n} ${x} ${y})" fill="${col}" stroke="${INK}" stroke-width="2"/>`;
  return `<g>${s}<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="${INK}" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="${r * 0.25}" fill="${INK}"/></g>`;
}

/** Middle joint of a two-part limb from H to P (parts a and b long). side 1 or -1: which way it bends. */
function joint(H, P, a, b, side) {
  const dx = P[0] - H[0], dy = P[1] - H[1], d = Math.min(Math.hypot(dx, dy), a + b - 0.1);
  const q = Math.atan2(dy, dx) - side * Math.acos((a * a + d * d - b * b) / (2 * a * d));
  return [H[0] + a * Math.cos(q), H[1] + a * Math.sin(q)];
}

/** Sky, sun, far hills and the ground. gy(x) gives the height of the ground. */
function landscape(col, gy = () => 205) {
  return `<rect x="-900" y="-900" width="2200" height="1200" fill="#8fd3f4"/><circle cx="345" cy="42" r="24" fill="#ffc83a"/><path d="M40 52q4-16 20-12q10-16 26-3q18-3 18 15z" fill="#fff"/><path d="M-900 205V170Q-700 120-500 165T-100 160Q40 110 170 165T430 150Q600 120 800 165T1300 160V1500H-900z" fill="#a9dcb0"/>
  <path d="M-900 ${gy(-900)}L1300 ${gy(1300)}V1500H-900z" fill="${col}"/><path d="M-900 ${gy(-900)}L1300 ${gy(1300)}" stroke="${INK}" stroke-width="3"/>`;
}

const flag = (x, label, row = 0) => `<path d="M${x} 205V${101 - row * 20}" stroke="${INK}" stroke-width="2.5"/><path d="M${x} ${101 - row * 20}h26l-7 7l7 7h-26z" fill="#ff5a36" stroke="${INK}" stroke-width="2"/><text x="${x}" y="${94 - row * 20}" text-anchor="middle">${label}</text>`;

/** Friction, the little thief. bag 0..1: how much warmth she has collected. */
const thief = (x, y, bag) => `<g transform="translate(${x} ${y})"><ellipse cx="${-14 - bag * 5}" cy="${-8 - bag * 8}" rx="${5 + bag * 10}" ry="${6 + bag * 11}" fill="#ff8a5c" stroke="${INK}" stroke-width="2"/><path d="M-10 0q-2-28 11-28t11 28z" fill="#6b4fa3" stroke="${INK}" stroke-width="2"/><path d="M-6 -19h15" stroke="${INK}" stroke-width="7"/><circle cx="-1" cy="-19" r="2" fill="#fff"/><circle cx="6" cy="-19" r="2" fill="#fff"/><path d="M-1 -10q4 3 7 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g>`;

/** How much strength the last bite still gives: a small picture of the food and a bar. */
const stock = (food, x, y, left) => `<g transform="translate(${x} ${y})"><rect x="-26" y="-7" width="52" height="13" rx="6.5" fill="#fff" stroke="${INK}" stroke-width="2.5"/><rect x="-23" y="-4" width="${46 * left}" height="7" rx="3.5" fill="#12a564"/><g transform="translate(-50 -13) scale(.42)">${TRAIL[food]}</g></g>`;

const head = (x, y) => `<circle cx="${x}" cy="${y}" r="16" fill="${SKIN}"/><circle cx="${x + 9}" cy="${y + 4}" r="2" fill="${INK}"/><path d="M${x + 5} ${y + 11}q5 3 8 -1" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`;

// Small pictures: the everyday twins of the helpers (120 x 80) and the way back to the sun (60 x 60).
const PIC = {
  knob: `<rect x="8" y="6" width="54" height="68" fill="#d99a5b" stroke="${INK}" stroke-width="3"/><path d="M62 40h22" stroke="#8a93ad" stroke-width="9"/><circle cx="98" cy="40" r="18" fill="#ffc83a" stroke="${INK}" stroke-width="3"/>`,
  rope: `<path d="M22 30Q60 84 98 30" fill="none" stroke="${INK}" stroke-width="8"/><path d="M22 30Q60 84 98 30" fill="none" stroke="#ffc83a" stroke-width="4"/><g stroke="${INK}" stroke-width="3"><rect x="14" y="8" width="15" height="28" rx="6" fill="#ff5a36"/><rect x="91" y="8" width="15" height="28" rx="6" fill="#2456b8"/></g>`,
  gears: gear(42, 42, 24, 10, '#ff5a36') + gear(87, 38, 15, 7, '#ffc83a'),
  pencils: `<rect x="22" y="26" width="78" height="24" rx="3" fill="#2456b8" stroke="${INK}" stroke-width="3"/><path d="M28 43h68" stroke="#fff" stroke-width="4"/><g fill="#ffc83a" stroke="${INK}" stroke-width="3"><circle cx="34" cy="59" r="7"/><circle cx="61" cy="59" r="7"/><circle cx="88" cy="59" r="7"/></g><path d="M4 68h112" stroke="${INK}" stroke-width="3"/>`,
  seesaw: `<path d="M10 40L112 60" stroke="#ffc83a" stroke-width="7"/><circle cx="40" cy="55" r="8" fill="#ff5a36" stroke="${INK}" stroke-width="3"/><rect x="8" y="20" width="26" height="17" fill="#2456b8" stroke="${INK}" stroke-width="3" transform="rotate(11 20 30)"/><path d="M104 22v26m-7-8l7 9l7-9" fill="none" stroke="${INK}" stroke-width="4"/><path d="M4 66h112" stroke="${INK}" stroke-width="3"/>`,
  lift: `<path d="M12 64L108 40" stroke="#ffc83a" stroke-width="7"/><rect x="20" y="38" width="28" height="17" fill="#2456b8" stroke="${INK}" stroke-width="3" transform="rotate(-14 34 47)"/><path d="M106 32V10m-7 8l7-9l7 9" fill="none" stroke="${INK}" stroke-width="4"/><path d="M4 69h112" stroke="${INK}" stroke-width="3"/>`,
  jar: `<path d="M36 30h48v38q0 6-6 6H42q-6 0-6-6z" fill="#cdeaf7" stroke="${INK}" stroke-width="3"/><rect x="31" y="10" width="58" height="16" rx="4" fill="#ff5a36" stroke="${INK}" stroke-width="3"/><path d="M37 36l46 5M37 43l46 5" stroke="${INK}" stroke-width="2.5"/>`,
  car: `<rect x="34" y="8" width="54" height="26" fill="#d99a5b" stroke="${INK}" stroke-width="3"/><path d="M34 17h54" stroke="${INK}" stroke-width="2.5"/><path d="M14 58V42q0-6 6-6h82q6 0 6 6v16z" fill="#ff5a36" stroke="${INK}" stroke-width="3"/><g fill="#fff" stroke="${INK}" stroke-width="5"><circle cx="34" cy="59" r="8"/><circle cx="88" cy="59" r="8"/></g><path d="M4 69h112" stroke="${INK}" stroke-width="3"/>`,
  flag: `<path d="M30 74V8" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M30 74V8" stroke="#d7deec" stroke-width="4" stroke-linecap="round"/><path d="M34 26q14-8 26 0t26 0v24q-14 8-26 0t-26 0z" fill="#ff5a36" stroke="${INK}" stroke-width="3"/><circle cx="24" cy="12" r="7" fill="#ffc83a" stroke="${INK}" stroke-width="3"/><path d="M17 12V66" stroke="${INK}" stroke-width="2.5"/><path d="M6 34v24m-5-7l5 7l5-7" fill="none" stroke="${INK}" stroke-width="3"/>`,
  spool: `<rect x="34" y="18" width="52" height="44" fill="#2456b8" stroke="${INK}" stroke-width="3"/><path d="M42 18l5 44M52 18l5 44M62 18l5 44M72 18l5 44" stroke="#8fb4ff" stroke-width="2.5"/><path d="M28 8h64l-8 10H36zM28 72h64l-8-10H36z" fill="#d99a5b" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M84 54q20 2 24 18" fill="none" stroke="#2456b8" stroke-width="3"/>`,
  board: `<path d="M12 30L110 56" stroke="#ffc83a" stroke-width="7"/><path d="M50 70l11-27l11 27z" fill="#ff5a36" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="30" cy="20" r="11" fill="#2456b8" stroke="${INK}" stroke-width="3"/><circle cx="104" cy="40" r="11" fill="#12a564" stroke="${INK}" stroke-width="3"/><path d="M4 70h112" stroke="${INK}" stroke-width="3"/>`,
  pillows: `<g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M8 24q22 8 42 0q-6 20 0 42q-22-6-42 0q6-22 0-42z" fill="#2456b8"/><path d="M70 24q22 8 42 0q-6 20 0 42q-22-6-42 0q6-22 0-42z" fill="#12a564"/><path d="M46 6h28L60 58z" fill="${SKIN}"/></g><path d="M60 8v42" stroke="${INK}" stroke-width="2"/><path d="M4 70h112" stroke="${INK}" stroke-width="3"/>`,
  slide: `<path d="M22 69V16M36 69V16M22 30h14M22 43h14M22 56h14" stroke="#8a93ad" stroke-width="4"/><path d="M34 16Q70 58 110 64" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M34 16Q70 58 110 64" fill="none" stroke="#ff5a36" stroke-width="6" stroke-linecap="round"/><path d="M4 71h112" stroke="${INK}" stroke-width="3"/>`,
};
const TRAIL = {
  legs: `<path d="M22 6v22l12 8v14h14" fill="none" stroke="${SKIN}" stroke-width="10" stroke-linejoin="round"/><path d="M29 52h22" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`,
  arm: `<path d="M8 50h24L44 20" fill="none" stroke="${SKIN}" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/><path d="M12 43q10-13 20 0z" fill="${SKIN}"/><circle cx="45" cy="15" r="9" fill="${SKIN}" stroke="${INK}" stroke-width="2.5"/>`,
  bowl: `<path d="M8 28h44q-2 24-22 24T8 28z" fill="#2456b8" stroke="${INK}" stroke-width="3"/><path d="M12 27q18-14 36 0z" fill="#ffe7a8" stroke="${INK}" stroke-width="3"/>`,
  apple: `<path d="M30 20q-20-8-20 12t20 22q20-2 20-22T30 20z" fill="#ff5a36" stroke="${INK}" stroke-width="3"/><path d="M30 20q0-9 6-13" fill="none" stroke="${INK}" stroke-width="3"/><path d="M36 13q9-7 14 0q-8 6-14 0z" fill="#12a564" stroke="${INK}" stroke-width="2"/>`,
  tree: `<path d="M26 56V34h8v22z" fill="#8a5a34" stroke="${INK}" stroke-width="2.5"/><path d="M14 38q-10-10 2-18q4-14 16-12q14-2 15 12q10 9 0 18z" fill="#12a564" stroke="${INK}" stroke-width="3"/><g fill="#ff5a36"><circle cx="22" cy="27" r="3.5"/><circle cx="34" cy="18" r="3.5"/><circle cx="40" cy="31" r="3.5"/></g>`,
  bread: `<path d="M12 52V28q-7-4-3-11q5-8 21-8t21 8q4 7-3 11v24z" fill="#ffe7a8" stroke="#b97a4a" stroke-width="5" stroke-linejoin="round"/><path d="M22 26v5M36 23v5M30 38v5" stroke="#b97a4a" stroke-width="2.5" stroke-linecap="round"/>`,
  plug: `<path d="M18 4v14M36 4v14" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M10 18h34v10q0 13-17 13T10 28z" fill="#2456b8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M27 41v5q0 9 10 9h15" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M52 14l-8 14h7l-4 13 12-17h-7l4-10z" fill="#ffc83a" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`,
  turbine: `<path d="M27 57l2-33h3l2 33z" fill="#d7deec" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><g fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path d="M30 22q-7-10 1-20q5 10-1 20z"/><path d="M30 22q-7-10 1-20q5 10-1 20z" transform="rotate(120 30 22)"/><path d="M30 22q-7-10 1-20q5 10-1 20z" transform="rotate(240 30 22)"/></g><circle cx="30" cy="22" r="3.5" fill="#ff5a36" stroke="${INK}" stroke-width="2"/>`,
  wind: `<g fill="none" stroke-linecap="round"><path d="M6 22h32q9 0 9-8t-8-8q-7 0-7 6M6 32h40q9 0 9 8t-8 8q-7 0-7-6M6 42h20q7 0 7 6t-6 6" stroke="${INK}" stroke-width="7"/><path d="M6 22h32q9 0 9-8t-8-8q-7 0-7 6M6 32h40q9 0 9 8t-8 8q-7 0-7-6M6 42h20q7 0 7 6t-6 6" stroke="#8fd3f4" stroke-width="3.5"/></g>`,
  corn: `<path d="M30 54V16" stroke="#12a564" stroke-width="5"/><g fill="#ffc83a" stroke="${INK}" stroke-width="2"><ellipse cx="30" cy="11" rx="5" ry="8"/><ellipse cx="21" cy="21" rx="5" ry="8" transform="rotate(-30 21 21)"/><ellipse cx="39" cy="21" rx="5" ry="8" transform="rotate(30 39 21)"/><ellipse cx="21" cy="34" rx="5" ry="8" transform="rotate(-30 21 34)"/><ellipse cx="39" cy="34" rx="5" ry="8" transform="rotate(30 39 34)"/></g>`,
  sun: `<circle cx="30" cy="30" r="14" fill="#ffc83a" stroke="${INK}" stroke-width="3"/><path d="M30 4v7M30 49v7M4 30h7M49 30h7M12 12l5 5M43 43l5 5M48 12l-5 5M17 43l-5 5" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
};
