/* Road Ready coach: test-readiness model, recommendations, and the readiness report.
   Loaded after app.js helpers exist (uses S, totals, SKILLS, QUIZ, LESSONS, PLAN, HAZARDS via SC). */
const COVER = [["Parking lot",0],["Residential",3],["Town streets",5],["Downtown",11],["Roundabout",8],["Hills",10],["Highway",12],["Night",13]];
const FAULT_LESSON = {obs:"lanes", sig:"turns", stop:"turns", speed:"space", lane:"space", turn:"turns", follow:"space", ctrl:"control", yield:"turns", park:"parking", scan:"space"};
const SKILL_VAL = [0, .35, .8, 1];

function covered(){ const set = new Set(); S.drives.forEach(d => { (d.cond || []).forEach(c => set.add(c)); if (d.night) set.add("Night"); }); return set; }
function topicScores(){ const out = {};
  LESSONS.forEach(l => { const qi = QUIZ.map((q, i) => q[0] === l.id ? i : -1).filter(i => i >= 0); if (!qi.length) return;
    const known = qi.filter(i => S.q[i] && S.q[i].box >= 2).length / qi.length; out[l.id] = Math.max(known, (S.lq[l.id] || 0) / 100); });
  out.signs = (S.lq.signs || 0) / 100; out.gearsdrill = (S.lq.gearsdrill || 0) / 100; return out; }
function hazardAvg(){ const v = SC.HAZARDS.map(h => S.haz[h.id]).filter(x => x != null); return {avg: v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0, n: v.length}; }

function model(){
  const t = totals(), cov = covered(), ts = topicScores(), hz = hazardAvg();
  const tv = Object.values(ts); const knowledge = tv.reduce((a, b) => a + b, 0) / tv.length;
  const judgment = .5 * ((S.scen.best || 0) / 100) + .5 * (hz.avg / 5) * Math.min(1, hz.n / SC.HAZARDS.length);
  const coverage = COVER.filter(c => cov.has(c[0])).length / COVER.length;
  const experience = .45 * Math.min(1, t.min / 60 / S.goalH) + .2 * Math.min(1, S.goalNight ? t.night / 60 / S.goalNight : 1) + .35 * coverage;
  const skills = SKILLS.reduce((a, _, i) => a + SKILL_VAL[S.skills[i] || 0], 0) / SKILLS.length;
  const m3 = S.mocks.slice(-3); const mocks = m3.length ? m3.reduce((a, m) => a + (m.crit.length ? 0 : Math.max(0, 1 - m.minor / 16)), 0) / 3 : 0;
  const D = [
    {k:"skills", name:"Driving skills", w:.3, v:skills, sub:`${SKILLS.filter((_, i) => (S.skills[i] || 0) >= 2).length} of ${SKILLS.length} skills Solid or better`},
    {k:"exp", name:"Road experience", w:.2, v:experience, sub:`${hm(t.min)} driven, ${COVER.filter(c => cov.has(c[0])).length} of ${COVER.length} road types`},
    {k:"mock", name:"Mock road tests", w:.2, v:mocks, sub: m3.length ? `Last ${m3.length}: ${m3.map(m => m.pass ? "pass" : "fail").join(", ")}` : "None yet"},
    {k:"know", name:"Rules knowledge", w:.15, v:knowledge, sub:`${Object.values(ts).filter(x => x >= .8).length} of ${tv.length} topics at 80%+`},
    {k:"judg", name:"Hazards and judgment", w:.15, v:judgment, sub:`Scenarios best ${S.scen.best || 0}% · hazards ${hz.n ? hz.avg.toFixed(1) + "/5 avg" : "not tried"}`}
  ];
  const score = Math.round(100 * D.reduce((a, d) => a + d.w * d.v, 0));
  /* booking criteria */
  const last2 = S.mocks.slice(-2);
  const crit = [
    {ok: S.permitDate && eligibleDate() <= today(), txt: S.permitDate ? `Permit held long enough (${fmtDate(eligibleDate())})` : "Permit date set in Settings"},
    {ok: SKILLS.every((_, i) => (S.skills[i] || 0) >= 2), txt:"Every skill rated Solid or better"},
    {ok: last2.length === 2 && last2.every(m => m.pass), txt:"Passed the last 2 mock road tests"},
    {ok: ["Highway","Roundabout","Downtown","Night","Hills"].every(c => cov.has(c)), txt:"Driven on highway, roundabouts, downtown, hills and at night"},
    {ok: knowledge >= .8, txt:"Rules knowledge 80% or more"},
    {ok: hz.n >= 6 && hz.avg >= 3, txt:"Hazard perception: 6+ clips, average 3/5 or better"}
  ];
  /* recommendations */
  const rec = [];
  const low = SKILLS.map((s, i) => ({i, lv: S.skills[i] || 0})).filter(x => x.lv < 2).sort((a, b) => a.lv - b.lv);
  if (low.length) rec.push({w: .3 * (1 - skills), icon:"✋", t:`Practice: ${SKILLS[low[0].i][1]}`, s: SKILL_LEVELS[low[0].lv] + (low.length > 1 ? ` · ${low.length - 1} more skills below Solid` : ""), a:"lesson", id: SKILLS[low[0].i][0]});
  const m3f = {}; S.mocks.slice(-3).forEach(m => Object.entries(m.faults || {}).forEach(([k, n]) => { if (n) m3f[k] = (m3f[k] || 0) + 1; }));
  const rep = Object.entries(m3f).filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1])[0];
  if (rep) rec.push({w:.35, icon:"📝", t:`Recurring mock fault: ${FAULTS.find(f => f[0] === rep[0])[1].toLowerCase()}`, s:`In ${rep[1]} of your last 3 mock tests. Review the lesson.`, a:"lesson", id: FAULT_LESSON[rep[0]]});
  const crits = S.mocks.slice(-3).flatMap(m => m.crit); if (crits.length) rec.push({w:.4, icon:"⛔", t:`Critical error: ${crits[crits.length - 1]}`, s:"This alone fails a road test. Work on it before booking.", a:"tab", id:"test"});
  const miss = COVER.filter(c => !cov.has(c[0])); if (miss.length) rec.push({w: .2 * (1 - coverage) + .05, icon:"🚗", t:`Drive somewhere new: ${miss[0][0].toLowerCase()}`, s:`Plan drive: ${PLAN[miss[0][1]].t}`, a:"plan", id: miss[0][1]});
  const weakT = Object.entries(ts).filter(([, v]) => v < .8).sort((a, b) => a[1] - b[1])[0];
  if (weakT) rec.push({w: .15 * (1 - knowledge), icon:"❓", t: weakT[0] === "signs" ? "Road sign quiz" : weakT[0] === "gearsdrill" ? "Gear trainer" : `Quiz: ${lessonById(weakT[0]).title}`, s:`Currently ${Math.round(weakT[1] * 100)}%. Aim for 80%.`, a: weakT[0] === "signs" ? "signquiz" : weakT[0] === "gearsdrill" ? "gears" : "quiz", id: weakT[0]});
  if (hz.n < SC.HAZARDS.length || hz.avg < 3) rec.push({w: .15 * (1 - (hz.avg / 5)) + .02, icon:"⚠️", t:"Hazard perception practice", s: hz.n ? `Average ${hz.avg.toFixed(1)}/5 on ${hz.n} clips` : "8 short clips. Spot danger early.", a:"hazards"});
  if ((S.scen.best || 0) < 80) rec.push({w: .1 * (1 - (S.scen.best || 0) / 100) + .01, icon:"🧭", t:"What would you do? scenarios", s:"Right of way, buses, sirens, roundabouts", a:"scen"});
  if (!S.mocks.length && skills > .5) rec.push({w:.3, icon:"📝", t:"Try your first mock road test", s:"Your supervisor scores you from the passenger seat.", a:"tab", id:"test"});
  rec.sort((a, b) => b.w - a.w);
  return {score, D, crit, rec: rec.slice(0, 4), ready: crit.every(c => c.ok)};
}

function ring(pct, size = 116, stroke = 11){ const r = (size - stroke) / 2, c = 2 * Math.PI * r, off = c * (1 - pct / 100);
  const col = pct >= 80 ? "var(--good)" : pct >= 50 ? "var(--acc)" : "var(--warn)";
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--line)" stroke-width="${stroke}"/>
    <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${col}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${off}" transform="rotate(-90 ${size/2} ${size/2})"/>
    <text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" font-size="${size * .24}" font-weight="800" fill="currentColor">${pct}%</text></svg>`; }

function recBtn(r){ return `<button class="item rec" data-a="rec" data-ra="${r.a}" data-id="${r.id != null ? r.id : ""}"><span class="sicon">${r.icon}</span><span class="grow"><div class="t">${esc(r.t)}</div><div class="s">${esc(r.s)}</div></span><span class="chev">›</span></button>`; }

function vReady(){
  const M = model();
  let h = `<button class="back" data-a="back">‹ Back</button><div class="card center"><h2>Test readiness</h2>${ring(M.score, 150, 13)}
    <p class="small mute" style="margin-bottom:0">${M.ready ? "<b style='color:var(--good)'>All booking checks pass. You're ready to book.</b>" : "Weighted from your skills, drive log, mock tests, quizzes and hazard practice."}</p></div>
    <div class="card"><h2>Breakdown</h2>`;
  M.D.forEach(d => { const p = Math.round(d.v * 100); h += `<div class="dom"><div class="row"><b class="grow">${d.name}</b><span class="small mute">${Math.round(d.w * 100)}% weight</span><b style="min-width:44px;text-align:right">${p}%</b></div>
    <div class="bar"><i style="width:${p}%;background:${p >= 80 ? "var(--good)" : p >= 50 ? "var(--acc)" : "var(--warn)"}"></i></div><div class="small mute">${esc(d.sub)}</div></div>`; });
  h += `</div>${M.rec.length ? `<h3 class="sec">Focus next</h3><div class="list">${M.rec.map(recBtn).join("")}</div>` : ""}
    <div class="card" style="margin-top:14px"><h2>Ready to book?</h2>${M.crit.map(c => `<div class="crit ${c.ok ? "ok" : ""}"><span class="box">${c.ok ? "✓" : ""}</span><span>${esc(c.txt)}</span></div>`).join("")}
    <p class="small mute">These are this app's own checks, a sensible bar for a new driver. The road test is scored by the DVS examiner.</p></div>`;
  return h;
}
