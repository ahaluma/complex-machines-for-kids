// Languages register themselves in LANG (see lang/de.js). Texts are looked up by path, such as
// t('ui.next'). A line that is missing in one language falls back to the first one.
const LANG = {};
const I18N = {
  code: null,
  start() {
    let saved = null;
    try { saved = localStorage.getItem('lang'); } catch {}
    const codes = Object.keys(LANG), wish = [saved, ...(navigator.languages || [])].filter(Boolean).map((l) => l.slice(0, 2));
    this.use(wish.find((l) => codes.includes(l)) || codes[0]);
  },
  use(code) {
    this.code = code;
    document.documentElement.lang = code;
    try { localStorage.setItem('lang', code); } catch {}
  },
};
const lookup = (o, path) => path.split('.').reduce((v, k) => v?.[k], o);
function t(path, vars) {
  const v = lookup(LANG[I18N.code], path) ?? lookup(Object.values(LANG)[0], path);
  return typeof v === 'string' && vars ? v.replace(/\{(\w+)\}/g, (_, k) => vars[k]) : v;
}
