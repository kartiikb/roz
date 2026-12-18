import en from '../lang/en.js';
import hi from '../lang/hi.js';
import te from '../lang/te.js';

// To add a language: create lang/xx.js and add it here.
export const LANGS = { en, hi, te };

const dig = (obj, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);

// t('hi', 'ui.times', { n: 10 })  ->  "10 बार". Falls back to English for anything not translated yet.
export function t(lang, path, vars = {}) {
  let s = dig(LANGS[lang] || en, path);
  if (s == null) s = dig(en, path);
  if (s == null) return path;
  if (typeof s !== 'string') return s;
  return s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
}
