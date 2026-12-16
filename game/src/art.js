// Procedural paintings for Lantern Alley. Every scene is drawn twice from the
// same code: side 0 is the original, side 1 quietly applies the differences
// listed in levels.js. No images, no fonts, no network — canvas paths only.

const TAU = Math.PI * 2;

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
function circ(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function poly(c, pts, fill) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts.slice(1)) c.lineTo(p[0], p[1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function line(c, x1, y1, x2, y2, stroke, w = 2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = "round"; c.stroke();
}
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
function glow(c, x, y, r, col) {
  const g = c.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
}
function lantern(c, x, y, r, body, rib = "rgba(90,20,10,.45)") {
  glow(c, x, y, r * 2.6, "rgba(255,176,72,.28)");
  ell(c, x, y, r * 0.82, r, body);
  c.strokeStyle = rib; c.lineWidth = 1.4;
  for (const k of [-0.55, -0.28, 0, 0.28, 0.55]) {
    c.beginPath(); c.ellipse(x, y, Math.max(2, r * 0.82 * Math.cos(k * 1.4)), r, 0, 0, TAU); c.stroke();
  }
  rr(c, x - r * 0.34, y - r - 5, r * 0.68, 7, 2); c.fillStyle = "#7a3b16"; c.fill();
  rr(c, x - r * 0.34, y + r - 2, r * 0.68, 7, 2); c.fillStyle = "#7a3b16"; c.fill();
  line(c, x, y + r + 5, x, y + r + 20, "#e8b34b", 2.4);
  circ(c, x, y + r + 23, 3.4, "#e8b34b");
}
function stringOfLanterns(c, x0, y0, x1, y1, sag, n, cols, special = -1, specialCol = null) {
  const pts = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    pts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag]);
  }
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts) c.lineTo(p[0], p[1]);
  c.strokeStyle = "rgba(20,14,30,.8)"; c.lineWidth = 2; c.stroke();
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag;
    line(c, x, y, x, y + 12, "rgba(20,14,30,.8)", 2);
    lantern(c, x, y + 30, 17, i === special ? specialCol : cols[i % cols.length]);
  }
}
function figure(c, x, y, s, coat, hat) {
  ell(c, x, y + 52 * s, 20 * s, 6 * s, "rgba(0,0,0,.30)");
  poly(c, [[x - 13 * s, y + 52 * s], [x - 8 * s, y + 4 * s], [x + 8 * s, y + 4 * s], [x + 14 * s, y + 52 * s]], coat);
  circ(c, x, y - 8 * s, 10 * s, "#e8b98d");
  ell(c, x, y - 15 * s, 17 * s, 5 * s, hat);
  rr(c, x - 9 * s, y - 26 * s, 18 * s, 12 * s, 4 * s); c.fillStyle = hat; c.fill();
  line(c, x + 9 * s, y + 12 * s, x + 24 * s, y + 30 * s, coat, 7 * s);
  circ(c, x + 26 * s, y + 33 * s, 5 * s, "#e8b98d");
}

/* ---------------- Scene 1: Lantern Alley ---------------- */
function alley(c, R) {
  c.fillStyle = grad(c, 0, 0, 0, 600, [[0, "#1b1f4b"], [0.45, "#4a2a5e"], [0.75, "#8a4460"], [1, "#3a2340"]]);
  c.fillRect(0, 0, 600, 600);
  const rnd = seeded(7);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * 600, y = rnd() * 240, r = rnd() * 1.7 + 0.4;
    circ(c, x, y, r, `rgba(255,244,214,${0.35 + rnd() * 0.6})`);
  }
  // moon (diff 0: crescent -> full)
  glow(c, 512, 74, 74, "rgba(255,236,180,.35)");
  circ(c, 512, 74, 34, "#f7e3ac");
  circ(c, 500, 64, 6, "rgba(214,182,110,.55)");
  circ(c, 524, 86, 4.4, "rgba(214,182,110,.55)");
  if (!R) circ(c, 495, 65, 28, "#2e2a63");

  // rooftops + buildings
  poly(c, [[0, 210], [70, 150], [150, 190], [230, 140], [330, 185], [430, 145], [520, 190], [600, 155], [600, 600], [0, 600]], "#2a2148");
  c.fillStyle = "#372a5c"; c.fillRect(0, 205, 205, 395);
  c.fillStyle = "#413064"; c.fillRect(408, 215, 192, 385);
  c.fillStyle = "#2e2450"; c.fillRect(205, 250, 203, 350);
  // tiled roof lips
  for (const [x, y, w] of [[-8, 196, 222], [196, 240, 222], [400, 205, 210]]) {
    poly(c, [[x, y + 16], [x + 18, y], [x + w - 18, y], [x + w, y + 16]], "#1d1738");
    c.strokeStyle = "rgba(140,120,200,.35)"; c.lineWidth = 1.4;
    for (let i = 1; i < 9; i++) line(c, x + (w / 9) * i, y + 3, x + (w / 9) * i, y + 15, "rgba(140,120,200,.35)", 1.4);
  }
  // windows; the one at 88,150 is diff 1 (lit -> dark)
  const wins = [[40, 250], [88, 150], [140, 250], [40, 330], [140, 330], [452, 262], [522, 262], [452, 342], [522, 342], [262, 300], [340, 300]];
  for (const [x, y] of wins) {
    const dark = R && x === 88 && y === 150;
    rr(c, x - 17, y - 23, 34, 46, 4); c.fillStyle = dark ? "#241c42" : "#ffd98a"; c.fill();
    if (!dark) glow(c, x, y, 42, "rgba(255,196,92,.30)");
    line(c, x, y - 23, x, y + 23, "#4a3418", 2.4);
    line(c, x - 17, y, x + 17, y, "#4a3418", 2.4);
    rr(c, x - 20, y - 27, 40, 6, 2); c.fillStyle = "#1d1738"; c.fill();
  }
  // awning windowsills with plants
  for (const [x, y] of [[40, 282], [452, 294], [522, 374]]) {
    rr(c, x - 20, y, 40, 10, 3); c.fillStyle = "#6e3b22"; c.fill();
    for (let i = -2; i <= 2; i++) ell(c, x + i * 8, y - 4, 6, 9, "#3f7d4e", i * 0.35);
  }

  // lantern strings; middle lantern of the big string is diff 2
  stringOfLanterns(c, -10, 92, 610, 78, 46, 7, ["#e8543f", "#f2a03d", "#e8543f", "#f2a03d"], 3, R ? "#2fa8a0" : "#e8543f");
  stringOfLanterns(c, -10, 196, 300, 176, 30, 4, ["#f2a03d", "#d94f70", "#f2a03d", "#d94f70"]);
  stringOfLanterns(c, 316, 182, 610, 200, 30, 4, ["#d94f70", "#f2a03d", "#d94f70", "#f2a03d"]);

  // noodle sign (diff 3: MIE -> MIA)
  line(c, 128, 214, 128, 232, "#191233", 4);
  rr(c, 62, 232, 132, 60, 8); c.fillStyle = "#8c2f2a"; c.fill();
  rr(c, 68, 238, 120, 48, 6); c.strokeStyle = "#f2c14e"; c.lineWidth = 2.4; c.stroke();
  c.fillStyle = "#ffe9b0"; c.font = "bold 30px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText(R ? "MIA" : "MIE", 128, 256);
  c.font = "bold 13px Georgia, serif"; c.fillStyle = "#f2c14e";
  c.fillText("· P A N A S ·", 128, 280);
  glow(c, 128, 262, 70, "rgba(255,170,80,.22)");

  // ground: wet cobblestones + puddles
  c.fillStyle = grad(c, 0, 452, 0, 600, [[0, "#4a2f52"], [1, "#241733"]]);
  c.fillRect(0, 452, 600, 148);
  const rnd2 = seeded(21);
  for (let row = 0; row < 5; row++) {
    for (let i = 0; i < 12; i++) {
      const x = i * 52 + (row % 2) * 26 + rnd2() * 6, y = 468 + row * 28;
      ell(c, x, y, 24, 10, `rgba(${120 + rnd2() * 40},${90 + rnd2() * 30},${150 + rnd2() * 40},.35)`);
    }
  }
  ell(c, 300, 552, 96, 15, "rgba(242,160,61,.20)");
  ell(c, 128, 578, 70, 11, "rgba(217,79,112,.18)");
  ell(c, 492, 566, 76, 12, "rgba(47,168,160,.16)");

  // left stall with striped awning (diff 4: one stripe turns plain)
  poly(c, [[86, 356], [116, 312], [292, 312], [316, 356]], "#f3e2c2");
  c.save();
  poly(c, [[86, 356], [116, 312], [292, 312], [316, 356]], null); c.clip();
  for (let i = 0; i < 8; i++) {
    if (R && i === 3) continue; // the slipped stripe
    c.fillStyle = i % 2 ? "#c94f3d" : "#f3e2c2";
    c.fillRect(96 + i * 27, 306, 27, 56);
  }
  c.restore();
  for (let i = 0; i < 8; i++) ell(c, 104 + i * 27, 358, 14, 8, i % 2 ? "#c94f3d" : "#f3e2c2");
  line(c, 104, 356, 104, 470, "#5a3a20", 6);
  line(c, 300, 356, 300, 470, "#5a3a20", 6);
  rr(c, 92, 428, 220, 16, 4); c.fillStyle = "#7a4a26"; c.fill();
  rr(c, 100, 444, 204, 52, 4); c.fillStyle = "#5f3820"; c.fill();
  for (let i = 0; i < 5; i++) line(c, 112 + i * 42, 448, 112 + i * 42, 492, "rgba(0,0,0,.25)", 3);
  // bowls + steam on the counter
  for (const bx of [140, 196, 252]) {
    poly(c, [[bx - 20, 420], [bx + 20, 420], [bx + 12, 434], [bx - 12, 434]], "#2fa8a0");
    ell(c, bx, 420, 20, 5, "#f7d774");
    c.strokeStyle = "rgba(255,255,255,.65)"; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(bx - 5, 412); c.bezierCurveTo(bx - 12, 400, bx + 4, 394, bx - 3, 382); c.stroke();
    c.beginPath(); c.moveTo(bx + 6, 412); c.bezierCurveTo(bx, 400, bx + 14, 394, bx + 7, 382); c.stroke();
  }
  figure(c, 202, 372, 0.92, "#31556e", "#c94f3d");

  // pickle jars on a side table (diff 5: 4 jars -> 3)
  rr(c, 316, 470, 122, 12, 4); c.fillStyle = "#7a4a26"; c.fill();
  line(c, 330, 482, 330, 522, "#5a3a20", 6); line(c, 424, 482, 424, 522, "#5a3a20", 6);
  const jarCols = ["#7fb069", "#e0a458", "#c94f6d", "#5aa9a0"];
  const jars = R ? 3 : 4;
  for (let i = 0; i < jars; i++) {
    const x = 340 + i * 30;
    rr(c, x - 12, 432, 24, 38, 7); c.fillStyle = jarCols[i]; c.fill();
    rr(c, x - 12, 432, 24, 38, 7); c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 1.6; c.stroke();
    rr(c, x - 9, 424, 18, 9, 3); c.fillStyle = "#8c5a2b"; c.fill();
    circ(c, x - 4, 448, 4, "rgba(255,255,255,.45)"); circ(c, x + 5, 460, 3.4, "rgba(255,255,255,.35)");
  }

  // crates + cat (diff 6: tail up -> tail curled)
  for (const [x, y, s] of [[448, 500, 76], [462, 436, 62], [528, 512, 58]]) {
    rr(c, x - s / 2, y - s / 2, s, s, 4); c.fillStyle = "#8a5a30"; c.fill();
    rr(c, x - s / 2, y - s / 2, s, s, 4); c.strokeStyle = "#5f3a1c"; c.lineWidth = 3; c.stroke();
    line(c, x - s / 2, y - s / 2, x + s / 2, y + s / 2, "rgba(95,58,28,.6)", 3);
    line(c, x + s / 2, y - s / 2, x - s / 2, y + s / 2, "rgba(95,58,28,.6)", 3);
  }
  for (let i = 0; i < 6; i++) circ(c, 440 + i * 13, 402 + (i % 2) * 8, 9, i % 2 ? "#e8843c" : "#f2a03d");
  const cx = 486, cy = 486;
  ell(c, cx, cy + 26, 34, 8, "rgba(0,0,0,.3)");
  ell(c, cx, cy + 8, 27, 20, "#2e2a3e");           // body
  circ(c, cx - 20, cy - 12, 16, "#2e2a3e");          // head
  poly(c, [[cx - 33, cy - 22], [cx - 30, cy - 38], [cx - 20, cy - 26]], "#2e2a3e");
  poly(c, [[cx - 16, cy - 26], [cx - 8, cy - 38], [cx - 5, cy - 20]], "#2e2a3e");
  circ(c, cx - 25, cy - 13, 2.6, "#ffd98a"); circ(c, cx - 14, cy - 13, 2.6, "#ffd98a");
  line(c, cx - 34, cy - 6, cx - 44, cy - 8, "rgba(255,255,255,.7)", 1.4);
  line(c, cx - 34, cy - 2, cx - 44, cy, "rgba(255,255,255,.7)", 1.4);
  c.strokeStyle = "#2e2a3e"; c.lineWidth = 8; c.lineCap = "round";
  c.beginPath();
  if (!R) { c.moveTo(cx + 24, cy + 14); c.bezierCurveTo(cx + 44, cy + 6, cx + 42, cy - 26, cx + 30, cy - 40); }
  else { c.moveTo(cx + 24, cy + 16); c.bezierCurveTo(cx + 48, cy + 22, cx + 40, cy + 34, cx + 14, cy + 30); }
  c.stroke();
  ell(c, cx - 12, cy + 26, 10, 5, "#2e2a3e"); ell(c, cx + 12, cy + 26, 10, 5, "#2e2a3e");

  figure(c, 58, 458, 0.98, "#7a3b5e", "#f2c14e");
  lantern(c, 560, 420, 20, "#d94f70");
  line(c, 560, 380, 560, 396, "#191233", 3);
}

/* ---------------- Scene 2: Harbor at First Light ---------------- */
function gull(c, x, y, s, col = "#3a4666") {
  c.strokeStyle = col; c.lineWidth = 2.6 * s; c.lineCap = "round";
  c.beginPath(); c.moveTo(x - 14 * s, y); c.quadraticCurveTo(x - 6 * s, y - 8 * s, x, y);
  c.quadraticCurveTo(x + 6 * s, y - 8 * s, x + 14 * s, y); c.stroke();
}
function harbor(c, R) {
  c.fillStyle = grad(c, 0, 0, 0, 600, [[0, "#8ec9dd"], [0.4, "#f6d9a8"], [0.62, "#f2b183"], [1, "#2e6b7e"]]);
  c.fillRect(0, 0, 600, 600);
  glow(c, 430, 300, 190, "rgba(255,214,140,.55)");
  circ(c, 430, 300, 42, "#ffdf9e");
  // clouds
  for (const [x, y, s] of [[120, 80, 1], [330, 60, 0.8], [520, 150, 0.9], [210, 150, 0.65]]) {
    ell(c, x, y, 52 * s, 17 * s, "rgba(255,246,230,.85)");
    ell(c, x - 30 * s, y + 6 * s, 34 * s, 13 * s, "rgba(255,246,230,.8)");
    ell(c, x + 34 * s, y + 5 * s, 36 * s, 14 * s, "rgba(255,246,230,.8)");
  }
  // gulls (diff 1: one extra at 492,96)
  gull(c, 250, 110, 1); gull(c, 300, 140, 0.8); gull(c, 170, 170, 0.9); gull(c, 540, 210, 0.75);
  if (R) gull(c, 492, 96, 1.05, "#2c3854");
  // distant hills
  poly(c, [[0, 330], [110, 282], [240, 326], [380, 292], [600, 334], [600, 380], [0, 380]], "rgba(74,110,128,.55)");
  // sea
  c.fillStyle = grad(c, 0, 336, 0, 600, [[0, "#4f97a8"], [1, "#20566b"]]);
  c.fillRect(0, 336, 600, 264);
  const rnd = seeded(31);
  for (let i = 0; i < 70; i++) {
    const x = rnd() * 600, y = 348 + rnd() * 150, w = 14 + rnd() * 34;
    line(c, x, y, x + w, y, `rgba(255,240,205,${0.18 + rnd() * 0.35})`, 2.4);
  }
  ell(c, 430, 392, 60, 10, "rgba(255,214,140,.35)");
  ell(c, 430, 430, 44, 8, "rgba(255,214,140,.28)");

  // lighthouse (diff 0: red bands -> teal bands)
  const band = R ? "#1f8a80" : "#c94f3d";
  poly(c, [[58, 380], [74, 196], [118, 196], [134, 380]], "#f6efe2");
  c.save();
  poly(c, [[58, 380], [74, 196], [118, 196], [134, 380]], null); c.clip();
  for (const y of [222, 272, 322]) { c.fillStyle = band; c.fillRect(50, y, 92, 26); }
  c.restore();
  rr(c, 68, 168, 56, 30, 4); c.fillStyle = "#33415e"; c.fill();
  rr(c, 82, 174, 28, 18, 3); c.fillStyle = "#ffe9a8"; c.fill();
  glow(c, 96, 183, 52, "rgba(255,233,168,.5)");
  poly(c, [[62, 170], [96, 138], [130, 170]], "#c94f3d");
  rr(c, 86, 336, 20, 44, 8); c.fillStyle = "#33415e"; c.fill();
  ell(c, 96, 388, 58, 14, "#5d6b7a");
  ell(c, 60, 396, 30, 10, "#4c5a68"); ell(c, 134, 398, 28, 10, "#4c5a68");

  // big sailboat (diff 2: sail number 7 -> 1)
  line(c, 330, 150, 330, 386, "#5a3a20", 5);
  poly(c, [[338, 162], [338, 368], [432, 368]], "#fdf6e3");
  poly(c, [[322, 186], [322, 368], [244, 368]], "#f2e3c2");
  c.strokeStyle = "rgba(160,120,70,.5)"; c.lineWidth = 2;
  c.beginPath(); c.moveTo(338, 162); c.lineTo(432, 368); c.lineTo(338, 368); c.stroke();
  c.fillStyle = "#c94f3d"; c.font = "bold 64px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText(R ? "1" : "7", 366, 282);
  poly(c, [[330, 150], [366, 160], [330, 172]], "#d94f70");
  poly(c, [[232, 386], [448, 386], [416, 430], [268, 430]], "#7a4a26");
  poly(c, [[232, 386], [448, 386], [440, 402], [242, 402]], "#c94f3d");
  ell(c, 340, 442, 118, 10, "rgba(255,255,255,.25)");

  // little boat (diff 3: name -> blank)
  poly(c, [[140, 352], [272, 352], [248, 388], [162, 388]], "#31556e");
  rr(c, 140, 344, 132, 12, 4); c.fillStyle = "#f2c14e"; c.fill();
  line(c, 206, 344, 206, 282, "#5a3a20", 4);
  poly(c, [[212, 290], [212, 340], [252, 340]], "#fdf6e3");
  if (!R) {
    c.fillStyle = "#ffe9b0"; c.font = "bold 17px Georgia, serif"; c.textAlign = "center";
    c.fillText("SARI", 206, 372);
  }
  ell(c, 206, 398, 72, 8, "rgba(255,255,255,.22)");

  // buoy (diff 4: red -> gold)
  ell(c, 452, 428, 34, 8, "rgba(255,255,255,.3)");
  poly(c, [[430, 424], [452, 366], [474, 424]], R ? "#e8a81c" : "#d9402e");
  rr(c, 436, 398, 32, 12, 3); c.fillStyle = "#fdf6e3"; c.fill();
  circ(c, 452, 362, 8, "#33415e");
  glow(c, 452, 362, 26, "rgba(255,220,140,.4)");

  // dock
  c.fillStyle = "#6e4a2c"; c.fillRect(0, 486, 600, 114);
  for (let i = 0; i < 9; i++) line(c, 0, 500 + i * 13, 600, 500 + i * 13, "rgba(0,0,0,.22)", 2.4);
  for (let i = 0; i < 7; i++) line(c, 40 + i * 86, 486, 40 + i * 86, 600, "rgba(0,0,0,.18)", 3);
  for (const x of [60, 300, 540]) { rr(c, x - 9, 452, 18, 52, 4); c.fillStyle = "#54371e"; c.fill(); }

  // fish barrels (diff 5: 3 -> 2)
  const barrels = R ? [104, 176] : [88, 140, 192];
  for (const x of barrels) {
    rr(c, x - 24, 428, 48, 62, 9); c.fillStyle = "#8a5a30"; c.fill();
    ell(c, x, 430, 24, 7, "#a8743f");
    line(c, x - 24, 448, x + 24, 448, "#54371e", 4);
    line(c, x - 24, 472, x + 24, 472, "#54371e", 4);
    poly(c, [[x - 12, 424], [x + 6, 414], [x + 14, 424], [x + 4, 430]], "#9fc6d4");
  }
  // crates of fish
  rr(c, 232, 452, 74, 40, 4); c.fillStyle = "#7a6a4a"; c.fill();
  for (let i = 0; i < 4; i++) ell(c, 248 + i * 17, 450, 13, 6, "#b9d6de", -0.3);

  // dock lantern (diff 6: lit -> dark)
  line(c, 330, 560, 330, 452, "#33415e", 6);
  line(c, 330, 452, 356, 452, "#33415e", 5);
  if (!R) glow(c, 356, 486, 58, "rgba(255,196,92,.55)");
  rr(c, 340, 458, 32, 42, 5); c.fillStyle = R ? "#5a6a7c" : "#ffd98a"; c.fill();
  rr(c, 340, 458, 32, 42, 5); c.strokeStyle = "#33415e"; c.lineWidth = 3; c.stroke();
  poly(c, [[336, 460], [356, 442], [376, 460]], "#33415e");

  // rope coil (diff 7: 2 loops -> 3)
  const loops = R ? 3 : 2;
  for (let i = 0; i < loops; i++) {
    c.beginPath(); c.ellipse(522, 512 - i * 13, 40 - i * 7, 15 - i * 2, 0, 0, TAU);
    c.strokeStyle = i % 2 ? "#b98d54" : "#cfa96a"; c.lineWidth = 8; c.stroke();
  }
  c.beginPath(); c.moveTo(556, 512); c.bezierCurveTo(584, 522, 576, 544, 548, 548);
  c.strokeStyle = "#cfa96a"; c.lineWidth = 7; c.stroke();

  figure(c, 420, 470, 0.95, "#31556e", "#f2c14e");
}

/* ---------------- Scene 3: Tea Garden After Rain ---------------- */
function tea(c, R) {
  c.fillStyle = grad(c, 0, 0, 0, 600, [[0, "#cfe8dd"], [0.45, "#eef3d8"], [1, "#7fae7a"]]);
  c.fillRect(0, 0, 600, 600);
  glow(c, 96, 84, 110, "rgba(255,240,190,.6)");
  circ(c, 96, 84, 34, "#fff3c4");
  for (const [x, y, s] of [[300, 66, 0.8], [500, 60, 0.65]]) {
    ell(c, x, y, 54 * s, 16 * s, "rgba(255,255,255,.85)");
    ell(c, x + 36 * s, y + 6 * s, 36 * s, 13 * s, "rgba(255,255,255,.8)");
  }
  // terraced hills
  const terraceCols = ["#8fbf82", "#7db374", "#6aa566", "#578f57"];
  for (let i = 0; i < 4; i++) {
    const y = 238 + i * 62;
    c.beginPath(); c.moveTo(0, y + 30);
    c.bezierCurveTo(150, y - 26, 300, y + 34, 600, y - 12);
    c.lineTo(600, 600); c.lineTo(0, 600); c.closePath();
    c.fillStyle = terraceCols[i]; c.fill();
    c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, y + 30);
    c.bezierCurveTo(150, y - 26, 300, y + 34, 600, y - 12); c.stroke();
  }
  // tea bushes rows
  const rnd = seeded(47);
  for (let i = 0; i < 46; i++) {
    const x = rnd() * 600, y = 300 + rnd() * 210;
    if (x > 170 && x < 430 && y < 470) continue;
    ell(c, x, y, 22 + rnd() * 16, 11 + rnd() * 6, `rgba(${52 + rnd() * 30},${120 + rnd() * 40},70,.75)`);
  }

  // blossom branch (diff 1: one cluster missing)
  c.strokeStyle = "#4a3428"; c.lineWidth = 9; c.lineCap = "round";
  c.beginPath(); c.moveTo(-6, 96); c.bezierCurveTo(70, 116, 130, 140, 196, 196); c.stroke();
  c.lineWidth = 5;
  c.beginPath(); c.moveTo(70, 118); c.bezierCurveTo(104, 96, 140, 92, 178, 104); c.stroke();
  const clusters = [[36, 104], [84, 128], [108, 150], [150, 168], [186, 198], [140, 100]];
  clusters.forEach(([x, y], i) => {
    if (R && i === 2) return;
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * TAU;
      circ(c, x + Math.cos(a) * 13, y + Math.sin(a) * 10, 10, k % 2 ? "#f4b8c8" : "#f9d3dd");
    }
    circ(c, x, y, 8, "#f7c9d4");
  });
  for (let i = 0; i < 14; i++) ell(c, 40 + rnd() * 220, 210 + rnd() * 130, 5, 3, "rgba(244,184,200,.8)", rnd() * 3);

  // bamboo grove (diff 2: 5 stalks -> 4)
  const stalks = R ? [468, 492, 534, 556] : [468, 492, 510, 534, 556];
  for (const x of stalks) {
    const top = 120 + ((x * 7) % 40);
    rr(c, x - 6, top, 12, 330 - top + 130, 6); c.fillStyle = "#5d9c5f"; c.fill();
    for (let y = top + 44; y < 440; y += 46) line(c, x - 6, y, x + 6, y, "#3f7042", 3.4);
    for (let k = 0; k < 5; k++) {
      ell(c, x + (k % 2 ? 22 : -22), top + 14 + k * 26, 24, 6, "#6fb573", k % 2 ? 0.55 : -0.55);
    }
  }

  // pavilion (diff 0: roof finial present -> gone)
  rr(c, 196, 300, 208, 14, 4); c.fillStyle = "#6e4a2c"; c.fill();
  for (const x of [216, 384]) rr(c, x - 8, 214, 16, 92, 4), c.fillStyle = "#8c3b2e", c.fill();
  rr(c, 216, 232, 168, 66, 4); c.fillStyle = "#f3e6c8"; c.fill();
  for (let i = 0; i < 4; i++) {
    rr(c, 228 + i * 42, 242, 32, 46, 3); c.fillStyle = i % 2 ? "#cfe0d2" : "#f9efce"; c.fill();
    rr(c, 228 + i * 42, 242, 32, 46, 3); c.strokeStyle = "#8c6a3b"; c.lineWidth = 2.4; c.stroke();
  }
  poly(c, [[168, 222], [224, 168], [376, 168], [432, 222], [392, 232], [208, 232]], "#37586b");
  poly(c, [[196, 196], [238, 150], [362, 150], [404, 196], [368, 204], [232, 204]], "#446a80");
  c.strokeStyle = "rgba(255,255,255,.28)"; c.lineWidth = 2;
  for (let i = 1; i < 8; i++) line(c, 196 + i * 26, 198, 224 + i * 20, 156, "rgba(255,255,255,.28)", 2);
  if (!R) {
    line(c, 300, 150, 300, 124, "#c9a227", 5);
    circ(c, 300, 116, 10, "#e8b34b");
    circ(c, 300, 116, 4.4, "#fff0bc");
  }
  lantern(c, 196, 262, 15, "#e8543f");
  lantern(c, 404, 262, 15, "#f2a03d");

  // stone lantern (diff 3: lit -> dark)
  rr(c, 128, 392, 44, 14, 4); c.fillStyle = "#8b95a1"; c.fill();
  rr(c, 142, 348, 16, 46, 4); c.fillStyle = "#9aa4b1"; c.fill();
  rr(c, 124, 306, 52, 44, 6); c.fillStyle = "#aab4c0"; c.fill();
  rr(c, 136, 316, 28, 24, 4); c.fillStyle = R ? "#5d6874" : "#ffd98a"; c.fill();
  if (!R) glow(c, 150, 328, 52, "rgba(255,205,110,.55)");
  poly(c, [[114, 308], [150, 278], [186, 308]], "#7c8794");
  circ(c, 150, 272, 8, "#8b95a1");

  // paper umbrella (diff 4: red -> plum)
  line(c, 452, 452, 452, 330, "#5a3a20", 5);
  const umb = R ? "#8e4a7d" : "#c94f3d";
  c.beginPath(); c.arc(452, 338, 72, Math.PI, 0); c.closePath();
  c.fillStyle = umb; c.fill();
  c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 2.2;
  for (let i = -3; i <= 3; i++) line(c, 452, 330, 452 + i * 22, 338 - Math.sqrt(Math.max(0, 72 * 72 - (i * 22) ** 2)) + 8, "rgba(255,255,255,.55)", 2.2);
  for (let i = 0; i < 7; i++) ell(c, 392 + i * 20, 340, 11, 6, umb);
  circ(c, 452, 262, 6, "#c9a227");
  figure(c, 452, 392, 0.9, "#37586b", "#f3e6c8");

  // tea table + tray (diff 5: 3 cups -> 2)
  ell(c, 300, 452, 92, 14, "rgba(0,0,0,.18)");
  rr(c, 226, 404, 148, 14, 5); c.fillStyle = "#6e4a2c"; c.fill();
  line(c, 244, 418, 236, 452, "#54371e", 7); line(c, 356, 418, 364, 452, "#54371e", 7);
  ell(c, 300, 402, 58, 10, "#8c5a2b");
  // teapot
  ell(c, 272, 384, 26, 19, "#37586b");
  poly(c, [[248, 380], [228, 368], [246, 392]], "#37586b");
  c.beginPath(); c.arc(302, 382, 13, -1.2, 1.2); c.strokeStyle = "#37586b"; c.lineWidth = 6; c.stroke();
  circ(c, 272, 364, 6, "#c9a227");
  c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 2.6;
  c.beginPath(); c.moveTo(232, 362); c.bezierCurveTo(224, 348, 240, 342, 233, 328); c.stroke();
  const cups = R ? [316, 344] : [308, 330, 352];
  for (const x of cups) {
    poly(c, [[x - 11, 388], [x + 11, 388], [x + 7, 402], [x - 7, 402]], "#fdf6e3");
    ell(c, x, 388, 11, 3.4, "#a8c686");
  }

  // koi pond (diff 6: orange koi -> white)
  ell(c, 130, 518, 122, 56, "#3f7d8c");
  ell(c, 130, 512, 110, 48, "#4f97a8");
  for (let i = 0; i < 8; i++) ell(c, 44 + rnd() * 180, 486 + rnd() * 58, 16, 4, "rgba(255,255,255,.25)");
  const koi = (x, y, col, a) => {
    c.save(); c.translate(x, y); c.rotate(a);
    ell(c, 0, 0, 26, 10, col);
    poly(c, [[-24, 0], [-40, -12], [-40, 12]], col);
    circ(c, 14, -3, 2.6, "#22303c");
    ell(c, 2, 8, 9, 4, col, 0.6);
    c.restore();
  };
  koi(120, 500, R ? "#f6efe2" : "#e8843c", 0.25);
  koi(178, 536, "#f6efe2", 2.9);
  koi(76, 544, "#d94f70", -0.4);
  for (const [x, y] of [[52, 492], [206, 500], [160, 478]]) {
    circ(c, x, y, 15, "#5d9c5f");
    poly(c, [[x, y], [x + 15, y - 6], [x + 12, y + 9]], "#4f97a8");
    circ(c, x + 4, y - 4, 5, "#f4b8c8");
  }

  // stepping stones (diff 7: whole -> cracked)
  for (const [x, y, s] of [[268, 540, 1], [330, 520, 1.12], [392, 546, 0.95], [452, 522, 0.85]]) {
    ell(c, x, y, 34 * s, 15 * s, "#9aa4b1");
    ell(c, x - 6 * s, y - 4 * s, 24 * s, 10 * s, "#aeb8c4");
  }
  if (R) {
    c.strokeStyle = "#4c565f"; c.lineWidth = 3.4; c.lineJoin = "round";
    c.beginPath(); c.moveTo(308, 508); c.lineTo(324, 518); c.lineTo(316, 528); c.lineTo(336, 536); c.stroke();
  }

  // banner (diff 8: glyph loses a stroke)
  line(c, 512, 560, 512, 404, "#5a3a20", 6);
  rr(c, 484, 414, 56, 104, 5); c.fillStyle = "#f3e6c8"; c.fill();
  rr(c, 484, 414, 56, 104, 5); c.strokeStyle = "#8c3b2e"; c.lineWidth = 3; c.stroke();
  c.strokeStyle = "#33415e"; c.lineWidth = 6; c.lineCap = "round";
  line(c, 496, 440, 528, 440, "#33415e", 6);
  if (!R) line(c, 512, 428, 512, 452, "#33415e", 6);
  line(c, 500, 468, 524, 468, "#33415e", 6);
  line(c, 512, 458, 498, 492, "#33415e", 6);
  line(c, 512, 458, 526, 492, "#33415e", 6);
}

const SCENES = { alley, harbor, tea };

export function drawScene(c, levelId, side) {
  SCENES[levelId](c, side === 1);
}
