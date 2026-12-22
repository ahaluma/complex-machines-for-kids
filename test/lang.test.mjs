// Every language must have exactly the keys of German, the same {placeholders}, and words for
// everything the machines refer to. Run with: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('..', import.meta.url), read = (f) => readFileSync(new URL(f, root), 'utf8');
const files = readdirSync(new URL('lang/', root)).filter((f) => f.endsWith('.js'));
// The same scripts in the same order as the page, without the engine, which needs a browser.
const code = [...read('index.html').matchAll(/src="(.*?\.js)"/g)].map((m) => m[1]).filter((f) => f !== 'js/app.js').map(read).join('\n');
const { LANG, MACHINES, EXTRAS } = vm.runInNewContext(`${code}\n;({ LANG, MACHINES, EXTRAS })`);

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
test('the extras have words', () => {
  assert.deepEqual(Object.keys(EXTRAS).sort(), Object.keys(LANG.de.extras).sort());
  for (const [x, pics] of Object.entries(EXTRAS)) assert.deepEqual(Object.keys(pics).sort(), Object.keys(LANG.de.extras[x].items).sort());
});

test('every machine has words for all of its parts', () => {
  assert.deepEqual(Object.keys(MACHINES).sort(), Object.keys(LANG.de.machines).sort());
  for (const [id, m] of Object.entries(MACHINES)) {
    const w = LANG.de.machines[id], same = (a, b) => assert.deepEqual([...a].sort(), [...b].sort(), id);
    same(m.helpers.map((h) => h.id), Object.keys(w.helpers.items));
    // Close-ups: every helper with one has labels, and no label is undefined.
    for (const h of m.helpers) {
      const say = w.helpers.items[h.id];
      if (h.modes) for (const k of ['modes', 'modeSay']) same(h.modes, Object.keys(say[k]));
      if (m.closeups) for (const mode of h.modes || [null]) for (const q of [0.3, 2, 7]) assert.doesNotMatch(m.closeups[h.id](q, say.parts, mode), /undefined|NaN/, h.id);
    }
    same([m.first, ...Object.keys(w.push.wrong)], Object.keys(w.push.options));
    same(Object.keys(m.rounds), Object.keys(w.trade.rounds));
    for (const [r, answer] of Object.entries(m.rounds)) assert.ok(w.trade.rounds[r].options[answer], `${id} ${r}`);
    for (const k of ['options', 'flags', 'after']) same(m.grounds, Object.keys(w.friction[k]));
    assert.equal(m.trail.length, w.push.trail.length);
  }
});
