// The small pictures on the buttons, always next to a word. Lines take the colour of the text, so they
// work on every button. Places on the map have the same id here as in MACHINES, experiments as in LAB.
const ICONS = (() => {
  const Y = '#ffc83a', R = '#ff5a36', B = '#8fd3f4', G = '#6fd07f';
  const wheel = (x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
  const bolt = (x, y) => `<path d="M${x + 2} ${y}l-4 5h3l-1 4 4-5h-3z" fill="${Y}" stroke-width="1.3"/>`;
  const teeth = (x, y, r, n) => `<path d="${Array.from({ length: n }, (_, i) => { const a = (i * 2 * Math.PI) / n, p = (q) => `${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; return `M${p(r)}L${p(r * 1.45)}`; }).join('')}" stroke-width="${r > 4 ? 2.6 : 1.8}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${Y}"/><circle cx="${x}" cy="${y}" r="1" fill="currentColor"/>`;
  const car = '<path d="M2 17v-4l3-1 3-5h7l3 5 4 1v4z"', bike = `${wheel(5.5, 16)}${wheel(18.5, 16)}<path d="M5.5 16l4-7h6l3 7M9.5 9l3 7h-7M12.5 16l3-7-1-3h3M8 7h3"/>`;
  return {
    // Getting around
    house: `<path d="M3 11.5L12 4l9 7.5"/><path d="M6 10v10h12V10"/><path d="M10 20v-5h4v5" fill="${Y}"/>`,
    prev: '<path d="M20 12H4M11 5l-7 7 7 7"/>', next: '<path d="M4 12h16M13 5l7 7-7 7"/>',
    open: '<path d="M4 11h16v9H4z"/><path d="M4 11l2-7 15 3-1 4M10 15h4"/>',
    map: `<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="${G}"/><path d="M9 4v14M15 6v14"/>`,
    again: '<path d="M19 13a7.5 7.5 0 1 1-2-6.500M18 2.500v5h-5"/>',
    hear: `<path d="M3 9h4l5-4v14l-5-4H3z" fill="${Y}"/><path d="M15.5 9q2 3 0 6M18.5 6.500q4 5.5 0 11"/>`,
    play: `<path d="M7 4l13 8-13 8z" fill="${R}"/>`,
    search: `<circle cx="10" cy="10" r="6.5" fill="${B}"/><path d="M15 15l6 6" stroke-width="3"/>`,
    whole: '<path d="M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6"/>',
    pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>', turn: '<path d="M4 11a8 8 0 0 1 14-4M20 13a8 8 0 0 1-14 4M18.5 2.500V7H14M5.5 21.500V17H10"/>',
    ask: `<circle cx="12" cy="12" r="9.5" fill="${Y}"/><path d="M9 9.500q0-3 3-3t3 2.700q0 1.8-3 3.300v1M12 17v.1"/>`,
    pick: '<circle cx="12" cy="12" r="8.5"/><circle class="on" cx="12" cy="12" r="4.2" fill="currentColor" stroke="none"/>',
    tried: '<circle cx="12" cy="12" r="8.5"/><path class="on" d="M8 12.500l3 3 5.5-6.5"/>',
    cards: `<path d="M8 3h12v14H8z"/><path d="M4 7h12v14H4z" fill="${Y}"/><path d="M7 12h6M7 16h4"/>`,
    print: `<path d="M7 9V3h10v6M4 9h16v8H4z"/><path d="M7 14h10v7H7z" fill="${Y}"/>`,
    parents: `<circle cx="8" cy="7" r="3.5" fill="${Y}"/><path d="M2 20q0-8 6-8t6 8"/><circle cx="17.5" cy="12" r="2.5"/><path d="M14.5 20q0-4 3-4t4 4"/>`,
    // Places
    lab: `<path d="M9 3h6M10 3v6L4 19q-1 2 1.5 2h13q2.5 0 1.5-2L14 9V3"/><path d="M7.5 14h9l3 6h-15z" fill="${B}" stroke="none"/><path d="M7.5 14h9"/>`,
    barrow: `<path d="M5 7h12l-3 7H8z" fill="${R}"/><path d="M17 7l5-2M13 14l3 5"/>${wheel(7, 18, 3)}`,
    scissors: `${wheel(6, 18, 3)}${wheel(18, 18, 3)}<path d="M8 15.500L17 3M16 15.500L7 3"/>`,
    clock: `<circle cx="12" cy="8.5" r="6.5" fill="${Y}"/><path d="M12 5v3.500l2.5 1.500M12 15v4"/><circle cx="12" cy="20.5" r="1.8" fill="currentColor"/>`,
    bike, ebike: `${bike}${bolt(20, 1)}`,
    toy: `${car} fill="${R}"/><path d="M12 7V3M9 2.500h6"/>${wheel(7, 18, 2.6)}${wheel(17, 18, 2.6)}`,
    ecar: `${car} fill="${R}"/>${wheel(7, 18, 2.6)}${wheel(17, 18, 2.6)}${bolt(20, 1)}`,
    crane: `<path d="M7 21V3M3 21h8M3 6h18M7 3l12 3M17 6v7"/><path d="M14 13h6v5h-6z" fill="${Y}"/>`,
    digger: `<path d="M3 10h7v6H3z" fill="${Y}"/><path d="M2 20h10M10 12l5-7 5 6M20 11l1 5h-5z"/>`,
    power: `<path d="M13.5 2L5 13h6l-1.5 9L19 10h-6.500z" fill="${Y}"/>`,
    grid: '<path d="M7 21L11 4h2l4 17M4 8h16M6 4h12M8.5 15l7 6M15.5 15l-7 6"/>',
    use: `<path d="M9 17q0-3-2-5a6.5 6.5 0 1 1 10 0q-2 2-2 5z" fill="${Y}"/><path d="M9.5 21h5"/>`,
    sun: `<circle cx="12" cy="12" r="4.5" fill="${Y}"/><path d="M12 2v2.500M12 19.500V22M2 12h2.500M19.5 12H22M5 5l1.7 1.700M17.3 17.300L19 19M19 5l-1.7 1.700M6.7 17.300L5 19"/>`,
    engine: `<path d="M12 2q1 5 5 8t2.5 7.500Q18 22 12 22t-7.5-4.500Q3.5 13 7 10q1 2 2.5 2Q9 6 12 2z" fill="${R}"/>`,
    forever: `<path d="M12 12q-3-4.5-6-4.500T2 12t4 4.5 6-4.500q3-4.5 6-4.500t4 4.5-4 4.5-6-4.500z"/>`,
    car: `${car} fill="${B}"/>${wheel(7, 18, 2.6)}${wheel(17, 18, 2.6)}`,
    // Experiments
    lever: `<path d="M2 9l20 6"/><path d="M12 13l4 8H8z" fill="${Y}"/><path d="M3 3h5v5H3z" fill="${R}"/>`,
    pulley: `<path d="M12 1v3"/><circle cx="12" cy="9" r="5" fill="${Y}"/><path d="M7 9v7M17 9v11"/><path d="M4 16h6v5H4z" fill="${R}"/>`,
    ramp: `<path d="M2 20h20V7z" fill="${Y}"/><path d="M7 8l5-3 2 4-5 3z" fill="${R}"/>`,
    axle: `${wheel(12, 12, 9)}<circle cx="12" cy="12" r="2.5" fill="${Y}"/><path d="M12 3v6.500M12 14.500V21M3 12h6.500M14.5 12H21"/>`,
    wedge: `<path d="M8 2h8l-4 13z" fill="${R}"/><path d="M2 11h5l4 10H2zM22 11h-5l-4 10h9z"/>`,
    screw: `<path d="M7 3h10v4H7z" fill="${Y}"/><path d="M10 7v11l2 4 2-4V7M8.5 12l7-2M8.5 16l7-2"/>`,
    gears: `${teeth(8.5, 14.5, 5, 8)}${teeth(18.5, 6, 3, 6)}`,
    seesaw: `<path d="M2 14h20M12 14l4 7H8z"/><path d="M4 6h7v8H4z" fill="${R}"/><path d="M17 10h4v4h-4z" fill="${Y}"/>`,
    cart: `${wheel(5, 17, 3.5)}<path d="M5 17l17-5M17 14v6"/><path d="M8 7h7v6l-7 2z" fill="${R}"/>`,
    bump: `<path d="M2 21h11v-4h9"/><circle cx="8" cy="12" r="7" fill="${Y}"/><path d="M8 12h12M17 9l3 3-3 3"/>`,
    rack: `${teeth(7, 12, 4, 8)}<path d="M15 2h6v20h-6M15 2v2l-2 1v2l2 1v3l-2 1v2l2 1v3l-2 1v2l2 1"/>`,
    corner: `<path d="M9 12L5 6h14l-4 6z" fill="${Y}"/><path d="M8 13l-5-6v14l5-3zM12 6V2M8 16h13"/>`,
    cam: `<path d="M12 8q3 4 6 6a6.5 6.5 0 1 1-12 0q3-2 6-6z" fill="${Y}"/><path d="M12 8V2M9 2h6"/>`,
    puzzle: `<path d="M4 8h5q-2-5 2.500-5t2.500 5h6v5q-4-2-4 2t4 2v4H4z" fill="${Y}"/>`,
    train: `${teeth(4.5, 16, 2.8, 6)}${teeth(12, 9, 2.8, 6)}${teeth(19.5, 16, 2.8, 6)}`,
    belt: `<circle cx="6" cy="12" r="3" fill="${Y}"/><circle cx="17" cy="12" r="5" fill="${Y}"/><path d="M6 8l10-2M6 16l10 2"/>`,
    works: `<path d="M3 7h11v10H3z" fill="${R}"/><path d="M14 12h4M6 17v3M11 17v3"/>${wheel(20, 12, 2)}`,
    split: '<path d="M2 12h6M8 12l5-7h8M8 12h13M8 12l5 7h8M18 2l3 3-3 3M18 9l3 3-3 3M18 16l3 3-3 3" stroke-width="1.9"/>',
    crank: `<circle cx="7" cy="13" r="5" fill="${Y}"/><path d="M7 13l4-3 6 3M17 10h5v6h-5z"/>`,
    friction: `<path d="M5 6h12v8H5z" fill="${R}"/><path d="M2 18q2-3 4 0t4 0 4 0 4 0 4 0M20 10h2.5"/>`,
  };
})();
// Tasks all have the same picture. Experiments without their own take the one of their station.
for (const [first, pages] of Object.entries(LAB.STATIONS)) for (const id of pages) ICONS[id] ||= ICONS[LAB.TASKS[id] ? 'puzzle' : first];
/** A small picture for a button. Pictures of helpers (120 x 80) are taken as they are. */
const icon = (name) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
const picture = (pic) => `<svg class="ico wide" viewBox="0 0 120 80" aria-hidden="true">${pic}</svg>`;
