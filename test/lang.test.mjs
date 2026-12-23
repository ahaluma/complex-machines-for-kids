// Every language must have exactly the keys of German, the same {placeholders}, and words for
// everything the machines refer to. Run with: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('..', import.meta.url), read = (f) => readFileSync(new URL(f, root), 'utf8');
const files = readdirSync(new URL('lang/', root)).filter((f) => f.endsWith('.js'));
// The same scripts in the same order as the page, without the engine, which needs a browser.
const code = [...read('index.html').matchAll(/src="(.*?\.js)"/g)].map((m) => m[1]).filter((f) => f !== 'js/app.js').map(read).join('\n');
const { LANG, MACHINES, EXTRAS, LAB, MAP, WAYS, CARDS, TRAIL, RECALL, ICONS } = vm.runInNewContext(`${code}\n;({ LANG, MACHINES, EXTRAS, LAB, MAP, WAYS, CARDS, TRAIL, RECALL, ICONS })`);

const flat = (o, at = '') => Object.entries(o).flatMap(([k, v]) => (typeof v === 'string' ? [[at + k, v]] : flat(v, `${at}${k}.`)));
const de = new Map(flat(LANG.de));

for (const f of files) {
  const lang = f.slice(0, -3);
  test(`${lang}: is loaded by index.html`, () => assert.ok(read('index.html').includes(`src="lang/${f}"`)));
  test(`${lang}: same keys and placeholders as German`, () => {
    const mine = new Map(flat(LANG[lang])), holes = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
    assert.deepEqual([...mine.keys()].sort(), [...de.keys()].sort());
    for (const [k, v] of mine) { assert.ok(v.trim(), `${k} is empty`); assert.equal(holes(v), holes(de.get(k)), k); }
  });
}
test('every card to print has words', () => {
  assert.deepEqual(Object.keys(CARDS).sort(), Object.keys(LANG.de.cards.items).sort());
  for (const pic of Object.values(CARDS)) assert.match(pic, /^</);
});
test('every file the page and its styles name is there, so that it can be kept for offline use', () => {
  const names = [...read('index.html').matchAll(/(?:src|href)="(.*?)"/g), ...read('style.css').matchAll(/url\('(.*?)'\)/g), ...read('manifest.webmanifest').matchAll(/"src": "(.*?)"/g)].map((m) => m[1]);
  for (const f of names) assert.ok(existsSync(new URL(f, root)), f);
  const shipped = read('.github/workflows/pages.yml').match(/cp -r (.*) _site/)[1].split(' ');
  for (const f of [...names, 'sw.js']) assert.ok(shipped.includes(f.split('/')[0]), f);
  assert.ok(read('sw.js').includes("'dev'"), 'the workflow puts the version there');
});
test('the extras have words', () => {
  assert.deepEqual(Object.keys(EXTRAS).sort(), Object.keys(LANG.de.extras).sort());
  for (const [x, pics] of Object.entries(EXTRAS)) assert.deepEqual(Object.keys(pics).sort(), Object.keys(LANG.de.extras[x].items).sort());
});

test('every experiment in the lab has words and a clean drawing for all settings', () => {
  const w = LANG.de.lab, same = (a, b, id) => assert.deepEqual([...a].sort(), [...b].sort(), id);
  same(LAB.ids, Object.keys(w.items));
  same(Object.keys(LAB.QUESTIONS), Object.keys(w.questions));
  for (const id of LAB.ids) {
    const e = LAB[id], item = w.items[id];
    assert.equal(Object.keys(e.set).length, 1, `${id}: one thing to change on each page`);
    if (typeof item.daily !== 'string') same(Object.keys(item.daily), Object.values(e.set)[0], id);
    if (e.bars) same(e.bars(LAB.settings(id)).map(([k]) => k), Object.keys(item.bars), id);
    for (const [c, all] of Object.entries(e.set)) same(['name', ...all], Object.keys(item.set[c]), id);
    let sets = [[]];
    for (const all of Object.values(e.set)) sets = sets.flatMap((s) => all.map((o) => [...s, o]));
    for (const given of sets) {
      const set = LAB.settings(id, given);
      same(Object.values(set), [...given, ...Object.values(e.fixed || {})], id);
      for (const k of e.says(set)) assert.ok(item.say[k], `${id} ${k}`);
      for (const k of e.effects(set, e.gain(set))) assert.ok(w.effects[k], `${id} ${k}`);
      for (const q of [0, 1, 2, 3.14, 5]) assert.doesNotMatch(e.draw(q, item.parts, set), /undefined|NaN/, id);
    }
  }
  // The questions only point to experiments that show the answer
  for (const [effect, list] of Object.entries(LAB.QUESTIONS)) for (const p of list) {
    const [id, ...given] = p.split('/'), set = LAB.settings(id, given);
    same(Object.values(set), [...given, ...Object.values(LAB[id].fixed || {})], p);
    assert.ok(LAB[id].effects(set, LAB[id].gain(set)).includes(effect), p);
  }
  for (const [part, p] of Object.entries(LAB.PARTS)) {
    const [m, h] = part.split('/');
    assert.ok(MACHINES[m].helpers.some((x) => x.id === h) && LAB.ids.includes(p.split('/')[0]), part);
  }
});

test('every page of the lab stands at one station, and every task has one part that works', () => {
  const w = LANG.de.lab, same = (a, b, id) => assert.deepEqual([...a].sort(), [...b].sort(), id), tasks = Object.keys(LAB.TASKS);
  same(LAB.pages, [...LAB.ids, ...tasks]);
  same(Object.keys(LAB.STATIONS), Object.keys(w.stations));
  same(tasks, Object.keys(w.tasks));
  same(LAB.ENDS, Object.keys(w.ends));
  for (const [first, pages] of Object.entries(LAB.STATIONS)) {
    assert.equal(first, pages[0]);
    assert.ok(pages.some((id) => LAB.TASKS[id]), `${first} has no task`);
  }
  for (const [id, k] of Object.entries(LAB.TASKS)) {
    const options = Object.keys(k.ends), ends = Object.values(k.ends);
    assert.equal(ends.filter((x) => x === 'works').length, 1, id);
    for (const x of ends) assert.ok(LAB.ENDS.includes(x), `${id} ${x}`);
    same(options, Object.keys(w.tasks[id].options), id);
    same(options, Object.keys(w.tasks[id].say), id);
    for (const o of [null, ...options]) for (const q of [-1, 0, 0.7, 2, 9]) assert.doesNotMatch(k.draw(q, w.tasks[id].parts, o), /undefined|NaN/, `${id} ${o} ${q}`);
  }
});

test('the map shows every place once, with words and valid ways', () => {
  const w = LANG.de.map, all = ['lab', ...Object.keys(MACHINES)], same = (a, b) => assert.deepEqual([...a].sort(), [...b].sort());
  same(MAP.road, all);
  same(Object.keys(w.places), all);
  same(Object.keys(MAP.legend), Object.keys(w.legend));
  for (const L of [MAP.wide, MAP.tall]) {
    same(Object.keys(L.at), all);
    same(Object.keys(L.names), Object.keys(w.lands));
    for (const k of all) assert.doesNotMatch(MAP.ground(L) + MAP.shortcuts(L, k, WAYS.near(k, all)), /undefined|NaN/);
  }
  for (const k of all) {
    if (k !== 'forever') assert.ok(WAYS.near(k).length, `${k} leads nowhere`);
    for (const x of WAYS.near(k, all)) assert.ok(WAYS.near(x, all).includes(k), `${k} ${x}`);
  }
  // The forever machine keeps its secret until the case is solved
  assert.equal(WAYS.near('forever').length, 0);
  assert.ok(!WAYS.near('power').includes('forever') && WAYS.near('forever', ['forever']).includes('power'));
});

test('every place and every experiment has an icon', () => {
  for (const id of [...MAP.road, ...LAB.pages]) assert.match(ICONS[id] || '', /^</, id);
});

test('what a story builds on comes earlier on the yellow road, and its question has words', () => {
  const same = (a, b, id) => assert.deepEqual([...a].sort(), [...b].sort(), id), words = LANG.de.recall, road = MAP.road;
  same(Object.keys(RECALL), Object.keys(words));
  for (const [id, r] of Object.entries(RECALL)) {
    const [k, part] = r.from.split('/'), w = words[id];
    assert.ok(road.indexOf(k) > 0 && road.indexOf(k) < road.indexOf(id), id);
    assert.ok(['push', 'friction'].includes(part) || MACHINES[k].helpers.some((h) => h.id === part), r.from);
    assert.ok(w.options[r.right] && Object.keys(w.options).length === 2, id);
    assert.equal(!!r.need, !!w.why, id);
  }
  for (const [id, m] of Object.entries(MACHINES)) for (const h of m.helpers) {
    assert.equal(!!h.before, !!LANG.de.machines[id].helpers.items[h.id].before, h.id);
    if (h.before) assert.ok(m.helpers.some((x) => x.id === h.before), h.id);
  }
});

test('every machine has words for all of its parts', () => {
  assert.deepEqual(Object.keys(MACHINES).sort(), Object.keys(LANG.de.machines).sort());
  for (const [id, m] of Object.entries(MACHINES)) {
    const w = LANG.de.machines[id], same = (a, b) => assert.deepEqual([...a].sort(), [...b].sort(), id);
    same(m.helpers.map((h) => h.id), Object.keys(w.helpers.items));
    // Close-ups: every helper with one has labels, and no label is undefined.
    for (const h of m.helpers) {
      const say = w.helpers.items[h.id];
      if (h.also) { assert.ok(say.also, h.id); for (const a of h.also) assert.ok(MACHINES[a.split('/')[0]], a); }
      if (h.modes) for (const k of ['modes', 'modeSay']) same(h.modes, Object.keys(say[k]));
      if (m.closeups) for (const mode of h.modes || [null]) for (const q of [0.3, 2, 7]) assert.doesNotMatch(m.closeups[h.id](q, say.parts, mode), /undefined|NaN/, h.id);
    }
    same([m.first, ...Object.keys(w.push.wrong)], Object.keys(w.push.options));
    same(Object.keys(m.rounds), Object.keys(w.trade.rounds));
    for (const [r, answer] of Object.entries(m.rounds)) assert.ok(w.trade.rounds[r].options[answer], `${id} ${r}`);
    for (const k of ['options', 'flags', 'after']) same(m.grounds, Object.keys(w.friction[k]));
    same(Object.keys(m.compare || {}), Object.keys(w.book.compare?.items || {}));
    for (const [q, marks] of Object.entries(m.compare || {})) same(Object.keys(marks), Object.keys(w.book.compare.items[q].marks));
    assert.equal(m.trail.length, w.push.trail.length);
    for (const k of m.trail) assert.ok(TRAIL[k], `${id} ${k}`);
    same(Object.keys(m.clues || {}), Object.keys(w.book.clues || {}));
    for (const [k, right] of Object.entries(m.clues || {})) same([right, ...Object.keys(w.book.clues[k].wrong)], Object.keys(w.book.clues[k].options));
  }
});
