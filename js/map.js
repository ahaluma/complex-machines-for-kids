// The map of all places. Which places belong together follows from the machines and the lab
// themselves, so a new link shows up here on its own. A new machine only needs a spot in MAP.
const WAYS = (() => {
  // Where a machine's push comes from: steps of the trail that have a source in the power story.
  const SOURCE = { legs: 'hand', arm: 'hand', turbine: 'wind', battery: 'battery', plug: 'all', fire: 'steam' };
  const sources = (k) => (k === 'power' ? [] : [...new Set(MACHINES[k].trail.map((id) => SOURCE[id]).filter(Boolean))]);
  // Some machines grew out of an older one (grew: 'toy'). They stand next to each other and link to each other.
  const kin = (k) => MACHINES[k].grew || Object.keys(MACHINES).find((x) => MACHINES[x].grew === k);
  /** The places that a machine's own story leads to */
  const from = (k) => (k === 'lab' ? [] : [
    ...(Object.keys(LAB.PARTS).some((p) => p.startsWith(`${k}/`)) ? ['lab'] : []), ...(sources(k).length ? ['power'] : []), ...(k !== 'sun' && MACHINES[k].trail.includes('sun') ? ['sun'] : []), ...(kin(k) ? [kin(k)] : []),
    ...MACHINES[k].helpers.flatMap((h) => (h.also || []).map((a) => a.split('/')[0])),
  ]);
  /** All places next to one, in the order of the road. The forever machine keeps its source secret until the case is solved. */
  const near = (k, solved = []) => MAP.road.filter((x) => x !== k && (from(k).includes(x) || from(x).includes(k)) && (solved.includes('forever') || (x !== 'forever' && k !== 'forever')));
  return { sources, kin, near };
})();

const MAP = (() => {
  // Each land and its places. The yellow road visits them in this order, simple ones first.
  const lands = {
    lab: { color: '#b9c4f0', places: ['lab'] }, garden: { color: '#a9dd8c', places: ['barrow', 'scissors', 'clock'] }, street: { color: '#ffd9a0', places: ['bike', 'ebike', 'toy', 'ecar'] },
    site: { color: '#f0c48a', places: ['crane', 'digger'] }, power: { color: '#fff0a8', places: ['power', 'grid', 'use'] }, field: { color: '#cdea7a', places: ['sun'] }, fire: { color: '#ffb59e', places: ['engine'] }, fair: { color: '#e3c4f2', places: ['forever'] }, track: { color: '#d3d8e6', places: ['car'] },
  };
  const road = Object.values(lands).flatMap((l) => l.places);
  // Two layouts of the same map: r is the size of a place, land the width of an island, names where the lands are written
  const wide = {
    w: 880, h: 880, r: 42, land: 150,
    at: { lab: [105, 130], barrow: [290, 130], scissors: [425, 150], clock: [560, 125], bike: [750, 140], ebike: [790, 290], toy: [650, 330], ecar: [505, 320], crane: [330, 345], digger: [150, 340], power: [115, 540], grid: [235, 650], use: [370, 565], sun: [440, 750], engine: [560, 600], forever: [760, 670], car: [775, 470] },
    names: { garden: [425, 48], street: [748, 52], site: [240, 262], power: [246, 508], field: [298, 768], fire: [560, 516], fair: [694, 594], track: [625, 452] },
  };
  const tall = {
    w: 390, h: 1830, r: 37, land: 124,
    at: { lab: [195, 90], barrow: [75, 285], scissors: [195, 310], clock: [315, 285], bike: [315, 485], ebike: [190, 475], toy: [75, 545], ecar: [200, 625], crane: [310, 820], digger: [165, 835], power: [80, 1025], grid: [195, 1085], use: [312, 1020], sun: [120, 1255], engine: [280, 1400], forever: [108, 1530], car: [265, 1712] },
    names: { garden: [205, 208], street: [195, 408], site: [140, 752], power: [195, 975], field: [235, 1205], fire: [165, 1358], fair: [90, 1461], track: [275, 1622] },
  };
  /** A soft curve through all points */
  const curve = (P) => P.slice(1).reduce((d, p, i) => {
    const a = P[i - 1] || P[i], b = P[i], c = P[i + 2] || p;
    return `${d}C${[b[0] + (p[0] - a[0]) / 6, b[1] + (p[1] - a[1]) / 6, p[0] - (c[0] - b[0]) / 6, p[1] - (c[1] - b[1]) / 6, ...p].map((v) => v.toFixed(0)).join(' ')}`;
  }, `M${P[0]}`);
  /** Islands and road. An island is one thick round line through its places: shallow water, shore, land. */
  function ground(L, thick = 11) {
    const coast = (w, color) => Object.values(lands).map((l) => `<path d="M${l.places.map((k) => L.at[k]).join('L')}l1 0" stroke="${color || l.color}" stroke-width="${w}"/>`).join('');
    const way = curve(road.map((k) => L.at[k]));
    return `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g transform="translate(0 12)">${coast(L.land + 26, '#bfe8fb')}${coast(L.land + 7, INK)}${coast(L.land)}</g><path d="${way}" stroke="${INK}" stroke-width="${thick + 6}"/><path d="${way}" stroke="#ffc83a" stroke-width="${thick}"/></g>`;
  }
  /** Dotted shortcuts from one place to others */
  const shortcuts = (L, k, others) => others.map((o) => {
    const [a, b] = [L.at[k], L.at[o]], bend = [(a[0] + b[0]) / 2 - (b[1] - a[1]) * 0.14, (a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.14].map((v) => v.toFixed(0));
    return `<g fill="none" stroke-linecap="round"><path d="M${a}Q${bend} ${b}" stroke="#fff" stroke-width="9"/><path d="M${a}Q${bend} ${b}" stroke="#c22a10" stroke-width="5" stroke-dasharray="1 11"/></g>`;
  }).join('');
  /** The whole map as a small picture: visited places in colour */
  const small = (seen) => `${ground(wide, 14)}${road.map((k) => `<circle cx="${wide.at[k][0]}" cy="${wide.at[k][1]}" r="27" fill="${seen.includes(k) ? '#ff5a36' : '#dfe3ee'}" stroke="${INK}" stroke-width="7"/>`).join('')}`;
  const star = `<path d="M12 1.800l3.100 6.400 7 1-5.100 4.900 1.200 7L12 17.800l-6.200 3.300 1.200-7L1.900 9.200l7-1z" fill="#ffc83a" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
  const pin = `<path d="M15 38C8 27 3 21 3 14a12 12 0 0 1 24 0c0 7-5 13-12 24z" fill="#ff5a36" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="15" cy="14" r="4.500" fill="#fff"/>`;
  const dot = (fill) => `<circle cx="17" cy="17" r="12" fill="${fill}" stroke="${INK}" stroke-width="3"/>`;
  const line = (color, w, dash = '') => `<path d="M4 17h26" stroke="${color}" stroke-width="${w}" stroke-linecap="round" ${dash}/>`;
  const legend = { fresh: dot('#c9cede'), seen: dot('#ff5a36'), solved: `<g transform="translate(3 3) scale(1.170)">${star}</g>`, here: `<g transform="translate(5 1) scale(.8)">${pin}</g>`, road: line(INK, 15) + line('#ffc83a', 9), short: line('#c22a10', 5.5, 'stroke-dasharray="1 9"') };
  return { lands, road, wide, tall, ground, shortcuts, small, star, pin, legend };
})();
