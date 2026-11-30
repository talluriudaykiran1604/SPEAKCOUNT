'use strict';
// SPEAK COUNT - pure logic: Telugu/English strings, number words, fuzzy employer match, intent parsing, pay maths.
const T = {
  te: { loc: 'te-IN', ask: 'కరెక్ట్ ఏనా?', came: 'వెళ్లారు', leave: 'సెలవు', half: 'హాఫ్ డే', adv: 'అడ్వాన్స్',
    noise: 'వాయిస్ సరిగ్గా వినపడలేదు, మళ్ళీ చెప్పండి', silent: 'మైక్ నొక్కి మాట్లాడండి, నేను వింటున్నాను', saved: 'సేవ్ అయింది',
    speechNetwork: 'స్పీచ్ గుర్తింపు సేవ అందుబాటులో లేదు. ఇంటర్నెట్‌తో Chromeలో తెరవండి, లేదా కింద టైప్ చేయండి',
    speechDenied: 'మైక్రోఫోన్ అనుమతి నిలిపివేయబడింది. బ్రౌజర్ సెట్టింగ్స్‌లో అనుమతించండి',
    speechNoSpeech: 'మీ మాట వినిపించలేదు. మైక్ నొక్కి మళ్లీ ప్రయత్నించండి',
    speechNoMic: 'మైక్రోఫోన్ కనబడలేదు. మైక్ కనెక్ట్ చేయండి లేదా కింద టైప్ చేయండి',
    speechUnsupported: 'ఈ బ్రౌజర్‌లో స్పీచ్ గుర్తింపు లేదు. Chromeలో తెరవండి లేదా కింద టైప్ చేయండి',
    speechFailed: 'స్పీచ్ గుర్తింపు పనిచేయలేదు. మళ్లీ ప్రయత్నించండి లేదా కింద టైప్ చేయండి',
    nothing: 'అర్థం కాలేదు, మళ్ళీ చెప్పండి', who: 'మీరు ఏ ఇళ్లలో పని చేస్తున్నారు? పేర్లు చెప్పండి',
    salaryQ: 'ఇంట్లో జీతం ఎంత?', owe: 'మీకు రావాలి', rupees: 'రూపాయలు', days: 'రోజులు పని', leaves: 'సెలవులు',
    undone: 'తీసేశాను', which: 'ఏ ఇంటి గురించి?', noamt: 'ఎంత రూపాయలు?', ready: 'మైక్ నొక్కి మాట్లాడండి', total: 'మొత్తం అడ్వాన్స్',
    yes: '✔ అవును', no: '✖ కాదు', month: 'నెల లెక్క', demo: 'డెమో డేటా', reset: 'రీసెట్', hint: 'మాట్లాడండి, లేదా ఇక్కడ Wispr Flow / కీబోర్డ్ డిక్టేషన్ వాడండి:' },
  en: { loc: 'en-IN', ask: 'Is that correct?', came: 'went', leave: 'leave', half: 'half day', adv: 'advance',
    noise: "Voice wasn't clear, please say it again", silent: 'Press the mic and speak, I am listening', saved: 'Saved',
    speechNetwork: 'Speech service is unavailable. Open this in Chrome with internet, or type below.',
    speechDenied: 'Microphone permission is blocked. Allow microphone access in browser settings.',
    speechNoSpeech: "I didn't hear speech. Press the mic and try again.",
    speechNoMic: 'No microphone was found. Connect one, or type below.',
    speechUnsupported: 'Speech recognition is not supported here. Open this page in Chrome, or type below.',
    speechFailed: 'Speech recognition failed. Please try again or type below.',
    nothing: "I didn't understand, please say it again", who: 'Which houses do you work in? Tell me the names',
    salaryQ: 'salary per month?', owe: 'You should get', rupees: 'rupees', days: 'days worked', leaves: 'leaves',
    undone: 'Removed', which: 'Which house?', noamt: 'How many rupees?', ready: 'Press the mic and speak', total: 'Total advance',
    yes: '✔ Yes', no: '✖ No', month: 'Month summary', demo: 'Load demo data', reset: 'Reset', hint: 'Speak, or tap here and use Wispr Flow / keyboard dictation:' },
};
const NUM = { ek: 1, do: 2, teen: 3, char: 4, five: 5, one: 1, two: 2, three: 3, four: 4, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  okati: 1, rendu: 2, moodu: 3, mudu: 3, nalugu: 4, naalugu: 4, aidu: 5, aaru: 6, edu: 7, enimidi: 8, tommidi: 9, padi: 10,
  ఒకటి: 1, రెండు: 2, మూడు: 3, నాలుగు: 4, ఐదు: 5, ఆరు: 6, ఏడు: 7, ఎనిమిది: 8, తొమ్మిది: 9, పది: 10, ఇరవై: 20 };
const MULT = { vanda: 100, hundred: 100, thousand: 1000, velu: 1000, veelu: 1000, vela: 1000, వంద: 100, వేలు: 1000, వేల: 1000, వెయ్యి: 1000 };
const RX = {
  abs: /ledu|raale|vellale|selavu|leave|absent|nahi|లేదు|రాలేదు|సెలవు|లీవ్/,
  pres: /vell|vach|present|went|came|పనికి|వెళ్|వచ్చ/,
  half: /half|ardha|సగం|హాఫ్|అర్ధ/,
  adv: /advance|appu|అడ్వాన్స్|అప్పు/,
  sum: /lekka|month|nela|లెక్క|నెల/,
  bal: /enni|baaki|balance|how many|ఎన్ని|బాకీ/,
  undo: /tappu|teese|undo|delete|తప్పు|తీసేయ్|తీసెయ్|తీసేయి/,
  send: /pampu|send|share|పంపు|పంపండి/,
  yes: /^(avunu|aunu|sare|sarey|correct|yes|ok|okay|haan|అవును|సరే|కరెక్ట్|ఓకే)/,
  no: /^(kaadu|kadu|vaddu|no|nahi|కాదు|వద్దు)/,
  yday: /\b(ninna|yesterday)\b|నిన్న/,
};
const HON = /^(garu|gari|gariki|aunty|auntie|uncle|madam|mam|sir|anna|akka|గారు|గారి|ఆంటీ|మేడం|సార్|అన్న|అక్క)$/;
const norm = t => t.toLowerCase().replace(/(?<!\d),|,(?!\d)|[.!?।'"]/g, ' ').replace(/\s+/g, ' ').trim();

function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

// Fuzzy match: "Sarma"/"Shurma" still finds "Sharma madam". Returns all best matches (>1 means ambiguous).
function match(clause, emps) {
  const ct = norm(clause).split(' ');
  let best = [], top = 0;
  for (const e of emps) {
    const et = norm(e.name).split(' ');
    let hit = 0, core = 0;
    for (const w of et) {
      const tol = w.length > 4 ? 2 : w.length > 2 ? 1 : 0;
      if (ct.some(c => lev(c, w) <= tol)) { hit++; if (!HON.test(w)) core++; }
    }
    const hasCore = et.some(w => !HON.test(w));
    if (hasCore && !core) continue;
    const sc = hit / et.length;
    if (sc > top) { top = sc; best = [e]; } else if (sc === top && sc > 0) best.push(e);
  }
  return best;
}

// Hindi/Telugu/English number words and digits: "do hazaar paanch sau" -> 2500
function amount(t) {
  const m = norm(t).match(/\d[\d,]*/);
  const words = norm(t).split(' ');
  if (m) {
    let n = +m[0].replace(/,/g, '');
    const i = words.findIndex(w => w.replace(/,/g, '') === m[0].replace(/,/g, ''));
    if (MULT[words[i + 1]]) n *= MULT[words[i + 1]];
    return n;
  }
  let total = 0, cur = 0, found = false;
  for (const w of words) {
    if (NUM[w]) { cur = NUM[w]; found = true; }
    else if (MULT[w] && found) { total += cur * MULT[w]; cur = 0; }
  }
  return found ? total + cur : null;
}

const isYes = t => RX.yes.test(norm(t));
const isNo = t => RX.no.test(norm(t));

function parse(text, emps) {
  const t = norm(text), date = RX.yday.test(t) ? -1 : 0;
  if (RX.undo.test(t)) return { type: 'undo' };
  if (RX.send.test(t)) return { type: 'send', emps: match(t, emps) };
  if (RX.sum.test(t)) return { type: 'sum' };
  if (RX.adv.test(t)) {
    const amt = amount(t);
    return amt ? { type: 'adv', emps: match(t, emps), amount: amt, date } : { type: 'noamt' };
  }
  if (RX.bal.test(t)) return { type: 'bal', emps: match(t, emps) };
  const items = []; let prev = null;
  for (const raw of text.split(/[,;।]| and | mariyu |\bkani\b|\bkaani\b|మరియు|కానీ|కాని/i)) {
    const c = norm(raw); if (!c) continue;
    if (prev && !match(c, emps).length) { prev.reason = c; continue; } // e.g. "jwaram vachindi" explains the previous house
    const st = RX.abs.test(c) ? 'absent' : RX.half.test(c) ? 'half' : RX.pres.test(c) ? 'present' : null;
    const m = match(c, emps);
    if (!st) { if (!m.length && prev) prev.reason = c; continue; }
    prev = { emps: m.length ? m : emps.length === 1 ? emps : [], status: st, date, reason: '' };
    items.push(prev);
  }
  return items.length ? { type: 'att', items } : { type: 'none' };
}

const iso = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return d.toISOString().slice(0, 10); };

// Pay = salary - (salary/30 x leaves) - advances; half day counts as 0.5 leave.
function calc(e, ents, ym = iso().slice(0, 7)) {
  const es = ents.filter(x => x.emp === e.id && x.date.startsWith(ym));
  const att = es.filter(x => x.kind === 'att');
  const leaves = att.reduce((n, x) => n + (x.status === 'absent' ? 1 : x.status === 'half' ? 0.5 : 0), 0);
  const adv = es.filter(x => x.kind === 'adv').reduce((n, x) => n + x.amount, 0);
  const worked = 30 - leaves;
  return { leaves, adv, worked, pay: Math.round(e.salary - (e.salary / 30) * leaves - adv) };
}

if (typeof module !== 'undefined') module.exports = { parse, match, amount, calc, isYes, isNo, norm, iso, T };
