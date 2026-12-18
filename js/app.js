// Roz: screens and taps. The plan itself comes from engine.js.
import { dayPlan, weekOf, weekday, clean, toLink, fromLink, AGES } from './engine.js';
import { CONDITIONS } from '../data/rules.js';
import { MEALS } from '../data/food.js';
import { t, LANGS } from './i18n.js';

const COLORS = ['#D2491F', '#7B2CBF', '#178A4A', '#2E6A9E', '#C2185B', '#0E7C86', '#9A5B13'];
const app = document.getElementById('app');

// ---------- saved on this phone only ----------
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
let profile = load('roz.profile', null);
let log = load('roz.log', { done: {}, water: {}, feel: {} });
const saveProfile = () => save('roz.profile', profile);
const saveLog = () => save('roz.log', log);

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const lang = () => (profile || draft || {}).lang || 'en';
const T = (path, vars) => t(lang(), path, vars);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.body.append(el);
  setTimeout(() => el.remove(), 3500);
}

// ---------- icons (simple line drawings) ----------
const svg = (body, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const ICON = {
  b: svg('<circle cx="16" cy="16" r="6"/><path d="M16 3v3M16 26v3M3 16h3M26 16h3M6.8 6.8l2.1 2.1M23.1 23.1l2.1 2.1M6.8 25.2l2.1-2.1M23.1 8.9l2.1-2.1"/>'),
  l: svg('<path d="M4 15h24c0 6.6-5.4 11-12 11S4 21.6 4 15z"/><path d="M11 10c0-2 2-2 2-4M17 10c0-2 2-2 2-4"/>'),
  s: svg('<path d="M6 12h16v7a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6z"/><path d="M22 14h2a3 3 0 0 1 0 6h-2"/><path d="M12 5c0 2-2 2-2 4M17 5c0 2-2 2-2 4"/>'),
  d: svg('<path d="M24 19A10 10 0 1 1 13 6a8 8 0 0 0 11 13z"/>'),
  walk: svg('<circle cx="18" cy="5" r="2.5"/><path d="M15 10l-4 4 1 5M15 10l3 6 5 2M18 16l-3 6-1 6M15 22l4 3 1 4"/>'),
  play: svg('<path d="M10 7l15 9-15 9z" fill="currentColor"/>', 'ic sm'),
};
const glass = full => `<svg viewBox="0 0 32 40" aria-hidden="true"><path d="M5 4h22l-3 32H8z" fill="${full ? 'var(--c)' : 'none'}" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>`;

// ---------- setup ----------
let draft = null;       // answers while filling in the setup
let step = 0;
const STEPS = ['lang', 'who', 'age', 'health', 'food', 'safe'];

function startSetup(from = profile) {
  draft = from ? { ...from, conds: [...from.conds] } : { conds: [] };
  step = from ? 1 : 0;
  render();
}

function setupView() {
  const s = STEPS[step];
  const opt = (attr, val, label, on) => `<button class="opt" data-${attr}="${val}" aria-pressed="${!!on}">${label}</button>`;
  let body = '';
  if (s === 'lang') {
    body = `<h1 class="logo">Roz</h1><p class="tag">${Object.values(LANGS).map(l => l.ui.tagline).join('<br>')}</p>
      <p class="mono soft">${Object.values(LANGS).map(l => l.ui.langQ).join(' · ')}</p>
      <div class="opts">${Object.entries(LANGS).map(([k, l]) => opt('lang', k, l.name, draft.lang === k)).join('')}</div>`;
  } else if (s === 'who') {
    body = `<h1 class="q">${T('ui.whoQ')}</h1><div class="opts">${['mom', 'dad', 'me'].map(w => opt('who', w, T('ui.who.' + w), draft.who === w)).join('')}</div>`;
  } else if (s === 'age') {
    body = `<h1 class="q">${T('ui.ageQ.' + draft.who)}</h1><div class="opts two">${AGES.map((a, i) => opt('age', i, a, draft.age === i)).join('')}</div>`;
  } else if (s === 'health') {
    const none = !draft.conds.length && draft.healthSeen;
    body = `<h1 class="q">${T('ui.healthQ')}</h1><p class="lead">${T('ui.healthSub')}</p>
      <div class="opts">${CONDITIONS.map(c => opt('cond', c, `<span class="tick"></span>${T('conds.' + c)}`, draft.conds.includes(c))).join('')}
      ${opt('cond', 'none', `<span class="tick"></span>${T('ui.none')}`, none)}</div>
      <button class="go" data-next ${draft.conds.length || none ? '' : 'disabled'}>${T('ui.next')} →</button>`;
  } else if (s === 'food') {
    body = `<h1 class="q">${T('ui.foodQ')}</h1>
      <div class="opts">${['veg', 'egg', 'non'].map(f => opt('food', f, T('ui.foodType.' + f), draft.food === f)).join('')}</div>`;
  } else if (s === 'safe') {
    body = `<h1 class="q small">${T('ui.safeQ')}</h1><div class="opts two">${opt('safe', 'yes', T('ui.yes'), draft.safe === false)}${opt('safe', 'no', T('ui.no'), draft.safe === true)}</div>`;
  }
  const dots = STEPS.slice(1).map((_, i) => `<i class="${i < step ? 'on' : ''}" style="--c:${COLORS[i]}"></i>`).join('');
  return `<div class="setup">
    <div class="bar">${step > 0 ? `<button class="link" data-prev>← ${T('ui.back')}</button>` : '<span></span>'}
      ${step > 0 ? `<span class="mono">${T('ui.step', { n: step })}</span>` : ''}</div>
    ${step > 0 ? `<div class="dots">${dots}</div>` : ''}
    ${body}</div>`;
}

function setupTap(el) {
  const d = el.dataset;
  if (d.prev != null) { step--; return render(); }
  if (d.lang) { draft.lang = d.lang; step++; return render(); }
  if (d.who) { draft.who = d.who; step++; return render(); }
  if (d.age != null) { draft.age = +d.age; step++; return render(); }
  if (d.cond) {
    if (d.cond === 'none') { draft.conds = []; draft.healthSeen = true; }
    else { draft.healthSeen = true; draft.conds = draft.conds.includes(d.cond) ? draft.conds.filter(c => c !== d.cond) : [...draft.conds, d.cond]; }
    return render();
  }
  if (d.food) { draft.food = d.food; step++; return render(); }
  if (d.next != null) { step++; return render(); }
  if (d.safe) { draft.safe = d.safe === 'no'; return finishSetup(); }
}

function finishSetup() {
  const keep = profile ? { start: profile.start, adj: profile.adj, from: profile.from, phone: profile.phone } : {};
  const answers = clean({ ...keep, ...draft });
  if (answers.who === 'me') {
    profile = { ...answers, start: answers.start || today() };
    saveProfile();
    draft = null;
    location.hash = '';
    return render();
  }
  draft = answers;
  step = 'send';
  render();
}

// ---------- sending the plan to a parent ----------
const linkFor = p => location.origin + location.pathname + '#' + toLink(p);

function sendView() {
  const w = draft.who;
  return `<div class="setup">
    <div class="bar"><button class="link" data-prev-send>← ${T('ui.back')}</button><span></span></div>
    <h1 class="q">${T('ui.sendTitle.' + w)}</h1>
    <p class="lead">${T('ui.sendSub.' + w)}</p>
    <label class="field"><span>${T('ui.yourName')}</span><input id="from" maxlength="30" autocomplete="given-name" value="${esc(draft.from || '')}"><small>${T('ui.yourNameHint')}</small></label>
    <label class="field"><span>${T('ui.yourPhone')}</span><input id="phone" inputmode="tel" maxlength="20" autocomplete="tel" placeholder="+91 …" value="${esc(draft.phone || '')}"><small>${T('ui.yourPhoneHint')}</small></label>
    <a class="go wa" id="send" href="#" target="_blank" rel="noopener">${T('ui.sendWa')}</a>
    <button class="go ghost" data-copy>${T('ui.copy')}</button>
    <button class="link center" data-usehere>${T('ui.useHere')}</button>
  </div>`;
}

function readSend() {
  draft.from = document.getElementById('from').value.trim();
  draft.phone = document.getElementById('phone').value;
  return clean(draft);
}

function updateSendLink() {
  const p = readSend();
  const text = T('ui.waInvite.' + p.who) + '\n' + linkFor(p);
  document.getElementById('send').href = 'https://wa.me/?text=' + encodeURIComponent(text);
}

// ---------- the week ----------
function weekView() {
  const now = today();
  const days = weekOf(now).map(d => dayPlan(profile, d));
  const doneN = days.filter(d => log.done[d.date]).length;
  const rows = days.map((d, i) => {
    const isToday = d.date === now, done = !!log.done[d.date];
    return `<li><a class="row${isToday ? ' today' : ''}${done ? ' done' : ''}" href="#d=${d.date}" style="--c:${COLORS[i]}">
      <span class="dot">${done ? '✓' : T('short.' + i)}</span>
      <span class="what"><b>${T('days.' + i)}</b><small class="mono">${T('kinds.' + d.kind)} · ${d.minutes} ${T('ui.min')}</small></span>
      ${isToday ? `<span class="pill mono">${T('ui.today')}</span>` : '<span></span>'}
    </a></li>`;
  }).join('');
  return `<header class="top">
      <h1 class="logo">Roz</h1>
      <p class="tag">${T('ui.tagline')}</p>
    </header>
    ${!profile.safe ? `<p class="notes">${T('note.gentle')}</p>` : ''}
    <div class="head mono"><span>${T('ui.weekTitle')}</span><span>${T('ui.doneCount', { n: doneN })}</span></div>
    <ol class="days">${rows}</ol>
    <footer class="foot">
      <button class="link" data-edit>${T('ui.changeAnswers')}</button>
      <div class="langs">${Object.entries(LANGS).map(([k, l]) => `<button class="link${k === lang() ? ' on' : ''}" data-setlang="${k}">${l.name}</button>`).join('')}</div>
      <p class="soft small">${T('ui.disclaimer')}</p>
    </footer>`;
}

// ---------- one day ----------
// The plate: half vegetables, a quarter grains, a quarter protein (ICMR-NIN "My Plate").
function plate(food) {
  return `<figure class="plate">
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="57" fill="#fff" stroke="currentColor" stroke-width="3"/>
      <path d="M60 60 L60 10 A50 50 0 0 0 60 110 Z" fill="#178A4A"/>
      <path d="M60 60 L60 10 A50 50 0 0 1 110 60 Z" fill="#E0A526"/>
      <path d="M60 60 L110 60 A50 50 0 0 1 60 110 Z" fill="#C2185B"/>
    </svg>
    <figcaption><small class="mono">${T('food.plate')}</small>
      <span><i style="background:#178A4A"></i>${T('food.half')}</span>
      <span><i style="background:#E0A526"></i>${T('food.carb')}</span>
      <span><i style="background:#C2185B"></i>${T('food.prot.' + food)}</span>
    </figcaption></figure>`;
}

function dose(it) {
  if (it.type === 'walk') return T('ui.walkMin', { n: it.min });
  if (it.reps) return T(it.side ? 'ui.timesSide' : 'ui.times', { n: it.reps });
  if (it.sec) return T(it.side ? 'ui.secsSide' : 'ui.secs', { n: it.sec });
  return T(it.side ? 'ui.stepsSide' : 'ui.steps', { n: it.steps });
}

function dayView(date) {
  const now = today();
  const d = dayPlan(profile, date);
  const c = COLORS[d.wd];
  const items = d.items.map((it, n) => {
    const [name, how] = it.type === 'walk' ? [T('walk.name'), T('walk.' + it.kind)] : T('move.' + it.id);
    return `<li class="item"><span class="num">${n + 1}</span><div>
      <h3>${name}</h3><p class="dose">${dose(it)}</p>
      ${it.kg ? `<p class="kit">${T(it.hold === 2 ? 'ui.kgOne' : 'ui.kgEach', { kg: it.kg })}</p>` : ''}
      <p class="how">${how}</p>
      ${it.v ? `<button class="show mono" data-video="${it.v}">${ICON.play} ${T('ui.showMe')}</button><div class="vid"></div>` : `<div class="walkic">${ICON.walk}</div>`}
    </div></li>`;
  }).join('');

  const done = !!log.done[date];
  const inWeek = weekOf(now).includes(date);
  let action = '';
  if (date > now) action = `<p class="later">${T('ui.notYet', { day: T('days.' + d.wd) })}</p>`;
  else if (!done && inWeek) action = `<p class="hint">${profile.from ? esc(T('ui.tellHint', { name: profile.from })) : T('ui.tellHintAny')}</p>
    <button class="big" data-done="${date}">${T('ui.didIt')}</button>`;
  else if (done) {
    const msg = encodeURIComponent(T('ui.tellMsg', { day: T('days.' + d.wd) }));
    const wa = `https://wa.me/${profile.phone || ''}?text=${msg}`;
    const feel = log.feel[date];
    action = `<div class="donebox">
      <p class="yay">${T('ui.doneMsg')}</p>
      <a class="go wa" href="${wa}" target="_blank" rel="noopener">${profile.from ? esc(T('ui.tell', { name: profile.from })) : T('ui.tellAny')}</a>
      <p class="mono">${T('ui.howWas')}</p>
      <div class="feel">${[['easy', 'tooEasy'], ['right', 'justRight'], ['hard', 'tooHard']].map(([k, l]) => `<button class="opt" data-feel="${k}" data-date="${date}" aria-pressed="${feel === k}">${T('ui.' + l)}</button>`).join('')}</div>
      <button class="link" data-undo="${date}">${T('ui.undo')}</button>
    </div>`;
  }

  const glasses = log.water[date] || 0;
  const water = d.water == null
    ? `<p class="how">${T('ui.waterDoc')}</p>`
    : `<div class="glasses">${Array.from({ length: d.water }, (_, i) => `<button data-glass="${i + 1}" data-date="${date}" aria-label="${i + 1}">${glass(i < glasses)}</button>`).join('')}</div>
       <p class="mono">${T('ui.glasses', { n: Math.min(glasses, d.water), t: d.water })}</p>`;

  return `<div class="day" style="--c:${c}">
    <a class="link" href="#">${T('ui.backWeek')}</a>
    <h1 class="dayname">${T('days.' + d.wd)}</h1>
    <p class="mono kind">${T('kinds.' + d.kind)} · ${d.minutes} ${T('ui.min')}${date === now ? ' · ' + T('ui.today') : ''}</p>
    ${d.notes.length ? `<ul class="notes">${d.notes.map(n => `<li>${T('note.' + n)}</li>`).join('')}</ul>` : ''}

    <section><h2 class="sec"><span>1</span>${T('ui.move')}</h2>
      <p class="lead">${d.kind === 'strength' ? T('ui.warm') + ' ' + T('ui.roundsLine', { n: d.rounds }) : d.kind === 'chair' ? T('ui.chairLine') : T('ui.onceLine')}</p>
      <ol class="items">${items}</ol>
      ${d.bonus ? `<p class="bonus">${ICON.walk}<span>${T('ui.bonus', { n: d.bonus })}</span></p>` : ''}
      ${action}
    </section>

    <section><h2 class="sec"><span>2</span>${T('ui.eat')}</h2>
      ${plate(d.food)}
      <ul class="meals">${MEALS.map(m => `<li>${ICON[m]}<div><small class="mono">${T('ui.meal.' + m)}</small><p>${T('food.' + m, { p: T((m === 'b' ? 'food.pb.' : 'food.p.') + d.food) })}</p></div></li>`).join('')}</ul>
      <p class="daily">${T('food.daily')}</p>
      <div class="tipbox"><small class="mono">${T('ui.change')}</small><p>${T('tip.' + d.tip)}</p></div>
    </section>

    <section><h2 class="sec"><span>3</span>${T('ui.water')}</h2>${water}</section>

    <p class="stop">⚠︎ ${T('ui.stop')}</p>
  </div>`;
}

// ---------- drawing the right screen ----------
function render() {
  document.documentElement.lang = lang();
  if (draft) {
    app.innerHTML = step === 'send' ? sendView() : setupView();
    if (step === 'send') { updateSendLink(); app.querySelectorAll('input').forEach(i => i.addEventListener('input', updateSendLink)); }
  } else if (!profile) {
    return startSetup(null);
  } else {
    const m = location.hash.match(/^#d=(\d{4}-\d\d-\d\d)$/);
    app.innerHTML = m ? dayView(m[1]) : weekView();
  }
  window.scrollTo(0, 0);
}

function adjustFeel(date, value) {
  const score = { easy: 1, right: 0, hard: -1 };
  const before = score[log.feel[date]] || 0;
  if (value) log.feel[date] = value; else delete log.feel[date];
  profile.adj = Math.max(-2, Math.min(2, (profile.adj || 0) - before + (score[value] || 0)));
  saveProfile();
  saveLog();
}

app.addEventListener('click', async e => {
  const el = e.target.closest('button, a');
  if (!el) return;
  const d = el.dataset;
  if (draft && step !== 'send') return setupTap(el);

  if (d.prevSend != null) { step = STEPS.length - 1; return render(); }
  if (el.id === 'send') { updateSendLink(); return; }
  if (d.copy != null) {
    const link = linkFor(readSend());
    try { await navigator.clipboard.writeText(link); toast(T('ui.copied')); } catch { prompt('', link); }
    return;
  }
  if (d.usehere != null) {
    profile = { ...readSend(), who: draft.who };
    profile.start ||= today();
    saveProfile();
    draft = null;
    location.hash = '';
    return render();
  }
  if (d.edit != null) return startSetup(profile);
  if (d.setlang) { profile.lang = d.setlang; saveProfile(); return render(); }
  if (d.video) {
    const box = el.nextElementSibling;
    if (box.innerHTML) { box.innerHTML = ''; el.innerHTML = `${ICON.play} ${T('ui.showMe')}`; return; }
    box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${d.video}?autoplay=1&mute=1&loop=1&playlist=${d.video}&controls=0&rel=0&playsinline=1&modestbranding=1" allow="autoplay; encrypted-media" allowfullscreen title="video"></iframe>`;
    el.textContent = T('ui.hide');
    return;
  }
  if (d.done) {
    log.done[d.done] = true; saveLog(); render();
    document.querySelector('.donebox')?.scrollIntoView({ block: 'center' });
    return;
  }
  if (d.undo) { delete log.done[d.undo]; adjustFeel(d.undo, null); render(); return; }
  if (d.feel) { adjustFeel(d.date, d.feel); render(); toast(T('ui.thanks')); return; }
  if (d.glass) {
    const n = +d.glass;
    log.water[d.date] = log.water[d.date] === n ? n - 1 : n;
    saveLog();
    const y = window.scrollY; render(); window.scrollTo(0, y);
  }
});

// A plan sent by a son or daughter arrives in the link after #.
function readLink() {
  const p = fromLink(location.hash);
  if (!p) return false;
  const keep = profile ? { start: profile.start, adj: profile.adj } : { start: today(), adj: 0 };
  profile = { ...p, ...keep };
  saveProfile();
  history.replaceState(null, '', location.pathname);
  if (p.from) setTimeout(() => toast(T('ui.welcome', { name: p.from })), 300);
  return true;
}

window.addEventListener('hashchange', () => { if (!readLink()) render(); });
readLink();
render();

if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
