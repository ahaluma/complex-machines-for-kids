// The story engine. Every machine has the same six parts: open it, first push, helpers, trade-off,
// friction, notebook. A machine (such as js/bike.js) brings its pictures and movement, a
// language (lang/*.js) brings the words. Nothing here is specific to one machine or language.
{
  const $ = (s) => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /** A sign on the parts that are hard for many children under eight */
  const curious = () => `<span class="curious">${t('ui.curious')}</span>`;
  const fresh = (m) => ({ m, step: 0, msg: null, trail: 0, found: [], spot: null, mode: null, still: false, round: Object.keys(MACHINES[m].rounds)[0], pick: null, won: [], guess: null, compare: null, rolled: [], land: null, clues: [], hint: null, entry: 0, to: null, recall: null });
  let L = null; // a page of the lab: { id, set, pick, guess, ran, still }, never together with S. A task has the part the child picked, what it thinks will happen, and whether it has run.
  let kept = null; // a story that waits while the child is in the lab: { S, where }
  const paused = {}; // stories the child left before the end, by machine. They go on where they stopped.
  const unfinished = (s) => !!s && (s.step > 0 && s.step < 5 || (s.step === 5 && !!MACHINES[s.m].clues && s.clues.length < 3));
  let S = null, V = {}, anim = 0, busy = false;
  let P = null; // the map: { at }, never together with S or L
  let Q = null; // a page without a stage: 'parents', 'cards' or 'lab', the hall with all stations
  let asked = null; // the question about the push that is open in the hall
  let back = ''; // where "back" leads from such a page
  let base = ''; // where "back" leads from the start of a story: the start page or the map
  const { sources, kin, near } = WAYS;
  const order = () => Object.keys(MACHINES).filter((k) => !MACHINES[k].grew).flatMap((k) => (kin(k) ? [k, kin(k)] : [k]));
  let came = null; // the machine that linked to the power story
  let prep = null; // the story that sent the child to an earlier one first
  const load = (k) => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  let solved = load('solved');
  let cracked = load('tasks'); // tasks of the lab that are done
  let seen = load('seen'); // places the child has been to, the latest one last
  const been = (k) => seen.includes(k) || solved.includes(k);
  const latest = () => seen.at(-1) || solved.at(-1) || 'lab';
  function visit(k) { seen = [...seen.filter((x) => x !== k), k]; save('seen', seen); }

  const M = () => MACHINES[S.m], m = (path) => t(`machines.${S.m}.${path}`);
  /** The picture that goes with a button. Answers get a circle to tick: a picture there could give the answer away. */
  function sign(act) {
    const [k, v] = act.split('-'), place = (x) => icon(x.split('/')[0]);
    const helper = (m, id) => picture(MACHINES[m].helpers.find((h) => h.id === id).pic);
    const ways = {
      hall: 'lab', run: 'play', home: 'house', trace: 'search', ride: 'play', round: 'next', rub: 'lab', try: 'lab', sunny: 'sun', roll: 'tried',
      still: (S || L)?.still ? 'turn' : 'pause', kin: S && kin(S.m), return: S?.to, lang: null,
    };
    if (k === 'help' || (k === 'basis' && v)) return helper(S.m, v);
    if (k === 'source') return v === 'all' ? icon('power') : helper('power', v);
    if (k === 'basis') return place(RECALL[S.m].from);
    if (['also', 'push', 'walk', 'lab'].includes(k)) return place(v);
    if (k in ways) return ways[k] ? icon(ways[k]) : '';
    return icon(k in ICONS ? k : 'pick');
  }
  /** What stands on a button: picture and word. An arrow that leads on stands behind the word. */
  const face = (act, label) => (/^(next|round)$/.test(act) ? `<span>${label}</span>${sign(act)}` : `${sign(act)}<span>${label}</span>`);
  const btn = (act, label, extra = '') => `<button id="${act}" data-a="${act}" ${extra}>${face(act, label)}</button>`;
  const say = (text) => (text ? `<p class="say">${text}</p>` : '');
  const row = (...b) => `<div class="row">${b.join('')}</div>`;

  // A helper can have a close-up that fills the stage. It keeps turning, and a finger can turn it too.
  const closeup = () => (L && LAB.TASKS[L.id] ? (q) => LAB.TASKS[L.id].draw(L.ran ? q : 0, t(`lab.tasks.${L.id}.parts`), L.pick) : L ? (q) => LAB[L.id].draw(q, t(`lab.items.${L.id}.parts`), L.set) : S?.step === 2 && S.spot && M().closeups?.[S.spot]) || null;
  let angle = 0.6, spin = 0;
  function drawCloseup() { $('#scene').innerHTML = closeup()(angle, S && m(`helpers.items.${S.spot}.parts`), S?.mode); }
  function turn() {
    cancelAnimationFrame(spin);
    document.body.classList.toggle('zoom', !!closeup());
    if (!closeup()) return;
    drawCloseup();
    if ((S || L).still) return;
    let last = performance.now();
    const go = (n) => {
      if (!closeup() || (S || L).still) return;
      if (drag === null) angle += Math.min(0.05, Math.max(0, n - last) / 1000) * 0.9;
      last = n; drawCloseup(); spin = requestAnimationFrame(go);
    };
    spin = requestAnimationFrame(go);
  }
  let drag = null;
  $('#scene').addEventListener('pointerdown', (e) => { if (closeup()) { drag = e.clientX; $('#scene').setPointerCapture(e.pointerId); } });
  $('#scene').addEventListener('pointermove', (e) => { if (drag === null) return; angle += (e.clientX - drag) / 70; drag = e.clientX; drawCloseup(); });
  for (const n of ['pointerup', 'pointercancel']) $('#scene').addEventListener(n, () => { drag = null; });

  function draw() {
    turn();
    if (closeup()) return;
    const spots = S.step !== 2 ? '' : M().helpers.map((h) => {
      const on = S.found.includes(h.id);
      return `<g class="spot" role="button" tabindex="0" aria-label="${m(`helpers.items.${h.id}.name`)}" data-spot="${h.id}"><circle cx="${h.at[0]}" cy="${h.at[1]}" r="${17 / V.s}" fill="${on ? '#ffc83a55' : '#ffffffd9'}" stroke="${S.spot === h.id ? '#ff5a36' : '#2456b8'}" stroke-width="4"/>${on ? '' : `<text x="${h.at[0]}" y="${h.at[1] + 5}" text-anchor="middle" pointer-events="none">?</text>`}</g>`;
    }).join('');
    $('#scene').innerHTML = M().draw(S, V, spots);
  }
  function pose() { cancelAnimationFrame(anim); busy = false; V = M().pose(S); draw(); }
  function run({ dur, frame }, done) {
    pose(); S.msg = null; watch();
    busy = true; show();
    const end = () => { busy = false; done(); draw(); show(); reveal(); };
    if (calm) { frame(dur); return end(); }
    const t0 = performance.now(), go = (n) => { const u = Math.max(0, Math.min((n - t0) / 1000, dur)); frame(u); draw(); if (u < dur) anim = requestAnimationFrame(go); else end(); };
    anim = requestAnimationFrame(go);
  }
  const live = (make) => ({ dur: make(S, M().pose(S)).dur, frame: (u) => make(S, V).frame(u) });

  function ride() {
    run(live(M().ride), () => {
      const ok = M().rounds[S.round] === S.pick;
      S.msg = `trade.rounds.${S.round}.${ok ? 'win' : 'fail'}`;
      if (ok && !S.won.includes(S.round)) S.won.push(S.round);
    });
  }
  function coast(id) {
    S.land = id;
    run(live(M().coast), () => { if (!S.rolled.includes(id)) S.rolled.push(id); S.msg = `friction.after.${id}`; });
  }

  /** Before a story: a look at an earlier one that it builds on, or a question about it for a child who has been there */
  function recall() {
    const r = RECALL[S.m];
    if (!r || S.to || S.step !== S.entry) return '';
    const k = r.from.split('/')[0], w = t(`recall.${S.m}`), there = btn('basis', t('ui.goTo', { name: t(`machines.${k}.name`) }));
    if (!been(k)) return r.need ? `<section class="recall"><h2>${t('ui.first')}</h2><p>${w.why}</p>${row(there)}</section>` : '';
    if (S.step) return '';
    return `<section class="recall"><h2>${t('ui.recall')}</h2><p>${w.ask}</p>${row(...Object.entries(w.options).map(([o, l]) => btn(`recall-${o}`, l, `aria-pressed="${S.recall === o}"`)))}${S.recall ? say(S.recall === r.right ? w.win : w.wrong) : ''}${S.recall && S.recall !== r.right ? row(there) : ''}</section>`;
  }
  /** One page of a story, with that offer: below the introduction, or on top for a child who came in further along.
   *  In an earlier story that a child was sent to, the way back to the later one stands on top. */
  function page() {
    const html = PAGES[S.step](), extra = S.to ? row(btn('return', t('ui.goOn', { name: t(`machines.${S.to}.name`) }))) : recall();
    return S.step || S.to ? html.replace('</h1>', `</h1>${extra}`) : html + extra;
  }

  const PAGES = [
    () => `<h1>${m('intro.title')}</h1>${m('intro.text').map((p) => `<p>${p}</p>`).join('')}`,
    () => {
      const p = m('push');
      if (!S.trail) return `<h1>${p.title}</h1><p>${p.ask}</p>${row(...Object.entries(p.options).map(([k, l]) => btn(`first-${k}`, l)))}${say(S.msg && m(S.msg))}`;
      return `<h1>${p.title}</h1><ol class="trail">${M().trail.slice(0, S.trail).map((id, i) => `<li>${box(TRAIL[id])}${p.trail[i]}</li>`).join('')}</ol>${S.trail < 4 ? `<p>${p.trace[S.trail - 1]}</p>${row(btn('trace', t('ui.stepBack'), 'class="go"'))}` : say(p.done) + row(...sources(S.m).map((k) => btn(`source-${k}`, t(`ui.sources.${k}`))), S.m !== 'sun' && M().trail.includes('sun') ? btn('sunny', t('ui.sun')) : '')}`;
    },
    () => {
      const p = m('helpers'), h = M().helpers.find((x) => x.id === S.spot), w = h && p.items[h.id];
      // The forever machine hides its source, so its name stays out until that case is solved.
      const uses = S.m === 'power' && h ? Object.keys(MACHINES).filter((k) => sources(k).includes(h.id) && (k !== 'forever' || k === S.from || solved.includes(k))) : [];
      return `<h1>${p.title}</h1>${h ? `<div class="card"><svg viewBox="0 0 120 80" aria-hidden="true">${h.pic}</svg><div><b>${w.name}</b>${w.kind === w.name ? '' : w.kind}${h.curious ? curious() : ''}</div></div>${h.modes ? row(...h.modes.map((k) => btn(`mode-${k}`, w.modes[k], `aria-pressed="${S.mode === k}"`))) : ''}${h.before && !S.found.includes(h.before) && !solved.includes(S.m) ? `<section class="recall"><h2>${t('ui.first')}</h2><p>${w.before}</p>${row(btn(`basis-${h.before}`, t('ui.goTo', { name: p.items[h.before].name })))}</section>` : ''}<p>${h.modes ? w.modeSay[S.mode] : w.say}</p>${closeup() ? row(btn('whole', t('ui.whole')), btn('still', t(S.still ? 'ui.turn' : 'ui.stop')), LAB.PARTS[`${S.m}/${h.id}`] ? btn('try', t('lab.try')) : '') : ''}` : `<p>${p.ask}</p>`}${h?.also ? `<p>${w.also}</p>${row(...h.also.map((k) => btn(`also-${k}`, t(`machines.${k.split('/')[0]}.name`))))}` : ''}${uses.length ? `<p>${t('ui.uses')}</p>${row(...uses.map((k) => btn(`push-${k}`, t(`machines.${k}.name`), k === S.from ? 'class="go"' : '')))}` : ''}${row(...M().helpers.map((x) => btn(`help-${x.id}`, p.items[x.id].name, `aria-pressed="${S.found.includes(x.id)}"`)))}${S.found.length === M().helpers.length ? say(p.done) : ''}`;
    },
    () => {
      const p = m('trade'), r = p.rounds[S.round], won = S.won.includes(S.round) && !busy, off = busy ? 'disabled' : '';
      return `<h1>${r.title}</h1><p>${r.ask}</p>${row(...Object.entries(r.options).map(([k, l]) => btn(`pick-${k}`, l, `aria-pressed="${S.pick === k}" ${off}`)), btn('ride', r.go, `class="go" ${S.pick && !busy ? '' : 'disabled'}`))}${say(S.msg && m(S.msg))}${won ? (r.next ? row(btn('round', r.next, 'class="go"')) : `<p>${p.sum}</p>`) : ''}`;
    },
    () => {
      const p = m('friction'), ids = M().grounds;
      if (!S.guess) return `<h1>${p.title}</h1><p>${p.ask}</p>${row(...ids.map((k) => btn(`guess-${k}`, p.options[k])), btn('guess-none', p.none))}`;
      const all = S.rolled.length === ids.length && !busy;
      return `<h1>${p.title}</h1><p>${p.meet}</p>${row(...ids.map((k) => btn(`roll-${k}`, p.options[k], `aria-pressed="${S.rolled.includes(k)}" ${busy ? 'disabled' : ''}`)))}${say(all ? `${S.guess === 'none' ? p.right : p.surprise} ${p.done}` : S.msg && m(S.msg))}${all && M().rubs !== false ? row(btn('rub', t('lab.rub'))) : ''}`;
    },
    () => {
      const p = m('book'), on = row(...(kin(S.m) ? [btn('kin', t(`ui.kin.${S.m}`), M().grew ? '' : 'class="go"')] : []), btn('home', t('ui.home'), kin(S.m) && !M().grew ? '' : 'class="go"'), btn('map', t('map.title')), btn('again', t('ui.again')));
      if (M().clues) {
        const all = S.clues.length === Object.keys(M().clues).length;
        return `<h1>${all ? p.title : p.ask}</h1><ul class="book">${Object.entries(p.clues).map(([k, c]) => `<li><b>${c.ask}</b>${S.clues.includes(k) ? c.say : `${row(...Object.entries(c.options).map(([o, l]) => btn(`clue-${k}-${o}`, l)))}${S.hint?.startsWith(k) ? say(m(`book.clues.${S.hint}`)) : ''}`}</li>`).join('')}</ul>${all ? say(p.home) + on : ''}`;
      }
      return `<h1>${p.title}</h1><ul class="book">${p.items.map(([q, a]) => `<li><b>${q}</b>${a}</li>`).join('')}</ul>${p.compare ? `<h2>${p.compare.title}</h2>${curious()}<p>${p.compare.ask}</p>${row(...Object.entries(p.compare.items).map(([k, c]) => btn(`compare-${k}`, c.ask, `aria-pressed="${S.compare === k}"`)))}${say(S.compare && p.compare.items[S.compare].say)}<p>${p.compare.sum}</p>` : ''}${say(p.home)}${on}`;
    },
  ];
  /** What is left to do before the next page opens: { say, at } with the place to tap, or null. */
  function todo() {
    const left = (all, done) => ({ n: all.length - done.length }), open = '#panel .row button[aria-pressed="false"]';
    if (busy) return { say: t('ui.todo.watch'), at: '#next' };
    if (S.step === 1 && S.trail < 4) return S.trail ? { say: t('ui.todo.trace', { go: t('ui.stepBack') }), at: '#trace' } : { say: t('ui.todo.answer'), at: '#panel .row' };
    if (S.step === 2 && S.found.length < M().helpers.length) return { say: t('ui.todo.helpers', left(M().helpers, S.found)), at: '#panel [id^="help-"][aria-pressed="false"]' };
    if (S.step === 3) {
      const r = m('trade').rounds[S.round];
      if (S.won.includes(S.round)) return r.next ? { say: t('ui.todo.round', { go: r.next }), at: '#round' } : null;
      return S.msg ? { say: t('ui.todo.other'), at: open } : S.pick ? { say: t('ui.todo.go', { go: r.go }), at: '#ride' } : { say: t('ui.todo.answer'), at: open };
    }
    if (S.step === 4 && !S.guess) return { say: t('ui.todo.guess'), at: '#panel .row' };
    if (S.step === 4 && S.rolled.length < M().grounds.length) return { say: t('ui.todo.all', left(M().grounds, S.rolled)), at: open };
    if (S.step === 5 && M().clues && S.clues.length < 3) return { say: t('ui.todo.clues', left(Object.keys(M().clues), S.clues)), at: '#panel .book button' };
    return null;
  }
  /** The way out, the same on every page: to the start page and one step back */
  const exits = () => `<button id="start" data-a="home">${face('home', t('ui.start'))}</button>${btn('prev', t('ui.back'))}`;
  function storyNav() {
    const left = todo(), n = S.step;
    return `<nav><span class="dots" role="img" aria-label="${t('ui.part', { n: n + 1, m: PAGES.length })}">${PAGES.map((_, i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>${left ? `<p id="todo">${left.say}</p>` : n && n < 5 ? `<p id="todo" class="done">${t('ui.todo.done')}</p>` : ''}<div>${exits()}${n < 5 ? btn('next', n ? t('ui.next') : t('ui.open'), `class="go" ${left ? 'aria-disabled="true" aria-describedby="todo"' : ''}`) : ''}</div></nav>`;
  }
  /** "Next" was tapped too early: show what is missing and where */
  function nudge() {
    const at = document.querySelector(todo().at);
    at?.scrollIntoView({ block: 'nearest', behavior: calm ? 'instant' : 'smooth' });
    for (const e of [$('#todo'), at]) { if (!e) continue; e.classList.remove('nudge'); void e.offsetWidth; e.classList.add('nudge'); }
  }
  /** On small screens the picture scrolls away. Bring it back when something happens in it. */
  const watch = () => { if ($('#stage').getBoundingClientRect().top < -40) $('#stage').scrollIntoView({ block: 'start', behavior: calm ? 'instant' : 'smooth' }); };
  /** An answer can appear below the edge of the screen. Bring it into view. */
  const reveal = () => [...$(Q ? '#sheet' : '#panel').querySelectorAll('.say')].at(-1)?.scrollIntoView({ block: 'nearest', behavior: calm ? 'instant' : 'smooth' });

  // The switch appears as soon as a second language is registered.
  const languages = () => (Object.keys(LANG).length < 2 ? '' : `<div class="row" role="group" aria-label="${t('ui.language')}">${Object.entries(LANG).map(([c, l]) => btn(`lang-${c}`, l.name, `lang="${c}" aria-pressed="${c === I18N.code}"`)).join('')}</div>`);

  // The lab. The hall shows all stations. A station has experiments, where one part can be swapped,
  // and tasks, where only one part does the job.
  const blank = new Proxy({}, { get: () => '' }); // no words in small pictures
  const labName = (id) => t(LAB.TASKS[id] ? `lab.tasks.${id}.name` : `lab.items.${id}.name`);
  const done = (id) => (cracked.includes(id) ? ` <small>${t('lab.done')}</small>` : '');
  const labLink = (p, label, extra = '') => `<button data-a="lab-${p}" ${extra}>${face(`lab-${p}`, label)}</button>`;
  const station = (id) => Object.keys(LAB.STATIONS).find((k) => LAB.STATIONS[k].includes(id));
  function hall() {
    const w = t('lab'), q = asked;
    return `<h1>${w.title}</h1><p>${w.lead}</p><ul class="stations">${Object.entries(LAB.STATIONS).map(([k, pages]) => {
      const tasks = pages.filter((id) => LAB.TASKS[id]), all = tasks.every((id) => cracked.includes(id));
      return `<li><button data-a="lab-${k}"><svg viewBox="0 -14 400 252" aria-hidden="true">${LAB[k] ? LAB[k].draw(1.5, blank, LAB.settings(k)) : LAB.TASKS[k].draw(0, blank)}</svg><span><b>${w.stations[k]}</b><i>${t(tasks.length < pages.length ? 'lab.count' : 'lab.countTasks', { n: pages.length - tasks.length, m: tasks.length })}</i>${all ? `<small>${w.done}</small>` : ''}</span></button></li>`;
    }).join('')}</ul>
      <h2>${w.when}</h2>${row(...Object.keys(LAB.QUESTIONS).map((k) => btn(`ask-${k}`, w.questions[k].ask, `aria-pressed="${q === k}"`)))}${q ? `${say(w.questions[q].say)}${row(...LAB.QUESTIONS[q].map((p) => labLink(p, labName(p.split('/')[0]))))}` : ''}${'speechSynthesis' in self ? btn('hear', t('ui.hear')) : ''}<nav><div>${exits()}</div></nav>`;
  }
  function labPage() {
    const w = t('lab'), k = station(L.id), pages = LAB.STATIONS[k], after = LAB.pages[LAB.pages.indexOf(L.id) + 1];
    const next = !after ? '' : `<button class="go" data-a="lab-${after}">${face('round', pages.includes(after) ? t(LAB.TASKS[after] ? 'lab.nextTask' : 'lab.next', { name: labName(after) }) : t('lab.nextStation', { name: w.stations[after] }))}</button>`;
    return `<p class="page">${t('lab.page', { name: w.stations[k], n: pages.indexOf(L.id) + 1, m: pages.length })}</p>${LAB.TASKS[L.id] ? taskPage(next) : tryPage(next)}
      <h2>${t('lab.here', { name: w.stations[k] })}</h2>${row(...pages.map((id) => labLink(id, labName(id) + done(id), id === L.id ? 'aria-current="page" disabled' : '')))}${row(btn('hall', w.all))}`;
  }
  function taskPage(next) {
    const w = t(`lab.tasks.${L.id}`), { ends } = LAB.TASKS[L.id], end = ends[L.pick], won = end === 'works';
    const ask = `<section class="recall" id="think"><h2>${t('lab.guess')}</h2>${row(...LAB.ENDS.filter((k) => Object.values(ends).includes(k)).map((k) => btn(`guess-${k}`, t(`lab.ends.${k}`))))}${row(btn('run', t('lab.run')))}</section>`;
    const guessed = L.guess ? `<p class="page">${t(L.guess === end ? 'lab.guessed' : 'lab.surprise', { guess: t(`lab.ends.${L.guess}`) })}</p>` : '';
    return `<h1>${w.name}</h1><p>${w.what}</p><div class="set" role="group" aria-label="${w.ask}"><b>${w.ask}</b>${row(...Object.keys(ends).map((o) => btn(`part-${o}`, w.options[o], `aria-pressed="${L.pick === o}"`)))}</div>
      ${!L.pick ? '' : !L.ran ? ask : `${guessed}<p class="say ${won ? 'won' : ''}" role="status"><b>${t(won ? 'lab.won' : 'lab.again')}</b> ${w.say[L.pick]}</p>${won ? row(next) : ''}`}`;
  }
  function tryPage(next) {
    const w = t('lab'), e = LAB[L.id], item = w.items[L.id], g = e.gain(L.set), unit = e.unit || 24, load = e.weight?.(L.set) || 1, far = e.way?.(L.set) || g, time = e.time?.(L.set), you = item.you || w.you, free = Object.keys(e.set)[0];
    const bar = (who, v, c) => `<span>${who}</span><i class="${c}" style="width:${Math.min(100, unit * v).toFixed(1)}%"></i>`;
    const daily = typeof item.daily === 'string' ? item.daily : item.daily[L.set[free]];
    return `<h1>${item.name}</h1><p>${item.what}</p>
      ${Object.entries(e.set).map(([c, all]) => `<div class="set" role="group" aria-label="${item.set[c].name}"><b>${item.set[c].name}</b>${row(...all.map((o) => btn(`set-${c}-${o}`, item.set[c][o], `aria-pressed="${L.set[c] === o}"`)))}</div>`).join('')}
      <ul class="effects">${e.effects(L.set, g).map((k) => `<li class="${k}">${w.effects[k]}</li>`).join('')}</ul>
      ${say(e.says(L.set).map((k) => item.say[k]).join(' '))}
      ${e.bars ? `<div class="bars own" aria-hidden="true"><div>${e.bars(L.set).map(([k, v, c]) => bar(item.bars[k], (100 * v) / unit, c)).join('')}</div></div>` : `<div class="bars" aria-hidden="true"><b>${w.force}</b><div>${bar(you, load / g, 'you')}${bar(item.load, load, 'load')}</div><b>${w.way}</b><div>${bar(you, far, 'you')}${bar(item.load, 1, 'load')}</div>${e.time ? `<b>${w.time}</b><div>${time ? bar(item.load, time, 'time') : `<span>${w.never}</span>`}</div>` : ''}</div>`}
      <p class="daily"><b>${w.daily}</b> ${daily}</p><p>${item.note || w.note}</p>${row(btn('still', t(L.still ? 'ui.turn' : 'ui.stop')), next)}`;
  }

  // A short outlook below the machines, not stories of their own
  const extras = () => Object.entries(EXTRAS).map(([x, pics]) => {
    const w = t(`extras.${x}`);
    return `<section class="extras" id="extras-${x}"><h2>${w.title}</h2><p>${w.lead}</p><ol>${Object.entries(pics).map(([k, pic]) => `<li><svg viewBox="0 0 120 80" aria-hidden="true">${pic}</svg><h3>${w.items[k].name}</h3><p>${w.items[k].say}</p></li>`).join('')}</ol>${w.rule ? `<p><strong>${w.rule}</strong></p>` : ''}<p>${w.home}</p>${w.link ? `<button data-a="open-power">${face('push-power', w.link)}</button>` : ''}</section>`;
  }).join('');

  // Two pages without a stage: a letter to parents, and cards with experiments to print
  const sheet = {
    lab: hall,
    parents: (w) => `<h1>${w.title}</h1><p>${w.lead}</p>${w.parts.map(([title, ...text]) => `<h2>${title}</h2>${text.map((p) => `<p>${p}</p>`).join('')}`).join('')}${row(btn('cards', t('cards.title'), 'class="go"'))}<nav><div>${exits()}</div></nav>`,
    cards: (w) => `<div class="screen"><h1>${w.title}</h1><p>${w.lead}</p>${row(btn('print', w.print, 'class="go"'))}</div>${Object.entries(CARDS).map(([k, pic]) => {
      const c = w.items[k];
      return `<article><header><svg viewBox="0 0 120 80" aria-hidden="true">${pic}</svg><h2>${c.name}</h2></header>${c.need ? `<p><b>${w.need}</b> ${c.need}</p>` : ''}<ol>${c.steps.map((x) => `<li>${x}</li>`).join('')}</ol><p class="say"><b>${w.notice}</b> ${c.notice}</p><p class="found"><b>${w.found}</b></p></article>`;
    }).join('')}<nav><div>${exits()}</div></nav>`,
  };

  // The map: all places, and the shortcuts of the one that the child tapped
  const broad = matchMedia('(min-width: 1100px)');
  const thumb = (k) => (k === 'lab' ? LAB.gears.draw(1.2, { mine: '', other: '' }, LAB.settings('gears')) : MACHINES[k].draw(fresh(k), MACHINES[k].pose(fresh(k)), ''));
  function mapPage() {
    const w = t('map'), A = broad.matches ? MAP.wide : MAP.tall, here = latest(), links = near(P.at, solved), secret = P.at === 'forever' && !links.length;
    const say = secret ? w.secret : P.at === 'lab' ? w.lab : w[links.length > 1 ? 'ways' : 'way'];
    const place = (k) => {
      const [x, y] = A.at[k], is = [been(k) ? 'seen' : '', links.includes(k) ? 'near' : ''].join(' ');
      const label = [w.places[k], solved.includes(k) ? w.is.solved : w.is[been(k) ? 'seen' : 'fresh'], ...(k === here ? [w.is.here] : [])].join(', ');
      return `<button id="place-${k}" data-a="place-${k}" class="place ${is}" style="--x:${x};--y:${y}" aria-label="${label}" aria-pressed="${k === P.at}"><span><svg viewBox="0 -14 400 252" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${thumb(k)}</svg>${solved.includes(k) ? `<svg class="star" viewBox="0 0 24 24" aria-hidden="true">${MAP.star}</svg>` : ''}${k === here ? `<svg class="pin" viewBox="0 0 30 40" aria-hidden="true">${MAP.pin}</svg>` : ''}</span><b>${w.places[k]}</b></button>`;
    };
    return `<header><div><h1>${w.title}</h1><p>${w.lead}</p></div>${exits()}</header>
      <div class="sea"><div class="land" style="--w:${A.w};--h:${A.h};--r:${A.r}"><svg viewBox="0 0 ${A.w} ${A.h}" aria-hidden="true">${MAP.ground(A)}${MAP.shortcuts(A, P.at, links)}</svg>${Object.entries(A.names).map(([k, [x, y]]) => `<strong style="--x:${x};--y:${y}">${w.lands[k]}</strong>`).join('')}${MAP.road.map(place).join('')}</div></div>
      <ul class="legend">${Object.entries(MAP.legend).map(([k, pic]) => `<li><svg viewBox="0 0 34 34" aria-hidden="true">${pic}</svg>${w.legend[k]}</li>`).join('')}</ul>
      <div class="ticket" aria-live="polite"><div><h2>${w.places[P.at]}</h2><button id="open-${P.at}" data-a="open-${P.at}" class="go">${face('open', t('ui.open'))}</button></div><p>${say}</p>${links.length ? row(...links.map((k) => btn(`walk-${k}`, w.places[k]))) : ''}</div>`;
  }
  /** Brings a place into view, above the ticket at the bottom of a phone */
  const look = (k, how) => document.getElementById(`place-${k}`).scrollIntoView({ block: 'center', behavior: how && !calm ? 'smooth' : 'instant' });

  function show() {
    const id = document.activeElement?.id;
    document.body.className = Q ? `sheet ${Q}` : P ? 'atlas' : S || L ? `story${closeup() ? ' zoom' : ''}` : 'shelf';
    $('#atlas').innerHTML = P ? mapPage() : '';
    $('#sheet').innerHTML = Q ? `${sheet[Q](t(Q))}` : '';
    $('#shelf').innerHTML = S || L || P || Q ? '' : `<header><h1>${t('ui.title')}</h1><p>${t('ui.lead')}</p>${languages()}</header><button id="map" class="lab sea" data-a="map"><svg viewBox="0 30 880 740" aria-hidden="true">${MAP.small(MAP.road.filter(been))}</svg><span><b>${t('map.title')}</b>${t('map.card')}<em>${face('map', t('map.enter'))}</em></span></button><button id="open-lab" class="lab" data-a="open-lab"><svg viewBox="0 -14 400 252" aria-hidden="true">${LAB.gears.draw(1.2, { mine: '', other: '' }, LAB.settings('gears'))}</svg><span><b>${t('lab.title')}</b>${t('lab.lead')}<em>${face('lab-lab', t('lab.enter'))}</em></span></button><ul>${order().map((k) => {
      const s = fresh(k);
      return `<li><button id="open-${k}" data-a="open-${k}"><svg viewBox="0 -14 400 252" aria-hidden="true">${MACHINES[k].draw(s, MACHINES[k].pose(s), '')}</svg><span><b>${t(`machines.${k}.name`)}</b>${unfinished(paused[k]) ? `<small class="on">${t('ui.paused')}</small>` : solved.includes(k) ? `<small>${t('ui.solved')}</small>` : ''}</span></button></li>`;
    }).join('')}</ul>${extras()}<footer><button id="cards" data-a="cards"><b>${face('cards', t('cards.title'))}</b>${t('cards.card')}</button><button id="parents" data-a="parents"><b>${face('parents', t('parents.title'))}</b>${t('parents.card')}</button></footer>`;
    if (S) {
      $('#scene').setAttribute('aria-label', m('scene'));
      $('#panel').innerHTML = `${page()}${'speechSynthesis' in self ? btn('hear', t('ui.hear')) : ''}${storyNav()}`;
    }
    if (L) {
      $('#scene').setAttribute('aria-label', labName(L.id));
      $('#panel').innerHTML = `${labPage()}${'speechSynthesis' in self ? btn('hear', t('ui.hear')) : ''}<nav><div>${exits()}</div></nav>`;
    }
    document.title = Q ? t(`${Q}.title`) : P ? t('map.title') : L ? labName(L.id) : S ? m('intro.title') : t('ui.title');
    if (id) document.getElementById(id)?.focus({ preventScroll: true });
  }
  function solve() { if (!solved.includes(S.m)) { solved.push(S.m); save('solved', solved); } }
  function step(n) {
    S.step = n; S.msg = null; pose();
    if (n === 5 && !M().clues) solve();
    show(); scrollTo(0, 0);
  }
  /** where: 'lab', 'lab/lever/near', 'crane', 'crane/push' (its first push, already traced), 'power/compare' (the notebook with a comparison), 'crane/friction', 'cards', 'parents' or 'power/wind' (one helper). */
  function open(where) {
    const [k, part] = where.split('/'), behind = Q;
    for (const s of [S, kept?.S]) if (unfinished(s)) paused[s.m] = s;
    cancelAnimationFrame(anim); busy = false; L = null; P = null; Q = null;
    if (kept?.where === where) { S = kept.S; kept = null; pose(); show(); scrollTo(0, 0); return; }
    if (sheet[k] && !part) { if (k === 'lab') visit(k); S = null; Q = k; back = k === 'lab' ? base : k === 'cards' && behind === 'parents' ? behind : ''; show(); scrollTo(0, 0); return; }
    if (k === 'map') { S = null; base = 'map'; P = { at: latest() }; show(); scrollTo(0, 0); if (!broad.matches) look(P.at); return; }
    if (k === 'lab') {
      visit(k);
      const [, id, ...given] = where.split('/'), at = LAB.pages.includes(id) ? id : LAB.pages[0], task = !!LAB.TASKS[at];
      S = null; L = { id: at, set: task ? null : LAB.settings(at, given), pick: null, still: task || calm }; angle = task ? 0 : 0.6;
      draw(); show(); scrollTo(0, 0); return;
    }
    const again = unfinished(paused[k]) ? paused[k] : null;
    if (again) Object.assign(again, { from: came || again.from, to: prep });
    S = MACHINES[k] ? again || { ...fresh(k), from: came, to: prep } : null; came = null; prep = null; kept = null; delete paused[k];
    if (S) visit(k); else base = '';
    if (S && part === 'push') Object.assign(S, { step: 1, trail: 4 });
    if (S && part === 'friction') S.step = 4;
    if (S && part === 'compare') Object.assign(S, { step: 5, compare: Object.keys(M().compare)[0] });
    const helper = S && M().helpers.find((h) => h.id === part);
    if (helper) S.step = 2;
    if (S && !again) S.entry = S.step;
    if (S) pose();
    if (helper) spot(part); else show();
    scrollTo(0, 0);
    if (S?.compare) document.querySelector('#panel h2').scrollIntoView({ block: 'center' });
  }
  const goto = (k) => { if (location.hash.slice(1) === k) open(k); else location.hash = k; };
  /** Go somewhere else from a helper or from friction. The story waits under its own address, so the browser's back button finds it too. */
  function leave(to) { const where = `${S.m}/${S.step === 4 ? 'friction' : S.spot}`; kept = { S, where }; history.replaceState(null, '', `#${where}`); goto(to); }
  function spot(id) {
    S.spot = id; S.mode = M().helpers.find((h) => h.id === id).modes?.[0] || null;
    if (calm) S.still = true;
    if (!S.found.includes(id)) S.found.push(id);
    draw(); show(); watch();
  }

  /** Runs a task with the part the child picked. guess: what the child thinks will happen, or null */
  function trial(guess) {
    Object.assign(L, { guess, ran: true, still: calm }); angle = calm ? 9 : 0;
    if (LAB.TASKS[L.id].ends[L.pick] === 'works' && !cracked.includes(L.id)) { cracked.push(L.id); save('tasks', cracked); }
    draw(); show(); watch();
  }

  function act(a) {
    const [k, v, x] = a.split('-');
    self.speechSynthesis?.cancel();
    const DO = {
      open: () => { kept = null; goto(v); }, home: () => goto(''), again: () => { delete paused[S.m]; open(S.m); },
      next: () => (todo() ? nudge() : step(S.step + 1)), prev: () => (Q ? goto(kept?.where || back) : P ? goto(kept?.where || '') : L ? goto(kept?.where || 'lab') : S.step ? step(S.step - 1) : S.to ? goto(S.to) : goto(S.from ? `${S.from}/push` : base)),
      map: () => { if (S) kept = { S, where: S.m }; goto('map'); }, place: () => { P.at = v; show(); }, walk: () => { P.at = v; show(); look(v, true); $(`#place-${v}`).focus({ preventScroll: true }); },
      source: () => { came = S.m; goto(v === 'all' ? 'power' : `power/${v}`); }, push: () => goto(`${v}/push`), kin: () => goto(kin(S.m)),
      sunny: () => { prep = S.m; goto('sun'); },
      basis: () => { if (v) return spot(v); prep = S.m; goto(RECALL[S.m].from); }, return: () => goto(S.to), recall: () => { S.recall = v; show(); reveal(); },
      lang: () => { I18N.use(v); show(); },
      first: () => { if (v === M().first) { S.trail = 1; S.msg = null; } else S.msg = `push.wrong.${v}`; show(); reveal(); },
      trace: () => { S.trail++; show(); },
      help: () => spot(v),
      mode: () => { S.mode = v; draw(); show(); },
      whole: () => { S.spot = null; draw(); show(); },
      try: () => leave(`lab/${LAB.PARTS[`${S.m}/${S.spot}`]}`), also: () => leave(v),
      rub: () => leave('lab/friction'), cards: () => goto('cards'), parents: () => goto('parents'), print: () => print(),
      clue: () => { if (M().clues[v] === x) { S.clues.push(v); S.hint = null; if (S.clues.length === Object.keys(M().clues).length) solve(); } else S.hint = `${v}.wrong.${x}`; draw(); show(); },
      lab: () => goto(`lab/${v}`),
      set: () => { L.set[v] = x; draw(); show(); },
      ask: () => { asked = asked === v ? null : v; show(); reveal(); }, hall: () => goto('lab'),
      part: () => { Object.assign(L, { pick: v, guess: null, ran: false, still: true }); draw(); show(); $('#think').scrollIntoView({ block: 'nearest', behavior: calm ? 'instant' : 'smooth' }); },
      guess: () => { if (L) return trial(v); S.guess = v; show(); }, run: () => trial(null),
      still: () => { const now = S || L; now.still = !now.still; draw(); show(); },
      pick: () => { S.pick = v; S.msg = null; pose(); show(); },
      ride,
      round: () => { const all = Object.keys(M().rounds); S.round = all[all.indexOf(S.round) + 1]; S.pick = null; S.msg = null; pose(); show(); },
      compare: () => { S.compare = S.compare === v ? null : v; draw(); show(); },
      roll: () => coast(v),
      hear() {
        const u = new SpeechSynthesisUtterance([...$(Q ? '#sheet' : '#panel').querySelectorAll('h1,p,li,.card div')].map((e) => e.innerText).join('. '));
        u.lang = LANG[I18N.code].voice; u.rate = 0.9; speechSynthesis.speak(u);
      },
    };
    DO[k]();
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]'), g = e.target.closest('[data-spot]');
    if (b && !b.disabled) act(b.dataset.a); else if (g) spot(g.dataset.spot);
  });
  $('#scene').addEventListener('keydown', (e) => { const g = e.target.closest('[data-spot]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); spot(g.dataset.spot); } });
  addEventListener('hashchange', () => open(location.hash.slice(1)));

  broad.addEventListener('change', () => { if (P) show(); });

  history.scrollRestoration = 'manual'; // every page chooses its own place to start
  I18N.start();
  const start = (d) => { if (d?.m && MACHINES[d.m]) { S = { ...fresh(d.m), ...d }; pose(); show(); } else open(location.hash.slice(1)); };
  // After the first visit the site also opens without internet (sw.js). A new version is ready in the
  // background; it only takes over at once while nobody is playing.
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !self.claude) {
    const had = navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !S && !L && !P && !Q) location.reload(); });
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  const hot = self.claude?.hot;
  hot?.snapshot?.(() => S || {});
  if (hot?.ready) hot.ready(start); else start(hot?.data);
}
