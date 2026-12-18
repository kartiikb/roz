// The brain of Roz: answers in, one day's plan out.
// No randomness and no network: the same answers always give the same plan.
// Runs in the browser and in Node (for tests).

import { MOVES } from '../data/moves.js';
import { RULES, TIPS } from '../data/rules.js';

export const AGES = ['30–39', '40–49', '50–59', '60–69', '70–85'];
export const WEEK = ['strength', 'walk', 'strength', 'walk', 'strength', 'long', 'easy']; // Monday first
// 70-85: strength days become a short chair day, with fewer moves done once.
const OLDEST = 4;

const SCALE = [1, 0.9, 0.8, 0.7, 0.6];             // smaller amounts for older groups
const WALK = {                                     // minutes, by age group
  walk:   [25, 25, 20, 20, 15],
  long:   [40, 35, 30, 30, 20],
  easy:   [20, 20, 15, 15, 10],
  gentle: [10, 10, 10, 10, 10],
};
const BONUS_WALK = 10;                             // extra walk on strength days, any time of day
// Suggested dumbbell weight in kg for each hand, by age group (30-39, 40-49, 50-59)
const KG = { mom: ['3–5', '2–4', '1–3'], dad: ['5–8', '4–6', '3–5'], me: ['3–6', '2–5', '2–4'] };
const KG2 = { mom: ['6–8', '4–6', '3–5'], dad: ['10–12', '8–10', '6–8'], me: ['6–10', '5–8', '4–6'] };

// ---- dates (plain 'YYYY-MM-DD' strings, no time zones) ----
const DAY = 864e5;
const ms = d => Date.parse(d + 'T12:00:00Z');
export const addDays = (d, n) => new Date(ms(d) + n * DAY).toISOString().slice(0, 10);
export const weekday = d => (new Date(ms(d)).getUTCDay() + 6) % 7;   // Monday = 0
export const mondayOf = d => addDays(d, -weekday(d));
export const weekOf = d => Array.from({ length: 7 }, (_, i) => addDays(mondayOf(d), i));
const daysBetween = (a, b) => Math.round((ms(b) - ms(a)) / DAY);

// ---- the rules that apply to this person ----
export function rulesFor(p) {
  const r = { remove: new Set(), prefer: [], easier: 0, cap: 3, walk: 0, slow: false, noWater: false, notes: [], tips: [] };
  for (const c of p.conds || []) {
    const x = RULES[c];
    if (!x) continue;
    (x.remove || []).forEach(t => r.remove.add(t));
    (x.prefer || []).forEach(m => r.prefer.includes(m) || r.prefer.push(m));
    r.easier += x.easier || 0;
    if (x.cap != null) r.cap = Math.min(r.cap, x.cap);
    r.walk += x.walk || 0;
    r.slow ||= !!x.slow;
    r.noWater ||= !!x.noWater;
    if (x.note) r.notes.push(x.note);
    (x.tips || []).forEach(t => r.tips.push(t));
  }
  r.easier = Math.min(r.easier, 1);
  if (!p.safe) { r.remove.add('floor'); r.notes.unshift('gentle'); }
  return r;
}

export const allowed = (id, p, r) => {
  const m = MOVES[id];
  return p.age >= m.ages[0] && p.age <= m.ages[1] && !r.remove.has(id) && !(m.tags || []).some(t => r.remove.has(t));
};

// Preferred moves first, then the order in data/moves.js.
function choices(area, p, r) {
  const ids = Object.keys(MOVES).filter(id => MOVES[id].area === area && allowed(id, p, r));
  const first = r.prefer.filter(id => ids.includes(id));
  const weights = ids.filter(id => !first.includes(id) && (MOVES[id].tags || []).includes('weights'));
  return [...first, ...weights, ...ids.filter(id => !first.includes(id) && !weights.includes(id))];
}

function pick(area, k, p, r, taken) {
  let list = choices(area, p, r).filter(id => !taken.includes(id));
  if (!list.length) list = choices('stretch', p, r).filter(id => !taken.includes(id));
  const id = list[k % list.length];
  taken.push(id);
  return id;
}

// Level goes up by one every 2 weeks (3 with thyroid), from -1 in the first weeks.
export function levelOn(p, r, date) {
  const weeks = Math.max(0, Math.floor(daysBetween(p.start || date, date) / 7));
  const grown = Math.min(3, Math.floor(weeks / (r.slow ? 3 : 2)));
  return Math.max(-2, Math.min(r.cap, grown - 1 - r.easier + (p.adj || 0)));
}

function amount(id, p, level) {
  const m = MOVES[id], s = SCALE[p.age];
  if (m.area === 'stretch') return { reps: m.reps, sec: m.sec, side: !!m.side };
  const kg = m.kg ? { kg: (m.kg === 2 ? KG2 : KG)[p.who][Math.min(p.age, 2)], hold: m.kg } : {};
  if (m.reps) return { reps: Math.max(4, Math.round(m.reps * s) + 2 * level), side: !!m.side, ...kg };
  if (m.sec) return { sec: Math.max(10, Math.round(m.sec * s / 5) * 5 + 5 * level), side: !!m.side };
  return { steps: Math.max(6, m.steps + 2 * level), side: !!m.side };
}

// ---- one day ----
export function dayPlan(p, date) {
  const r = rulesFor(p);
  const wd = weekday(date);
  const kind = !p.safe ? 'gentle' : WEEK[wd] === 'strength' && p.age === OLDEST ? 'chair' : WEEK[wd];
  const level = levelOn(p, r, date);
  const young = p.age <= 1;
  const taken = [];
  const moves = [];
  let walk = 0, rounds = 1;

  if (kind === 'strength') {
    const i = [0, , 1, , 2][wd];                         // Monday, Wednesday, Friday
    const slots = p.age <= 2 ? ['legs', 'upper', 'core'] : ['legs', 'upper', 'legs'];
    slots.forEach((area, n) => moves.push(pick(area, i + (n === 2 && area === 'legs' ? 1 : 0), p, r, taken)));
    rounds = young && level >= 1 ? 3 : 2;
  } else if (kind === 'chair') {
    const i = [0, , 1, , 2][wd];
    moves.push(pick('legs', i, p, r, taken), pick('core', i, p, r, taken), pick('stretch', i + 4, p, r, taken));
  } else {
    walk = WALK[kind][p.age];
    if (kind === 'walk' || kind === 'long') walk += 5 * Math.max(0, level) + r.walk;
    const j = { walk: wd === 1 ? 0 : 1, long: 2, easy: 3, gentle: wd }[kind];
    if (kind === 'easy' || kind === 'gentle') {
      moves.push(pick('stretch', j, p, r, taken), pick('stretch', j + 1, p, r, taken));
    } else {
      moves.push(pick(young ? 'core' : 'balance', young ? j + 3 : j, p, r, taken), pick('stretch', j, p, r, taken));
    }
  }

  const items = [
    ...(walk ? [{ type: 'walk', min: walk, kind }] : []),
    ...moves.map(id => ({ type: 'move', id, v: MOVES[id].v, area: MOVES[id].area, ...amount(id, p, level) })),
  ];
  const bonus = kind === 'strength' || kind === 'chair' ? BONUS_WALK : 0;
  const minutes = kind === 'strength' || kind === 'chair' ? 2 + Math.round(rounds * 3 * 1.25) + bonus : walk + 4;

  return {
    date, wd, kind, level, rounds, items, bonus, minutes,
    notes: r.notes,
    food: p.food,
    tip: tipFor(r, date),
    water: r.noWater ? null : (p.who === 'mom' ? 7 : 8) + (kind === 'walk' || kind === 'long' ? 1 : 0),
  };
}

export const weekPlan = (p, date) => weekOf(date).map(d => dayPlan(p, d));

function tipFor(r, date) {
  const list = [...r.tips, ...TIPS];
  return list[Math.floor(ms(date) / DAY) % list.length];
}

// ---- the setup link: answers packed after the # so they never reach any server ----
const KEYS = { l: 'lang', w: 'who', a: 'age', c: 'conds', f: 'food', s: 'safe', n: 'from', ph: 'phone' };

export function toLink(p) {
  const q = new URLSearchParams();
  for (const [k, name] of Object.entries(KEYS)) {
    let v = p[name];
    if (v == null || v === '' || (Array.isArray(v) && !v.length)) continue;
    if (Array.isArray(v)) v = v.join(',');
    if (typeof v === 'boolean') v = v ? 1 : 0;
    q.set(k, v);
  }
  return q.toString();
}

export function fromLink(hash) {
  const q = new URLSearchParams(hash.replace(/^#/, ''));
  if (!q.has('a') || !q.has('w')) return null;
  const p = {};
  for (const [k, name] of Object.entries(KEYS)) if (q.has(k)) p[name] = q.get(k);
  return clean(p);
}

// Keeps only values the app understands, whatever a link or old save contains.
export function clean(p) {
  const pickOne = (v, list, d) => (list.includes(v) ? v : d);
  const conds = (Array.isArray(p.conds) ? p.conds : String(p.conds || '').split(',')).filter(c => RULES[c]);
  return {
    lang: pickOne(p.lang, ['en', 'hi', 'te'], 'en'),
    who: pickOne(p.who, ['mom', 'dad', 'me'], 'me'),
    age: Math.max(0, Math.min(4, parseInt(p.age, 10) || 0)),
    conds: [...new Set(conds)],
    food: pickOne(p.food, ['veg', 'egg', 'non'], 'veg'),
    safe: !(p.safe === false || p.safe === '0' || p.safe === 0),
    from: String(p.from || '').slice(0, 30),
    phone: String(p.phone || '').replace(/[^\d]/g, '').slice(0, 15),
    start: /^\d{4}-\d\d-\d\d$/.test(p.start) ? p.start : undefined,
    adj: Math.max(-2, Math.min(2, parseInt(p.adj, 10) || 0)),
  };
}
