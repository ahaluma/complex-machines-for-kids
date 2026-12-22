// The story engine. Every machine has the same six parts: open it, first push, helpers, trade-off,
// friction, notebook. A machine (such as js/bike.js) brings its pictures and movement, a
// language (lang/*.js) brings the words. Nothing here is specific to one machine or language.
{
  const $ = (s) => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fresh = (m) => ({ m, step: 0, msg: null, trail: 0, found: [], spot: null, mode: null, still: false, round: Object.keys(MACHINES[m].rounds)[0], pick: null, won: [], guess: null, rolled: [], land: null });
  let S = null, V = {}, anim = 0, busy = false;
  // Where a machine's push comes from: steps of the trail that have a source in the power story.
  const SOURCE = { legs: 'hand', arm: 'hand', turbine: 'wind', battery: 'battery', plug: 'all' };
  const sources = (k) => (k === 'power' ? [] : [...new Set(MACHINES[k].trail.map((id) => SOURCE[id]).filter(Boolean))]);
  let came = null; // the machine that linked to the power story
  let solved = [];
  try { solved = JSON.parse(localStorage.getItem('solved')) || []; } catch {}

  const M = () => MACHINES[S.m], m = (path) => t(`machines.${S.m}.${path}`);
  const btn = (act, label, extra = '') => `<button id="${act}" data-a="${act}" ${extra}>${label}</button>`;
  const say = (text) => (text ? `<p class="say">${text}</p>` : '');
  const row = (...b) => `<div class="row">${b.join('')}</div>`;

  // A helper can have a close-up that fills the stage. It keeps turning, and a finger can turn it too.
  const closeup = () => (S?.step === 2 && S.spot && M().closeups?.[S.spot]) || null;
  let angle = 0.6, spin = 0;
  function drawCloseup() { $('#scene').innerHTML = closeup()(angle, m(`helpers.items.${S.spot}.parts`), S.mode); }
  function turn() {
    cancelAnimationFrame(spin);
    document.body.classList.toggle('zoom', !!closeup());
    if (!closeup()) return;
    drawCloseup();
    if (S.still) return;
    let last = performance.now();
    const go = (n) => {
      if (!closeup() || S.still) return;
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
    pose(); S.msg = null;
    busy = true; show();
    const end = () => { busy = false; done(); draw(); show(); };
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

  const PAGES = [
    () => `<h1>${m('intro.title')}</h1>${m('intro.text').map((p) => `<p>${p}</p>`).join('')}`,
    () => {
      const p = m('push');
      if (!S.trail) return `<h1>${p.title}</h1><p>${p.ask}</p>${row(...Object.entries(p.options).map(([k, l]) => btn(`first-${k}`, l)))}${say(S.msg && m(S.msg))}`;
      return `<h1>${p.title}</h1><ol class="trail">${M().trail.slice(0, S.trail).map((id, i) => `<li>${box(TRAIL[id])}${p.trail[i]}</li>`).join('')}</ol>${S.trail < 4 ? `<p>${p.trace[S.trail - 1]}</p>${row(btn('trace', t('ui.stepBack'), 'class="go"'))}` : say(p.done) + row(...sources(S.m).map((k) => btn(`source-${k}`, t(`ui.sources.${k}`))))}`;
    },
    () => {
      const p = m('helpers'), h = M().helpers.find((x) => x.id === S.spot), w = h && p.items[h.id];
      // The forever machine hides its source, so its name stays out until that case is solved.
      const uses = S.m === 'power' && h ? Object.keys(MACHINES).filter((k) => sources(k).includes(h.id) && (k !== 'forever' || k === S.from || solved.includes(k))) : [];
      return `<h1>${p.title}</h1>${h ? `<div class="card"><svg viewBox="0 0 120 80" aria-hidden="true">${h.pic}</svg><div><b>${w.name}</b>${w.kind === w.name ? '' : w.kind}</div></div>${h.modes ? row(...h.modes.map((k) => btn(`mode-${k}`, w.modes[k], `aria-pressed="${S.mode === k}"`))) : ''}<p>${h.modes ? w.modeSay[S.mode] : w.say}</p>${closeup() ? row(btn('whole', t('ui.whole')), btn('still', t(S.still ? 'ui.turn' : 'ui.stop'))) : ''}` : `<p>${p.ask}</p>`}${uses.length ? `<p>${t('ui.uses')}</p>${row(...uses.map((k) => btn(`push-${k}`, t(`machines.${k}.name`), k === S.from ? 'class="go"' : '')))}` : ''}${row(...M().helpers.map((x) => btn(`help-${x.id}`, p.items[x.id].name, `aria-pressed="${S.found.includes(x.id)}"`)))}${S.found.length === M().helpers.length ? say(p.done) : ''}`;
    },
    () => {
      const p = m('trade'), r = p.rounds[S.round], won = S.won.includes(S.round) && !busy, off = busy ? 'disabled' : '';
      return `<h1>${r.title}</h1><p>${r.ask}</p>${row(...Object.entries(r.options).map(([k, l]) => btn(`pick-${k}`, l, `aria-pressed="${S.pick === k}" ${off}`)), btn('ride', r.go, `class="go" ${S.pick && !busy ? '' : 'disabled'}`))}${say(S.msg && m(S.msg))}${won ? (r.next ? row(btn('round', r.next, 'class="go"')) : `<p>${p.sum}</p>`) : ''}`;
    },
    () => {
      const p = m('friction'), ids = M().grounds;
      if (!S.guess) return `<h1>${p.title}</h1><p>${p.ask}</p>${row(...ids.map((k) => btn(`guess-${k}`, p.options[k])), btn('guess-none', p.none))}`;
      const all = S.rolled.length === ids.length && !busy;
      return `<h1>${p.title}</h1><p>${p.meet}</p>${row(...ids.map((k) => btn(`roll-${k}`, p.options[k], `aria-pressed="${S.rolled.includes(k)}" ${busy ? 'disabled' : ''}`)))}${say(all ? `${S.guess === 'none' ? p.right : p.surprise} ${p.done}` : S.msg && m(S.msg))}`;
    },
    () => {
      const p = m('book');
      return `<h1>${p.title}</h1><ul class="book">${p.items.map(([q, a]) => `<li><b>${q}</b>${a}</li>`).join('')}</ul>${say(p.home)}${row(btn('home', t('ui.home'), 'class="go"'), btn('again', t('ui.again')))}`;
    },
  ];
  const ready = () => !busy && [true, S.trail === 4, S.found.length === M().helpers.length, S.won.length === 2, S.rolled.length === M().grounds.length, true][S.step];

  // The switch appears as soon as a second language is registered.
  const languages = () => (Object.keys(LANG).length < 2 ? '' : `<div class="row" role="group" aria-label="${t('ui.language')}">${Object.entries(LANG).map(([c, l]) => btn(`lang-${c}`, l.name, `lang="${c}" aria-pressed="${c === I18N.code}"`)).join('')}</div>`);

  // A short outlook below the machines, not stories of their own
  const extras = () => Object.entries(EXTRAS).map(([x, pics]) => {
    const w = t(`extras.${x}`);
    return `<section class="extras" id="extras-${x}"><h2>${w.title}</h2><p>${w.lead}</p><ol>${Object.entries(pics).map(([k, pic]) => `<li><svg viewBox="0 0 120 80" aria-hidden="true">${pic}</svg><h3>${w.items[k].name}</h3><p>${w.items[k].say}</p></li>`).join('')}</ol>${w.rule ? `<p><strong>${w.rule}</strong></p>` : ''}<p>${w.home}</p>${w.link ? `<button data-a="open-power">${w.link}</button>` : ''}</section>`;
  }).join('');

  function show() {
    const id = document.activeElement?.id;
    document.body.className = S ? `story${closeup() ? ' zoom' : ''}` : 'shelf';
    $('#shelf').innerHTML = S ? '' : `<header><h1>${t('ui.title')}</h1><p>${t('ui.lead')}</p>${languages()}</header><ul>${Object.keys(MACHINES).map((k) => {
      const s = fresh(k);
      return `<li><button id="open-${k}" data-a="open-${k}"><svg viewBox="0 -14 400 252" aria-hidden="true">${MACHINES[k].draw(s, MACHINES[k].pose(s), '')}</svg><span><b>${t(`machines.${k}.name`)}</b>${solved.includes(k) ? `<small>${t('ui.solved')}</small>` : ''}</span></button></li>`;
    }).join('')}</ul>${extras()}`;
    if (S) {
      $('#scene').setAttribute('aria-label', m('scene'));
      $('#panel').innerHTML = `${PAGES[S.step]()}${'speechSynthesis' in self ? btn('hear', t('ui.hear')) : ''}<nav>${btn('prev', t('ui.back'))}<span class="dots" role="img" aria-label="${t('ui.part', { n: S.step + 1, m: PAGES.length })}">${PAGES.map((_, i) => `<i class="${i <= S.step ? 'on' : ''}"></i>`).join('')}</span>${S.step < 5 ? btn('next', S.step ? t('ui.next') : t('ui.open'), `class="go" ${ready() ? '' : 'disabled'}`) : ''}</nav>`;
    }
    document.title = S ? m('intro.title') : t('ui.title');
    if (id) document.getElementById(id)?.focus({ preventScroll: true });
  }
  function step(n) {
    S.step = n; S.msg = null; pose();
    if (n === 5 && !solved.includes(S.m)) { solved.push(S.m); try { localStorage.setItem('solved', JSON.stringify(solved)); } catch {} }
    show(); scrollTo(0, 0);
  }
  /** where: 'crane', 'crane/push' (its first push, already traced) or 'power/wind' (one helper). */
  function open(where) {
    const [k, part] = where.split('/');
    cancelAnimationFrame(anim); busy = false; S = MACHINES[k] ? { ...fresh(k), from: came } : null; came = null;
    if (S && part === 'push') Object.assign(S, { step: 1, trail: 4 });
    const helper = S && M().helpers.find((h) => h.id === part);
    if (helper) S.step = 2;
    if (S) pose();
    if (helper) spot(part); else show();
    scrollTo(0, 0);
  }
  const goto = (k) => { if (location.hash.slice(1) === k) open(k); else location.hash = k; };
  function spot(id) {
    S.spot = id; S.mode = M().helpers.find((h) => h.id === id).modes?.[0] || null;
    if (calm) S.still = true;
    if (!S.found.includes(id)) S.found.push(id);
    draw(); show();
  }

  function act(a) {
    const [k, v] = a.split('-');
    self.speechSynthesis?.cancel();
    const DO = {
      open: () => goto(v), home: () => goto(''), again: () => open(S.m),
      next: () => step(S.step + 1), prev: () => (S.step ? step(S.step - 1) : goto(S.from ? `${S.from}/push` : '')),
      source: () => { came = S.m; goto(v === 'all' ? 'power' : `power/${v}`); }, push: () => goto(`${v}/push`),
      lang: () => { I18N.use(v); show(); },
      first: () => { if (v === M().first) { S.trail = 1; S.msg = null; } else S.msg = `push.wrong.${v}`; show(); },
      trace: () => { S.trail++; show(); },
      help: () => spot(v),
      mode: () => { S.mode = v; draw(); show(); },
      whole: () => { S.spot = null; draw(); show(); },
      still: () => { S.still = !S.still; draw(); show(); },
      pick: () => { S.pick = v; S.msg = null; pose(); show(); },
      ride,
      round: () => { S.round = Object.keys(M().rounds)[1]; S.pick = null; S.msg = null; pose(); show(); },
      guess: () => { S.guess = v; show(); },
      roll: () => coast(v),
      hear() {
        const u = new SpeechSynthesisUtterance([...document.querySelectorAll('#panel h1,#panel p,#panel li,#panel .card div')].map((e) => e.innerText).join('. '));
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

  I18N.start();
  const start = (d) => { if (d?.m && MACHINES[d.m]) { S = { ...fresh(d.m), ...d }; pose(); show(); } else open(location.hash.slice(1)); };
  const hot = self.claude?.hot;
  hot?.snapshot?.(() => S || {});
  if (hot?.ready) hot.ready(start); else start(hot?.data);
}
