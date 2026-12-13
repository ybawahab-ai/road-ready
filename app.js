/* Road Ready: Minnesota driving practice. All data stays on this phone (localStorage + IndexedDB copy). */
"use strict";
const KEY = "roadReady.v1";
const DAY = 864e5;
const BOX = [0, 1, 3, 7, 14, 30]; // spaced review intervals in days

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const today = () => { const d = new Date(); d.setHours(0,0,0,0); return d.getTime(); };
const fmtDate = t => new Date(t).toLocaleDateString(undefined, {month:"short", day:"numeric", year:"numeric"});
const fmtDay = t => new Date(t).toLocaleDateString(undefined, {weekday:"short", month:"short", day:"numeric"});
const hm = min => { min = Math.round(min); const h = Math.floor(min/60), m = min%60; return h ? `${h}h ${m}m` : `${m}m`; };
const shuffle = a => { a = a.slice(); for (let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
const parseDate = v => { if (!v) return 0; const [y,m,d] = v.split("-").map(Number); return new Date(y, m-1, d).getTime(); };
const toInput = t => { if (!t) return ""; const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };

/* ---------- state ---------- */
function blank(){ return { v:1, created:Date.now(), permitDate:0, age:"19", goalH:50, goalNight:15, testDate:0,
  plan:{}, lessons:{}, q:{}, sg:{}, drives:[], timer:null, skills:{}, mocks:[], bring:{}, vcheck:{}, quizDays:{} }; }
function normalize(s){ const b = blank(); s = Object.assign(b, s || {});
  for (const k of ["plan","lessons","q","sg","skills","bring","vcheck","quizDays"]) if (!s[k] || typeof s[k] !== "object") s[k] = {};
  for (const k of ["drives","mocks"]) if (!Array.isArray(s[k])) s[k] = [];
  return s; }
let S;
try { S = normalize(JSON.parse(localStorage.getItem(KEY))); } catch(e){ S = blank(); }

/* IndexedDB second copy + daily snapshots (kept 14) */
const idb = { db:null,
  open(){ return new Promise(res => { try { const r = indexedDB.open("roadReady", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("kv");
    r.onsuccess = () => { this.db = r.result; res(this.db); }; r.onerror = () => res(null); } catch(e){ res(null); } }); },
  put(k, v){ if (!this.db) return; try { this.db.transaction("kv","readwrite").objectStore("kv").put(v, k); } catch(e){} },
  get(k){ return new Promise(res => { if (!this.db) return res(null); try { const r = this.db.transaction("kv").objectStore("kv").get(k);
    r.onsuccess = () => res(r.result || null); r.onerror = () => res(null); } catch(e){ res(null); } }); },
  keys(){ return new Promise(res => { if (!this.db) return res([]); try { const r = this.db.transaction("kv").objectStore("kv").getAllKeys();
    r.onsuccess = () => res(r.result || []); r.onerror = () => res([]); } catch(e){ res([]); } }); },
  del(k){ if (this.db) try { this.db.transaction("kv","readwrite").objectStore("kv").delete(k); } catch(e){} }
};
let saveT;
function save(){ S.saved = Date.now(); const js = JSON.stringify(S);
  try { localStorage.setItem(KEY, js); } catch(e){ toast("Couldn't save. Storage full?"); }
  clearTimeout(saveT); saveT = setTimeout(() => { idb.put("state", js); idb.put("snap-" + toInput(Date.now()), js); pruneSnaps(); }, 400); }
async function pruneSnaps(){ const ks = (await idb.keys()).filter(k => String(k).startsWith("snap-")).sort(); while (ks.length > 14) idb.del(ks.shift()); }
async function bootStorage(){ await idb.open();
  const copy = await idb.get("state");
  if (copy) { try { const c = JSON.parse(copy); if ((c.saved||0) > (S.saved||0)) { S = normalize(c); localStorage.setItem(KEY, copy); render(); } } catch(e){} }
  else if (S.saved) idb.put("state", JSON.stringify(S));
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(()=>{}); }

let toastT;
function toast(msg){ const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2200); }

/* ---------- derived ---------- */
const holdDays = () => S.age === "18" ? 182 : 91; // 6 months / 3 months
function eligibleDate(){ if (!S.permitDate) return 0; const d = new Date(S.permitDate); d.setMonth(d.getMonth() + (S.age === "18" ? 6 : 3)); return d.getTime(); }
function totals(){ let min = 0, night = 0; for (const d of S.drives){ min += d.min; if (d.night) night += d.min; } return {min, night, n:S.drives.length}; }
function skillScore(){ let s = 0; SKILLS.forEach((_, i) => s += (S.skills[i] || 0)); return s / (SKILLS.length * 3); }
function planDone(){ return PLAN.filter((_, i) => S.plan[i]).length; }
function nextPlan(){ const i = PLAN.findIndex((_, i) => !S.plan[i]); return i; }
function lessonById(id){ return LESSONS.find(l => l.id === id); }
function lessonProgress(l){ const st = S.lessons[l.id] || {}; const d = (st.drill || []).filter(Boolean).length; return {read:!!st.read, drill:d, of:l.drill.length}; }
function lastMocks(n){ return S.mocks.slice(-n); }
function readiness(){
  const t = totals();
  const hours = Math.min(1, t.min / 60 / S.goalH);
  const skills = skillScore();
  const plan = planDone() / PLAN.length;
  const qs = Object.values(S.q); const known = qs.filter(x => x.box >= 2).length; const quiz = Math.min(1, known / QUIZ.length);
  const mocks = lastMocks(2).filter(m => m.pass).length / 2;
  const score = Math.round(100 * (0.2*hours + 0.35*skills + 0.15*plan + 0.1*quiz + 0.2*mocks));
  return {score, hours, skills, plan, quiz, mocks};
}
function dueQuestions(){ const now = Date.now(); const due = [], fresh = [];
  QUIZ.forEach((q, i) => { const st = S.q[i]; if (!st) fresh.push(i); else if (st.due <= now) due.push(i); });
  return {due, fresh}; }

/* ---------- icons ---------- */
const IC = {
  today:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  learn:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/><path d="M9 7h6"/></svg>',
  quiz:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 4.9.7c0 1.7-2.4 2.3-2.4 3.8"/><circle cx="12" cy="17" r=".6" fill="currentColor"/></svg>',
  drive:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M3.5 10h6M14.5 10h6M12 14v7"/></svg>',
  test:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8l2 2 4-4M9 14h6M9 17h4"/></svg>'
};

/* ---------- sign drawing ---------- */
function signSVG(sg){
  const T = (lines, y0, size, fill="#fff", gap) => { lines = lines.split("|"); gap = gap || size*1.1;
    const start = y0 - (lines.length-1)*gap/2;
    return lines.map((l, i) => `<text x="50" y="${start + i*gap}" font-size="${size}" font-weight="800" fill="${fill}" text-anchor="middle" dominant-baseline="central" font-family="Arial,Helvetica,sans-serif">${esc(l)}</text>`).join(""); };
  const dia = (fill, inner) => `<rect x="17" y="17" width="66" height="66" rx="6" transform="rotate(45 50 50)" fill="${fill}" stroke="#111" stroke-width="2.5"/>${inner}`;
  let g = "";
  switch (sg.kind){
    case "oct": g = `<polygon points="30,5 70,5 95,30 95,70 70,95 30,95 5,70 5,30" fill="#c8102e" stroke="#fff" stroke-width="3"/>${T("STOP",50,24)}`; break;
    case "tri": g = `<polygon points="5,12 95,12 50,92" fill="#fff" stroke="#c8102e" stroke-width="10" stroke-linejoin="round"/>${T("YIELD",36,13,"#c8102e")}`; break;
    case "dne": g = `<circle cx="50" cy="50" r="45" fill="#c8102e" stroke="#fff" stroke-width="3"/><rect x="18" y="43" width="64" height="14" fill="#fff"/>${T("DO NOT",28,11)}${T("ENTER",73,11)}`; break;
    case "rect-red": g = `<rect x="5" y="22" width="90" height="56" rx="5" fill="#c8102e" stroke="#fff" stroke-width="3"/>${T("WRONG|WAY",50,16,"#fff",20)}`; break;
    case "rect-white": g = `<rect x="18" y="5" width="64" height="90" rx="5" fill="#fff" stroke="#111" stroke-width="3"/>${T("SPEED",22,11,"#111")}${T("LIMIT",36,11,"#111")}${T("30",68,32,"#111")}`; break;
    case "oneway": g = `<rect x="3" y="32" width="94" height="36" rx="4" fill="#111"/><polygon points="10,43 70,43 70,36 92,50 70,64 70,57 10,57" fill="#fff"/>${T("ONE WAY",50,9,"#111")}`; break;
    case "no-u": g = `<rect x="10" y="10" width="80" height="80" rx="5" fill="#fff" stroke="#111" stroke-width="3"/><path d="M38 72V42a12 12 0 0 1 24 0v12" fill="none" stroke="#111" stroke-width="7"/><polygon points="52,52 72,52 62,66" fill="#111"/><circle cx="50" cy="50" r="32" fill="none" stroke="#c8102e" stroke-width="6"/><line x1="27" y1="27" x2="73" y2="73" stroke="#c8102e" stroke-width="6"/>`; break;
    case "keepright": g = `<rect x="18" y="5" width="64" height="90" rx="5" fill="#fff" stroke="#111" stroke-width="3"/><path d="M38 80V45l18-18" fill="none" stroke="#111" stroke-width="7"/><polygon points="48,22 64,20 62,36" fill="#111"/><circle cx="34" cy="28" r="6" fill="#111"/>`; break;
    case "pennant": g = `<polygon points="3,15 97,50 3,85" fill="#f5c518" stroke="#111" stroke-width="3"/>${T("NO|PASSING|ZONE",50,9,"#111",11)}`.replace(/x="50"/g,'x="36"'); break;
    case "pent": g = `<polygon points="50,4 92,40 92,96 8,96 8,40" fill="#c6e600" stroke="#111" stroke-width="3"/><circle cx="38" cy="46" r="6" fill="#111"/><circle cx="62" cy="46" r="6" fill="#111"/><path d="M33 56h10l2 26M57 56h10l-2 26M38 58l-4 24M62 58l4 24" stroke="#111" stroke-width="6" fill="none"/>`; break;
    case "rr": g = `<circle cx="50" cy="50" r="45" fill="#f5c518" stroke="#111" stroke-width="3"/><line x1="22" y1="22" x2="78" y2="78" stroke="#111" stroke-width="6"/><line x1="78" y1="22" x2="22" y2="78" stroke="#111" stroke-width="6"/>${T("R",50,20,"#111").replace('x="50"','x="24"')}${T("R",50,20,"#111").replace('x="50"','x="76"')}`; break;
    case "crossbuck": g = `<g transform="rotate(35 50 50)"><rect x="2" y="40" width="96" height="20" fill="#fff" stroke="#111" stroke-width="2.5"/>${T("RAILROAD",50,10,"#111")}</g><g transform="rotate(-35 50 50)"><rect x="2" y="40" width="96" height="20" fill="#fff" stroke="#111" stroke-width="2.5"/>${T("CROSSING",50,10,"#111")}</g>`; break;
    case "diamond-green": g = dia("#c6e600", `<circle cx="50" cy="28" r="6" fill="#111"/><path d="M50 36l-2 20M48 56l-8 18M48 56l8 18M49 42l-10 10M49 42l11 7" stroke="#111" stroke-width="6" stroke-linecap="round" fill="none"/>`); break;
    case "diamond-orange": g = dia("#f58220", T(sg.text,50,10,"#111",12)); break;
    case "diamond": {
      const k = sg.text; let inner = "";
      if (k === "merge") inner = `<path d="M55 80V22" stroke="#111" stroke-width="8" fill="none"/><polygon points="44,28 66,28 55,14" fill="#111"/><path d="M35 78q0-22 18-34" stroke="#111" stroke-width="7" fill="none"/>`;
      else if (k === "lane-ends") inner = `<path d="M38 82V18M62 82V58l-18-22v-18" stroke="#111" stroke-width="7" fill="none"/>`;
      else if (k === "signal") inner = `<rect x="40" y="22" width="20" height="56" rx="4" fill="#111"/><circle cx="50" cy="33" r="6" fill="#c8102e"/><circle cx="50" cy="50" r="6" fill="#f5c518"/><circle cx="50" cy="67" r="6" fill="#1e8a4c"/>`;
      else if (k === "stop-ahead") inner = `<path d="M50 84V46" stroke="#111" stroke-width="7"/><polygon points="40,50 60,50 50,36" fill="#111"/><polygon points="44,16 56,16 64,24 64,36 56,44 44,44 36,36 36,24" fill="#c8102e"/>`;
      else if (k === "curve") inner = `<path d="M42 84V60q0-16 16-26V22" stroke="#111" stroke-width="8" fill="none"/><polygon points="47,26 69,26 58,12" fill="#111"/>`;
      else if (k === "slip") inner = `<rect x="38" y="26" width="24" height="20" rx="5" fill="#111"/><path d="M30 60q8-8 14 0t14 0M44 74q8-8 14 0t14 0" stroke="#111" stroke-width="5" fill="none"/>`;
      else if (k === "divided") inner = `<path d="M50 84V64M50 64l-14-14V18M50 64l14-14V18" stroke="#111" stroke-width="7" fill="none"/><rect x="45" y="22" width="10" height="26" rx="5" fill="#111"/>`;
      else if (k === "round") inner = `<circle cx="50" cy="50" r="16" fill="none" stroke="#111" stroke-width="7"/><polygon points="62,28 72,36 60,40" fill="#111"/><polygon points="28,62 40,60 36,72" fill="#111"/><polygon points="64,66 70,56 74,68" fill="#111"/>`;
      g = dia("#f5c518", inner); break; }
  }
  return `<svg viewBox="0 0 100 100" role="img" aria-label="${esc(sg.name)} sign">${g}</svg>`;
}

/* ---------- diagrams ---------- */
const PP_SVG = `<svg viewBox="0 0 320 170"><rect width="320" height="170" fill="none"/>
<rect x="0" y="112" width="320" height="10" fill="#9aa6b6"/><text x="6" y="140" font-size="11" fill="currentColor">curb</text>
<rect x="18" y="80" width="70" height="30" rx="6" fill="#8a96a8"/><text x="53" y="99" font-size="10" text-anchor="middle" fill="#fff">car behind</text>
<rect x="215" y="80" width="70" height="30" rx="6" fill="#8a96a8"/><text x="250" y="99" font-size="10" text-anchor="middle" fill="#fff">car ahead</text>
<rect x="210" y="36" width="70" height="30" rx="6" fill="none" stroke="#1f5fbf" stroke-width="2" stroke-dasharray="5 4"/><text x="245" y="30" font-size="10" text-anchor="middle" fill="#1f5fbf">1. line up, 2-3 ft out</text>
<g transform="rotate(-40 160 70)"><rect x="128" y="56" width="70" height="30" rx="6" fill="none" stroke="#c07a00" stroke-width="2" stroke-dasharray="5 4"/></g><text x="152" y="40" font-size="10" text-anchor="middle" fill="#c07a00">2. full right, back to 45°</text>
<rect x="105" y="81" width="70" height="30" rx="6" fill="#1e8a4c"/><text x="140" y="100" font-size="10" text-anchor="middle" fill="#fff">3. full left, in</text>
<text x="160" y="160" font-size="11" text-anchor="middle" fill="currentColor">Finish within 12 inches of the curb, wheels straight</text></svg>`;
const HILL_SVG = `<svg viewBox="0 0 330 120">
<g><text x="55" y="14" font-size="11" text-anchor="middle" fill="currentColor" font-weight="700">Downhill</text>
<rect x="20" y="24" width="70" height="60" rx="8" fill="none" stroke="currentColor" stroke-width="2"/><rect x="92" y="20" width="6" height="70" fill="#9aa6b6"/>
<rect x="66" y="28" width="10" height="18" rx="2" fill="#1e8a4c" transform="rotate(30 71 37)"/><text x="55" y="104" font-size="10" text-anchor="middle" fill="currentColor">toward curb</text></g>
<g><text x="165" y="14" font-size="11" text-anchor="middle" fill="currentColor" font-weight="700">Uphill + curb</text>
<rect x="130" y="24" width="70" height="60" rx="8" fill="none" stroke="currentColor" stroke-width="2"/><rect x="202" y="20" width="6" height="70" fill="#9aa6b6"/>
<rect x="176" y="28" width="10" height="18" rx="2" fill="#1e8a4c" transform="rotate(-30 181 37)"/><text x="165" y="104" font-size="10" text-anchor="middle" fill="currentColor">away from curb</text></g>
<g><text x="275" y="14" font-size="11" text-anchor="middle" fill="currentColor" font-weight="700">Uphill, no curb</text>
<rect x="240" y="24" width="70" height="60" rx="8" fill="none" stroke="currentColor" stroke-width="2"/><line x1="315" y1="20" x2="315" y2="90" stroke="#9aa6b6" stroke-dasharray="4 4" stroke-width="2"/>
<rect x="286" y="28" width="10" height="18" rx="2" fill="#1e8a4c" transform="rotate(30 291 37)"/><text x="275" y="104" font-size="10" text-anchor="middle" fill="currentColor">toward edge (right)</text></g>
<text x="165" y="118" font-size="9" text-anchor="middle" fill="currentColor">Top view, front of car at top, right side of road on the right</text></svg>`;

/* ---------- routing ---------- */
let R = {tab:"today", view:null, arg:null};
const STACK = [];
function go(tab){ STACK.length = 0; R = {tab, view:null, arg:null}; render(); window.scrollTo(0,0); }
function openV(view, arg=null){ STACK.push({...R}); R = {tab:R.tab, view, arg}; history.pushState({v:view}, ""); render(); window.scrollTo(0,0); }
function back(){ if (STACK.length) history.back(); else { R.view = null; render(); } }
window.addEventListener("popstate", () => { R = STACK.pop() || {tab:R.tab, view:null, arg:null}; if (R.view === "lesson") lessonCard = 0; render(); window.scrollTo(0,0); });

function render(){
  document.querySelectorAll("nav.tabs button").forEach(b => b.classList.toggle("on", b.dataset.t === R.tab));
  const m = $("main"); let h = "";
  const v = R.view;
  if (v === "settings") h = vSettings();
  else if (v === "lesson") h = vLesson(R.arg);
  else if (v === "plan") h = vPlanItem(R.arg);
  else if (v === "quiz") h = vQuiz();
  else if (v === "signs") h = vSignsRef();
  else if (v === "rules") h = vRules();
  else if (v === "skills") h = vSkills();
  else if (v === "mock") h = vMock();
  else if (v === "logedit") h = vLogEdit(R.arg);
  else if (v === "allplan") h = vAllPlan();
  else h = ({today:vToday, learn:vLearn, quiz:vQuizHome, drive:vDrive, test:vTest})[R.tab]();
  m.innerHTML = h;
  m.querySelectorAll(".pp").forEach(e => e.innerHTML = `<div class="diagram">${PP_SVG}</div>`);
  m.querySelectorAll(".hill").forEach(e => e.innerHTML = `<div class="diagram">${HILL_SVG}</div>`);
  if (S.timer) tick();
}

/* ---------- Today ---------- */
function vToday(){
  const t = totals(), rd = readiness(), np = nextPlan();
  let h = "";
  if (!S.permitDate){
    h += `<div class="card"><h2>Welcome to Road Ready</h2><p>This app takes you from no driving experience to passing the Minnesota road test: a drive-by-drive plan, short lessons, quiz practice, a practice log and a mock road test your supervisor runs from the passenger seat.</p>
    <label class="f">When did you get your instruction permit?</label><input type="date" id="pd" value="${toInput(today())}">
    <label class="f">Your age group</label><select id="ag"><option value="19">19 or older (hold permit 3 months)</option><option value="18">18 (hold permit 6 months)</option></select>
    <div style="height:12px"></div><button class="btn full" data-a="setup">Start</button>
    <p class="small mute">Not sure of the date? Use today; you can change it in Settings.</p></div>`;
  } else {
    const el = eligibleDate(), left = Math.ceil((el - today()) / DAY);
    h += `<div class="card"><div class="row"><div class="grow">`;
    if (S.testDate){ const tl = Math.ceil((S.testDate - today())/DAY);
      h += `<div class="mute small">Road test</div><div class="big">${tl > 0 ? tl + " days" : tl === 0 ? "Today!" : "Done?"}</div><div class="small mute">${fmtDay(S.testDate)}</div>`; }
    else if (left > 0) h += `<div class="mute small">Road test eligible in</div><div class="big">${left} days</div><div class="small mute">${fmtDay(el)}: book a slot for this date or later</div>`;
    else h += `<div class="mute small">Road test</div><div class="big">Eligible now</div><div class="small mute">since ${fmtDate(el)}. Book at drive.mn.gov when ready.</div>`;
    h += `</div><div class="center"><div class="big" style="color:var(--acc)">${rd.score}%</div><div class="small mute">ready</div></div></div>
      <div style="height:10px"></div><div class="bar"><i style="width:${rd.score}%"></i></div>
      <p class="small mute" style="margin:8px 0 0">Readiness mixes skills you rate as solid, plan drives done, hours, quiz knowledge and mock tests passed.</p></div>`;
  }
  if (S.timer) h += `<div class="card" style="border-color:var(--good)"><div class="row"><div class="grow"><b>Drive in progress</b><div class="small mute">Started ${new Date(S.timer.start).toLocaleTimeString([], {hour:"numeric", minute:"2-digit"})}</div></div><div class="timer" id="tmr" style="font-size:28px"></div></div><div style="height:10px"></div><button class="btn good full" data-a="tab" data-v="drive">Open drive</button></div>`;
  if (np >= 0){ const p = PLAN[np];
    h += `<div class="card"><div class="mute small">Next drive · ${np+1} of ${PLAN.length}</div><h2 style="margin-top:2px">${esc(p.t)}</h2>
      <div class="small mute">${esc(p.where)} · about ${p.min} min</div><ul style="margin:8px 0 12px;padding-left:20px">${p.goals.map(g => `<li>${esc(g)}</li>`).join("")}</ul>
      <div class="row"><button class="btn grow" data-a="plan" data-i="${np}">Open drive plan</button><button class="btn alt" data-a="allplan">All 16</button></div></div>`;
  } else h += `<div class="card"><h2>All 16 plan drives done</h2><p>Keep doing mock tests until you pass two in a row, then book the road test.</p><button class="btn alt" data-a="allplan">See the plan</button></div>`;
  const dq = dueQuestions(); const n = Math.min(10, dq.due.length + dq.fresh.length);
  h += `<div class="card"><div class="row"><div class="grow"><h2 style="margin:0">Today's quiz</h2><div class="small mute">${dq.due.length} due for review · ${dq.fresh.length} new</div></div>
    <button class="btn" data-a="startquiz" data-m="daily">${S.quizDays[toInput(Date.now())] ? "Again" : "Start"}</button></div></div>`;
  h += `<div class="card"><h2>Your practice</h2><div class="stats"><div class="stat"><b>${hm(t.min)}</b><span>driven</span></div><div class="stat"><b>${hm(t.night)}</b><span>at night</span></div><div class="stat"><b>${t.n}</b><span>drives</span></div></div>
    <div style="height:12px"></div><div class="small mute">Hours toward ${S.goalH} h goal</div><div class="bar"><i style="width:${Math.min(100, t.min/60/S.goalH*100)}%"></i></div>
    <div style="height:8px"></div><div class="small mute">Skills rated solid or better: ${SKILLS.filter((_, i) => (S.skills[i]||0) >= 2).length} of ${SKILLS.length}</div><div class="bar"><i style="width:${skillScore()*100}%;background:var(--good)"></i></div>
    <div style="height:12px"></div><button class="btn alt full" data-a="skills">Rate my skills</button></div>`;
  const tip = TIPS[Math.floor(today()/DAY) % TIPS.length];
  h += `<div class="card"><div class="mute small">Tip of the day</div><p style="margin:4px 0 0">${esc(tip)}</p></div>`;
  return h;
}
function vAllPlan(){
  let h = `<button class="back" data-a="back">‹ Back</button><div class="card"><h2>The 16-drive plan</h2><p class="small mute">From an empty parking lot to the road test. Repeat any drive that felt hard before moving on. Most beginners need 2 or 3 sessions on some of these.</p></div><div class="list">`;
  PLAN.forEach((p, i) => { h += `<button class="item" data-a="plan" data-i="${i}"><span class="num ${S.plan[i] ? "done" : ""}">${S.plan[i] ? "✓" : i+1}</span><span><div class="t">${esc(p.t)}</div><div class="s">${esc(p.where)}</div></span><span class="chev">›</span></button>`; });
  return h + `</div>`;
}
function vPlanItem(i){
  i = +i; const p = PLAN[i];
  let h = `<button class="back" data-a="back">‹ Back</button><div class="card"><div class="mute small">Drive ${i+1} of ${PLAN.length}</div><h2>${esc(p.t)}</h2>
    <p class="small mute">${esc(p.where)} · about ${p.min} minutes</p><h3>Goals</h3><ul>${p.goals.map(g => `<li>${esc(g)}</li>`).join("")}</ul>
    <h3>Read before you go</h3><div class="list">${p.lessons.map(id => { const l = lessonById(id); const lp = lessonProgress(l); return `<button class="item" data-a="lesson" data-id="${id}"><span class="num ${lp.read ? "done" : ""}">${lp.read ? "✓" : l.n}</span><span><div class="t">${esc(l.title)}</div><div class="s">${esc(l.sub)}</div></span><span class="chev">›</span></button>`; }).join("")}</div>
    <div style="height:14px"></div>`;
  if (!S.timer) h += `<button class="btn good full" data-a="timerstart" data-plan="${i}">Start drive timer</button><div style="height:8px"></div>`;
  h += S.plan[i] ? `<div class="row"><span class="pill good">Done ${fmtDate(S.plan[i])}</span><span class="grow"></span><button class="btn ghost sm" data-a="planundo" data-i="${i}">Mark not done</button></div>`
    : `<button class="btn alt full" data-a="plandone" data-i="${i}">Mark this drive done</button>`;
  h += `<p class="small mute">Safety first: the supervisor decides where and when it's safe. Stop and switch drivers any time you feel overwhelmed.</p></div>`;
  return h;
}

/* ---------- Learn ---------- */
function vLearn(){
  let h = `<div class="card"><h2>Lessons</h2><p class="small mute" style="margin:0">Read the lesson for your next drive the night before. Each ends with in-car drills to check off.</p></div><div class="list">`;
  LESSONS.forEach(l => { const lp = lessonProgress(l); const all = lp.read && lp.drill === lp.of;
    h += `<button class="item" data-a="lesson" data-id="${l.id}"><span class="num ${all ? "done" : ""}">${all ? "✓" : l.n}</span><span class="grow"><div class="t">${esc(l.title)}</div><div class="s">${esc(l.sub)}</div>
      ${lp.read || lp.drill ? `<div class="s">${lp.read ? "Read" : "Not read"} · drills ${lp.drill}/${lp.of}</div>` : ""}</span><span class="chev">›</span></button>`; });
  h += `</div><div style="height:14px"></div><div class="list">
    <button class="item" data-a="rules"><span class="num">#</span><span><div class="t">Minnesota numbers cheat sheet</div><div class="s">Speeds, distances, limits in one place</div></span><span class="chev">›</span></button>
    <button class="item" data-a="signs"><span class="num">⬥</span><span><div class="t">Road signs</div><div class="s">Shapes, colors and 22 common signs</div></span><span class="chev">›</span></button>
    <button class="item" data-a="allplan"><span class="num">▶</span><span><div class="t">16-drive plan</div><div class="s">${planDone()} of ${PLAN.length} done</div></span><span class="chev">›</span></button></div>`;
  return h;
}
let lessonCard = 0;
function vLesson(id){
  const l = lessonById(id); const st = S.lessons[id] || {drill:[]}; const c = l.cards[lessonCard] || l.cards[0];
  let h = `<button class="back" data-a="back">‹ Back</button><div class="card lesson"><div class="mute small">Lesson ${l.n} · ${esc(l.where)}</div><h2>${esc(l.title)}</h2>
    <div class="dots">${l.cards.map((_, i) => `<i class="${i === lessonCard ? "on" : ""}"></i>`).join("")}</div>
    <h3>${esc(c.h)}</h3>${c.b}
    <div class="row" style="margin-top:16px"><button class="btn ghost" data-a="lc" data-d="-1" ${lessonCard === 0 ? "disabled" : ""}>‹ Prev</button><span class="grow center small mute">${lessonCard+1} / ${l.cards.length}</span>
    ${lessonCard < l.cards.length - 1 ? `<button class="btn" data-a="lc" data-d="1">Next ›</button>` : `<button class="btn good" data-a="lessonread" data-id="${id}">${st.read ? "Read ✓" : "Finish"}</button>`}</div></div>
    <div class="card"><h2>In-car drills</h2><p class="small mute">Check off each one when you've done it well with your supervisor.</p>`;
  l.drill.forEach((d, i) => { h += `<div class="check ${st.drill && st.drill[i] ? "on" : ""}" data-a="drill" data-id="${id}" data-i="${i}"><span class="box">${st.drill && st.drill[i] ? "✓" : ""}</span><span class="lbl">${esc(d)}</span></div>`; });
  const qn = QUIZ.filter(q => q[0] === id).length;
  h += `</div>${qn ? `<button class="btn alt full" data-a="startquiz" data-m="lesson" data-id="${id}">Quiz on this lesson (${qn} questions)</button>` : ""}`;
  return h;
}
function vRules(){
  const rows = [["Permit holding (19+)","3 months before the road test (6 months at 18)"],["Supervisor","Licensed driver 18+, in the front passenger seat"],["Phone (permit)","No use at all, even hands-free"],["Signal","At least 100 ft before turning"],["Following distance","3+ seconds; 8 to 10 on ice"],["Alley speed","10 mph"],["Urban district","30 mph"],["Most other roads","55 mph"],["Expressway / urban interstate","65 mph"],["Rural interstate","70 mph"],["Headlights","Sunset to sunrise, under 500 ft visibility, any rain, snow, sleet, hail"],["Dim high beams","1,000 ft oncoming; 200 ft following"],["Parallel park","Within 12 inches of the curb"],["Fire hydrant","No parking within 10 ft"],["Crosswalk at intersection","No parking within 20 ft"],["Stop sign or signal","No parking within 30 ft"],["Railroad crossing","No parking within 50 ft; stop 10 to 50 ft from rail"],["School bus stop arm","Stop at least 20 ft away"],["Passing a bicycle","At least 3 ft"],["Fire truck on a call","Don't follow within 500 ft"],["Alcohol","0.08 (21+); zero under 21"],["Road test fees","$40 no-show or under 24 h; $20 for 24 to 72 h"]];
  return `<button class="back" data-a="back">‹ Back</button><div class="card"><h2>Minnesota numbers</h2><table class="tbl">${rows.map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join("")}</table>
    <p class="small mute">From the Minnesota Driver's Manual and state law. Rules can change: check dps.mn.gov before your test.</p></div>`;
}
function vSignsRef(){
  let h = `<button class="back" data-a="back">‹ Back</button><div class="card"><h2>Colors and shapes</h2><table class="tbl">${SIGN_FACTS.map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join("")}</table></div>
    <div class="card"><div class="row"><h2 class="grow" style="margin:0">Signs</h2><button class="btn sm" data-a="startquiz" data-m="signs">Sign quiz</button></div><div style="height:10px"></div><div class="signgrid">`;
  SIGNS.forEach((s, i) => { h += `<button data-a="signinfo" data-i="${i}">${signSVG(s)}${esc(s.name)}</button>`; });
  return h + `</div><div id="signinfo" class="explain" style="display:none"></div></div>`;
}

/* ---------- Quiz ---------- */
let quiz = null;
function vQuizHome(){
  const dq = dueQuestions(); const qs = Object.values(S.q);
  const known = qs.filter(x => x.box >= 2).length, missed = QUIZ.filter((_, i) => S.q[i] && S.q[i].lastWrong).length;
  let h = `<div class="card"><h2>Practice questions</h2><div class="stats"><div class="stat"><b>${known}</b><span>known</span></div><div class="stat"><b>${dq.due.length}</b><span>due</span></div><div class="stat"><b>${QUIZ.length - qs.length}</b><span>not seen</span></div></div>
    <div style="height:12px"></div><button class="btn full" data-a="startquiz" data-m="daily">Daily 10 (review + new)</button></div>
    <div class="list">
    <button class="item" data-a="startquiz" data-m="signs"><span class="num">⬥</span><span><div class="t">Road sign quiz</div><div class="s">Name the sign from its picture</div></span><span class="chev">›</span></button>
    <button class="item" data-a="startquiz" data-m="missed" ${missed ? "" : "disabled"}><span class="num">!</span><span><div class="t">Missed questions</div><div class="s">${missed} to fix</div></span><span class="chev">›</span></button>
    <button class="item" data-a="startquiz" data-m="exam"><span class="num">20</span><span><div class="t">Mixed exam</div><div class="s">20 random questions, score at the end</div></span><span class="chev">›</span></button></div>
    <div style="height:14px"></div><div class="card"><h3 style="margin-top:0">By lesson</h3><div class="chips">`;
  LESSONS.forEach(l => { if (QUIZ.some(q => q[0] === l.id)) h += `<button class="chip" data-a="startquiz" data-m="lesson" data-id="${l.id}">${l.n}. ${esc(l.title)}</button>`; });
  return h + `</div></div>`;
}
function startQuiz(mode, id){
  let items = [];
  if (mode === "daily"){ const dq = dueQuestions(); items = shuffle(dq.due).slice(0, 10); if (items.length < 10) items = items.concat(dq.fresh.slice(0, 10 - items.length)); if (items.length < 5) items = items.concat(shuffle(QUIZ.map((_, i) => i).filter(i => !items.includes(i))).slice(0, 10 - items.length)); items = items.map(i => ({t:"q", i})); }
  else if (mode === "lesson") items = shuffle(QUIZ.map((q, i) => q[0] === id ? i : -1).filter(i => i >= 0)).map(i => ({t:"q", i}));
  else if (mode === "missed") items = shuffle(QUIZ.map((_, i) => i).filter(i => S.q[i] && S.q[i].lastWrong)).map(i => ({t:"q", i}));
  else if (mode === "exam") items = shuffle(QUIZ.map((_, i) => i)).slice(0, 20).map(i => ({t:"q", i}));
  else if (mode === "signs") items = shuffle(SIGNS.map((_, i) => i)).slice(0, 12).map(i => ({t:"s", i}));
  if (!items.length){ toast("Nothing to review here yet."); return; }
  items = items.map(it => { if (it.t === "q"){ const q = QUIZ[it.i]; const order = shuffle(q[2].map((_, k) => k)); return {...it, order}; }
    const others = shuffle(SIGNS.map((_, k) => k).filter(k => k !== it.i)).slice(0, 3); return {...it, order:shuffle([it.i, ...others])}; });
  quiz = {mode, items, pos:0, right:0, answered:null};
  openV("quiz");
}
function vQuiz(){
  if (!quiz) return vQuizHome();
  if (quiz.pos >= quiz.items.length){
    const pct = Math.round(quiz.right / quiz.items.length * 100);
    return `<div class="card center"><h2>Done</h2><div class="big">${quiz.right} / ${quiz.items.length}</div><p class="mute">${pct >= 90 ? "Excellent." : pct >= 70 ? "Good. Missed ones come back for review." : "Keep going: missed questions come back until they stick."}</p>
      <button class="btn full" data-a="quizend">Finish</button></div>`;
  }
  const it = quiz.items[quiz.pos]; const a = quiz.answered;
  let h = `<button class="back" data-a="quizend">‹ Stop</button><div class="card"><div class="row small mute"><span class="grow">Question ${quiz.pos+1} of ${quiz.items.length}</span><span>${quiz.right} right</span></div>
    <div class="bar" style="margin:8px 0 14px"><i style="width:${quiz.pos/quiz.items.length*100}%"></i></div>`;
  if (it.t === "q"){ const q = QUIZ[it.i];
    h += `<h2>${esc(q[1])}</h2>`;
    it.order.forEach(k => { let cls = ""; if (a !== null){ if (k === q[3]) cls = "right"; else if (k === a) cls = "wrong"; }
      h += `<button class="opt ${cls}" data-a="ans" data-k="${k}" ${a !== null ? "disabled" : ""}>${esc(q[2][k])}</button>`; });
    if (a !== null) h += `<div class="explain">${a === q[3] ? "<b>Right.</b> " : "<b>Not quite.</b> "}${esc(q[4])}</div>`;
  } else { const sg = SIGNS[it.i];
    h += `<h2>What does this sign mean?</h2><div class="signbox">${signSVG(sg)}</div>`;
    it.order.forEach(k => { let cls = ""; if (a !== null){ if (k === it.i) cls = "right"; else if (k === a) cls = "wrong"; }
      h += `<button class="opt ${cls}" data-a="ans" data-k="${k}" ${a !== null ? "disabled" : ""}>${esc(SIGNS[k].name)}</button>`; });
    if (a !== null) h += `<div class="explain">${esc(sg.note)}</div>`;
  }
  if (a !== null) h += `<div style="height:12px"></div><button class="btn full" data-a="qnext">${quiz.pos + 1 < quiz.items.length ? "Next" : "See score"}</button>`;
  return h + `</div>`;
}
function answer(k){
  const it = quiz.items[quiz.pos]; if (quiz.answered !== null) return;
  quiz.answered = k;
  const ok = it.t === "q" ? k === QUIZ[it.i][3] : k === it.i;
  if (ok) quiz.right++;
  const store = it.t === "q" ? S.q : S.sg; const st = store[it.i] || {box:0, due:0, right:0, wrong:0};
  if (ok){ st.box = Math.min(BOX.length - 1, st.box + 1); st.right++; st.lastWrong = false; }
  else { st.box = 0; st.wrong++; st.lastWrong = true; }
  st.due = today() + BOX[st.box] * DAY; store[it.i] = st;
  S.quizDays[toInput(Date.now())] = (S.quizDays[toInput(Date.now())] || 0) + 1;
  save(); render();
}

/* ---------- Drive (log + timer) ---------- */
const CONDS = ["Parking lot","Residential","Town streets","Downtown","Highway","Roundabout","Night","Rain","Snow or ice","Hills"];
let tickT;
function tick(){ clearTimeout(tickT); const e = document.getElementById("tmr"); if (!S.timer || !e) return;
  const s = Math.floor((Date.now() - S.timer.start) / 1000); e.textContent = `${Math.floor(s/3600)}:${String(Math.floor(s/60)%60).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;
  tickT = setTimeout(tick, 1000); }
function isNightNow(){ const h = new Date().getHours(); const mo = new Date().getMonth(); const dark = (mo >= 10 || mo <= 1) ? 17 : (mo >= 4 && mo <= 7) ? 21 : 19; return h >= dark || h < 7; }
function vDrive(){
  const t = totals(); let h = "";
  if (S.timer){
    h += `<div class="card"><div class="center mute small">Driving${S.timer.plan != null ? " · plan drive " + (S.timer.plan + 1) : ""}</div><div class="timer" id="tmr">0:00:00</div>
      <p class="small mute center">Phone down while you drive. The timer keeps running even if you close the app.</p>
      <button class="btn bad full" data-a="timerstop">Stop and save drive</button><div style="height:8px"></div><button class="btn ghost full sm" data-a="timercancel">Cancel (don't save)</button></div>`;
  } else h += `<div class="card"><h2>Log a drive</h2><p class="small mute">Start the timer before you drive (the supervisor can tap it), or add a past drive by hand.</p>
      <div class="row"><button class="btn good grow" data-a="timerstart">Start timer</button><button class="btn alt" data-a="logadd">Add by hand</button></div></div>`;
  h += `<div class="card"><div class="stats"><div class="stat"><b>${hm(t.min)}</b><span>total of ${S.goalH}h</span></div><div class="stat"><b>${hm(t.night)}</b><span>night of ${S.goalNight}h</span></div><div class="stat"><b>${t.n}</b><span>drives</span></div></div>
    <div style="height:12px"></div><button class="btn alt full" data-a="skills">Rate my skills</button></div>`;
  if (S.drives.length){
    h += `<div class="card"><h2>History</h2><div class="list">`;
    S.drives.slice().reverse().forEach(d => { h += `<button class="item" data-a="logedit" data-id="${d.id}"><span class="num">${d.night ? "☾" : "☀"}</span><span class="grow"><div class="t">${fmtDay(d.start)} · ${hm(d.min)}</div><div class="s">${esc((d.cond || []).join(", ") || "No details")}${d.sup ? " · with " + esc(d.sup) : ""}</div></span><span class="chev">›</span></button>`; });
    h += `</div></div>`;
  }
  return h;
}
function vLogEdit(id){
  let d = S.drives.find(x => x.id === id);
  const isNew = !d; if (!d) d = {id:"", start:Date.now(), min:30, night:false, cond:[], sup:S.lastSup || "", notes:""};
  const dt = new Date(d.start); const time = `${String(dt.getHours()).padStart(2,"0")}:${String(dt.getMinutes()).padStart(2,"0")}`;
  return `<button class="back" data-a="back">‹ Back</button><div class="card"><h2>${isNew ? "Add a drive" : "Drive details"}</h2>
    <div class="row"><div class="grow"><label class="f">Date</label><input type="date" id="ld" value="${toInput(d.start)}"></div><div class="grow"><label class="f">Start time</label><input type="time" id="lt" value="${time}"></div></div>
    <label class="f">Minutes driven</label><input type="number" id="lm" min="1" max="600" value="${Math.round(d.min)}" inputmode="numeric">
    <div class="check ${d.night ? "on" : ""}" id="ln" data-a="togglenight" style="border:0"><span class="box">${d.night ? "✓" : ""}</span><span>Night drive (after sunset)</span></div>
    <label class="f">Where and what</label><div class="chips" id="lc">${CONDS.map(c => `<button class="chip ${d.cond.includes(c) ? "on" : ""}" data-a="chip">${esc(c)}</button>`).join("")}</div>
    <label class="f">Supervisor</label><input id="ls" value="${esc(d.sup || "")}" placeholder="Name">
    <label class="f">Notes: what went well, what to work on</label><textarea id="lno">${esc(d.notes || "")}</textarea>
    <div style="height:14px"></div><button class="btn full" data-a="logsave" data-id="${d.id}">Save</button>
    ${isNew ? "" : `<div style="height:8px"></div><button class="btn ghost full sm" data-a="logdel" data-id="${d.id}">Delete this drive</button>`}</div>`;
}
function vSkills(){
  let h = `<button class="back" data-a="back">‹ Back</button><div class="card"><h2>My skills</h2><p class="small mute">Rate each honestly after drives, ideally with your supervisor. "Test-ready" means you do it right every time without thinking. Book the road test when everything is Solid or better.</p></div>`;
  let cur = "";
  SKILLS.forEach(([lid, name], i) => { if (lid !== cur){ if (cur) h += `</div>`; cur = lid; h += `<div class="card"><h3 style="margin-top:0">${esc(lessonById(lid).title)}</h3>`; }
    const lv = S.skills[i] || 0;
    h += `<div style="padding:8px 0;border-bottom:1px solid var(--line)"><div>${esc(name)}</div><div class="lvl">${SKILL_LEVELS.map((L, k) => `<button class="l${k} ${lv === k ? "on" : ""}" data-a="skill" data-i="${i}" data-k="${k}">${L}</button>`).join("")}</div></div>`; });
  return h + `</div>`;
}

/* ---------- Test ---------- */
let mock = null;
function vTest(){
  const ms = S.mocks; const last2 = lastMocks(2); const passes = last2.length === 2 && last2.every(m => m.pass);
  let h = `<div class="card"><h2>Mock road test</h2><p class="small mute">Your supervisor runs this from the passenger seat: reads each instruction, then taps faults like an examiner. Do it on real streets, ideally near the exam station.</p>
    <button class="btn full" data-a="mockstart">Start mock test</button>
    ${ms.length ? `<div style="height:12px"></div><div class="small mute">Last results: ${ms.slice(-5).map(m => `<span class="pill ${m.pass ? "good" : "bad"}">${m.pass ? "Pass" : "Fail"} · ${m.minor}</span>`).join(" ")}</div>` : ""}
    ${passes ? `<p class="small" style="color:var(--good);margin-bottom:0"><b>Two passes in a row. You're ready to book.</b></p>` : ""}</div>`;
  h += `<div class="card"><h2>Vehicle control check</h2><p class="small mute">Practice in the car you'll test in. Tap each when you can show it without searching.</p>`;
  MOCK_START.forEach((x, i) => { h += `<div class="check ${S.vcheck[i] ? "on" : ""}" data-a="vcheck" data-i="${i}"><span class="box">${S.vcheck[i] ? "✓" : ""}</span><span class="lbl">${esc(x)}</span></div>`; });
  h += `</div><div class="card"><h2>Test date</h2><label class="f">When is your road test? (once booked)</label><input type="date" id="td" value="${toInput(S.testDate)}"><div style="height:8px"></div><button class="btn alt sm" data-a="savetd">Save date</button>
    <p class="small mute">Book at <a href="https://drive.mn.gov" target="_blank" rel="noopener">drive.mn.gov</a> or call 651-284-1234.</p></div>
    <div class="card"><h2>Bring on test day</h2>`;
  ["Instruction permit","Registered, insured car with working lights, signals, horn, belts","Proof of insurance for that car","Glasses or contacts if you need them","Payment for the license fee","Warm-up drive done before the test"].forEach((x, i) => { h += `<div class="check ${S.bring[i] ? "on" : ""}" data-a="bring" data-i="${i}"><span class="box">${S.bring[i] ? "✓" : ""}</span><span class="lbl">${esc(x)}</span></div>`; });
  h += `</div><button class="btn alt full" data-a="lesson" data-id="testday">Read: Road test day</button>`;
  return h;
}
function startMock(){
  const route = ["Pull out of the parking lot and turn right."].concat(shuffle(MOCK_ROUTE.slice(1, -1)).slice(0, 12)).concat([MOCK_ROUTE[MOCK_ROUTE.length - 1]]);
  mock = {route, pos:0, faults:{}, crit:[], start:Date.now(), done:false};
  openV("mock");
}
function vMock(){
  if (!mock) return vTest();
  const minor = Object.values(mock.faults).reduce((a, b) => a + b, 0);
  if (mock.done){
    const pass = mock.crit.length === 0 && minor <= 8;
    let h = `<div class="card center"><h2>${pass ? "Pass" : "Not yet"}</h2><div class="big" style="color:${pass ? "var(--good)" : "var(--bad)"}">${minor} minor · ${mock.crit.length} critical</div>
      <p class="small mute">Practice rule: pass with no critical errors and 8 or fewer minor faults. The real test is scored by the examiner and may differ.</p></div>`;
    const top = FAULTS.filter(f => mock.faults[f[0]]).sort((a, b) => mock.faults[b[0]] - mock.faults[a[0]]);
    if (top.length || mock.crit.length) h += `<div class="card"><h2>Work on</h2><ul>${mock.crit.map(c => `<li style="color:var(--bad)"><b>${esc(c)}</b></li>`).join("")}${top.map(f => `<li>${esc(f[1])} × ${mock.faults[f[0]]}</li>`).join("")}</ul></div>`;
    return h + `<button class="btn full" data-a="mocksave">Save result</button><div style="height:8px"></div><button class="btn ghost full sm" data-a="mockdiscard">Discard</button>`;
  }
  const say = mock.route[mock.pos];
  let h = `<div class="row small mute" style="margin-bottom:8px"><span class="grow">Instruction ${mock.pos+1} of ${mock.route.length}</span><span>${minor} minor · ${mock.crit.length} critical</span></div>
    <div class="say">${esc(say)}</div>
    <div class="row"><button class="btn ghost" data-a="mockprev" ${mock.pos === 0 ? "disabled" : ""}>‹</button><button class="btn grow" data-a="mocknext">${mock.pos + 1 < mock.route.length ? "Next instruction" : "Finish test"}</button></div>
    <div style="height:14px"></div><div class="card"><h3 style="margin-top:0">Minor faults (tap + each time)</h3>`;
  FAULTS.forEach(([k, name]) => { const n = mock.faults[k] || 0; h += `<div class="fault"><span class="grow">${esc(name)}</span><button data-a="fminus" data-k="${k}">−</button><span class="cnt">${n}</span><button data-a="fplus" data-k="${k}">+</button></div>`; });
  h += `</div><div class="card"><h3 style="margin-top:0;color:var(--bad)">Critical errors (would fail the test)</h3>`;
  CRITICAL.forEach((c, i) => { const on = mock.crit.includes(c); h += `<div class="check ${on ? "on" : ""}" data-a="crit" data-i="${i}"><span class="box" style="${on ? "background:var(--bad);border-color:var(--bad)" : ""}">${on ? "!" : ""}</span><span>${esc(c)}</span></div>`; });
  return h + `</div><button class="btn ghost full sm" data-a="mockdiscard">Quit mock test</button>`;
}

/* ---------- Settings + backup ---------- */
function vSettings(){
  const ver = (document.querySelector('meta[name="app-version"]') || {}).content || "";
  return `<button class="back" data-a="back">‹ Back</button><div class="card"><h2>Settings</h2>
    <label class="f">Permit date</label><input type="date" id="spd" value="${toInput(S.permitDate)}">
    <label class="f">Age group</label><select id="sag"><option value="19" ${S.age !== "18" ? "selected" : ""}>19 or older (3 months)</option><option value="18" ${S.age === "18" ? "selected" : ""}>18 (6 months)</option></select>
    <div class="row"><div class="grow"><label class="f">Hours goal</label><input type="number" id="sgh" value="${S.goalH}" inputmode="numeric"></div><div class="grow"><label class="f">Night hours goal</label><input type="number" id="sgn" value="${S.goalNight}" inputmode="numeric"></div></div>
    <div style="height:12px"></div><button class="btn full" data-a="savesettings">Save</button></div>
    <div class="card"><h2>Backup</h2><p class="small mute">Your progress lives only on this phone. It is saved twice (two browser stores, plus daily snapshots), but a backup file is the safest copy.</p>
    <div class="row"><button class="btn alt grow" data-a="export">Download backup</button><button class="btn ghost grow" data-a="import">Restore</button></div>
    <input type="file" id="file" accept=".json,application/json" style="display:none">
    <div style="height:10px"></div><button class="btn ghost full sm" data-a="snapshots">Restore a daily snapshot</button><div id="snaps"></div></div>
    <div class="card"><h2>About</h2><p class="small">Road Ready ${esc(ver)}. Content follows the Minnesota Driver's Manual, Minnesota Statutes chapters 169 and 171, and DVS road test pages (checked December 2026). It is a study aid, not legal advice: confirm rules at <a href="https://dps.mn.gov/divisions/dvs" target="_blank" rel="noopener">dps.mn.gov</a>.</p>
    <button class="btn ghost full sm" data-a="reset">Erase all progress</button></div>`;
}
function exportBackup(){
  const blob = new Blob([JSON.stringify({app:"road-ready", v:1, exported:new Date().toISOString(), state:S}, null, 1)], {type:"application/json"});
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `road-ready-backup-${toInput(Date.now())}.json`;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); toast("Backup downloaded");
}
function importBackup(file){
  const r = new FileReader(); r.onload = () => { try { const j = JSON.parse(r.result); const st = j.app === "road-ready" ? j.state : (j.v ? j : null);
    if (!st || typeof st !== "object") throw 0; if (!confirm("Replace current progress with this backup?")) return;
    S = normalize(st); save(); toast("Restored"); go("today"); } catch(e){ toast("That file isn't a Road Ready backup."); } }; r.readAsText(file);
}

/* ---------- actions ---------- */
document.addEventListener("click", e => {
  const el = e.target.closest("[data-a]"); if (!el) return;
  const a = el.dataset.a, d = el.dataset;
  switch (a){
    case "tab": go(d.v); break;
    case "back": back(); break;
    case "setup": S.permitDate = parseDate($("#pd").value) || today(); S.age = $("#ag").value; save(); render(); break;
    case "settings": openV("settings"); break;
    case "allplan": openV("allplan"); break;
    case "plan": openV("plan", d.i); break;
    case "plandone": S.plan[d.i] = Date.now(); save(); toast("Nice work. Drive " + (+d.i + 1) + " done."); render(); break;
    case "planundo": delete S.plan[d.i]; save(); render(); break;
    case "lesson": lessonCard = 0; openV("lesson", d.id); break;
    case "lc": lessonCard += +d.d; render(); window.scrollTo(0,0); break;
    case "lessonread": { const st = S.lessons[d.id] || (S.lessons[d.id] = {drill:[]}); st.read = true; save(); toast("Lesson read"); render(); break; }
    case "drill": { const st = S.lessons[d.id] || (S.lessons[d.id] = {drill:[]}); st.drill = st.drill || []; st.drill[d.i] = !st.drill[d.i]; save(); render(); break; }
    case "rules": openV("rules"); break;
    case "signs": openV("signs"); break;
    case "signinfo": { const s = SIGNS[d.i]; const box = $("#signinfo"); box.style.display = "block"; box.innerHTML = `<b>${esc(s.name)}.</b> ${esc(s.note)}`; box.scrollIntoView({behavior:"smooth", block:"nearest"}); break; }
    case "skills": openV("skills"); break;
    case "skill": S.skills[d.i] = +d.k; save(); render(); break;
    case "startquiz": startQuiz(d.m, d.id); break;
    case "ans": answer(+d.k); break;
    case "qnext": quiz.pos++; quiz.answered = null; render(); window.scrollTo(0,0); break;
    case "quizend": quiz = null; back(); break;
    case "timerstart": S.timer = {start:Date.now(), plan:d.plan != null ? +d.plan : null, night:isNightNow()}; save(); if (STACK.length){ STACK.length = 0; } go("drive"); break;
    case "timercancel": if (confirm("Cancel this drive without saving?")){ S.timer = null; save(); render(); } break;
    case "timerstop": { const t = S.timer; const min = Math.max(1, Math.round((Date.now() - t.start) / 60000));
      const drv = {id:"d" + Date.now(), start:t.start, min, night:t.night, cond:[], sup:S.lastSup || "", notes:"", plan:t.plan};
      S.drives.push(drv); S.timer = null; save(); STACK.length = 0; R = {tab:"drive", view:null}; openV("logedit", drv.id); toast("Saved " + hm(min) + ". Add details below."); break; }
    case "logadd": openV("logedit", null); break;
    case "logedit": openV("logedit", d.id); break;
    case "togglenight": el.classList.toggle("on"); el.querySelector(".box").textContent = el.classList.contains("on") ? "✓" : ""; break;
    case "chip": el.classList.toggle("on"); break;
    case "logsave": { let drv = S.drives.find(x => x.id === d.id); if (!drv){ drv = {id:"d" + Date.now()}; S.drives.push(drv); }
      const [hh, mm] = ($("#lt").value || "12:00").split(":").map(Number); const st = parseDate($("#ld").value) || today();
      drv.start = st + (hh * 60 + mm) * 60000; drv.min = Math.max(1, Math.min(600, +$("#lm").value || 1));
      drv.night = $("#ln").classList.contains("on"); drv.cond = [...document.querySelectorAll("#lc .chip.on")].map(c => c.textContent);
      drv.sup = $("#ls").value.trim(); drv.notes = $("#lno").value.trim(); if (drv.sup) S.lastSup = drv.sup;
      S.drives.sort((a, b) => a.start - b.start); save(); toast("Drive saved");
      if (drv.plan != null && !S.plan[drv.plan]){ S.plan[drv.plan] = Date.now(); save(); toast("Saved. Plan drive " + (drv.plan + 1) + " marked done."); }
      R = {tab:"drive", view:"skills", arg:null}; render(); window.scrollTo(0,0); break; }
    case "logdel": if (confirm("Delete this drive?")){ S.drives = S.drives.filter(x => x.id !== d.id); save(); back(); } break;
    case "mockstart": startMock(); break;
    case "mocknext": if (mock.pos + 1 < mock.route.length) mock.pos++; else mock.done = true; render(); window.scrollTo(0,0); break;
    case "mockprev": mock.pos = Math.max(0, mock.pos - 1); render(); break;
    case "fplus": mock.faults[d.k] = (mock.faults[d.k] || 0) + 1; render(); break;
    case "fminus": mock.faults[d.k] = Math.max(0, (mock.faults[d.k] || 0) - 1); render(); break;
    case "crit": { const c = CRITICAL[d.i]; mock.crit = mock.crit.includes(c) ? mock.crit.filter(x => x !== c) : mock.crit.concat(c); render(); break; }
    case "mocksave": { const minor = Object.values(mock.faults).reduce((x, y) => x + y, 0);
      S.mocks.push({date:Date.now(), minor, crit:mock.crit, faults:mock.faults, pass:mock.crit.length === 0 && minor <= 8}); mock = null; save(); back(); toast("Mock test saved"); break; }
    case "mockdiscard": if (mock.done || confirm("Quit this mock test?")){ mock = null; back(); } break;
    case "vcheck": S.vcheck[d.i] = !S.vcheck[d.i]; save(); render(); break;
    case "bring": S.bring[d.i] = !S.bring[d.i]; save(); render(); break;
    case "savetd": S.testDate = parseDate($("#td").value); save(); toast(S.testDate ? "Test date saved" : "Test date cleared"); render(); break;
    case "savesettings": S.permitDate = parseDate($("#spd").value); S.age = $("#sag").value; S.goalH = Math.max(1, +$("#sgh").value || 50); S.goalNight = Math.max(0, +$("#sgn").value || 0); save(); toast("Saved"); break;
    case "export": exportBackup(); break;
    case "import": $("#file").click(); break;
    case "snapshots": (async () => { const ks = (await idb.keys()).filter(k => String(k).startsWith("snap-")).sort().reverse();
      $("#snaps").innerHTML = ks.length ? `<div class="list" style="margin-top:10px">${ks.map(k => `<button class="item" data-a="snap" data-k="${k}"><span class="t">${k.slice(5)}</span><span class="chev">Restore</span></button>`).join("")}</div>` : `<p class="small mute">No snapshots yet.</p>`; })(); break;
    case "snap": (async () => { const js = await idb.get(d.k); if (js && confirm("Restore progress from " + d.k.slice(5) + "?")){ S = normalize(JSON.parse(js)); save(); toast("Restored"); go("today"); } })(); break;
    case "reset": if (confirm("Erase ALL progress on this phone? Download a backup first if unsure.")){ S = blank(); save(); go("today"); } break;
  }
});
document.addEventListener("change", e => { if (e.target.id === "file" && e.target.files[0]) importBackup(e.target.files[0]); });
document.addEventListener("visibilitychange", () => { if (!document.hidden && S.timer) tick(); });

/* ---------- boot ---------- */
function boot(){
  $("nav.tabs").innerHTML = [["today","Today"],["learn","Learn"],["quiz","Quiz"],["drive","Drive"],["test","Test"]].map(([t, l]) => `<button data-a="tab" data-v="${t}" data-t="${t}">${IC[t]}${l}</button>`).join("");
  render(); bootStorage();
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(()=>{});
}
boot();
