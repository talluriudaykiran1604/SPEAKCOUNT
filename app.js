'use strict';
// SPEAK COUNT - UI, speech in/out, confirmation flow. Works with no API keys (browser speech + local rules).
const $ = s => document.querySelector(s);
const KEY = 'speak-count-v1';
let S = { lang: 'te', emps: [], ents: [], pending: null, step: null, fails: 0 };
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tr = k => T[S.lang][k];
function load() { try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* storage empty */ } if (!T[S.lang]) S.lang = 'te'; S.pending = null; }
function save() { try { localStorage.setItem(KEY, JSON.stringify({ lang: S.lang, emps: S.emps, ents: S.ents, step: S.step })); } catch (e) { /* offline-safe */ } }
const empName = id => (S.emps.find(e => e.id === id) || {}).name || '';

function say(text, tap) {
  $('#reply').textContent = text;
  if ('speechSynthesis' in window) {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = tr('loc'); speechSynthesis.speak(u);
  }
  $('#yn').classList.toggle('hidden', !S.pending);
  $('#tap').innerHTML = (tap || []).map((o, i) => `<button data-i="${i}">${esc(o.label)}</button>`).join('');
  [...$('#tap').children].forEach((b, i) => b.onclick = tap[i].fn);
}

function render() {
  const day = iso();
  $('#yes').textContent = tr('yes'); $('#no').textContent = tr('no'); $('#mon').textContent = tr('month');
  $('#demo').textContent = tr('demo'); $('#reset').textContent = tr('reset'); $('#hint').textContent = tr('hint');
  document.documentElement.lang = S.lang;
  $('#cards').innerHTML = S.emps.map(e => {
    const a = S.ents.filter(x => x.emp === e.id && x.date === day && x.kind === 'att').pop();
    const icon = !a ? '·' : a.status === 'present' ? '<span class="st p">✔</span>' : a.status === 'absent' ? '<span class="st a">✖</span>' : '<span class="st h">½</span>';
    const c = calc(e, S.ents);
    return `<div class="card"><div>${esc(e.name)}<div class="sub">${tr('adv')}: ₹${c.adv}</div></div>${icon}</div>`;
  }).join('');
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === S.lang));
}

function summaryText(e) {
  const c = calc(e, S.ents);
  return `${e.name}: ${c.worked} ${tr('days')}, ${c.leaves} ${tr('leaves')}, ${tr('adv')} ${c.adv}. ${tr('owe')} ${c.pay} ${tr('rupees')}.`;
}
function showSummary() {
  if (!S.emps.length) return say(tr('who'));
  $('#sum').classList.remove('hidden');
  $('#sum').innerHTML = S.emps.map(e => {
    const c = calc(e, S.ents);
    return `<div class="card"><div><b>${esc(e.name)}</b><div class="sub">₹${e.salary} − ₹${Math.round(e.salary / 30 * c.leaves)} (${c.leaves} ${tr('leaves')}) − ₹${c.adv} = <b>₹${c.pay}</b></div></div></div>`;
  }).join('');
  say(S.emps.map(summaryText).join(' '), [{ label: 'WhatsApp', fn: () => share() }]);
}
function share(e) {
  const list = e ? [e] : S.emps;
  window.open('https://wa.me/?text=' + encodeURIComponent(list.map(summaryText).join('\n')), '_blank');
}

function describe(p) {
  if (p.type === 'adv') return `${empName(p.emp)}: ${tr('adv')} ${p.amount}. ${tr('ask')}`;
  return p.items.map(i => `${empName(i.emp)}: ${i.status === 'present' ? tr('came') : i.status === 'absent' ? tr('leave') : tr('half')}${i.reason ? ' (' + i.reason + ')' : ''}`).join('. ') + '. ' + tr('ask');
}

function askWhich(text, opts) {
  say(tr('which'), (opts.length ? opts : S.emps).map(e => ({ label: e.name, fn: () => handle(text + ' ' + e.name, 1) })));
}

function fail(kind) {
  S.fails++;
  if (S.fails >= 2) { // tap-only fallback
    say(tr(kind), S.emps.flatMap(e => [
      { label: `${e.name} ✔`, fn: () => quick(e, 'present') }, { label: `${e.name} ✖`, fn: () => quick(e, 'absent') }]));
  } else say(tr(kind));
}
function quick(e, status) { commit({ type: 'att', items: [{ emp: e.id, status, date: iso(), reason: '' }] }); }

function commit(p) {
  const rows = p.type === 'adv' ? [{ emp: p.emp, date: iso(p.date), kind: 'adv', amount: p.amount }]
    : p.items.map(i => ({ emp: i.emp, date: iso(i.date), kind: 'att', status: i.status, reason: i.reason }));
  for (const r of rows) {
    if (r.kind === 'att') S.ents = S.ents.filter(x => !(x.kind === 'att' && x.emp === r.emp && x.date === r.date));
    S.ents.push({ ...r, id: Date.now() + Math.random(), ts: Date.now() });
  }
  S.pending = null; S.fails = 0; save(); render(); say(tr('saved'));
}

function handle(text, retry) {
  text = text.trim(); if (!text) return;
  $('#heard').textContent = '“' + text + '”';
  if (S.pending) { // waiting for Haan / Nahi
    if (isYes(text)) return commit(S.pending);
    if (isNo(text)) { S.pending = null; return say(tr('silent')); }
  }
  if (S.step === 'names') {
    const names = text.split(/[,;]| and | mariyu |మరియు/i).map(s => s.trim()).filter(Boolean);
    S.emps = names.map((n, i) => ({ id: i + 1, name: n, salary: 0 })); S.step = 0; save(); render();
    return say(S.emps[0].name + ' ' + tr('salaryQ'));
  }
  if (typeof S.step === 'number') {
    const amt = amount(text); if (!amt) return say(tr('noamt'));
    S.emps[S.step].salary = amt; S.step++;
    if (S.step >= S.emps.length) { S.step = null; save(); return say(tr('ready')); }
    save(); return say(S.emps[S.step].name + ' ' + tr('salaryQ'));
  }
  const p = parse(text, S.emps);
  if (p.type === 'none') return fail('nothing');
  if (p.type === 'noamt') return say(tr('noamt'));
  if (p.type === 'undo') { const last = S.ents.pop(); save(); render(); return say(last ? tr('undone') : tr('nothing')); }
  if (p.type === 'sum') return showSummary();
  if (p.type === 'send') return p.emps.length === 1 ? share(p.emps[0]) : share();
  if (p.type === 'bal') {
    if (p.emps.length !== 1) return askWhich(text, p.emps);
    const c = calc(p.emps[0], S.ents); return say(`${p.emps[0].name}: ${c.leaves} ${tr('leaves')}, ${tr('adv')} ${c.adv}`);
  }
  if (p.type === 'adv') {
    if (p.emps.length !== 1) return askWhich(text, p.emps);
    p.emp = p.emps[0].id; S.pending = p;
    const total = calc(p.emps[0], S.ents).adv + p.amount;
    return say(describe(p) + ' ' + tr('total') + ' ' + total);
  }
  for (const i of p.items) { if (i.emps.length !== 1) return askWhich(text, i.emps); i.emp = i.emps[0].id; }
  S.pending = p; S.fails = 0; say(describe(p));
}

let rec = null;
let starting = false;
async function listen() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { say(tr('speechUnsupported')); return $('#txt').focus(); }
  if (rec) { rec.stop(); return; }
  if (starting) return;
  starting = true;
  if (navigator.permissions && navigator.permissions.query) {
    try {
      const permission = await navigator.permissions.query({ name: 'microphone' });
      if (permission.state === 'denied') {
        starting = false; say(tr('speechDenied')); return $('#txt').focus();
      }
    } catch (e) {
      // Some browsers do not support querying microphone permission.
    }
  }
  rec = new SR(); rec.lang = tr('loc'); rec.maxAlternatives = 1;
  let got = false; $('#mic').classList.add('on');
  const timer = setTimeout(() => rec && rec.stop(), 8000); // stop after 8s of silence
  rec.onresult = e => {
    got = true; const a = e.results[0][0], words = a.transcript.trim().split(/\s+/).length;
    const short = words < 2 && !isYes(a.transcript) && !isNo(a.transcript);
    if ((a.confidence > 0 && a.confidence < 0.6) || short) return fail('noise');
    handle(a.transcript);
  };
  rec.onerror = e => {
    got = true; starting = false;
    const key = ({
      network: 'speechNetwork',
      'not-allowed': 'speechDenied',
      'service-not-allowed': 'speechDenied',
      'no-speech': 'speechNoSpeech',
      'audio-capture': 'speechNoMic',
    })[e.error] || 'speechFailed';
    say(tr(key));
  };
  rec.onstart = () => { starting = false; };
  rec.onend = () => { clearTimeout(timer); rec = null; starting = false; $('#mic').classList.remove('on'); if (!got) say(tr('silent')); };
  try {
    rec.start();
  } catch (e) {
    clearTimeout(timer); rec = null; starting = false; $('#mic').classList.remove('on');
    say(tr('speechFailed'));
  }
}

function demo() {
  S.emps = [{ id: 1, name: 'Sharma garu', salary: 5000 }, { id: 2, name: 'Reddy garu', salary: 4000 }, { id: 3, name: 'Fatima aunty', salary: 3000 }];
  S.ents = [];
  for (let d = 1; d <= 15; d++) {
    const date = iso().slice(0, 8) + String(d).padStart(2, '0');
    S.emps.forEach(e => S.ents.push({ id: d * 10 + e.id, emp: e.id, date, kind: 'att', status: (d + e.id) % 7 === 0 ? 'absent' : 'present', reason: '' }));
  }
  S.ents.push({ id: 999, emp: 1, date: iso().slice(0, 8) + '05', kind: 'adv', amount: 2000 });
  S.step = null; save(); render(); say(tr('ready'));
}

document.querySelectorAll('.lang button').forEach(b => b.onclick = () => { S.lang = b.dataset.l; save(); render(); say(S.emps.length ? tr('ready') : tr('who')); });
$('#mic').onclick = listen;
$('#yes').onclick = () => handle('avunu'); $('#no').onclick = () => handle('kaadu');
$('#txt').onkeydown = e => { if (e.key === 'Enter') { handle(e.target.value); e.target.value = ''; } };
$('#demo').onclick = demo; $('#mon').onclick = showSummary;
$('#reset').onclick = () => { S = { lang: S.lang, emps: [], ents: [], pending: null, step: 'names', fails: 0 }; save(); render(); $('#sum').classList.add('hidden'); say(tr('who')); };
load(); if (!S.emps.length) S.step = 'names'; render(); say(S.emps.length ? tr('ready') : tr('who'));

const net = () => { $('#net').textContent = navigator.onLine ? '' : '⚠ Offline - saved on phone'; };
addEventListener('online', net); addEventListener('offline', net); net();
if ('serviceWorker' in navigator) { /* offline cache can be added here */ }
