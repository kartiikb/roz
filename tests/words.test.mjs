import test from 'node:test';
import assert from 'node:assert/strict';
import { LANGS } from '../js/i18n.js';
import { MOVES } from '../data/moves.js';
import { MEALS, DIETS } from '../data/food.js';
import { RULES, TIPS, CONDITIONS } from '../data/rules.js';

// Every key in English must exist in every other language, with the same {blanks}.
function keys(obj, prefix = '') {
  return Object.entries(obj).flatMap(([k, v]) =>
    typeof v === 'object' && !Array.isArray(v) ? keys(v, prefix + k + '.') : [[prefix + k, v]]);
}
const blanks = v => [...JSON.stringify(v).matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join();

test('Hindi and Telugu have every line English has', () => {
  const en = Object.fromEntries(keys(LANGS.en));
  for (const code of Object.keys(LANGS)) {
    const other = Object.fromEntries(keys(LANGS[code]));
    for (const [k, v] of Object.entries(en)) {
      assert.ok(other[k] != null, `${code} is missing ${k}`);
      assert.equal(blanks(other[k]), blanks(v), `${code} ${k} keeps the {blanks}`);
      if (Array.isArray(v)) assert.equal(other[k].length, v.length, `${code} ${k}`);
    }
    assert.equal(LANGS[code].days.length, 7);
    assert.equal(LANGS[code].short.length, 7);
  }
});

test('every move, meal, tip and note has words', () => {
  const en = LANGS.en;
  for (const id of Object.keys(MOVES)) assert.ok(en.move[id], `move ${id}`);
  for (const m of MEALS) assert.ok(en.food[m], `meal ${m}`);
  for (const d of DIETS) for (const k of ['p', 'pb', 'prot']) assert.ok(en.food[k][d], `food.${k}.${d}`);
  assert.ok(Object.keys(en.kinds).includes('chair'));
  for (const r of Object.values(RULES)) {
    if (r.note) assert.ok(en.note[r.note], `note ${r.note}`);
    for (const tip of r.tips || []) assert.ok(en.tip[tip], `tip ${tip}`);
  }
  for (const tip of TIPS) assert.ok(en.tip[tip]);
  for (const c of CONDITIONS) assert.ok(en.conds[c]);
});

test('every video id looks like a YouTube id', () => {
  for (const [id, m] of Object.entries(MOVES)) assert.match(m.v, /^[\w-]{11}$/, id);
});
