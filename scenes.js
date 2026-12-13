/* Road Ready scenes: animation engine, maneuver walkthroughs, hazard perception clips, and "what do you do?" scenarios. */
const SC = (() => {
  const {svg, car, cross, arrow, t, tw, C} = DG.H;
  const {ROAD, LINE, YEL, ME, OTHER, GOOD, BAD, GRASS} = C;
  const lerp = (a, b, f) => a + (b - a) * f;
  const ease = f => f < .5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;

  /* sample a key list [[t, ...vals]] at time tm (linear, or eased if key has ease flag) */
  function sample(keys, tm){
    if (tm <= keys[0][0]) return keys[0].slice(1);
    for (let i = 1; i < keys.length; i++){ const a = keys[i - 1], b = keys[i];
      if (tm <= b[0]){ let f = (tm - a[0]) / (b[0] - a[0] || 1); if (b.e) f = ease(f); return a.slice(1).map((v, k) => lerp(v, b[k + 1], f)); } }
    return keys[keys.length - 1].slice(1);
  }
  const K = (t, x, y, d, e) => { const k = [t, x, y, d]; if (e) k.e = 1; return k; };

  /* car with brake lights / signal as .fx child */
  const carFx = (fill, kind = "brake", lbl = "", s = 1) => `<g transform="scale(${s})"><rect x="-10" y="-18" width="20" height="36" rx="5" fill="${fill}" stroke="#0006"/>
    <rect x="-7.5" y="-11" width="15" height="7" rx="2" fill="#cfe3ff" opacity=".9"/><rect x="-7.5" y="9" width="15" height="5" rx="2" fill="#cfe3ff" opacity=".7"/>
    ${kind === "brake" ? `<g class="fx" opacity="0"><rect x="-10" y="15" width="6" height="4" fill="#ff2a2a"/><rect x="4" y="15" width="6" height="4" fill="#ff2a2a"/><circle cx="-7" cy="20" r="6" fill="#ff2a2a" opacity=".35"/><circle cx="7" cy="20" r="6" fill="#ff2a2a" opacity=".35"/></g>` : ""}
    ${kind === "left" ? `<g class="fx blink" opacity="0"><circle cx="-9" cy="-17" r="4" fill="#ffb300"/><circle cx="-9" cy="17" r="4" fill="#ffb300"/></g>` : ""}
    ${kind === "right" ? `<g class="fx blink" opacity="0"><circle cx="9" cy="-17" r="4" fill="#ffb300"/><circle cx="9" cy="17" r="4" fill="#ffb300"/></g>` : ""}
    ${kind === "door" ? `<g class="fx" opacity="0"><rect x="-22" y="-8" width="13" height="4" rx="1.5" fill="${fill}" stroke="#0006" transform="rotate(-25 -10 -6)"/></g>` : ""}
    ${lbl ? `<text x="0" y="4" font-size="7.5" fill="#fff" text-anchor="middle" font-weight="800">${lbl}</text>` : ""}</g>`;
  const ped = (c = "#e67e22") => `<circle r="5" fill="#f1c27d"/><path d="M-6 4h12v10h-12z" fill="${c}" rx="2"/>`;
  const ball = `<circle r="5" fill="#ff7a1a" stroke="#fff" stroke-width="1"/>`;
  const deer = `<ellipse rx="7" ry="13" fill="#8b5a2b"/><circle cy="-14" r="4.5" fill="#8b5a2b"/><path d="M-3 -18l-4 -6M3 -18l4 -6" stroke="#5a3a1a" stroke-width="1.5"/>`;
  const bike = `<line y1="-12" y2="12" stroke="#222" stroke-width="3"/><circle r="5.5" fill="#2e86de"/>`;

  /* ---------- engine ---------- */
  function mount(el, clip, opt = {}){
    const W = 340, H = clip.h || 260;
    const actors = clip.actors.map((a, i) => `<g id="ac${i}">${a.svg}</g>`).join("");
    el.innerHTML = `<div class="anim"><svg viewBox="0 0 ${W} ${H}" class="animsvg" xmlns="http://www.w3.org/2000/svg">${DG.H.defs}
      <g class="world">${clip.bg}${actors}</g>${clip.overlay || ""}</svg></div>`;
    const svgEl = el.querySelector("svg"), world = svgEl.querySelector(".world");
    const nodes = clip.actors.map((_, i) => svgEl.querySelector("#ac" + i));
    const fx = nodes.map(n => n.querySelector(".fx"));
    let tm = 0, playing = false, last = 0, raf = 0, speed = 1, done = false;
    function draw(){
      let camY = 0;
      if (clip.follow != null){ const p = sample(clip.actors[clip.follow].keys, tm); camY = p[1] - (clip.followAt || H - 30); }
      world.setAttribute("transform", `translate(0 ${-camY})`);
      clip.actors.forEach((a, i) => {
        if (a.keys){ const [x, y, d] = sample(a.keys, tm); nodes[i].setAttribute("transform", `translate(${x} ${y}) rotate(${d})`); }
        if (a.vis){ nodes[i].setAttribute("opacity", sample(a.vis, tm)[0]); }
        if (fx[i] && a.fx){ let on = sample(a.fx, tm)[0] > .5; if (on && fx[i].classList.contains("blink")) on = Math.floor(tm * 2.5) % 2 === 0; fx[i].setAttribute("opacity", on ? 1 : 0); }
      });
      if (opt.onTime) opt.onTime(tm);
    }
    function frame(now){ if (!playing) return; const dt = Math.min(.1, (now - last) / 1000); last = now; tm += dt * speed;
      if (tm >= clip.dur){ tm = clip.dur; playing = false; done = true; draw(); if (opt.onEnd) opt.onEnd(); return; }
      draw(); raf = requestAnimationFrame(frame); }
    const ctl = {
      play(){ if (done){ tm = 0; done = false; } if (playing) return; playing = true; last = performance.now(); raf = requestAnimationFrame(frame); },
      pause(){ playing = false; cancelAnimationFrame(raf); },
      restart(){ ctl.pause(); tm = 0; done = false; draw(); },
      seek(x){ tm = Math.max(0, Math.min(clip.dur, x)); draw(); },
      setSpeed(s){ speed = s; },
      get time(){ return tm; }, get playing(){ return playing; }, get done(){ return done; },
      stop(){ playing = false; cancelAnimationFrame(raf); }
    };
    draw(); return ctl;
  }

  /* ---------- maneuver walkthroughs ---------- */
  const curbScene = `<rect width="340" height="230" fill="${ROAD}"/><rect y="190" width="340" height="40" fill="#9aa6b6"/><line x1="0" y1="105" x2="340" y2="105" stroke="${YEL}" stroke-width="2" stroke-dasharray="14 10"/>`;
  const arcKeys = (cx, cy, r, a0, a1, t0, t1, n = 10) => { const out = []; for (let i = 0; i <= n; i++){ const f = i / n, a = a0 + (a1 - a0) * f; out.push(K(t0 + (t1 - t0) * f, cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180), a)); } return out; };

  const MANEUVERS = [
    { id:"pp", title:"Parallel parking", lesson:"parking", dur:16, h:230,
      bg: curbScene + `<rect x="98" y="148" width="132" height="42" fill="none" stroke="#fff" stroke-dasharray="4 4" opacity=".5"/>`,
      actors:[
        {svg: car(0, 0, 0, OTHER, "", 1.15), keys:[K(0, 66, 166, 90)]},
        {svg: car(0, 0, 0, OTHER, "", 1.15), keys:[K(0, 262, 166, 90)]},
        {svg: carFx(ME, "brake", "YOU", 1.15), keys:[K(0, 120, 128, 90), K(3, 262, 128, 90, 1), K(4.5, 262, 128, 90), K(6.5, 222, 128, 90, 1), K(9.5, 184, 150, 45, 1), K(12.5, 150, 166, 90, 1), K(14, 164, 166, 90, 1)],
         fx:[[0,0],[2.9,0],[3,1],[4.5,1],[4.6,0],[6.4,0],[6.5,1],[6.9,1],[7,0],[9.4,0],[9.5,1],[9.9,1],[10,0],[12.4,0],[12.5,1],[16,1]]}],
      caps:[[0,"Signal right. Pull up beside the car ahead, about 2 to 3 feet away."],[3,"Stop with your rear bumper lined up with theirs. Shift to Reverse."],[4.5,"Look over your right shoulder. Back straight until your rear passes their bumper."],[6.5,"Turn the wheel fully right. Back slowly to about 45 degrees."],[9.5,"When your front clears their bumper, turn the wheel fully left."],[12.5,"Straighten the wheel and pull forward to center. Within 12 inches of the curb."]]},
    { id:"3pt", title:"Three-point turn", lesson:"parking", dur:15, h:230,
      bg: curbScene + `<rect y="0" width="340" height="20" fill="#9aa6b6"/>`,
      actors:[{svg: carFx(ME, "brake", "YOU", 1.1), keys:[K(0, 40, 150, 90), K(2, 110, 150, 90, 1), K(5, 180, 50, -15, 1), K(5.8, 180, 50, -15), K(9, 214, 138, -80, 1), K(9.8, 214, 138, -80), K(13, 120, 64, -90, 1), K(15, 40, 64, -90)],
        fx:[[0,0],[1.8,0],[1.9,1],[2.1,0],[4.8,0],[4.9,1],[5.8,1],[5.9,0],[8.8,0],[8.9,1],[9.8,1],[9.9,0],[15,0]]}],
      caps:[[0,"Pull to the right curb and stop. Signal left, check mirrors and blind spot."],[2,"1. Wheel fully left. Creep across to the far curb. Stop before touching it."],[5.8,"2. Reverse. Look over your right shoulder, wheel fully right, back slowly."],[9.8,"3. Drive. Wheel left, pull forward into your new lane."],[13,"Straighten and drive on. Going around the block is often safer."]]},
    { id:"round", title:"Roundabout: turning left (3rd exit)", lesson:"round", dur:13, h:260,
      bg: `<rect width="340" height="260" fill="${GRASS}" opacity=".35"/><rect x="148" y="0" width="44" height="260" fill="${ROAD}"/><rect x="0" y="108" width="340" height="44" fill="${ROAD}"/>
        <circle cx="170" cy="130" r="72" fill="${ROAD}"/><circle cx="170" cy="130" r="34" fill="${GRASS}"/><line x1="170" y1="200" x2="192" y2="200" stroke="#fff" stroke-width="3" stroke-dasharray="3 2"/>
        ${[0,1,2,3].map(i => `<rect x="${172 + i * 5}" y="212" width="3" height="12" fill="#fff"/>`).join("")}`,
      actors:[
        {svg: car(0, 0, 0, OTHER), keys:arcKeys(170, 130, 54, 200, 40, 0, 4.5, 12).concat([K(6, 300, 141, 90)])},
        {svg: carFx(ME, "right", "YOU"), keys:[K(0, 182, 270, 0), K(2.5, 182, 222, 0, 1), K(4.6, 182, 222, 0), K(5.4, 192, 190, 50, 1)].concat(arcKeys(170, 130, 54, 70, -150, 5.6, 10.6, 16)).concat([K(11.6, 92, 119, -95), K(13, 20, 119, -90)]),
         fx:[[0,0],[9.6,0],[9.7,1],[11.4,1],[11.5,0],[13,0]]}],
      caps:[[0,"Slow down to about 15 mph. Pick your lane early."],[2.5,"Yield: a car is already in the circle, coming from your left. Wait."],[4.6,"Gap. Enter and keep moving. Don't stop inside."],[6,"Traffic goes counterclockwise. Pass the 1st and 2nd exits."],[9.6,"Signal right just before your exit."],[11.4,"Exit and watch for pedestrians in the crosswalk."]]},
    { id:"lane", title:"Lane change with head check", lesson:"lanes", dur:9, h:260,
      bg: `<rect x="60" y="-2000" width="220" height="2400" fill="${ROAD}"/><line x1="170" y1="-2000" x2="170" y2="400" stroke="#fff" stroke-width="2.5" stroke-dasharray="14 12"/><line x1="60" y1="-2000" x2="60" y2="400" stroke="#fff" stroke-width="3"/><line x1="280" y1="-2000" x2="280" y2="400" stroke="#fff" stroke-width="3"/>`,
      follow:2, followAt:180,
      actors:[
        {svg: car(0, 0, 0, OTHER), keys:[K(0, 115, 40, 0), K(9, 115, -900, 0)]},
        {svg: `<rect x="-24" y="-28" width="48" height="56" rx="8" fill="${BAD}" opacity=".45"/>`, keys:[K(0, 115, 230, 0), K(5, 115, -90, 0)], vis:[[0,0],[2.9,0],[3,1],[4.4,1],[4.5,0],[9,0]]},
        {svg: carFx(ME, "left", "YOU"), keys:[K(0, 225, 200, 0), K(5, 225, -120, 0), K(7, 135, -290, -6, 1), K(7.6, 115, -340, 0, 1), K(9, 115, -440, 0)], fx:[[0,0],[1.4,0],[1.5,1],[7.6,1],[7.7,0],[9,0]]},
        {svg: car(0, 0, 0, OTHER), keys:[K(0, 115, 290, 0), K(3, 115, 40, 0), K(4.5, 115, -110, 0), K(6, 115, -420, 0), K(9, 115, -900, 0)]}],
      caps:[[0,"Mirror: check the inside mirror, then the left mirror."],[1.5,"Signal left. Give others a few seconds of warning."],[3,"Head check: a quick look over your left shoulder. A car is in the blind spot. Wait."],[4.5,"It passed. Check again: clear."],[5,"Move over smoothly over 2 to 3 seconds. Keep your speed."],[7.6,"Cancel the signal."]]},
    { id:"left", title:"Left turn at a green light", lesson:"turns", dur:12, h:260,
      bg: cross(340, 260, 170, 130, 40),
      actors:[
        {svg: car(0, 0, 0, OTHER), keys:[K(0, 150, -40, 180), K(5.5, 150, 300, 180)]},
        {svg: carFx(ME, "left", "YOU"), keys:[K(0, 190, 280, 0), K(2.5, 190, 190, 0, 1), K(4.5, 186, 142, 0, 1), K(7.2, 186, 142, 0), K(9.5, 120, 110, -90, 1), K(12, 10, 110, -90)], fx:[[0,1],[9.5,1],[9.6,0],[12,0]]}],
      caps:[[0,"Signal left early, at least 100 feet before the turn."],[2.5,"Pull into the intersection, just past the center of your lane."],[4.5,"Wait with your wheels STRAIGHT. Yield to oncoming traffic and pedestrians."],[7.2,"Clear. Turn into the lane nearest the center line."],[9.5,"Straighten out and cancel the signal if it doesn't cancel itself."]]}
  ];

  /* ---------- hazard perception clips (camera follows your car) ---------- */
  const street = (opts = {}) => { const top = -1400, bot = 500, dark = opts.dark;
    return `<rect x="0" y="${top}" width="340" height="${bot - top}" fill="${dark ? "#10202a" : GRASS}" opacity="${dark ? 1 : .45}"/>
      ${opts.sidewalk ? `<rect x="78" y="${top}" width="14" height="${bot - top}" fill="#c9ced6"/><rect x="268" y="${top}" width="14" height="${bot - top}" fill="#c9ced6"/>` : ""}
      <rect x="92" y="${top}" width="176" height="${bot - top}" fill="${dark ? "#2a3038" : ROAD}"/>
      <line x1="170" y1="${top}" x2="170" y2="${bot}" stroke="${YEL}" stroke-width="2.5" stroke-dasharray="${opts.solid ? "" : "16 12"}"/>
      ${opts.extra || ""}`; };
  const me = (keys, kind = "brake", fx) => ({svg: carFx(ME, kind, "YOU"), keys, fx});
  const HAZARDS = [
    { id:"ball", title:"Ball between parked cars", dur:10, follow:0, win:[4.6, 6.6],
      bg: street({sidewalk:true}), actors:[
        me([K(0, 205, 331, 0), K(4.6, 205, 55, 0), K(6.6, 205, -20, 0, 1), K(8, 205, -35, 0, 1), K(10, 205, -35, 0)]),
        {svg: car(0, 0, 0, OTHER), keys:[K(0, 250, -60, 0)]}, {svg: car(0, 0, 0, OTHER), keys:[K(0, 250, -150, 0)]}, {svg: car(0, 0, 0, OTHER), keys:[K(0, 250, 60, 0)]}, {svg: car(0, 0, 0, OTHER), keys:[K(0, 250, 170, 0)]},
        {svg: ball, keys:[K(0, 262, -105, 0), K(4.6, 262, -105, 0), K(6.4, 140, -100, 0), K(10, 100, -100, 0)], vis:[[0,0],[4.5,0],[4.6,1],[10,1]]},
        {svg: ped("#e84393"), keys:[K(0, 268, -108, 0), K(5.6, 268, -108, 0), K(6.8, 236, -106, 0), K(10, 236, -106, 0)], vis:[[0,0],[5.5,0],[5.6,1],[10,1]]}],
      why:"A ball rolling out from between parked cars almost always has a child following it. The hazard starts the moment the ball appears, not when the child does. Slow down and cover the brake." },
    { id:"brake", title:"Brake lights ahead", dur:10, follow:0, win:[4.2, 6.2],
      bg: street({solid:false}), actors:[
        me([K(0, 205, 380, 0), K(4.2, 205, 128, 0), K(6.2, 205, 20, 0, 1), K(8, 205, -10, 0, 1), K(10, 205, -10, 0)]),
        {svg: carFx(OTHER, "brake"), keys:[K(0, 205, 210, 0), K(4.2, 205, -42, 0), K(5.8, 205, -70, 0, 1), K(10, 205, -70, 0)], fx:[[0,0],[4.1,0],[4.2,1],[10,1]]},
        {svg: car(0, 0, 0, OTHER), keys:[K(0, 135, -300, 180), K(10, 135, 500, 180)]}],
      why:"Brake lights on the car ahead are the first sign. With a 3-second gap you have time; without it you don't. React when the lights come on, not when the gap is already closing." },
    { id:"door", title:"Parked car door", dur:10, follow:0, win:[4.8, 6.8],
      bg: street({sidewalk:true}), actors:[
        me([K(0, 222, 380, 0), K(5, 222, 70, 0), K(6.5, 205, -20, -4, 1), K(10, 196, -230, 0)]),
        {svg: car(0, 0, 0, OTHER), keys:[K(0, 250, 120, 0)]},
        {svg: carFx("#c0392b", "door"), keys:[K(0, 250, -70, 0)], fx:[[0,0],[4.8,0],[4.9,1],[10,1]]},
        {svg: ped("#16a085"), keys:[K(0, 238, -75, 0)], vis:[[0,0],[5.2,0],[5.4,1],[10,1]]},
        {svg: car(0, 0, 0, OTHER), keys:[K(0, 250, -200, 0)]}],
      why:"A person sitting in a parked car can open the door into your lane. Watch for heads in parked cars and brake lights that just went off. Give parked cars a door's width of space when you can." },
    { id:"drive", title:"Car backing out of a driveway", dur:10, follow:0, win:[4.4, 6.4],
      bg: street({sidewalk:true, extra:`<rect x="268" y="-130" width="72" height="40" fill="#b8bec7"/>`}), actors:[
        me([K(0, 205, 314, 0), K(4.4, 205, 50, 0), K(6.4, 205, -20, 0, 1), K(8, 205, -35, 0, 1), K(10, 205, -35, 0)]),
        {svg: carFx(OTHER, "brake"), keys:[K(0, 305, -110, 90), K(4.4, 305, -110, 90), K(6.6, 230, -110, 90, 1), K(10, 230, -110, 90)], fx:[[0,0],[4.2,0],[4.3,1],[10,1]]}],
      why:"Reverse lights or a car moving at the end of a driveway mean it may back out without seeing you. Slow, cover the brake, and be ready to stop or honk." },
    { id:"ped", title:"Pedestrian near a crosswalk", dur:10, follow:0, win:[4.0, 6.0],
      bg: street({sidewalk:true, extra:[0,1,2,3,4,5,6,7,8,9,10].map(i => `<rect x="${96 + i * 16}" y="-120" width="9" height="30" fill="#fff"/>`).join("")}), actors:[
        me([K(0, 205, 295, 0), K(4, 205, 55, 0), K(6, 205, -5, 0, 1), K(7.5, 205, -25, 0, 1), K(10, 205, -25, 0)]),
        {svg: ped("#8e44ad"), keys:[K(0, 275, 60, 0), K(4, 275, -100, 0), K(5, 262, -106, 0), K(10, 120, -106, 0)]}],
      why:"A person walking toward a crosswalk is the hazard before they step off the curb. In Minnesota you must stop for pedestrians in any crosswalk, marked or not." },
    { id:"deer", title:"Deer at dusk", dur:11, follow:0, win:[5.2, 7.2], dark:true,
      bg: street({dark:true, solid:true}), actors:[
        me([K(0, 205, 327, 0), K(5.2, 205, 15, 0), K(7.2, 205, -60, 0, 1), K(9, 205, -80, 0, 1), K(11, 205, -80, 0)]),
        {svg: `<polygon points="-22,-150 22,-150 10,-20 -10,-20" fill="#fffbd1" opacity=".18"/>`, keys:[K(0, 205, 327, 0), K(5.2, 205, 15, 0), K(7.2, 205, -60, 0, 1), K(9, 205, -80, 0, 1), K(11, 205, -80, 0)]},
        {svg: deer, keys:[K(0, 70, -150, 90), K(5.2, 70, -150, 90), K(7, 175, -140, 90), K(11, 340, -130, 90)], vis:[[0,0],[5.1,0],[5.2,1],[11,1]]}],
      why:"At dusk and dawn, watch the edges of rural roads for eyes and movement. If a deer appears, brake firmly and stay in your lane. Swerving causes worse crashes." },
    { id:"lefty", title:"Oncoming car turning left", dur:10, follow:0, win:[4.6, 6.6],
      bg: street({extra:`<rect x="0" y="-190" width="340" height="80" fill="${ROAD}"/>`}), actors:[
        me([K(0, 205, 286, 0), K(4.6, 205, 10, 0), K(6.6, 205, -50, 0, 1), K(8, 205, -65, 0, 1), K(10, 205, -65, 0)]),
        {svg: carFx(OTHER, "left"), keys:[K(0, 135, -420, 180), K(3.6, 135, -175, 180), K(4.6, 140, -160, 160), K(6.4, 270, -130, 90, 1), K(10, 400, -130, 90)], fx:[[0,1],[6,1],[6.1,0],[10,0]]}],
      why:"An oncoming car slowing with its left signal on may turn across your path, even when you have a green light. Watch its wheels and be ready to brake." },
    { id:"bike", title:"Cyclist and a pothole", dur:10, follow:0, win:[4.2, 6.2],
      bg: street({sidewalk:true, extra:`<ellipse cx="252" cy="-110" rx="10" ry="7" fill="#2b2f36"/>`}), actors:[
        me([K(0, 205, 302, 0), K(4.2, 205, 50, 0), K(6.2, 205, -20, 0, 1), K(8, 200, -60, 0, 1), K(10, 200, -100, 0)]),
        {svg: bike, keys:[K(0, 252, 40, 0), K(4.2, 252, -60, 0), K(5.4, 232, -110, -12), K(6.4, 232, -150, 0), K(10, 248, -260, 0)]}],
      why:"A cyclist will steer around a pothole or debris, often without looking back. Give at least 3 feet, and slow down if you can't pass safely." }
  ];

  /* ---------- scenarios: tap the car that goes first, or choose an action ---------- */
  const pick = (id, inner) => `<g class="pick" data-a="pick" data-id="${id}" style="cursor:pointer">${inner}<circle r="24" fill="transparent"/></g>`;
  const P = (id, x, y, d, fill, lbl) => `<g transform="translate(${x} ${y})">${pick(id, car(0, 0, d, fill, lbl))}</g>`;
  const stopSign = (x, y) => `<polygon points="-4,-9 4,-9 9,-4 9,4 4,9 -4,9 -9,4 -9,-4" fill="#c8102e" stroke="#fff" stroke-width="1.2" transform="translate(${x} ${y})"/>`;
  const allStop = stopSign(220, 186) + stopSign(120, 74) + stopSign(226, 76) + stopSign(114, 184);
  const four = cross(340, 260, 170, 130, 40);
  const lbl = (x, y, s) => `<rect x="${x - 2}" y="${y - 11}" width="${s.length * 5.6 + 8}" height="15" rx="4" fill="#000a"/><text x="${x + 2}" y="${y}" font-size="9.5" fill="#fff" font-weight="700">${s}</text>`;
  const SCEN = [
    { q:"Four-way stop. You and car A stop at the same time. Tap the car that goes first.", mode:"tap", ans:"A",
      scene: () => svg(340, 260, four + allStop + P("Y", 190, 196, 0, ME, "YOU") + P("A", 244, 110, -90, OTHER, "A") + lbl(6, 254, "Both arrived together")),
      why:"When two cars arrive together, the car on the right goes first. A is on your right." },
    { q:"Four-way stop. Car B stopped first, then you, then car A. Tap the car that goes first.", mode:"tap", ans:"B",
      scene: () => svg(340, 260, four + allStop + P("Y", 190, 196, 0, ME, "YOU") + P("A", 244, 110, -90, OTHER, "A") + P("B", 96, 150, 90, OTHER, "B") + lbl(6, 20, "B stopped 1st, YOU 2nd, A 3rd")),
      why:"First to stop is first to go. B goes, then you, then A." },
    { q:"Four-way stop. You want to turn left. The oncoming car C arrived at the same time and is going straight. Tap who goes first.", mode:"tap", ans:"C",
      scene: () => svg(340, 260, four + allStop + P("Y", 190, 196, 0, ME, "YOU") + P("C", 150, 64, 180, OTHER, "C") + arrow("M190 176 Q190 120 110 112", "B", 2.5, "4 3") + arrow("M150 84 L150 220", "G", 2.5, "4 3")),
      why:"Turning left, you yield to oncoming traffic going straight or turning right." },
    { q:"No signs or signals. You and car D reach the intersection together. Tap who goes first.", mode:"tap", ans:"D",
      scene: () => svg(340, 260, four + P("Y", 190, 196, 0, ME, "YOU") + P("D", 244, 110, -90, OTHER, "D") + P("E", 96, 150, 90, OTHER, "E") + lbl(6, 20, "Uncontrolled intersection, all arrive together")),
      why:"At an uncontrolled intersection, yield to the vehicle on your right. D is on your right. (E must yield to you.)" },
    { q:"You're entering the roundabout. Tap the car that has the right of way.", mode:"tap", ans:"R",
      scene: () => svg(340, 260, `<rect width="340" height="260" fill="${GRASS}" opacity=".35"/><rect x="148" y="0" width="44" height="260" fill="${ROAD}"/><rect x="0" y="108" width="340" height="44" fill="${ROAD}"/><circle cx="170" cy="130" r="72" fill="${ROAD}"/><circle cx="170" cy="130" r="34" fill="${GRASS}"/><line x1="170" y1="200" x2="192" y2="200" stroke="#fff" stroke-width="3" stroke-dasharray="3 2"/>`
        + P("Y", 182, 222, 0, ME, "YOU") + P("R", 128, 172, 135, OTHER, "R") + P("W", 296, 119, -90, OTHER, "W")),
      why:"Traffic already in the roundabout (coming from your left) has the right of way. Yield, then enter." },
    { q:"A school bus is stopped on the other side of this two-lane road with red lights flashing and the stop arm out. What do you do?", mode:"choice",
      opts:["Slow down and pass carefully","Stop at least 20 feet away and wait","Keep going: it's on the other side"], ans:1,
      scene: () => svg(340, 200, `<rect width="340" height="200" fill="${GRASS}" opacity=".35"/><rect y="50" width="340" height="100" fill="${ROAD}"/><line x1="0" y1="100" x2="340" y2="100" stroke="${YEL}" stroke-width="2.5" stroke-dasharray="14 10"/><rect x="190" y="58" width="80" height="34" rx="5" fill="#f5b400"/><text x="230" y="79" font-size="9" fill="#111" text-anchor="middle" font-weight="700">SCHOOL BUS</text><circle cx="196" cy="64" r="4" fill="#e11"/><circle cx="196" cy="86" r="4" fill="#e11"/><circle cx="264" cy="64" r="4" fill="#e11"/><circle cx="264" cy="86" r="4" fill="#e11"/>`
        + car(70, 124, 90, ME, "YOU")),
      why:"On an undivided road, traffic in BOTH directions must stop at least 20 feet from a school bus with red lights flashing and the arm out." },
    { q:"Same school bus, but now you're on a divided highway with a grass median between you and the bus. What do you do?", mode:"choice",
      opts:["Stop at least 20 feet away","Continue carefully, watching for children","Speed up to pass quickly"], ans:1,
      scene: () => svg(340, 220, `<rect width="340" height="220" fill="${GRASS}" opacity=".35"/><rect y="20" width="340" height="70" fill="${ROAD}"/><rect y="90" width="340" height="40" fill="${GRASS}"/><rect y="130" width="340" height="70" fill="${ROAD}"/><line x1="0" y1="55" x2="340" y2="55" stroke="#fff" stroke-width="2" stroke-dasharray="14 10"/><line x1="0" y1="165" x2="340" y2="165" stroke="#fff" stroke-width="2" stroke-dasharray="14 10"/><rect x="190" y="38" width="80" height="34" rx="5" fill="#f5b400"/><text x="230" y="59" font-size="9" fill="#111" text-anchor="middle" font-weight="700">SCHOOL BUS</text>`
        + car(70, 182, 90, ME, "YOU")),
      why:"When a median or barrier separates you from the bus, you don't have to stop. Still slow down and watch for children." },
    { q:"An ambulance with lights and siren is coming up behind you. What do you do?", mode:"choice",
      opts:["Speed up to get out of its way","Stop right where you are","Pull to the right edge and stop until it passes"], ans:2,
      scene: () => svg(340, 200, `<rect width="340" height="200" fill="${GRASS}" opacity=".35"/><rect y="50" width="340" height="100" fill="${ROAD}"/><line x1="0" y1="100" x2="340" y2="100" stroke="${YEL}" stroke-width="2.5"/>`
        + car(200, 124, 90, ME, "YOU") + `<g transform="translate(90 124) rotate(90)"><rect x="-11" y="-20" width="22" height="40" rx="4" fill="#fff" stroke="#c0392b" stroke-width="2"/><rect x="-9" y="-6" width="18" height="4" fill="#c0392b"/><circle cx="-6" cy="-16" r="3" fill="#e11"/><circle cx="6" cy="-16" r="3" fill="#2e6bff"/></g>` + arrow("M222 132 Q250 142 280 144", "G", 2.5, "4 3")),
      why:"Pull to the right edge and stop. If you're in an intersection, clear it first. Never stop inside a roundabout: exit first." },
    { q:"The car in the lane beside you has stopped at a crosswalk. You can't see why. What do you do?", mode:"choice",
      opts:["Go around it: your lane is clear","Stop too. Someone may be crossing.","Honk to ask why it stopped"], ans:1,
      scene: () => svg(340, 230, `<rect width="340" height="230" fill="${ROAD}"/><line x1="170" y1="0" x2="170" y2="230" stroke="#fff" stroke-width="2.5" stroke-dasharray="14 12"/>${[0,1,2,3,4,5,6,7,8,9,10,11].map(i => `<rect x="${60 + i * 19}" y="60" width="10" height="34" fill="#fff"/>`).join("")}`
        + car(130, 130, 0, OTHER) + car(210, 180, 0, ME, "YOU") + `<g transform="translate(88 76)">${ped()}</g>`),
      why:"Never pass a vehicle stopped for a pedestrian. The person may be hidden by that car." },
    { q:"Red light. You want to turn right. A pedestrian is crossing the street you're turning into. What do you do?", mode:"choice",
      opts:["Turn right: right on red is legal","Stop fully, wait for the pedestrian to clear, then turn if safe","Honk and turn"], ans:1,
      scene: () => svg(340, 260, four + [0,1,2,3,4,5,6,7].map(i => `<rect x="214" y="${92 + i * 10}" width="18" height="5" fill="#fff"/>`).join("") + P("Y", 190, 196, 0, ME, "YOU") + `<g transform="translate(223 146)">${ped("#d35400")}</g>` + arrow("M196 178 Q200 150 260 150", "B", 2.5, "4 3") + `<g transform="translate(234 200)"><rect x="-8" y="-20" width="16" height="40" rx="4" fill="#1b2129"/><circle cy="-10" r="5" fill="#e11"/><circle cy="1" r="5" fill="#39424e"/><circle cy="12" r="5" fill="#39424e"/></g>`),
      why:"Right on red needs a full stop, and you must yield to pedestrians and traffic. Look right for people stepping off the curb, too." },
    { q:"Flashing yellow left arrow. Oncoming traffic is coming. What do you do?", mode:"choice",
      opts:["Turn now: you have the arrow","Wait for a safe gap, yield to oncoming traffic and pedestrians, then turn","Stop and wait for the green light"], ans:1,
      scene: () => svg(340, 260, four + P("Y", 186, 150, 0, ME, "YOU") + car(150, 40, 180, OTHER) + `<g transform="translate(270 40)"><rect x="-12" y="-30" width="24" height="60" rx="5" fill="#1b2129"/><path d="M6 0h-12m0 0l5-5m-5 5l5 5" stroke="#f5c518" stroke-width="3" fill="none"/><path d="M-18 -8l-5-4M18 -8l5-4M-18 8l-5 4M18 8l5 4" stroke="#f5c518" stroke-width="2"/></g>`),
      why:"Flashing yellow arrow means left turns are allowed, but you must yield first. Only a solid green arrow means oncoming traffic is stopped." },
    { q:"Railroad crossing lights are flashing but you can't see a train. What do you do?", mode:"choice",
      opts:["Cross quickly before it comes","Stop 10 to 50 feet from the nearest rail and wait","Drive around the gate"], ans:1,
      scene: () => svg(340, 200, `<rect width="340" height="200" fill="${GRASS}" opacity=".35"/><rect x="140" y="0" width="60" height="200" fill="${ROAD}"/><rect x="0" y="70" width="340" height="12" fill="#6b4f3a"/><line x1="0" y1="72" x2="340" y2="72" stroke="#999" stroke-width="2"/><line x1="0" y1="80" x2="340" y2="80" stroke="#999" stroke-width="2"/>
        <g transform="translate(218 100)"><line y1="-30" y2="20" stroke="#ddd" stroke-width="3"/><path d="M-12 -24l24 12M12 -24l-24 12" stroke="#fff" stroke-width="5"/><circle cx="-8" cy="-2" r="5" fill="#e11"/><circle cx="8" cy="-2" r="5" fill="#e11"/></g>` + car(170, 150, 0, ME, "YOU")),
      why:"Flashing lights mean a train is coming, even if you can't see it yet. Stop between 10 and 50 feet from the nearest rail. Never go around gates." },
    { q:"Two-lane roundabout. You want to turn LEFT (3rd exit). Tap the lane you should enter from.", mode:"tap", ans:"L",
      scene: () => svg(340, 230, `<rect width="340" height="230" fill="${ROAD}"/><line x1="170" y1="20" x2="170" y2="230" stroke="#fff" stroke-width="2.5" stroke-dasharray="12 10"/><line x1="90" y1="20" x2="250" y2="20" stroke="#fff" stroke-width="3" stroke-dasharray="4 3"/>`
        + `<g class="pick" data-a="pick" data-id="L" style="cursor:pointer"><rect x="92" y="30" width="76" height="196" fill="#ffffff10" stroke="#fff3"/><path d="M130 200V120l-10 12M130 120l10 12M130 150Q130 112 95 104M95 104l14 -2M95 104l9 10" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></g>
        <g class="pick" data-a="pick" data-id="R" style="cursor:pointer"><rect x="172" y="30" width="76" height="196" fill="#ffffff10" stroke="#fff3"/><path d="M210 200V120l-10 12M210 120l10 12M210 150Q210 112 245 104M245 104l-14 -2M245 104l-9 10" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></g>`),
      why:"Use the left lane to turn left or make a U-turn. Choose the lane before you enter, and don't change lanes inside." },
    { q:"A police car is stopped on the right shoulder with lights flashing. You're in the right lane of a 2-lane highway. What do you do?", mode:"choice",
      opts:["Keep your speed and lane","Move to the left lane if safe, or slow down a lot","Stop behind the police car"], ans:1,
      scene: () => svg(340, 200, `<rect width="340" height="200" fill="${GRASS}" opacity=".35"/><rect y="40" width="340" height="110" fill="${ROAD}"/><line x1="0" y1="95" x2="340" y2="95" stroke="#fff" stroke-width="2" stroke-dasharray="14 10"/><line x1="0" y1="150" x2="340" y2="150" stroke="#fff" stroke-width="2.5"/>`
        + car(70, 122, 90, ME, "YOU") + `<g transform="translate(260 166) rotate(90)"><rect x="-10" y="-18" width="20" height="36" rx="5" fill="#222" stroke="#fff"/><rect x="-8" y="-3" width="16" height="5" fill="#fff"/><circle cx="-5" cy="-1" r="3" fill="#e11"/><circle cx="5" cy="-1" r="3" fill="#2e6bff"/></g>` + arrow("M96 118 Q150 112 190 70", "G", 2.5, "4 3")),
      why:"Minnesota's Move Over law: move one lane away from stopped emergency vehicles, tow trucks, road crews and any stopped vehicle with flashing lights. If you can't, slow down." }
  ];

  return { mount, MANEUVERS, HAZARDS, SCEN };
})();
