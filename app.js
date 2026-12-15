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
  plan:{}, lessons:{}, q:{}, sg:{}, drives:[], timer:null, skills:{}, mocks:[], bring:{}, vcheck:{}, quizDays:{}, lq:{}, tasks:{}, scen:{}, haz:{}, watched:{} }; }
function normalize(s){ const b = blank(); s = Object.assign(b, s || {});
  for (const k of ["plan","lessons","q","sg","skills","bring","vcheck","quizDays","lq","tasks","scen","haz","watched"]) if (!s[k] || typeof s[k] !== "object") s[k] = {};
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
function readiness(){ return {score: model().score}; }
function readinessOld(){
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


/* ---------- the path ---------- */
const STEP_ICON = {read:"📖", drive:"🚗", quiz:"❓", skills:"✋", task:"☐", signs:"⬥", vcheck:"🔦", mock:"📝", watch:"▶", scen:"🧭", hazard:"⚠️", gears:"⚙️", guide:"🤝"};
function stepDone(st){
  switch (st.t){
    case "read": return !!(S.lessons[st.l] && S.lessons[st.l].read);
    case "drive": return !!S.plan[st.i];
    case "quiz": return (S.lq[st.l] || 0) >= 80;
    case "signs": return (S.lq.signs || 0) >= 80;
    case "task": return !!S.tasks[st.k];
    case "watch": return !!S.watched[st.m];
    case "gears": return (S.lq.gearsdrill || 0) >= 80;
    case "guide": return !!S.tasks.guide;
    case "scen": return (S.scen.best || 0) >= 80;
    case "hazard": { const z = hazardAvg(); return z.n >= 6 && z.avg >= 3; }
    case "vcheck": return MOCK_START.every((_, i) => S.vcheck[i]);
    case "mock": { const m = lastMocks(2); return m.length === 2 && m.every(x => x.pass); }
    case "skills": { const ids = st.s === "all" ? SKILLS.map((_, i) => i) : st.s; return ids.every(i => (S.skills[i] || 0) >= 2); }
  } return false;
}
function stepLabel(st){
  switch (st.t){
    case "read": { const l = lessonById(st.l); return ["Read: " + l.title, "Lesson " + l.n + " · about " + Math.max(4, l.cards.length * 2) + " min"]; }
    case "drive": { const p = PLAN[st.i]; return ["Drive: " + p.t, p.where + " · about " + p.min + " min"]; }
    case "quiz": { const l = lessonById(st.l); const sc = S.lq[st.l]; return ["Quiz: " + l.title, "Score 80% or more" + (sc != null ? " · best " + sc + "%" : "")]; }
    case "signs": return ["Road sign quiz", "Score 80% or more" + (S.lq.signs != null ? " · best " + S.lq.signs + "%" : "")];
    case "task": return [st.text, "Tick it when done"];
    case "watch": { const mv = SC.MANEUVERS.find(x => x.id === st.m); return ["Watch: " + mv.title, "Animated walkthrough · about " + Math.round(mv.dur / 5) * 5 + " sec"]; }
    case "guide": return ["Show your supervisor their guide", "2-minute read for whoever rides with you"];
    case "gears": return ["Gear trainer: pick the right gear", "Score 80% or more" + (S.lq.gearsdrill != null ? " · best " + S.lq.gearsdrill + "%" : "")];
    case "scen": return ["What would you do? scenarios", "Score 80% or more" + (S.scen.best != null ? " · best " + S.scen.best + "%" : "")];
    case "hazard": { const z = hazardAvg(); return ["Hazard perception clips", "6+ clips, average 3/5 or better" + (z.n ? ` · now ${z.avg.toFixed(1)} on ${z.n}` : "")]; }
    case "vcheck": return ["Show the examiner the car controls", "Lights, wipers, defroster and more, in your test car"];
    case "mock": return ["Pass 2 mock tests in a row", "Supervisor scores you in the Test tab"];
    case "skills": { const ids = st.s === "all" ? SKILLS.map((_, i) => i) : st.s; const ok = ids.filter(i => (S.skills[i] || 0) >= 2).length;
      return [st.s === "all" ? "All skills Solid or better" : "Rate these skills: Solid or better", ok + " of " + ids.length + ": " + ids.slice(0, 4).map(i => SKILLS[i][1]).join(", ") + (ids.length > 4 ? "…" : "")]; }
  } return ["", ""];
}
function stageProgress(si){ const st = STAGES[si].steps; const d = st.filter(stepDone).length; return {d, n:st.length}; }
function currentStep(){ for (let si = 0; si < STAGES.length; si++){ const k = STAGES[si].steps.findIndex(x => !stepDone(x)); if (k >= 0) return {si, k}; } return null; }
function doStep(st){
  switch (st.t){
    case "read": lessonCard = 0; openV("lesson", st.l); break;
    case "drive": openV("plan", st.i); break;
    case "quiz": startQuiz("lesson", st.l); break;
    case "signs": startQuiz("signs"); break;
    case "task": S.tasks[st.k] = !S.tasks[st.k]; save(); render(); break;
    case "watch": openV("maneuver", st.m); break;
    case "scen": startScen(); break;
    case "gears": startGears(); break;
    case "guide": openV("guide"); break;
    case "hazard": openV("hazards"); break;
    case "vcheck": case "mock": go("test"); break;
    case "skills": openV("skills", st.s === "all" ? null : st.s.join(",")); break;
  }
}
let openStage = null;

/* ---------- icons ---------- */
const IC = {
  path:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  practice:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/><path d="M9 7h6"/></svg>',
  quizx:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 4.9.7c0 1.7-2.4 2.3-2.4 3.8"/><circle cx="12" cy="17" r=".6" fill="currentColor"/></svg>',
  log:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M3.5 10h6M14.5 10h6M12 14v7"/></svg>',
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

/* ---------- routing ---------- */
let R = {tab:"path", view:null, arg:null};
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
  else if (v === "library") h = vLibrary();
  else if (v === "ready") h = vReady();
  else if (v === "maneuver") h = vManeuver(R.arg);
  else if (v === "hazards") h = vHazards();
  else if (v === "hazard") h = vHazard(R.arg);
  else if (v === "scen") h = vScen();
  else if (v === "geardrill") h = vGears();
  else if (v === "guide") h = vGuide();
  else h = ({path:vPath, practice:vPractice, log:vDrive, test:vTest})[R.tab]();
  if (v !== "mock" && window.speechSynthesis && speechSynthesis.speaking) speechSynthesis.cancel();
  if (ANIM){ ANIM.stop(); ANIM = null; }
  m.innerHTML = h;
  if (POST){ const f = POST; POST = null; f(); }
  if (S.timer) tick();
}

let ANIM = null, POST = null;

/* ---------- maneuver walkthroughs ---------- */
function vManeuver(id){
  const mv = SC.MANEUVERS.find(x => x.id === id);
  POST = () => { let speed = 1; const cap = $("#cap"), prog = $("#aprog i"), btn = $("#aplay");
    ANIM = SC.mount($("#stage"), mv, {
      onTime: tm => { let c = mv.caps[0][1], k = 0; mv.caps.forEach((x, i) => { if (tm >= x[0]){ c = x[1]; k = i; } });
        if (cap.dataset.k !== String(k)){ cap.dataset.k = k; cap.innerHTML = `<span class="stepn">${k + 1}/${mv.caps.length}</span> ${esc(c)}`; }
        prog.style.width = (tm / mv.dur * 100) + "%"; },
      onEnd: () => { btn.textContent = "↺ Replay"; if (!S.watched[id]){ S.watched[id] = Date.now(); save(); } } });
    btn.onclick = () => { if (ANIM.playing){ ANIM.pause(); btn.textContent = "▶ Play"; } else { ANIM.play(); btn.textContent = "❚❚ Pause"; } };
    $("#aslow").onclick = e => { speed = speed === 1 ? .5 : 1; ANIM.setSpeed(speed); e.target.textContent = speed === 1 ? "0.5×" : "1×"; };
    $("#aback").onclick = () => { const k = Math.max(0, (+cap.dataset.k || 0) - (ANIM.time - mv.caps[+cap.dataset.k || 0][0] < .6 ? 1 : 0)); ANIM.seek(mv.caps[k][0]); };
    $("#anext").onclick = () => { const k = Math.min(mv.caps.length - 1, (+cap.dataset.k || 0) + 1); ANIM.seek(mv.caps[k][0]); };
    $("#aprog").onclick = e => { const r = e.currentTarget.getBoundingClientRect(); ANIM.seek((e.clientX - r.left) / r.width * mv.dur); };
    setTimeout(() => { if (ANIM){ ANIM.play(); btn.textContent = "❚❚ Pause"; } }, 400); };
  return `<button class="back" data-a="back">‹ Back</button><div class="card"><div class="mute small">Watch it · ${S.watched[id] ? "watched ✓" : "animated walkthrough"}</div><h2>${esc(mv.title)}</h2>
    <div id="stage"></div><div class="aprog" id="aprog"><i></i></div><div class="cap" id="cap"></div>
    <div class="row actl"><button class="btn ghost sm" id="aback">‹ Step</button><button class="btn grow" id="aplay">▶ Play</button><button class="btn ghost sm" id="anext">Step ›</button><button class="btn ghost sm" id="aslow">0.5×</button></div></div>
    <button class="btn alt full" data-a="lesson" data-id="${mv.lesson}">Read the lesson</button>`;
}

/* ---------- hazard perception ---------- */
function hzScore(clip, taps){ if (taps.length > 6) return 0; const [a, b] = clip.win; const hit = taps.find(x => x >= a && x <= b); if (hit == null) return 0;
  return Math.max(1, 5 - Math.floor((hit - a) / ((b - a) / 5))); }
function vHazards(){
  const hz = hazardAvg();
  let h = `<button class="back" data-a="back">‹ Back</button><div class="card"><h2>Hazard perception</h2><p class="small" style="margin-top:0">Each clip shows a drive from above. Tap <b>Hazard!</b> as soon as you see something that could make you slow down or stop: the earlier, the more points (5 to 1). Tapping wildly scores 0.</p>
    <div class="stats"><div class="stat"><b>${hz.n}/${SC.HAZARDS.length}</b><span>clips done</span></div><div class="stat"><b>${hz.n ? hz.avg.toFixed(1) : "–"}</b><span>avg of 5</span></div><div class="stat"><b>${SC.HAZARDS.filter(x => (S.haz[x.id] || 0) >= 4).length}</b><span>scored 4+</span></div></div></div><div class="list">`;
  SC.HAZARDS.forEach((c, i) => { const b = S.haz[c.id]; h += `<button class="item" data-a="hazard" data-id="${c.id}"><span class="num ${b >= 3 ? "done" : ""}">${b != null ? b : i + 1}</span><span class="grow"><div class="t">Clip ${i + 1}${b != null ? ": " + esc(c.title) : ""}</div><div class="s">${b != null ? "Best " + b + "/5" : "Not tried. The title shows after you try it."}</div></span><span class="chev">›</span></button>`; });
  return h + `</div>`;
}
function vHazard(id){
  const clip = SC.HAZARDS.find(x => x.id === id); const taps = [];
  POST = () => {
    const go = $("#hzgo"), tap = $("#hztap"), out = $("#hzout"), stage = $("#stage");
    ANIM = SC.mount(stage, clip, { onEnd: () => {
      tap.disabled = true; tap.style.display = "none"; const sc = hzScore(clip, taps);
      if (S.haz[id] == null || sc > S.haz[id]) S.haz[id] = sc; save();
      const pct = x => (x / clip.dur * 100).toFixed(1) + "%";
      out.innerHTML = `<div class="hzres"><div class="big" style="color:${sc >= 3 ? "var(--good)" : sc ? "var(--warn)" : "var(--bad)"}">${sc}/5</div>
        <div class="small mute">${taps.length > 6 ? "Too many taps: scored 0. Tap only when you see a real hazard." : sc ? "Points for when you first reacted inside the hazard window." : taps.length ? "Your taps were outside the hazard window." : "No tap in time."}</div>
        <div class="tline"><div class="win" style="left:${pct(clip.win[0])};width:${pct(clip.win[1] - clip.win[0])}"></div>${taps.map(x => `<i style="left:${pct(x)}"></i>`).join("")}</div>
        <div class="small mute row"><span class="grow">0s</span><span>${clip.dur}s</span></div><div class="small mute">Green: scoring window (earlier = more points). Red ticks: your taps.</div>
        <p><b>${esc(clip.title)}.</b> ${esc(clip.why)}</p>
        <div class="row"><button class="btn ghost grow" data-a="hzretry" data-id="${id}">Try again</button><button class="btn grow" data-a="hznext" data-id="${id}">Next clip</button></div></div>`; } });
    go.onclick = () => { go.style.display = "none"; tap.style.display = ""; ANIM.play(); };
    const hit = e => { e.preventDefault(); if (!ANIM || !ANIM.playing) return; taps.push(ANIM.time); tap.classList.remove("flash"); void tap.offsetWidth; tap.classList.add("flash");
      stage.insertAdjacentHTML("beforeend", `<span class="flag" style="left:${(taps.length * 7) % 90 + 4}%">⚑</span>`); };
    tap.addEventListener("pointerdown", hit); stage.addEventListener("pointerdown", hit);
  };
  const i = SC.HAZARDS.indexOf(clip);
  return `<button class="back" data-a="back">‹ Back</button><div class="card"><div class="mute small">Hazard clip ${i + 1} of ${SC.HAZARDS.length}${S.haz[id] != null ? " · best " + S.haz[id] + "/5" : ""}</div>
    <div id="stage" class="hzstage"></div><div id="hzout"></div>
    <button class="btn full" id="hzgo">▶ Start clip</button><button class="btn bad full hzbtn" id="hztap" style="display:none">⚠ Hazard!</button></div>`;
}

/* ---------- supervisor guide ---------- */
function vGuide(){
  if (!S.tasks.guide){ S.tasks.guide = Date.now(); save(); }
  return `<button class="back" data-a="back">‹ Back</button><div class="card"><div class="mute small">Hand the phone to your supervisor</div><h2>For your supervisor</h2>
    <p class="small">Thank you for riding along. In Minnesota a permit driver must have a licensed driver age 18 or older in the front passenger seat. Here is how to make each drive safe and useful.</p></div>
    ${SUP_GUIDE.map(([h, items]) => `<div class="card"><h3 style="margin-top:0">${esc(h)}</h3><ul>${items.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`).join("")}
    <div class="card"><h3 style="margin-top:0">In this app</h3><ul><li><b>Drive log:</b> tap Start timer when you set off.</li><li><b>Road test tab:</b> the mock test reads instructions out loud; you tap faults.</li><li><b>Path:</b> each drive has goals. Stick to them.</li></ul></div>`;
}

/* ---------- gear trainer ---------- */
let gd = null;
function startGears(){ gd = {items: shuffle(GEAR_DRILL.map((_, i) => i)), pos:0, right:0, ans:null}; openV("geardrill"); }
function vGears(){
  if (!gd) return vPractice();
  if (gd.pos >= gd.items.length){ const pct = Math.round(gd.right / gd.items.length * 100);
    if (!gd.saved){ gd.saved = true; S.lq.gearsdrill = Math.max(S.lq.gearsdrill || 0, pct); save(); }
    return `<div class="card center"><h2>Gear trainer done</h2>${ring(pct, 120)}<p class="mute">${pct >= 80 ? "Step complete. You know your gears." : "You need 80%. Review the gears lesson and try again."}</p><button class="btn full" data-a="gdend">Finish</button></div>`; }
  const [q, ans, why] = GEAR_DRILL[gd.items[gd.pos]], a = gd.ans;
  const gate = ["P","R","N","D","L"].map(g => { let cls = ""; if (a){ if (g === ans) cls = "right"; else if (g === a) cls = "wrong"; }
    return `<button class="gbtn ${cls}" data-a="gpick" data-g="${g}" ${a ? "disabled" : ""}><b>${g}</b><span>${({P:"Park",R:"Reverse",N:"Neutral",D:"Drive",L:"Low / B"})[g]}</span></button>`; }).join("");
  return `<button class="back" data-a="gdend">‹ Stop</button><div class="card"><div class="row small mute"><span class="grow">Situation ${gd.pos + 1} of ${gd.items.length}</span><span>${gd.right} right</span></div>
    <div class="bar" style="margin:8px 0 14px"><i style="width:${gd.pos / gd.items.length * 100}%"></i></div>
    <h2 class="q">${esc(q)}</h2><p class="small mute" style="margin:0 0 10px">Which gear?</p><div class="gate">${gate}</div>
    ${a ? `<div class="explain">${a === ans ? "<b>Right.</b> " : "<b>Not quite: " + ans + ".</b> "}${esc(why)}</div><div style="height:12px"></div><button class="btn full" data-a="gnext">${gd.pos + 1 < gd.items.length ? "Next" : "See score"}</button>` : ""}</div>`;
}

/* ---------- scenarios ---------- */
let scen = null;
function startScen(){ scen = {items: shuffle(SC.SCEN.map((_, i) => i)).slice(0, 10), pos:0, right:0, ans:null}; openV("scen"); }
function vScen(){
  if (!scen) return vPractice();
  if (scen.pos >= scen.items.length){ const pct = Math.round(scen.right / scen.items.length * 100);
    if (!scen.saved){ scen.saved = true; S.scen.best = Math.max(S.scen.best || 0, pct); S.scen.last = pct; save(); }
    return `<div class="card center"><h2>Scenarios done</h2>${ring(pct, 120)}<p class="mute">${pct >= 80 ? "Strong judgment." : "Review the explanations and try again: the set is reshuffled."}</p><button class="btn full" data-a="scenend">Finish</button></div>`; }
  const sc = SC.SCEN[scen.items[scen.pos]], a = scen.ans, ok = a != null && a === sc.ans;
  let h = `<button class="back" data-a="scenend">‹ Stop</button><div class="card"><div class="row small mute"><span class="grow">Scenario ${scen.pos + 1} of ${scen.items.length}</span><span>${scen.right} right</span></div>
    <div class="bar" style="margin:8px 0 12px"><i style="width:${scen.pos / scen.items.length * 100}%"></i></div><h2 class="q">${esc(sc.q)}</h2>
    <div class="diagram scen ${sc.mode === "tap" && a == null ? "tapme" : ""} ${a != null ? "answered" : ""}" data-ans="${sc.mode === "tap" ? sc.ans : ""}" data-got="${a != null ? a : ""}">${sc.scene()}</div>`;
  if (sc.mode === "choice") sc.opts.forEach((o, k) => { let cls = ""; if (a != null){ if (k === sc.ans) cls = "right"; else if (k === a) cls = "wrong"; } h += `<button class="opt ${cls}" data-a="scanswer" data-k="${k}" ${a != null ? "disabled" : ""}>${esc(o)}</button>`; });
  else if (a == null) h += `<p class="small mute center">Tap a car (or lane) on the picture.</p>`;
  if (a != null) h += `<div class="explain">${ok ? "<b>Right.</b> " : "<b>Not quite.</b> "}${esc(sc.why)}</div><div style="height:12px"></div><button class="btn full" data-a="scnext">${scen.pos + 1 < scen.items.length ? "Next" : "See score"}</button>`;
  POST = () => { const d = document.querySelector(".diagram.scen"); if (!d || a == null || sc.mode !== "tap") return;
    d.querySelectorAll(".pick").forEach(g => { if (g.dataset.id === sc.ans) g.classList.add("pick-right"); else if (g.dataset.id === String(a)) g.classList.add("pick-wrong"); }); };
  return h + `</div>`;
}
function scAnswer(v){ if (!scen || scen.ans != null) return; const sc = SC.SCEN[scen.items[scen.pos]]; scen.ans = v; if (v === sc.ans) scen.right++; render(); }

/* ---------- Path (home) ---------- */
function vPath(){
  let h = "";
  if (!S.permitDate){
    return `<div class="card"><h2>Welcome to Road Ready</h2><p>This app takes you from no driving experience to passing the Minnesota road test, one step at a time. Just open it and tap <b>Continue</b>: it always shows the next thing to do.</p>
    <label class="f">When did you get your instruction permit?</label><input type="date" id="pd" value="${toInput(today())}">
    <label class="f">Your age group</label><select id="ag"><option value="19">19 or older (hold permit 3 months)</option><option value="18">18 (hold permit 6 months)</option></select>
    <div style="height:12px"></div><button class="btn full" data-a="setup">Start</button>
    <p class="small mute">Not sure of the date? Use today; you can change it in Settings (⚙).</p></div>`;
  }
  const el = eligibleDate(), left = Math.ceil((el - today()) / DAY), M = model();
  let big, small;
  if (S.testDate){ const tl = Math.ceil((S.testDate - today()) / DAY); big = tl > 0 ? tl : tl === 0 ? "Today" : "Done"; small = tl > 0 ? `days to your road test · ${fmtDay(S.testDate)}` : tl === 0 ? "Road test today. You've got this." : "Road test date has passed"; }
  else if (left > 0){ big = left; small = `days until you can take the road test · ${fmtDay(el)}`; }
  else { big = "Now"; small = "You can take the road test. Book at drive.mn.gov when ready."; }
  h += `<div class="hero"><div class="heroL"><div class="hbig">${big}</div><div class="hsmall">${small}</div>
      <button class="hlink" data-a="ready">Readiness report ›</button></div><div class="heroR" data-a="ready">${ring(M.score, 104, 10)}<div class="hsmall center">test ready</div></div></div>`;
  if (S.timer) h += `<div class="card" style="border-color:var(--good)"><div class="row"><div class="grow"><b>Drive in progress</b><div class="small mute">Started ${new Date(S.timer.start).toLocaleTimeString([], {hour:"numeric", minute:"2-digit"})}</div></div><div class="timer" id="tmr" style="font-size:26px"></div></div><div style="height:10px"></div><button class="btn good full" data-a="tab" data-v="log">Open drive</button></div>`;
  const cur = currentStep();
  if (cur){ const st = STAGES[cur.si].steps[cur.k]; const [a, b] = stepLabel(st);
    h += `<div class="card next"><div class="small" style="opacity:.85">Up next · Stage ${cur.si + 1}: ${esc(STAGES[cur.si].title)}</div>
      <div class="row" style="margin:10px 0 14px;align-items:flex-start"><span class="sicon big">${STEP_ICON[st.t]}</span><div><div class="t">${esc(a)}</div><div class="small" style="opacity:.85">${esc(b)}</div></div></div>
      <button class="btn full light" data-a="step" data-si="${cur.si}" data-k="${cur.k}">${st.t === "task" ? "Mark done" : "Continue"}</button></div>`;
  } else h += `<div class="card next"><h2>Every step done</h2><p>You're ready. Book the test, drive the area around the exam station, and stay calm.</p></div>`;
  const openI = openStage != null ? openStage : (cur ? cur.si : -1);
  if (M.rec.length) h += `<h3 class="sec">Coach's pick</h3>${recBtn(M.rec[0])}`;
  h += `<h3 class="sec">Your path</h3><div class="stages">`;
  STAGES.forEach((sg, si) => { const pr = stageProgress(si); const done = pr.d === pr.n, isCur = cur && cur.si === si;
    h += `<div class="stage ${done ? "done" : ""} ${isCur ? "cur" : ""}"><button class="stagehead" data-a="stage" data-si="${si}"><span class="num ${done ? "done" : ""}">${done ? "✓" : si + 1}</span>
      <span class="grow"><div class="t">${esc(sg.title)}</div><div class="s">${esc(sg.sub)}</div><div class="bar thin"><i style="width:${pr.d / pr.n * 100}%"></i></div></span><span class="chev">${openI === si ? "▾" : "▸"}</span></button>`;
    if (openI === si){ h += `<div class="steps">`;
      sg.steps.forEach((st, k) => { const dn = stepDone(st), [a, b] = stepLabel(st), here = isCur && cur.k === k;
        h += `<button class="stepi ${dn ? "done" : ""} ${here ? "here" : ""}" data-a="step" data-si="${si}" data-k="${k}"><span class="sicon">${dn ? "✓" : STEP_ICON[st.t]}</span><span class="grow"><div>${esc(a)}</div><div class="s">${esc(b)}</div></span>${here ? `<span class="pill">next</span>` : ""}</button>`; });
      h += `</div>`; }
    h += `</div>`; });
  h += `</div>`;
  const tip = TIPS[Math.floor(today() / DAY) % TIPS.length];
  h += `<div class="card" style="margin-top:14px"><div class="mute small">Tip of the day</div><p style="margin:4px 0 0">${esc(tip)}</p></div>`;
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

/* ---------- Practice ---------- */
function vPractice(){
  const dq = dueQuestions(); const qs = Object.values(S.q);
  const known = qs.filter(x => x.box >= 2).length, missed = QUIZ.filter((_, i) => S.q[i] && S.q[i].lastWrong).length;
  let h = `<div class="card"><h2>Daily review</h2><p class="small mute" style="margin-top:0">10 questions a day. Ones you miss come back until they stick.</p><div class="stats"><div class="stat"><b>${known}</b><span>known</span></div><div class="stat"><b>${dq.due.length}</b><span>due today</span></div><div class="stat"><b>${QUIZ.length - qs.length}</b><span>not seen</span></div></div>
    <div style="height:12px"></div><button class="btn full" data-a="startquiz" data-m="daily">Start daily 10</button></div>
    <h3 class="sec">Judgment training</h3><div class="list">
    <button class="item" data-a="scen"><span class="num">🧭</span><span><div class="t">What would you do?</div><div class="s">${SC.SCEN.length} scenarios: right of way, buses, sirens${S.scen.best != null ? " · best " + S.scen.best + "%" : ""}</div></span><span class="chev">›</span></button>
    <button class="item" data-a="gears"><span class="num">⚙️</span><span><div class="t">Gear trainer</div><div class="s">${GEAR_DRILL.length} situations: tap P, R, N, D or L${S.lq.gearsdrill != null ? " · best " + S.lq.gearsdrill + "%" : ""}</div></span><span class="chev">›</span></button>
    <button class="item" data-a="hazards"><span class="num">⚠️</span><span><div class="t">Hazard perception</div><div class="s">${SC.HAZARDS.length} clips: spot danger early, scored 0 to 5</div></span><span class="chev">›</span></button></div>
    <h3 class="sec">Watch the maneuvers</h3><div class="mvgrid">${SC.MANEUVERS.map(m => `<button class="mv" data-a="watch" data-id="${m.id}"><span class="play">▶</span><b>${esc(m.title)}</b>${S.watched[m.id] ? '<span class="pill good">watched</span>' : ""}</button>`).join("")}</div>
    <h3 class="sec">Look things up</h3><div class="list">
    <button class="item" data-a="signs"><span class="num">⬥</span><span><div class="t">Road signs</div><div class="s">Colors, shapes and 22 signs, with a quiz</div></span><span class="chev">›</span></button>
    <button class="item" data-a="rules"><span class="num">#</span><span><div class="t">Minnesota numbers</div><div class="s">Speeds, distances, limits on one page</div></span><span class="chev">›</span></button>
    <button class="item" data-a="library"><span class="num">📖</span><span><div class="t">All lessons</div><div class="s">${LESSONS.length} lessons with pictures</div></span><span class="chev">›</span></button></div>
    <h3 class="sec">More quizzes</h3><div class="list">
    <button class="item" data-a="startquiz" data-m="exam"><span class="num">20</span><span><div class="t">Mixed exam</div><div class="s">20 random questions</div></span><span class="chev">›</span></button>
    ${missed ? `<button class="item" data-a="startquiz" data-m="missed"><span class="num">!</span><span><div class="t">Fix missed questions</div><div class="s">${missed} to review</div></span><span class="chev">›</span></button>` : ""}</div>
    <div class="card" style="margin-top:14px"><h3 style="margin-top:0">Quiz by topic</h3><div class="chips">`;
  LESSONS.forEach(l => { if (QUIZ.some(q => q[0] === l.id)) h += `<button class="chip" data-a="startquiz" data-m="lesson" data-id="${l.id}">${esc(l.title)}${S.lq[l.id] != null ? " · " + S.lq[l.id] + "%" : ""}</button>`; });
  return h + `</div></div>`;
}
function vLibrary(){
  let h = `<button class="back" data-a="back">‹ Back</button><div class="card"><h2>All lessons</h2><p class="small mute" style="margin:0">The path opens each lesson when you need it. This list is for looking something up.</p></div><div class="list">`;
  LESSONS.forEach(l => { const lp = lessonProgress(l);
    h += `<button class="item" data-a="lesson" data-id="${l.id}"><span class="num ${lp.read ? "done" : ""}">${lp.read ? "✓" : l.n}</span><span class="grow"><div class="t">${esc(l.title)}</div><div class="s">${esc(l.sub)}</div></span><span class="chev">›</span></button>`; });
  return h + `</div>`;
}
let lessonCard = 0;
function vLesson(id){
  const l = lessonById(id); const st = S.lessons[id] || {drill:[]}; const c = l.cards[lessonCard] || l.cards[0];
  let h = `<button class="back" data-a="back">‹ Back</button><div class="card lesson"><div class="mute small">Lesson ${l.n} · ${esc(l.where)}</div><h2>${esc(l.title)}</h2>
    <div class="dots">${l.cards.map((_, i) => `<i class="${i === lessonCard ? "on" : ""}"></i>`).join("")}</div>
    <h3>${esc(c.h)}</h3>${c.img ? DG.get(c.img) : ""}${c.b}
    <div class="row" style="margin-top:16px"><button class="btn ghost" data-a="lc" data-d="-1" ${lessonCard === 0 ? "disabled" : ""}>‹ Prev</button><span class="grow center small mute">${lessonCard+1} / ${l.cards.length}</span>
    ${lessonCard < l.cards.length - 1 ? `<button class="btn" data-a="lc" data-d="1">Next ›</button>` : `<button class="btn good" data-a="lessonread" data-id="${id}">Finish ✓</button>`}</div></div>
    ${id === "gears" ? `<button class="item watchbtn" data-a="gears"><span class="sicon">⚙️</span><span class="grow"><div class="t">Gear trainer</div><div class="s">${GEAR_DRILL.length} situations: tap the right gear</div></span><span class="chev">›</span></button>` : ""}
    ${SC.MANEUVERS.filter(m => m.lesson === id).map(m => `<button class="item watchbtn" data-a="watch" data-id="${m.id}"><span class="sicon">▶</span><span class="grow"><div class="t">Watch: ${esc(m.title)}</div><div class="s">Animated, step by step</div></span><span class="chev">›</span></button>`).join("")}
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
  quiz = {mode, id, items, pos:0, right:0, answered:null};
  openV("quiz");
}
function vQuiz(){
  if (!quiz) return vPractice();
  if (quiz.pos >= quiz.items.length){
    const pct = Math.round(quiz.right / quiz.items.length * 100);
    if (!quiz.saved){ quiz.saved = true; const key = quiz.mode === "lesson" ? quiz.id : quiz.mode === "signs" ? "signs" : null;
      if (key){ S.lq[key] = Math.max(S.lq[key] || 0, pct); save(); } }
    const passTxt = (quiz.mode === "lesson" || quiz.mode === "signs") ? (pct >= 80 ? "<p><b style='color:var(--good)'>Step complete: 80% or more.</b></p>" : "<p><b>You need 80% to complete this step. Try again: the questions are reshuffled.</b></p>") : "";
    return `<div class="card center"><h2>Done</h2><div class="big">${quiz.right} / ${quiz.items.length}</div>${passTxt}<p class="mute">${pct >= 90 ? "Excellent." : pct >= 70 ? "Good. Missed ones come back for review." : "Keep going: missed questions come back until they stick."}</p>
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
  const only = R.arg ? String(R.arg).split(",").map(Number) : null;
  let h = `<button class="back" data-a="back">‹ Back</button><div class="card"><h2>${only ? "Rate these skills" : "My skills"}</h2><p class="small mute">Rate each honestly after drives, ideally with your supervisor. "Test-ready" means you do it right every time without thinking. Book the road test when everything is Solid or better.</p></div>`;
  let cur = "";
  SKILLS.forEach(([lid, name], i) => { if (only && !only.includes(i)) return; if (lid !== cur){ if (cur) h += `</div>`; cur = lid; h += `<div class="card"><h3 style="margin-top:0">${esc(lessonById(lid).title)}</h3>`; }
    const lv = S.skills[i] || 0;
    h += `<div style="padding:8px 0;border-bottom:1px solid var(--line)"><div>${esc(name)}</div><div class="lvl">${SKILL_LEVELS.map((L, k) => `<button class="l${k} ${lv === k ? "on" : ""}" data-a="skill" data-i="${i}" data-k="${k}">${L}</button>`).join("")}</div></div>`; });
  return h + `</div>`;
}

/* ---------- Test ---------- */
let mock = null;
function vTest(){
  const ms = S.mocks; const last2 = lastMocks(2); const passes = last2.length === 2 && last2.every(m => m.pass);
  let h = `<div class="card"><h2>Mock road test</h2><p class="small mute">Your supervisor runs this from the passenger seat: reads each instruction, then taps faults like an examiner. Do it on real streets, ideally near the exam station.</p>
    <div class="row"><label class="row small grow" style="gap:8px"><input type="checkbox" id="voice" style="width:auto" ${S.voice !== false ? "checked" : ""} onchange="S.voice=this.checked;save()"> Read instructions out loud</label></div><div style="height:8px"></div>
    <button class="btn full" data-a="mockstart">Start mock test</button><div style="height:8px"></div><button class="btn ghost full sm" data-a="guide">Guide for your supervisor</button>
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
function speak(txt){ try { if (!txt || !("speechSynthesis" in window)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.lang = "en-US"; u.rate = .95; speechSynthesis.speak(u); } catch(e){} }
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
  if (S.voice !== false && mock.spoken !== mock.pos){ mock.spoken = mock.pos; setTimeout(() => speak(say), 150); }
  let h = `<div class="row small mute" style="margin-bottom:8px"><span class="grow">Instruction ${mock.pos+1} of ${mock.route.length}</span><span>${minor} minor · ${mock.crit.length} critical</span></div>
    <div class="say">${esc(say)}<button class="spk" data-a="speak" aria-label="Say it again">🔊</button></div>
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
    <div class="card"><h2>About</h2><p class="small">Road Ready 3 (${esc(ver)}). Content follows the Minnesota Driver's Manual, Minnesota Statutes chapters 169 and 171, and DVS road test pages (checked December 2026). It is a study aid, not legal advice: confirm rules at <a href="https://dps.mn.gov/divisions/dvs" target="_blank" rel="noopener">dps.mn.gov</a>.</p>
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
    S = normalize(st); save(); toast("Restored"); go("path"); } catch(e){ toast("That file isn't a Road Ready backup."); } }; r.readAsText(file);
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
    case "plandone": S.plan[d.i] = Date.now(); save(); toast("Nice work. Drive " + (+d.i + 1) + " done."); back(); break;
    case "planundo": delete S.plan[d.i]; save(); render(); break;
    case "lesson": lessonCard = 0; openV("lesson", d.id); break;
    case "lc": lessonCard += +d.d; render(); window.scrollTo(0,0); break;
    case "lessonread": { const st = S.lessons[d.id] || (S.lessons[d.id] = {drill:[]}); const was = st.read; st.read = true; save(); toast(was ? "Lesson finished" : "Lesson done. Next step unlocked."); back(); break; }
    case "drill": { const st = S.lessons[d.id] || (S.lessons[d.id] = {drill:[]}); st.drill = st.drill || []; st.drill[d.i] = !st.drill[d.i]; save(); render(); break; }
    case "rules": openV("rules"); break;
    case "library": openV("library"); break;
    case "guide": openV("guide"); break;
    case "speak": speak(mock && mock.route[mock.pos]); break;
    case "ready": openV("ready"); break;
    case "watch": openV("maneuver", d.id); break;
    case "hazards": openV("hazards"); break;
    case "hazard": openV("hazard", d.id); break;
    case "hzretry": render(); break;
    case "hznext": { const i = SC.HAZARDS.findIndex(x => x.id === d.id); const nx = SC.HAZARDS[(i + 1) % SC.HAZARDS.length]; R.arg = nx.id; render(); window.scrollTo(0,0); break; }
    case "scen": startScen(); break;
    case "gears": startGears(); break;
    case "gpick": if (gd && !gd.ans){ gd.ans = d.g; if (d.g === GEAR_DRILL[gd.items[gd.pos]][1]) gd.right++; render(); } break;
    case "gnext": gd.pos++; gd.ans = null; render(); window.scrollTo(0,0); break;
    case "gdend": gd = null; back(); break;
    case "pick": { const box = el.closest(".diagram.scen"); if (box && box.classList.contains("tapme")) scAnswer(d.id); break; }
    case "scanswer": scAnswer(+d.k); break;
    case "scnext": scen.pos++; scen.ans = null; render(); window.scrollTo(0,0); break;
    case "scenend": scen = null; back(); break;
    case "rec": { const ra = d.ra; if (ra === "lesson"){ lessonCard = 0; openV("lesson", d.id); } else if (ra === "plan") openV("plan", +d.id); else if (ra === "quiz") startQuiz("lesson", d.id);
      else if (ra === "signquiz") startQuiz("signs"); else if (ra === "hazards") openV("hazards"); else if (ra === "scen") startScen(); else if (ra === "gears") startGears(); else if (ra === "tab") go(d.id); break; }
    case "step": doStep(STAGES[+d.si].steps[+d.k]); break;
    case "stage": { const cur = currentStep(); const openI = openStage != null ? openStage : (cur ? cur.si : -1); openStage = openI === +d.si ? -1 : +d.si; render(); break; }
    case "signs": openV("signs"); break;
    case "signinfo": { const s = SIGNS[d.i]; const box = $("#signinfo"); box.style.display = "block"; box.innerHTML = `<b>${esc(s.name)}.</b> ${esc(s.note)}`; box.scrollIntoView({behavior:"smooth", block:"nearest"}); break; }
    case "skills": openV("skills"); break;
    case "skill": S.skills[d.i] = +d.k; save(); render(); break;
    case "startquiz": startQuiz(d.m, d.id); break;
    case "ans": answer(+d.k); break;
    case "qnext": quiz.pos++; quiz.answered = null; render(); window.scrollTo(0,0); break;
    case "quizend": quiz = null; back(); break;
    case "timerstart": S.timer = {start:Date.now(), plan:d.plan != null ? +d.plan : null, night:isNightNow()}; save(); if (STACK.length){ STACK.length = 0; } go("log"); break;
    case "timercancel": if (confirm("Cancel this drive without saving?")){ S.timer = null; save(); render(); } break;
    case "timerstop": { const t = S.timer; const min = Math.max(1, Math.round((Date.now() - t.start) / 60000));
      const drv = {id:"d" + Date.now(), start:t.start, min, night:t.night, cond:[], sup:S.lastSup || "", notes:"", plan:t.plan};
      S.drives.push(drv); S.timer = null; save(); STACK.length = 0; R = {tab:"log", view:null}; openV("logedit", drv.id); toast("Saved " + hm(min) + ". Add details below."); break; }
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
      if (STACK.length) back(); else { R.view = null; render(); } break; }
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
    case "snap": (async () => { const js = await idb.get(d.k); if (js && confirm("Restore progress from " + d.k.slice(5) + "?")){ S = normalize(JSON.parse(js)); save(); toast("Restored"); go("path"); } })(); break;
    case "reset": if (confirm("Erase ALL progress on this phone? Download a backup first if unsure.")){ S = blank(); save(); go("path"); } break;
  }
});
document.addEventListener("change", e => { if (e.target.id === "file" && e.target.files[0]) importBackup(e.target.files[0]); });
document.addEventListener("visibilitychange", () => { if (!document.hidden && S.timer) tick(); });

/* ---------- boot ---------- */
function boot(){
  $("nav.tabs").innerHTML = [["path","Path"],["practice","Practice"],["log","Drive log"],["test","Road test"]].map(([t, l]) => `<button data-a="tab" data-v="${t}" data-t="${t}">${IC[t]}${l}</button>`).join("");
  render(); bootStorage();
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(()=>{});
}
boot();
