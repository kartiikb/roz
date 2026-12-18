import test from 'node:test';
import assert from 'node:assert/strict';
import { dayPlan, weekPlan, weekOf, clean, toLink, fromLink, rulesFor } from '../js/engine.js';
import { MOVES } from '../data/moves.js';
import { CONDITIONS } from '../data/rules.js';

const START = '2027-01-04'; // a Monday
const person = (o = {}) => clean({ who: 'mom', age: 2, conds: [], food: 'veg', safe: true, start: START, ...o });

// Every combination of age, health answers and safety answer.
function* everyone() {
  for (let age = 0; age <= 4; age++)
    for (let mask = 0; mask < 1 << CONDITIONS.length; mask++)
      for (const safe of [true, false])
        yield person({ age, safe, conds: CONDITIONS.filter((_, i) => mask & (1 << i)) });
}

const tagsOf = id => MOVES[id].tags || [];

test('every person gets a full, safe week', () => {
  let n = 0;
  for (const p of everyone()) {
    for (const date of [...weekOf(START), ...weekOf('2027-03-01')]) {
      const d = dayPlan(p, date);
      const moves = d.items.filter(i => i.type === 'move');
      assert.ok(d.items.length >= 2 && d.items.length <= 3, `2 or 3 things to do (${JSON.stringify(p)} ${date})`);
      assert.equal(new Set(moves.map(m => m.id)).size, moves.length, 'no move twice in a day');
      for (const m of moves) {
        const mv = MOVES[m.id];
        assert.ok(p.age >= mv.ages[0] && p.age <= mv.ages[1], `${m.id} fits age group ${p.age}`);
        const has = t => tagsOf(m.id).includes(t);
        if (p.conds.includes('knee')) assert.ok(!has('deepKnee') && !has('kneel') && !has('kneeLoad'), `knee pain never gets ${m.id}`);
        if (p.conds.includes('bones')) assert.ok(!has('spineFlex'), `weak bones never gets ${m.id}`);
        if (p.conds.includes('falls')) assert.ok(!has('oneLeg'), `fear of falling never gets ${m.id}`);
        if (p.conds.includes('back')) assert.ok(m.id !== 'superman' && !has('hinge'), `back pain never gets ${m.id}`);
        if (p.conds.includes('bones')) assert.ok(!has('hinge'), `weak bones never gets ${m.id}`);
        if (p.conds.includes('heart')) assert.ok(!has('weights'), `heart problem never gets weights (${m.id})`);
        if (has('weights')) assert.ok(p.age <= 2 && m.kg, 'weights only for 30-59, always with a kg hint');
        if (p.age === 4) assert.ok(!has('floor') || m.id === 'legraise', '70+ stays off the floor');
        if (!p.safe) assert.ok(!has('floor') && m.area === 'stretch', 'gentle plan is only walking and stretching');
        assert.ok((m.reps ?? m.sec ?? m.steps) > 0);
      }
      assert.ok(d.minutes >= 10 && d.minutes <= 70, `sensible length: ${d.minutes}`);
      if (p.conds.includes('heart')) { assert.equal(d.water, null); assert.ok(d.level <= 0); }
      else assert.ok(d.water >= 7 && d.water <= 9);
      assert.equal(d.food, p.food);
      if (p.age === 4 && p.safe) assert.ok(!['strength'].includes(d.kind), '70+ gets chair days, not strength days');
      assert.ok(d.tip);
      n++;
    }
  }
  assert.equal(n, 5 * 512 * 2 * 14);
});

test('the week has strength, walks and an easy Sunday', () => {
  const w = weekPlan(person(), START);
  assert.deepEqual(w.map(d => d.kind), ['strength', 'walk', 'strength', 'walk', 'strength', 'long', 'easy']);
  assert.ok(w.every(d => d.items.length));
  const strength = w.filter(d => d.kind === 'strength').map(d => d.items.map(i => i.id).join());
  assert.equal(new Set(strength).size, 3, 'the three strength days are different');
});

test('the safety answer gives a gentle plan every day', () => {
  const w = weekPlan(person({ safe: false }), START);
  assert.ok(w.every(d => d.kind === 'gentle' && d.notes[0] === 'gentle'));
});

test('it slowly gets harder, and "too hard" makes it easier', () => {
  const p = person({ age: 0 });
  const reps = (q, date) => dayPlan(q, date).items.find(i => i.reps).reps;
  assert.ok(reps(p, '2027-03-01') > reps(p, START), 'more reps after 8 weeks');
  assert.ok(reps({ ...p, adj: -1 }, START) < reps(p, START));
  assert.ok(dayPlan(person({ conds: ['thyroid'] }), START).level < dayPlan(p, START).level, 'thyroid starts easier');
});

test('knee pain picks knee-friendly moves first', () => {
  const ids = weekPlan(person({ conds: ['knee'] }), START).flatMap(d => d.items.map(i => i.id));
  assert.ok(ids.includes('kneeext'));
});

test('30-59 lift weights, 70-85 get short chair days', () => {
  const ids = age => weekPlan(person({ age }), START).flatMap(d => d.items.map(i => i.id)).filter(Boolean);
  for (const age of [0, 1, 2]) assert.ok(ids(age).filter(id => (MOVES[id].tags || []).includes('weights')).length >= 4, `age group ${age} lifts`);
  const old = weekPlan(person({ age: 4 }), START);
  assert.deepEqual(old.map(d => d.kind), ['chair', 'walk', 'chair', 'walk', 'chair', 'long', 'easy']);
  assert.ok(old.every(d => d.rounds === 1 && d.minutes <= 25));
  const w = dayPlan(person({ age: 0, who: 'dad' }), START).items.find(i => i.kg);
  assert.match(w.kg, /^\d+–\d+$/);
});

test('health tips join the daily food tips', () => {
  const tips = weekOf(START).map(d => dayPlan(person({ conds: ['bp'] }), d).tip);
  assert.ok(tips.includes('pickle'));
});

test('the setup link carries the answers and nothing strange', () => {
  const p = person({ conds: ['knee', 'sugar'], lang: 'te', from: 'Karthik', phone: '+91 98765 43210', food: 'non', safe: false });
  const back = fromLink('#' + toLink(p));
  for (const k of ['lang', 'who', 'age', 'conds', 'food', 'safe', 'from']) assert.deepEqual(back[k], p[k], k);
  assert.equal(back.phone, '919876543210');
  const bad = fromLink('#w=mom&a=99&c=knee,<script>&l=xx&s=0');
  assert.deepEqual(bad.conds, ['knee']);
  assert.equal(bad.age, 4);
  assert.equal(bad.lang, 'en');
  assert.equal(bad.safe, false);
  assert.equal(fromLink('#nothing'), null);
});

test('rules combine without surprises', () => {
  const r = rulesFor(person({ conds: ['thyroid', 'heart'] }));
  assert.equal(r.easier, 1, 'never more than one level easier');
  assert.equal(r.cap, 0);
});
