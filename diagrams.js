/* Road Ready diagrams: hand-drawn SVG so they work offline and in dark mode. */
const DG = (() => {
  const ROAD = "#5b6573", LINE = "#fff", YEL = "#f5c518", ME = "#1f6fe0", OTHER = "#9aa6b6", GOOD = "#22a35a", BAD = "#d9473a", GRASS = "#7fae6a";
  const defs = `<defs>
    <marker id="aG" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${GOOD}"/></marker>
    <marker id="aR" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${BAD}"/></marker>
    <marker id="aW" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#fff"/></marker>
    <marker id="aB" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${ME}"/></marker></defs>`;
  const svg = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,Arial,sans-serif">${defs}${body}</svg>`;
  const t = (x, y, s, size = 11, opt = "") => `<text x="${x}" y="${y}" font-size="${size}" fill="currentColor" text-anchor="middle" ${opt}>${s}</text>`;
  const tw = (x, y, s, size = 10, fill = "#fff", opt = "") => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="middle" font-weight="700" ${opt}>${s}</text>`;
  /* car centered at x,y; deg 0 = facing up */
  const car = (x, y, deg = 0, fill = ME, lbl = "", s = 1) => `<g transform="translate(${x} ${y}) rotate(${deg}) scale(${s})">
    <rect x="-10" y="-18" width="20" height="36" rx="5" fill="${fill}" stroke="#0006" stroke-width="1"/>
    <rect x="-7.5" y="-11" width="15" height="7" rx="2" fill="#cfe3ff" opacity=".9"/><rect x="-7.5" y="9" width="15" height="5" rx="2" fill="#cfe3ff" opacity=".7"/>
    ${lbl ? `<text x="0" y="4" font-size="7.5" fill="#fff" text-anchor="middle" font-weight="800" transform="rotate(${-deg})">${lbl}</text>` : ""}</g>`;
  const arrow = (d, c = "G", w = 3, dash = "") => `<path d="${d}" fill="none" stroke="${{G:GOOD,R:BAD,W:"#fff",B:ME}[c]}" stroke-width="${w}" ${dash ? `stroke-dasharray="${dash}"` : ""} marker-end="url(#a${c})" stroke-linecap="round"/>`;
  const num = (x, y, n, fill = ME) => `<circle cx="${x}" cy="${y}" r="9" fill="${fill}"/>${tw(x, y + 3.5, n, 11)}`;
  /* intersection: 4 arms, 2 lanes each (one each way), center x,y, half road width hw */
  const cross = (W, H, cx, cy, hw = 40) => `<rect width="${W}" height="${H}" fill="${GRASS}" opacity=".35"/>
    <rect x="0" y="${cy - hw}" width="${W}" height="${hw * 2}" fill="${ROAD}"/><rect x="${cx - hw}" y="0" width="${hw * 2}" height="${H}" fill="${ROAD}"/>
    <line x1="0" y1="${cy}" x2="${cx - hw}" y2="${cy}" stroke="${YEL}" stroke-width="2.5"/><line x1="${cx + hw}" y1="${cy}" x2="${W}" y2="${cy}" stroke="${YEL}" stroke-width="2.5"/>
    <line x1="${cx}" y1="0" x2="${cx}" y2="${cy - hw}" stroke="${YEL}" stroke-width="2.5"/><line x1="${cx}" y1="${cy + hw}" x2="${cx}" y2="${H}" stroke="${YEL}" stroke-width="2.5"/>`;

  const D = {};

  D.dash = () => svg(340, 250, `
    <rect x="6" y="6" width="328" height="150" rx="16" fill="#2c3440"/>
    <circle cx="110" cy="92" r="52" fill="none" stroke="#9aa6b6" stroke-width="10"/><circle cx="110" cy="92" r="16" fill="#3d4756"/>${tw(110, 96, "HORN", 8)}
    <line x1="94" y1="92" x2="62" y2="92" stroke="#9aa6b6" stroke-width="6"/><line x1="126" y1="92" x2="158" y2="92" stroke="#9aa6b6" stroke-width="6"/>
    <rect x="30" y="58" width="36" height="8" rx="4" fill="#cfd6df" transform="rotate(-12 48 62)"/><rect x="156" y="58" width="36" height="8" rx="4" fill="#cfd6df" transform="rotate(12 174 62)"/>
    <rect x="80" y="18" width="60" height="22" rx="6" fill="#1b2129"/>${tw(95, 33, "⛽", 10)}<rect x="104" y="26" width="30" height="5" rx="2" fill="#4cc883"/>
    <rect x="222" y="26" width="90" height="40" rx="8" fill="#3d4756"/><polygon points="250,52 258,36 266,52" fill="none" stroke="#e74c3c" stroke-width="3"/>${tw(290, 50, "❄ ≋", 12)}
    <rect x="236" y="82" width="62" height="62" rx="10" fill="#3d4756"/>${tw(267, 100, "P", 11)}${tw(267, 113, "R", 11)}${tw(267, 126, "N", 11)}${tw(267, 139, "D", 11, "#4cc883")}
    <rect x="128" y="196" width="24" height="40" rx="5" fill="#9aa6b6"/><rect x="88" y="200" width="34" height="30" rx="5" fill="#9aa6b6"/><rect x="40" y="200" width="22" height="26" rx="5" fill="#6b7686"/>
    ${t(140, 248, "gas", 10)}${t(105, 244, "brake", 10)}${t(51, 240, "parking brake*", 9)}
    <g font-size="9.5" fill="currentColor">
      <text x="10" y="170">◀ left stalk: turn signals, headlights, high beam</text>
      <text x="10" y="183">right stalk ▶: wipers and washer</text>
      <text x="222" y="20" font-size="9" fill="#fff">hazards · defrost/fan</text>
      <text x="300" y="112" font-size="9" fill="#fff" text-anchor="end"> </text>
    </g>${t(268, 178, "gear selector", 10)}${t(110, 12, " ", 9)}${tw(110, 50, "fuel", 8)}
    <text x="200" y="220" font-size="8.5" fill="currentColor">*some cars: a button</text><text x="200" y="232" font-size="8.5" fill="currentColor">or lever instead</text>`);

  D.mirrors = () => svg(340, 230, `
    <rect width="340" height="230" fill="${ROAD}"/>
    <line x1="113" y1="0" x2="113" y2="230" stroke="${LINE}" stroke-width="2.5" stroke-dasharray="14 12"/><line x1="227" y1="0" x2="227" y2="230" stroke="${LINE}" stroke-width="2.5" stroke-dasharray="14 12"/>
    <polygon points="160,95 60,230 110,230" fill="#6ea8ff" opacity=".35"/><polygon points="180,95 280,230 230,230" fill="#6ea8ff" opacity=".35"/>
    <polygon points="170,110 145,230 195,230" fill="#6ea8ff" opacity=".35"/>
    <rect x="70" y="82" width="40" height="70" rx="8" fill="${BAD}" opacity=".55"/><rect x="230" y="82" width="40" height="70" rx="8" fill="${BAD}" opacity=".55"/>
    ${car(170, 100, 0, ME, "YOU", 1.3)}${car(90, 118, 0, OTHER)}
    ${tw(90, 76, "BLIND SPOT", 9)}${tw(250, 76, "BLIND SPOT", 9)}${tw(72, 222, "left mirror", 9)}${tw(270, 222, "right mirror", 9)}${tw(170, 222, "inside mirror", 9)}
    <rect x="8" y="8" width="324" height="40" rx="8" fill="#0009"/>${tw(170, 24, "Mirrors (blue) can't see the red zones.", 11)}${tw(170, 40, "Turn your head to check them before every lane change.", 10)}`);

  D.handsfeet = () => svg(340, 170, `
    <circle cx="85" cy="85" r="60" fill="none" stroke="currentColor" stroke-width="9" opacity=".75"/><circle cx="85" cy="85" r="14" fill="currentColor" opacity=".4"/>
    ${t(85, 35, "12", 10)}${t(85, 142, "6", 10)}
    <circle cx="25" cy="85" r="11" fill="${GOOD}"/><circle cx="145" cy="85" r="11" fill="${GOOD}"/>${tw(25, 89, "9", 10)}${tw(145, 89, "3", 10)}
    <circle cx="45" cy="43" r="8" fill="none" stroke="${BAD}" stroke-width="2.5"/><circle cx="125" cy="43" r="8" fill="none" stroke="${BAD}" stroke-width="2.5"/>
    ${t(85, 165, "Hands at 9 and 3 (not 10 and 2)", 11, 'font-weight="700"')}
    <rect x="200" y="40" width="44" height="40" rx="6" fill="#9aa6b6"/><rect x="262" y="30" width="26" height="56" rx="6" fill="#9aa6b6"/>${tw(222, 64, "BRAKE", 9)}${tw(275, 62, "GAS", 9)}
    <path d="M250 150 Q252 110 236 78" fill="none" stroke="${ME}" stroke-width="12" stroke-linecap="round"/><circle cx="250" cy="150" r="9" fill="${ME}"/>
    ${arrow("M232 100 Q252 92 270 100", "G", 2.5)}${t(256, 128, "heel stays down,", 9.5)}${t(256, 140, "pivot the toes", 9.5)}
    ${t(256, 165, "Right foot only, for both pedals", 11, 'font-weight="700"')}`);

  D.stopline = () => { const panel = (ox, title, kind) => `<g transform="translate(${ox} 0)">
      <rect x="0" y="20" width="106" height="170" fill="${GRASS}" opacity=".35"/><rect x="0" y="20" width="106" height="44" fill="${ROAD}"/><rect x="31" y="20" width="44" height="170" fill="${ROAD}"/>
      <line x1="53" y1="64" x2="53" y2="190" stroke="${YEL}" stroke-width="2"/>
      ${kind === "line" ? `<rect x="53" y="94" width="22" height="5" fill="#fff"/>` : ""}
      ${kind === "cross" ? [0,1,2,3].map(i => `<rect x="${55 + i*5}" y="70" width="3" height="16" fill="#fff"/>`).join("") : ""}
      ${car(64, kind === "line" ? 120 : kind === "cross" ? 108 : 87, 0, ME, "", .85)}
      <octagon/>${`<polygon points="80,96 86,96 90,100 90,106 86,110 80,110 76,106 76,100" fill="#c8102e" transform="translate(4 ${kind === "line" ? 0 : -10})"/>`}
      ${t(53, 14, title, 10.5, 'font-weight="700"')}</g>`;
    return svg(340, 225, panel(2, "1. Stop line", "line") + panel(117, "2. Else: crosswalk", "cross") + panel(232, "3. Else: the corner", "none") +
      t(170, 210, "Stop behind the first one that exists, then creep up to look.", 10.5)); };

  D.fourway = () => svg(340, 240, `${cross(340, 240, 170, 120, 34)}
    <rect x="186" y="156" width="18" height="4" fill="#fff"/><rect x="136" y="80" width="18" height="4" fill="#fff"/><rect x="206" y="86" width="4" height="18" fill="#fff"/><rect x="130" y="136" width="4" height="18" fill="#fff"/>
    ${car(187, 180, 0, ME, "YOU")}${car(232, 103, -90, OTHER, "B")}
    ${arrow("M187 160 L187 60", "B", 2.5, "5 4")}${arrow("M212 103 L110 103", "G", 3)}
    <rect x="6" y="6" width="150" height="50" rx="8" fill="#0009"/>${tw(81, 24, "Arrive together?", 10.5)}${tw(81, 40, "Car on your RIGHT goes", 10)}${tw(81, 52, "first. B goes, then you.", 10)}
    <rect x="200" y="196" width="134" height="38" rx="8" fill="#0009"/>${tw(267, 212, "Otherwise: first to stop", 10)}${tw(267, 226, "goes first.", 10)}`);

  D.turnpaths = () => svg(340, 250, `${cross(340, 250, 170, 125, 44)}
    <line x1="0" y1="103" x2="126" y2="103" stroke="#fff" stroke-width="2" stroke-dasharray="10 8"/><line x1="214" y1="103" x2="340" y2="103" stroke="#fff" stroke-width="2" stroke-dasharray="10 8"/>
    <line x1="0" y1="147" x2="126" y2="147" stroke="#fff" stroke-width="2" stroke-dasharray="10 8"/><line x1="214" y1="147" x2="340" y2="147" stroke="#fff" stroke-width="2" stroke-dasharray="10 8"/>
    <line x1="192" y1="169" x2="192" y2="250" stroke="#fff" stroke-width="2" stroke-dasharray="10 8"/><line x1="148" y1="0" x2="148" y2="81" stroke="#fff" stroke-width="2" stroke-dasharray="10 8"/>
    ${car(203, 210, 0, ME, "R")}${arrow("M203 190 Q203 160 240 158 L300 158", "G", 3)}
    ${car(181, 210, 0, ME, "L")}${arrow("M181 190 L181 150 Q181 114 140 114 L50 114", "G", 3)}
    ${arrow("M203 190 Q206 126 290 136", "R", 2.5, "5 4")}
    <rect x="6" y="6" width="134" height="68" rx="8" fill="#0009"/>${tw(73, 22, "R: hug the curb,", 10)}${tw(73, 35, "end in the right lane.", 10)}${tw(73, 52, "L: end in the lane", 10)}${tw(73, 65, "next to the center line.", 10)}
    <rect x="222" y="190" width="112" height="54" rx="8" fill="#0009"/>${tw(278, 206, "Red dashed: too", 10, "#ffb4ab")}${tw(278, 219, "wide, wrong lane.", 10, "#ffb4ab")}${tw(278, 236, "Wait: wheels straight", 8.5)}`);
  /* note: the L car waits in the left part of its lane before turning */

  D.lights = () => { const head = (x, on, extra = "") => `<rect x="${x}" y="16" width="44" height="118" rx="10" fill="#1b2129"/>
      ${["#c8102e", "#f5c518", "#22a35a"].map((c, i) => `<circle cx="${x + 22}" cy="${38 + i*37}" r="14" fill="${i === on ? c : "#39424e"}"/>`).join("")}${extra}`;
    const arrowL = (x, y, c) => `<path d="M${x+8} ${y} h16 M${x+8} ${y} l7 -7 M${x+8} ${y} l7 7" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    return svg(340, 200, head(8, 0) + head(64, 1) + head(120, 2) +
      `<rect x="176" y="16" width="44" height="118" rx="10" fill="#1b2129"/><circle cx="198" cy="38" r="14" fill="#39424e"/><circle cx="198" cy="75" r="14" fill="#39424e"/><circle cx="198" cy="112" r="14" fill="#39424e"/>${arrowL(182, 112, "#22a35a")}
       <rect x="232" y="16" width="44" height="118" rx="10" fill="#1b2129"/><circle cx="254" cy="38" r="14" fill="#39424e"/><circle cx="254" cy="75" r="14" fill="#39424e"/><circle cx="254" cy="112" r="14" fill="#39424e"/>${arrowL(238, 75, "#f5c518")}
       <path d="M228 60l-6-6M282 60l6-6M228 90l-6 6M282 90l6 6" stroke="#f5c518" stroke-width="2"/>
       <rect x="288" y="16" width="44" height="118" rx="10" fill="#1b2129"/><circle cx="310" cy="38" r="14" fill="#c8102e"/><path d="M290 30l-4-4M330 30l4-4M290 46l-4 4M330 46l4 4" stroke="#c8102e" stroke-width="2"/><circle cx="310" cy="75" r="14" fill="#39424e"/><circle cx="310" cy="112" r="14" fill="#39424e"/>` +
      `<g font-size="8.5" fill="currentColor" text-anchor="middle"><text x="30" y="150">Stop.</text><text x="30" y="161">Right on red</text><text x="30" y="172">after stop OK</text><text x="86" y="150">Stop if</text><text x="86" y="161">you safely</text><text x="86" y="172">can</text><text x="142" y="150">Go. Lefts</text><text x="142" y="161">yield to</text><text x="142" y="172">oncoming</text><text x="198" y="150">Protected</text><text x="198" y="161">left: go</text><text x="254" y="150">Left after</text><text x="254" y="161">yielding</text><text x="310" y="150">Flashing red</text><text x="310" y="161">= stop sign</text></g>` +
      t(170, 194, "Dark signal (power out) = four-way stop.", 10.5, 'font-weight="700"')); };

  D.handsig = () => { const p = (ox, title, arm) => `<g transform="translate(${ox} 0)"><rect x="10" y="60" width="80" height="70" rx="8" fill="#9aa6b6"/><rect x="18" y="68" width="64" height="30" rx="4" fill="#cfe3ff"/>
      <circle cx="36" cy="84" r="9" fill="#c69c6d"/>${arm}${t(50, 152, title, 11, 'font-weight="700"')}</g>`;
    return svg(340, 170, p(0, "Left turn", `<path d="M30 92 L-2 92" stroke="#c69c6d" stroke-width="7" stroke-linecap="round"/>`)
      + p(115, "Right turn", `<path d="M30 92 L8 92 L8 60" stroke="#c69c6d" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`)
      + p(230, "Stop or slow", `<path d="M30 92 L8 92 L8 124" stroke="#c69c6d" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`)
      + t(170, 24, "Hand signals (left arm out the driver's window)", 11, 'font-weight="700"') + t(170, 40, "Use them if your signal lights stop working.", 10)); };

  D.follow3 = () => svg(340, 136, `<rect y="40" width="340" height="60" fill="${ROAD}"/><line x1="0" y1="70" x2="340" y2="70" stroke="${LINE}" stroke-width="2" stroke-dasharray="14 12"/>
    <rect x="236" y="12" width="4" height="30" fill="#ccc"/><rect x="226" y="8" width="24" height="14" rx="2" fill="${GOOD}"/>
    ${car(255, 85, 90, OTHER)}${car(70, 85, 90, ME, "YOU")}
    ${tw(120, 30, "1 …", 13, ME)}${tw(165, 30, "2 …", 13, ME)}${tw(210, 30, "3", 13, ME)}
    ${t(170, 116, "Car ahead passes a sign: count. Reach the sign", 10)}${t(170, 128, "before you finish \"3\"? Back off.", 10)}`);

  D.markings = () => { const dash = (x, c) => `<line x1="${x}" y1="0" x2="${x}" y2="80" stroke="${c}" stroke-width="3" stroke-dasharray="12 10"/>`;
    const sol = (x, c) => `<line x1="${x}" y1="0" x2="${x}" y2="80" stroke="${c}" stroke-width="3"/>`;
    const cell = (i, a, b, lines) => { const ox = (i % 3) * 113, oy = 26 + Math.floor(i / 3) * 96;
      return `<g transform="translate(${ox + 4} ${oy})"><rect width="40" height="80" fill="${ROAD}"/>${lines}
        <text x="46" y="30" font-size="9.5" fill="currentColor" font-weight="700">${a}</text><text x="46" y="44" font-size="9" fill="currentColor">${b[0]}</text><text x="46" y="56" font-size="9" fill="currentColor">${b[1] || ""}</text></g>`; };
    return svg(340, 220, cell(0, "Yellow dashed", ["pass when", "clear"], dash(20, YEL))
      + cell(1, "Solid + dashed", ["pass only from", "the dashed side"], sol(17, YEL) + dash(23, YEL))
      + cell(2, "Double yellow", ["no passing", "either side"], sol(17, YEL) + sol(23, YEL))
      + cell(3, "White dashed", ["same direction,", "lane change OK"], dash(20, LINE))
      + cell(4, "Solid white", ["stay in", "your lane"], sol(20, LINE))
      + cell(5, "Center lane", ["for left turns", "both ways"], sol(5, YEL) + dash(10, YEL) + dash(30, YEL) + sol(35, YEL) + `<path d="M20 12v18l-5-5M20 30l5-5" stroke="#fff" stroke-width="2" fill="none"/><path d="M20 68v-18l-5 5M20 50l5 5" stroke="#fff" stroke-width="2" fill="none"/>`)
      + t(170, 14, "Yellow: opposite directions. White: same direction.", 10.5, 'font-weight="700"')); };

  D.lanechange = () => svg(340, 220, `<rect width="340" height="220" fill="${ROAD}"/>
    <line x1="170" y1="0" x2="170" y2="220" stroke="${LINE}" stroke-width="2.5" stroke-dasharray="14 12"/>
    <rect x="102" y="112" width="58" height="60" rx="8" fill="${BAD}" opacity=".5"/>
    ${car(220, 150, 0, ME, "YOU", 1.2)}${arrow("M220 122 Q220 80 135 40", "G", 3)}${car(135, 25, -10, ME, "", .9)}
    ${num(270, 120, "1")}<text x="284" y="124" font-size="10" fill="#fff">mirrors</text>
    ${num(270, 146, "2")}<text x="284" y="150" font-size="10" fill="#fff">signal</text>
    ${num(270, 172, "3", BAD)}<text x="284" y="176" font-size="10" fill="#fff">head check</text>
    ${num(270, 198, "4", GOOD)}<text x="284" y="202" font-size="10" fill="#fff">move</text>
    ${tw(131, 146, "blind", 9)}${tw(131, 158, "spot", 9)}${arrow("M205 140 L168 140", "W", 2, "3 3")}
    <rect x="6" y="182" width="150" height="30" rx="8" fill="#0009"/>${tw(81, 201, "Then cancel the signal.", 10)}`);

  D.merge = () => svg(340, 172, `<rect width="340" height="172" fill="${GRASS}" opacity=".35"/><rect y="20" width="340" height="80" fill="${ROAD}"/>
    <line x1="0" y1="60" x2="340" y2="60" stroke="${LINE}" stroke-width="2.5" stroke-dasharray="14 12"/>
    <path d="M0 140 L150 112 L260 100 L340 100 L340 112 L150 132 L0 150z" fill="${ROAD}"/>
    <line x1="140" y1="100" x2="260" y2="100" stroke="${LINE}" stroke-width="2" stroke-dasharray="6 6"/>
    ${car(60, 80, 90, OTHER)}${car(290, 80, 90, OTHER)}${car(110, 122, 75, ME, "YOU")}
    ${arrow("M145 124 L210 110 L240 88", "G", 3)}<rect x="180" y="66" width="70" height="26" rx="6" fill="none" stroke="${GOOD}" stroke-width="2" stroke-dasharray="4 3"/>${tw(215, 84, "gap", 10, GOOD)}
    ${t(170, 13, "Speed up on the ramp to match traffic,", 10.5, 'font-weight="700"')}${t(170, 162, "then signal, check, and slide into a gap.", 10.5, 'font-weight="700"')}`);

  D.zipper = () => svg(340, 150, `<rect width="340" height="150" fill="${GRASS}" opacity=".3"/><path d="M0 30 H200 L250 55 H340 V105 H0z" fill="${ROAD}"/>
    <line x1="0" y1="68" x2="200" y2="68" stroke="${LINE}" stroke-width="2.5" stroke-dasharray="14 12"/>
    <rect x="200" y="30" width="10" height="10" fill="#f58220"/><rect x="220" y="38" width="10" height="10" fill="#f58220"/>
    ${car(60, 49, 90, OTHER, "")}${car(140, 49, 90, ME, "2")}${car(100, 87, 90, OTHER, "")}${car(185, 87, 90, OTHER, "1")}${car(285, 80, 90, OTHER, "")}
    ${arrow("M162 49 Q205 50 236 76", "G", 2.5, "4 3")}
    ${t(170, 125, "Heavy traffic: use both lanes to the end, then take turns: 1, 2, 1, 2.", 10.5, 'font-weight="700"')}${t(170, 140, "Light, fast traffic: merge early when it's safe.", 10)}`);

  D.pp = () => { const fr = (ox, oy, n, title, mine, path = "") => `<g transform="translate(${ox} ${oy})">
      <rect width="164" height="104" rx="8" fill="${ROAD}"/><rect y="84" width="164" height="20" fill="#9aa6b6"/>
      ${car(30, 66, 90, OTHER, "", .9)}${car(132, 66, 90, OTHER, "", .9)}${path}${mine}${num(14, 14, n)}
      <text x="88" y="18" font-size="9.5" fill="#fff" text-anchor="middle" font-weight="700">${title}</text></g>`;
    return svg(340, 236,
      fr(4, 4, "1", "Line up 2-3 ft beside, signal", car(132, 38, 90, ME, "", .9))
      + fr(172, 4, "2", "Back, wheel full right", car(104, 52, 45, ME, "", .9), arrow("M134 40 Q122 40 116 46", "W", 2, "3 3"))
      + fr(4, 120, "3", "Front clears: wheel full left", car(84, 64, 70, ME, "", .9), arrow("M96 56 Q82 64 64 66", "W", 2, "3 3"))
      + fr(172, 120, "4", "Straighten, center, ≤12 in", car(81, 66, 90, GOOD, "", .9))); };

  D.hill = () => { const p = (ox, title, sub, turn, curb) => `<g transform="translate(${ox} 0)">
      <rect x="6" y="18" width="98" height="104" rx="6" fill="${ROAD}"/>${curb ? `<rect x="96" y="18" width="8" height="104" fill="#9aa6b6"/>` : `<rect x="96" y="18" width="8" height="104" fill="${GRASS}"/>`}
      <g transform="translate(70 70)"><rect x="-18" y="-34" width="36" height="68" rx="8" fill="${ME}"/>
      <rect x="-21" y="-30" width="7" height="16" rx="2" fill="#111" transform="rotate(${turn} -17 -22)"/><rect x="14" y="-30" width="7" height="16" rx="2" fill="#111" transform="rotate(${turn} 17 -22)"/>
      <rect x="-21" y="14" width="7" height="16" rx="2" fill="#111"/><rect x="14" y="14" width="7" height="16" rx="2" fill="#111"/>${tw(0, 3, "▲", 10)}</g>
      ${t(55, 12, title, 10.5, 'font-weight="700"')}${t(55, 138, sub, 10)}</g>`;
    return svg(340, 170, p(2, "Downhill", "wheels → curb", 28, true) + p(116, "Uphill + curb", "wheels ← away", -28, true) + p(230, "Uphill, no curb", "wheels → edge", 28, false)
      + t(170, 160, "Top view, car's front at top. Then: parking brake + Park.", 10)); };

  D.threept = () => svg(340, 176, `<rect width="340" height="176" fill="#9aa6b6"/><rect y="20" width="340" height="120" fill="${ROAD}"/>
    <line x1="0" y1="80" x2="340" y2="80" stroke="${YEL}" stroke-width="2" stroke-dasharray="12 10"/>
    ${car(80, 116, 90, ME, "1", .9)}${arrow("M100 114 Q160 110 170 50", "G", 2.5)}${car(176, 40, -30, ME, "2", .9)}
    ${arrow("M188 56 Q200 92 220 100", "R", 2.5, "4 3")}${car(232, 108, -75, ME, "3", .9)}${arrow("M214 102 Q180 60 110 56", "G", 2.5)}
    <text x="170" y="156" font-size="10" fill="#1b2129" text-anchor="middle">1 Forward, wheel full left · 2 Reverse, wheel full right</text>
    <text x="170" y="170" font-size="10" fill="#1b2129" text-anchor="middle">3 Forward, wheel left, into your new lane</text>`);

  D.angle = () => svg(340, 160, `<rect width="340" height="160" fill="${ROAD}"/>
    ${[0,1,2,3,4].map(i => `<line x1="${60 + i*55}" y1="10" x2="${40 + i*55}" y2="70" stroke="#fff" stroke-width="2.5"/>`).join("")}
    ${car(78, 38, 20, OTHER)}${car(188, 38, 20, OTHER)}
    ${car(70, 125, 90, ME, "YOU")}${arrow("M92 122 Q140 118 142 50", "G", 3)}
    ${tw(170, 152, "Start turning when your mirror reaches the first line", 9)}
    ${tw(280, 104, "5-8 ft from", 9)}${tw(280, 116, "parked cars", 9)}`);

  D.round1 = () => svg(340, 260, `<rect width="340" height="260" fill="${GRASS}" opacity=".35"/>
    <rect x="148" y="0" width="44" height="260" fill="${ROAD}"/><rect x="0" y="108" width="340" height="44" fill="${ROAD}"/>
    <circle cx="170" cy="130" r="72" fill="${ROAD}"/><circle cx="170" cy="130" r="34" fill="${GRASS}"/>
    <path d="M170 74 A56 56 0 0 0 114 130" fill="none" stroke="#fff" stroke-width="2.5" marker-end="url(#aW)"/><path d="M226 130 A56 56 0 0 0 170 74" fill="none" stroke="#fff" stroke-width="2.5" marker-end="url(#aW)"/>
    <path d="M114 130 A56 56 0 0 0 170 186" fill="none" stroke="#fff" stroke-width="2.5" marker-end="url(#aW)"/><path d="M170 186 A56 56 0 0 0 226 130" fill="none" stroke="#fff" stroke-width="2.5" marker-end="url(#aW)"/>
    <line x1="172" y1="203" x2="192" y2="203" stroke="#fff" stroke-width="3" stroke-dasharray="3 2"/>
    ${[0,1,2,3].map(i => `<rect x="${172 + i*5}" y="214" width="3" height="12" fill="#fff"/>`).join("")}
    ${car(182, 236, 0, ME, "YOU", .9)}${car(128, 168, 135, OTHER, "", .9)}
    ${arrow("M182 220 Q188 186 212 168 Q236 150 262 142 L300 142", "G", 2.5, "5 4")}
    <rect x="6" y="6" width="120" height="66" rx="8" fill="#0009"/>${tw(66, 22, "1. Slow down", 10)}${tw(66, 36, "2. Yield to walkers", 10)}${tw(66, 50, "3. Yield to the LEFT", 10)}${tw(66, 64, "4. Signal right to exit", 10)}
    <rect x="232" y="200" width="102" height="54" rx="8" fill="#0009"/>${tw(283, 216, "Counter-", 10)}${tw(283, 230, "clockwise. Don't", 10)}${tw(283, 244, "stop inside.", 10)}`);

  D.round2 = () => svg(340, 200, `<rect width="340" height="200" fill="${ROAD}"/>
    <line x1="170" y1="20" x2="170" y2="200" stroke="${LINE}" stroke-width="2.5" stroke-dasharray="12 10"/>
    <g transform="translate(0 14)"><path d="M128 190 V120 M128 120 l-10 12 M128 120 l10 12" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M128 150 Q128 110 92 100 M92 100 l14 -2 M92 100 l9 10" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M212 190 V120 M212 120 l-10 12 M212 120 l10 12" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M212 150 Q212 110 248 100 M248 100 l-14 -2 M248 100 l-9 10" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></g>
    <rect x="6" y="6" width="150" height="54" rx="8" fill="#0009"/>${tw(81, 24, "LEFT lane:", 10.5)}${tw(81, 38, "left, U-turn, or straight", 10)}
    <rect x="184" y="6" width="150" height="54" rx="8" fill="#0009"/>${tw(259, 24, "RIGHT lane:", 10.5)}${tw(259, 38, "right or straight", 10)}
    ${tw(170, 82, "Pick your lane from signs and arrows BEFORE entering.", 10)}${tw(170, 96, "No lane changes inside.", 10)}`);

  D.bus = () => svg(340, 210, `<rect width="340" height="210" fill="${GRASS}" opacity=".35"/><rect y="50" width="340" height="100" fill="${ROAD}"/>
    <line x1="0" y1="100" x2="340" y2="100" stroke="${YEL}" stroke-width="2.5"/>
    <rect x="140" y="106" width="80" height="34" rx="5" fill="#f5b400"/>${tw(180, 128, "SCHOOL BUS", 9, "#111")}
    <circle cx="146" cy="112" r="4" fill="#e11"/><circle cx="146" cy="134" r="4" fill="#e11"/><circle cx="214" cy="112" r="4" fill="#e11"/><circle cx="214" cy="134" r="4" fill="#e11"/>
    <polygon points="136,96 128,96 124,92 124,86 128,82 136,82 140,86 140,92" fill="#c8102e" transform="translate(4 52)"/>
    ${car(60, 124, 90, ME, "YOU")}${car(232+56, 76, -90, OTHER)}
    <path d="M84 156v8M84 160H138M138 156v8" stroke="currentColor" stroke-width="1.5"/>${t(110, 174, "20+ ft", 10, 'font-weight="700"')}
    <path d="M222 40v8M222 44H272M272 40v8" stroke="currentColor" stroke-width="1.5"/>${t(247, 38, "20+ ft", 10, 'font-weight="700"')}
    ${t(170, 18, "Red lights + stop arm: BOTH directions stop.", 11, 'font-weight="700"')}
    ${t(170, 196, "Exception: other side of a median or barrier. Yellow lights: get ready to stop.", 9.5)}`);

  D.skid = () => svg(340, 170, `<rect width="340" height="170" fill="#dfe8f2"/><path d="M0 40 H340 V130 H0z" fill="#b9c6d3"/>
    <line x1="0" y1="85" x2="340" y2="85" stroke="#fff" stroke-width="2.5" stroke-dasharray="14 12"/>
    <g opacity=".35">${car(70, 105, 90, ME)}</g>${car(150, 100, 120, ME, "", 1.1)}
    ${arrow("M80 118 Q120 125 140 115", "R", 2, "3 3")}${arrow("M168 104 L300 104", "G", 3)}
    <circle cx="300" cy="104" r="6" fill="none" stroke="${GOOD}" stroke-width="2"/>
    <text x="10" y="16" font-size="11" fill="#1b2129" font-weight="700">Skidding? Feet off the gas.</text><text x="10" y="31" font-size="11" fill="#1b2129" font-weight="700">Look and steer where you WANT to go.</text>
    <text x="10" y="156" font-size="10" fill="#1b2129">With ABS: brake firmly and hold. The buzzing pedal is normal.</text>`);

  D.supervisor = () => svg(340, 150, `<rect x="40" y="10" width="260" height="120" rx="30" fill="#9aa6b6" opacity=".35"/>
    <rect x="70" y="30" width="80" height="70" rx="12" fill="${ME}"/><rect x="190" y="30" width="80" height="70" rx="12" fill="${GOOD}"/>
    ${tw(110, 62, "YOU", 12)}${tw(110, 78, "permit", 9.5)}${tw(230, 62, "SUPERVISOR", 10)}${tw(230, 78, "licensed, 18+", 9.5)}
    ${t(170, 145, "Front seats only. Everyone belted. No phone use at all.", 10.5, 'font-weight="700"')}`);


  D.gearletters = () => svg(340, 220, `
    <rect x="10" y="10" width="150" height="200" rx="16" fill="#2c3440"/>
    <rect x="66" y="30" width="38" height="150" rx="19" fill="#1b2129"/>
    ${["P","R","N","D","L"].map((g, i) => `<text x="122" y="${52 + i * 30}" font-size="16" font-weight="800" fill="${g === "D" ? "#4cc883" : "#fff"}">${g}</text>`).join("")}
    <rect x="70" y="${30 + 3 * 30 + 4}" width="30" height="22" rx="6" fill="#9aa6b6"/><rect x="78" y="${30 + 3 * 30 - 30}" width="14" height="44" rx="7" fill="#9aa6b6"/><circle cx="85" cy="${30 + 3 * 30 - 34}" r="14" fill="#cfd6df"/><rect x="80" y="${30 + 3 * 30 - 42}" width="10" height="6" rx="2" fill="#6b7686"/>
    ${tw(85, 198, "button on knob", 8.5)}
    <rect x="180" y="40" width="150" height="80" rx="14" fill="#1b2129"/>
    ${["P","R","N","D"].map((g, i) => `<text x="${206 + i * 30}" y="90" font-size="20" font-weight="800" text-anchor="middle" fill="${g === "D" ? "#4cc883" : "#5b6573"}">${g}</text>`).join("")}
    <rect x="${196 + 3 * 30}" y="66" width="20" height="32" rx="4" fill="none" stroke="#4cc883" stroke-width="2"/>
    ${tw(255, 60, "DASHBOARD SHOWS THE GEAR", 8.5)}
    ${t(255, 145, "Always confirm the letter on", 10.5, 'font-weight="700"')}${t(255, 160, "the dashboard before the gas.", 10.5, 'font-weight="700"')}
    ${t(255, 186, "P park · R reverse · N neutral", 10)}${t(255, 200, "D drive · L low gear", 10)}`);

  D.shifters = () => { const box = (x, y, title, inner) => `<g transform="translate(${x} ${y})"><rect width="160" height="112" rx="12" fill="#2c3440"/>${inner}<text x="80" y="104" font-size="10.5" fill="#fff" text-anchor="middle" font-weight="700">${title}</text></g>`;
    return svg(340, 240,
      box(6, 6, "Console lever", `<rect x="62" y="12" width="36" height="70" rx="18" fill="#1b2129"/><circle cx="80" cy="40" r="11" fill="#cfd6df"/>${["P","R","N","D"].map((g, i) => `<text x="110" y="${24 + i * 16}" font-size="10" fill="#fff" font-weight="700">${g}</text>`).join("")}`)
      + box(174, 6, "Column lever", `<circle cx="50" cy="50" r="34" fill="none" stroke="#9aa6b6" stroke-width="7"/><rect x="82" y="38" width="56" height="8" rx="4" fill="#cfd6df" transform="rotate(-18 84 42)"/><text x="120" y="68" font-size="9" fill="#fff">PRND</text><text x="96" y="86" font-size="9" fill="#9aa6b6">pull, then move</text>`)
      + box(6, 124, "Rotary dial", `<circle cx="80" cy="44" r="26" fill="#9aa6b6"/><circle cx="80" cy="44" r="18" fill="#cfd6df"/><rect x="78" y="22" width="4" height="10" fill="#2c3440"/>${["P","R","N","D"].map((g, i) => { const a = (-120 + i * 50) * Math.PI / 180; return `<text x="${80 + 38 * Math.sin(a)}" y="${48 - 38 * Math.cos(a)}" font-size="10" fill="#fff" text-anchor="middle" font-weight="700">${g}</text>`; }).join("")}`)
      + box(174, 124, "Push buttons", ["P","R","N","D"].map((g, i) => `<rect x="${14 + i * 35}" y="26" width="28" height="36" rx="7" fill="${g === "D" ? "#22a35a" : "#5b6573"}"/><text x="${28 + i * 35}" y="49" font-size="13" fill="#fff" text-anchor="middle" font-weight="800">${g}</text>`).join("")));
  };

  D.gearroutine = () => { const step = (x, y, n, s, c) => `<g transform="translate(${x} ${y})"><rect width="100" height="40" rx="10" fill="${c}"/><text x="50" y="17" font-size="9" fill="#fff" text-anchor="middle" font-weight="800">${n}</text><text x="50" y="31" font-size="9.5" fill="#fff" text-anchor="middle">${s}</text></g>`;
    const ar = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-width="2" marker-end="url(#aB)"/>`;
    return svg(340, 210, t(170, 14, "START", 11, 'font-weight="800"')
      + step(6, 22, "1", "Brake down", ME) + ar(108, 42, 118, 42) + step(120, 22, "2", "Engine on", ME) + ar(222, 42, 232, 42) + step(234, 22, "3", "Shift to D or R", ME)
      + step(6, 72, "4", "Check the letter", ME) + ar(108, 92, 118, 92) + step(120, 72, "5", "Parking brake off", ME) + ar(222, 92, 232, 92) + step(234, 72, "6", "Look, then go", GOOD)
      + t(170, 134, "STOP", 11, 'font-weight="800"')
      + step(6, 142, "1", "Full stop, brake", BAD) + ar(108, 162, 118, 162) + step(120, 142, "2", "Parking brake on", BAD) + ar(222, 162, 232, 162) + step(234, 142, "3", "Shift to P", BAD)
      + t(170, 204, "then engine off", 10.5, 'font-weight="700"'));
  };

  D.warnlights = () => { const R1 = "#e5483b", Y1 = "#f0a020", G1 = "#2fbf71", B1 = "#3b8bff";
    const cell = (x, y, col, icon, name) => `<g transform="translate(${x} ${y})"><rect width="76" height="64" rx="10" fill="#1b2129"/><g transform="translate(38 26)" stroke="${col}" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${icon}</g><text x="38" y="57" font-size="8.5" fill="#fff" text-anchor="middle">${name}</text></g>`;
    const brake = `<circle r="10"/><path d="M-15 -8a17 17 0 0 0 0 16M15 -8a17 17 0 0 1 0 16"/><path d="M0 -5v5"/><circle cy="5" r=".6" fill="${R1}"/>`;
    const oil = `<path d="M-15 4h20l9-8 4 2-6 10h-27z"/><path d="M-12 4v-6h10v6"/><path d="M16 -6q2 4 0 6"/>`;
    const temp = `<path d="M0 -14v14"/><circle cy="6" r="5"/><path d="M4 -10h5M4 -5h5M-14 12q4 -3 7 0t7 0t7 0t7 0"/>`;
    const batt = `<rect x="-14" y="-8" width="28" height="18" rx="2"/><path d="M-9 -8v-4M9 -8v-4M-9 1h6M6 -2v6M3 1h6"/>`;
    const belt = `<circle cy="-11" r="3.5"/><path d="M-7 -4h14l-2 16h-10z"/><path d="M-7 -4l12 14"/>`;
    const eng = `<path d="M-14 -4h4v-4h12l3 4h5v10h-5l-3 4h-12v-4h-4z"/><path d="M-6 -12h8"/>`;
    const tire = `<path d="M-12 -6q-4 8 0 16h24q4 -8 0 -16"/><path d="M-12 -6l3 -4h18l3 4"/><path d="M0 -3v6"/><circle cy="7" r=".6" fill="${Y1}"/>`;
    const abs = `<circle r="11"/><path d="M-15 -8a17 17 0 0 0 0 16M15 -8a17 17 0 0 1 0 16"/><text x="0" y="3.5" font-size="8" fill="${Y1}" stroke="none" text-anchor="middle" font-weight="800">ABS</text>`;
    const trac = `<rect x="-8" y="-12" width="16" height="12" rx="3"/><path d="M-12 4q3 -3 6 0t6 0M0 10q3 -3 6 0t6 0"/>`;
    const fuel = `<rect x="-10" y="-12" width="13" height="24" rx="2"/><path d="M-7 -8h7v6h-7z"/><path d="M3 -6l6 4v10q0 3 3 0v-10"/>`;
    const high = `<path d="M-2 -10q12 0 12 10t-12 10z"/><path d="M-6 -8h-9M-6 -3h-9M-6 2h-9M-6 7h-9"/>`;
    const sig = `<path d="M-6 0h-10M-16 0l6 -6M-16 0l6 6M6 0h10M16 0l-6 -6M16 0l-6 6"/>`;
    return svg(340, 268, t(170, 14, "Red: stop soon", 10.5, `font-weight="800" fill="${R1}"`)
      + cell(6, 20, R1, brake, "Brake system") + cell(88, 20, R1, oil, "Oil pressure") + cell(170, 20, R1, temp, "Engine hot") + cell(252, 20, R1, batt, "Charging")
      + t(170, 102, "Yellow: check soon", 10.5, `font-weight="800" fill="${Y1}"`)
      + cell(6, 108, Y1, eng, "Check engine") + cell(88, 108, Y1, tire, "Tire pressure") + cell(170, 108, Y1, abs, "ABS") + cell(252, 108, Y1, trac, "Traction ctrl")
      + t(170, 190, "Green or blue: information", 10.5, `font-weight="800" fill="${G1}"`)
      + cell(47, 196, Y1, fuel, "Low fuel") + cell(129, 196, B1, high, "High beams") + cell(211, 196, G1, sig, "Turn signals")); };

  D.fuelgauge = () => svg(340, 130, `<rect x="70" y="10" width="200" height="110" rx="16" fill="#1b2129"/>
    <path d="M110 96 A60 60 0 0 1 230 96" fill="none" stroke="#5b6573" stroke-width="8" stroke-linecap="round"/><path d="M110 96 A60 60 0 0 1 130 54" fill="none" stroke="#e5483b" stroke-width="8" stroke-linecap="round"/>
    <line x1="170" y1="96" x2="128" y2="66" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="170" cy="96" r="5" fill="#fff"/>
    <text x="104" y="114" font-size="11" fill="#fff" font-weight="700">E</text><text x="228" y="114" font-size="11" fill="#fff" font-weight="700">F</text>
    <g transform="translate(160 74)" stroke="#fff" fill="none" stroke-width="1.6"><rect x="-6" y="-8" width="9" height="15" rx="1"/><path d="M3 -5l4 3v6q0 2 2 0v-6"/></g>
    <path d="M178 66 l10 0 l-4 -4 M188 66 l-4 4" stroke="#f5c518" stroke-width="2" fill="none"/>
    <text x="262" y="40" font-size="9.5" fill="currentColor" text-anchor="end"></text>`
    + `<text x="290" y="60" font-size="10" fill="currentColor">arrow: fuel</text><text x="290" y="73" font-size="10" fill="currentColor">door side</text><line x1="188" y1="66" x2="286" y2="64" stroke="currentColor" stroke-width="1" stroke-dasharray="3 3"/>`
    + `<text x="6" y="60" font-size="10" fill="currentColor">low: fill up</text><text x="6" y="73" font-size="10" fill="currentColor">(half tank</text><text x="6" y="86" font-size="10" fill="currentColor">in winter)</text>`);

  D.pullover = () => svg(340, 200, `<rect width="340" height="200" fill="${GRASS}" opacity=".35"/><rect y="40" width="340" height="110" fill="${ROAD}"/><line x1="0" y1="95" x2="340" y2="95" stroke="${YEL}" stroke-width="2.5" stroke-dasharray="14 10"/><line x1="0" y1="140" x2="340" y2="140" stroke="#fff" stroke-width="2"/>
    ${car(250, 150, 90, ME, "YOU")}<g transform="translate(150 150) rotate(90)"><rect x="-10" y="-18" width="20" height="36" rx="5" fill="#222" stroke="#fff"/><rect x="-8" y="-3" width="16" height="5" fill="#fff"/><circle cx="-5" cy="-1" r="3" fill="#e11"/><circle cx="5" cy="-1" r="3" fill="#2e6bff"/></g>
    ${arrow("M150 120 Q200 118 228 146", "G", 2, "4 3")}
    <rect x="6" y="160" width="328" height="36" rx="8" fill="#0009"/>${tw(170, 175, "Signal, pull right, stop. Engine off, window down,", 10)}${tw(170, 189, "hands on the wheel. Stay in the car.", 10)}
    ${t(170, 26, "Police lights behind you", 11, 'font-weight="800"')}`);
  return { get: k => D[k] ? `<div class="diagram">${D[k]()}</div>` : "", H:{svg, car, cross, arrow, t, tw, num, defs, C:{ROAD, LINE, YEL, ME, OTHER, GOOD, BAD, GRASS}} };
})();
