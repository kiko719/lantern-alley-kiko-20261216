// Lantern Alley — a spot-the-difference game in three paintings.
// Click a difference on either picture (or steer the brass crosshair with the
// arrow keys and press Enter). Found differences are ringed on BOTH panels;
// the big counter always says how many are still hiding.
import { LEVELS, PANEL } from "./levels.js";
import { drawScene } from "./art.js";
import { chime, setMuted, isMuted } from "./audio.js";

const W = 1280, H = 800;
const PANELS = [{ x: 28, y: 116 }, { x: 652, y: 116 }];
const canvas = document.getElementById("game");
const statusEl = document.getElementById("status");
canvas.width = W; canvas.height = H;
const c = canvas.getContext("2d");

const shot = new URLSearchParams(location.search).get("shot");
const state = {
  mode: shot ? "play" : "title", // title | play | clear | final | timeout
  level: 0,
  found: new Set(),
  mistakes: 0,
  hints: 3,
  score: 0,
  left: LEVELS[0].time,
  lastTick: performance.now(),
  toast: "",
  toastUntil: 0,
  hintIdx: -1,
  hintUntil: 0,
  wrong: [], // {panel,x,y,until}
  cross: { panel: 1, x: 302, y: 158, show: false },
  hover: null,
  shake: 0,
  cleared: [false, false, false],
};

function level() { return LEVELS[state.level]; }
function remaining() { return level().diffs.length - state.found.size; }
function say(msg) { statusEl.textContent = msg; }
function toast(msg, ms = 2600) {
  state.toast = msg;
  state.toastUntil = performance.now() + ms;
  say(msg);
}

function startLevel(i, keepScore = true) {
  state.level = i;
  state.found = new Set();
  state.mistakes = 0;
  state.hints = 3;
  state.left = level().time;
  state.hintIdx = -1;
  state.wrong = [];
  if (!keepScore) { state.score = 0; state.cleared = [false, false, false]; }
  state.mode = "play";
  toast(`${level().name} — ${level().place}. ${level().diffs.length} differences are hiding.`, 3200);
}

/* Screenshot presets: real mid-game states, frozen clock, several differences
   still unfound so the cover shows markers AND a remaining counter. */
function applyShot(n) {
  const presets = {
    1: { level: 0, found: [0, 2, 5], left: 187, score: 450, cross: { panel: 1, x: 88, y: 150 } },
    2: { level: 1, found: [0, 2, 4], left: 214, score: 900, cross: { panel: 0, x: 330, y: 500 } },
    3: { level: 2, found: [0, 3, 4, 6], left: 243, score: 1450, cross: { panel: 0, x: 330, y: 520 } },
    4: { level: 0, found: [1, 3], left: 221, score: 300, hint: 6, cross: { panel: 0, x: 372, y: 448 } },
  };
  const p = presets[n] || presets[1];
  state.level = p.level;
  state.found = new Set(p.found);
  state.left = p.left;
  state.score = p.score;
  state.hints = p.hint !== undefined ? 2 : 3;
  state.cross = { ...p.cross, show: true };
  if (p.hint !== undefined) { state.hintIdx = p.hint; state.hintUntil = performance.now() + 1e9; }
  const last = level().diffs[p.found[p.found.length - 1]];
  state.toast = `Found: ${last.label}. ${remaining()} still hiding.`;
  state.toastUntil = performance.now() + 1e9;
  state.mode = "play";
}
if (shot) applyShot(Number(shot) || 1);

function tryMark(panel, x, y) {
  if (state.mode !== "play") return;
  let best = -1, bestD = 1e9;
  level().diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist < d.r + 16 && dist < bestD) { best = i; bestD = dist; }
  });
  if (best >= 0) {
    state.found.add(best);
    state.score += 150;
    if (state.hintIdx === best) state.hintIdx = -1;
    chime("find");
    if (remaining() === 0) {
      const bonus = Math.round(state.left) * 2;
      state.score += bonus;
      state.cleared[state.level] = true;
      chime("clear");
      state.mode = state.cleared.every(Boolean) ? "final" : "clear";
      say(`${level().name} complete. Time bonus ${bonus}. Score ${state.score}.`);
    } else {
      toast(`Found: ${level().diffs[best].label}. ${remaining()} still hiding.`);
    }
  } else {
    state.mistakes++;
    state.score = Math.max(0, state.score - 40);
    state.left = Math.max(0, state.left - 5);
    state.shake = performance.now() + 260;
    state.wrong.push({ panel, x, y, until: performance.now() + 700 });
    chime("wrong");
    toast("Nothing different there — minus 5 seconds.", 1600);
  }
}

function useHint() {
  if (state.mode !== "play" || state.hints <= 0) return;
  const open = level().diffs.map((d, i) => i).filter((i) => !state.found.has(i));
  if (!open.length) return;
  state.hints--;
  state.score = Math.max(0, state.score - 75);
  state.hintIdx = open[Math.floor(Math.random() * open.length)];
  state.hintUntil = performance.now() + 2400;
  chime("hint");
  toast("The lantern keeper circles one hiding place…", 2000);
}

/* ---------- input ---------- */
function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) };
}
const BUTTONS = [
  { id: "hint", x: 1036, y: 724, w: 104, h: 52, label: () => `Hint · ${state.hints}` },
  { id: "restart", x: 1152, y: 724, w: 100, h: 52, label: () => "Restart" },
];
canvas.addEventListener("pointermove", (e) => { state.hover = toGame(e); });
canvas.addEventListener("pointerdown", (e) => {
  const p = toGame(e);
  if (state.mode === "title") { chime("click"); startLevel(0, false); return; }
  if (state.mode === "clear" || state.mode === "timeout") {
    chime("click");
    startLevel(state.mode === "clear" ? (state.level + 1) % 3 : state.level);
    return;
  }
  if (state.mode === "final") { chime("click"); startLevel(0, false); return; }
  for (const b of BUTTONS) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      if (b.id === "hint") useHint(); else startLevel(state.level);
      return;
    }
  }
  PANELS.forEach((panel, i) => {
    const x = p.x - panel.x, y = p.y - panel.y;
    if (x >= 0 && x <= PANEL && y >= 0 && y <= PANEL) {
      state.cross = { panel: i, x, y, show: state.cross.show };
      tryMark(i, x, y);
    }
  });
});
window.addEventListener("keydown", (e) => {
  const k = e.key;
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(k)) e.preventDefault();
  if (state.mode === "title" && (k === "Enter" || k === " ")) { startLevel(0, false); return; }
  if ((state.mode === "clear" || state.mode === "timeout" || state.mode === "final") && (k === "Enter" || k === " ")) {
    if (state.mode === "final") startLevel(0, false);
    else startLevel(state.mode === "clear" ? (state.level + 1) % 3 : state.level);
    return;
  }
  const step = e.shiftKey ? 6 : 22;
  if (k.startsWith("Arrow")) {
    state.cross.show = true;
    if (k === "ArrowLeft") state.cross.x -= step;
    if (k === "ArrowRight") state.cross.x += step;
    if (k === "ArrowUp") state.cross.y -= step;
    if (k === "ArrowDown") state.cross.y += step;
    if (state.cross.x < 0) { state.cross.panel = 0; state.cross.x = PANEL; }
    if (state.cross.x > PANEL) { state.cross.panel = 1; state.cross.x = 0; }
    state.cross.x = Math.max(0, Math.min(PANEL, state.cross.x));
    state.cross.y = Math.max(0, Math.min(PANEL, state.cross.y));
  } else if (k === "Tab") {
    e.preventDefault();
    state.cross.panel = 1 - state.cross.panel;
    state.cross.show = true;
  } else if (k === "Enter" || k === " ") {
    tryMark(state.cross.panel, state.cross.x, state.cross.y);
  } else if (k === "h" || k === "H") useHint();
  else if (k === "r" || k === "R") startLevel(state.level);
  else if (k === "m" || k === "M") { setMuted(!isMuted()); toast(isMuted() ? "Sound off." : "Sound on.", 1200); }
  else if (["1", "2", "3"].includes(k)) startLevel(Number(k) - 1);
});

/* ---------- drawing ---------- */
function rr(x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function text(str, x, y, size, col, align = "left", weight = "bold", font = "Georgia, serif") {
  c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align; c.textBaseline = "middle"; c.fillStyle = col;
  c.fillText(str, x, y);
}
function fmtTime(s) {
  s = Math.max(0, Math.ceil(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function drawPanel(i, now) {
  const p = PANELS[i];
  c.save();
  const shakeX = now < state.shake ? Math.sin(now / 18) * 4 : 0;
  c.translate(p.x + shakeX, p.y);
  // frame + painting
  rr(-6, -6, PANEL + 12, PANEL + 12, 14); c.fillStyle = "#c9a227"; c.fill();
  rr(-3, -3, PANEL + 6, PANEL + 6, 11); c.fillStyle = "#2a1f3d"; c.fill();
  c.save();
  rr(0, 0, PANEL, PANEL, 8); c.clip();
  drawScene(c, level().id, i);
  // hint pulse
  if (state.hintIdx >= 0 && now < state.hintUntil && !state.found.has(state.hintIdx)) {
    const d = level().diffs[state.hintIdx];
    const pulse = 1 + Math.sin(now / 160) * 0.16;
    c.beginPath(); c.arc(d.x, d.y, d.r * pulse, 0, Math.PI * 2);
    c.strokeStyle = "rgba(255,214,90,.95)"; c.lineWidth = 5; c.setLineDash([12, 9]); c.stroke();
    c.setLineDash([]);
  }
  // found markers on both panels
  for (const idx of state.found) {
    const d = level().diffs[idx];
    c.beginPath(); c.arc(d.x, d.y, d.r * 0.78, 0, Math.PI * 2);
    c.strokeStyle = "rgba(20,40,30,.55)"; c.lineWidth = 9; c.stroke();
    c.beginPath(); c.arc(d.x, d.y, d.r * 0.78, 0, Math.PI * 2);
    c.strokeStyle = "#37e08b"; c.lineWidth = 5; c.stroke();
    c.beginPath(); c.arc(d.x, d.y, 5, 0, Math.PI * 2); c.fillStyle = "#37e08b"; c.fill();
    // tick badge
    c.beginPath(); c.arc(d.x + d.r * 0.55, d.y - d.r * 0.55, 13, 0, Math.PI * 2);
    c.fillStyle = "#1d9e63"; c.fill();
    c.strokeStyle = "#eafff2"; c.lineWidth = 3.4; c.lineCap = "round"; c.lineJoin = "round";
    c.beginPath();
    c.moveTo(d.x + d.r * 0.55 - 6, d.y - d.r * 0.55);
    c.lineTo(d.x + d.r * 0.55 - 1.5, d.y - d.r * 0.55 + 5);
    c.lineTo(d.x + d.r * 0.55 + 7, d.y - d.r * 0.55 - 5);
    c.stroke();
  }
  // wrong marks
  state.wrong = state.wrong.filter((w) => now < w.until);
  for (const w of state.wrong) {
    if (w.panel !== i) continue;
    c.strokeStyle = "#ff5a4e"; c.lineWidth = 6; c.lineCap = "round";
    c.beginPath();
    c.moveTo(w.x - 14, w.y - 14); c.lineTo(w.x + 14, w.y + 14);
    c.moveTo(w.x + 14, w.y - 14); c.lineTo(w.x - 14, w.y + 14);
    c.stroke();
  }
  // brass crosshair
  if (state.cross.show && state.cross.panel === i && state.mode === "play") {
    const { x, y } = state.cross;
    c.strokeStyle = "rgba(30,20,10,.6)"; c.lineWidth = 7;
    c.beginPath(); c.arc(x, y, 26, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = "#ffd65a"; c.lineWidth = 3.6;
    c.beginPath(); c.arc(x, y, 26, 0, Math.PI * 2); c.stroke();
    c.lineWidth = 3;
    for (const [dx, dy] of [[0, -38], [0, 38], [-38, 0], [38, 0]]) {
      c.beginPath(); c.moveTo(x + dx * 0.72, y + dy * 0.72); c.lineTo(x + dx, y + dy); c.stroke();
    }
    c.beginPath(); c.arc(x, y, 3.4, 0, Math.PI * 2); c.fillStyle = "#ffd65a"; c.fill();
  }
  c.restore();
  // caption tab
  rr(14, PANEL - 40, 150, 28, 8); c.fillStyle = "rgba(24,16,40,.82)"; c.fill();
  text(i === 0 ? "THE ORIGINAL" : "THE COPY", 89, PANEL - 25, 14, "#ffe9b0", "center", "bold", "Verdana, sans-serif");
  c.restore();
}

function drawHud(now) {
  text("🏮 Lantern Alley", 28, 36, 34, "#ffe9b0");
  text(`${level().name} — ${level().place}`, 28, 74, 19, "#cfc4ea", "left", "normal");
  // remaining counter, the heart of the HUD
  rr(492, 12, 282, 84, 16); c.fillStyle = "#8c2f2a"; c.fill();
  rr(492, 12, 282, 84, 16); c.strokeStyle = "#f2c14e"; c.lineWidth = 3; c.stroke();
  text(String(remaining()), 552, 52, 56, "#ffffff", "center");
  text(remaining() === 1 ? "difference" : "differences", 678, 38, 19, "#ffe9b0", "center", "bold", "Verdana, sans-serif");
  text("still hiding", 678, 62, 19, "#ffe9b0", "center", "bold", "Verdana, sans-serif");
  // found pips, centred under the counter
  const pipX = 633 - ((level().diffs.length - 1) * 24) / 2;
  level().diffs.forEach((d, i) => {
    c.beginPath(); c.arc(pipX + i * 24, 88, 7, 0, Math.PI * 2);
    c.fillStyle = state.found.has(i) ? "#37e08b" : "rgba(255,255,255,.28)"; c.fill();
  });
  text(`Found ${state.found.size} / ${level().diffs.length}`, 796, 34, 21, "#eafff2");
  const urgent = state.left <= 30 && state.mode === "play";
  text(`⏱ ${fmtTime(state.left)}`, 796, 68, 24, urgent && Math.floor(now / 400) % 2 ? "#ff8a7a" : "#ffe9b0");
  text(`Score ${state.score}`, 962, 34, 21, "#eafff2");
  text(`Mistakes ${state.mistakes}`, 962, 68, 18, "#cfc4ea", "left", "normal");
  text(`Scene ${state.level + 1} / 3`, 1252, 34, 19, "#ffe9b0", "right");
  text(state.cleared.map((v) => (v ? "★" : "☆")).join(" "), 1252, 68, 22, "#f2c14e", "right");
}

function drawBottom(now) {
  if (now < state.toastUntil && state.toast) {
    rr(28, 728, 724, 52, 12); c.fillStyle = "rgba(24,16,40,.88)"; c.fill();
    rr(28, 728, 724, 52, 12); c.strokeStyle = "rgba(242,193,78,.6)"; c.lineWidth = 2; c.stroke();
    text(state.toast, 48, 755, 19, "#ffe9b0", "left", "normal");
  } else {
    text("Click a difference on either picture · Arrows + Enter · H hint · 1–3 scenes · M sound", 28, 755, 17, "#a99cc9", "left", "normal", "Verdana, sans-serif");
  }
  for (const b of BUTTONS) {
    const hot = state.hover && state.hover.x >= b.x && state.hover.x <= b.x + b.w && state.hover.y >= b.y && state.hover.y <= b.y + b.h;
    rr(b.x, b.y, b.w, b.h, 12); c.fillStyle = hot ? "#a83a32" : "#8c2f2a"; c.fill();
    rr(b.x, b.y, b.w, b.h, 12); c.strokeStyle = "#f2c14e"; c.lineWidth = 2.4; c.stroke();
    text(b.label(), b.x + b.w / 2, b.y + b.h / 2 + 1, 19, "#ffffff", "center", "bold", "Verdana, sans-serif");
  }
  text("found = green ring on both", 768, 755, 15, "#8fd8ae", "left", "normal", "Verdana, sans-serif");
}

function overlay(title, lines, cta) {
  c.fillStyle = "rgba(16,10,32,.72)"; c.fillRect(0, 0, W, H);
  rr(340, 218, 600, 364, 24); c.fillStyle = "#241a42"; c.fill();
  rr(340, 218, 600, 364, 24); c.strokeStyle = "#f2c14e"; c.lineWidth = 3.4; c.stroke();
  text(title, W / 2, 292, 46, "#ffe9b0", "center");
  lines.forEach((ln, i) => text(ln, W / 2, 352 + i * 34, 21, "#e6def7", "center", "normal"));
  rr(500, 492, 280, 60, 14); c.fillStyle = "#8c2f2a"; c.fill();
  rr(500, 492, 280, 60, 14); c.strokeStyle = "#f2c14e"; c.lineWidth = 2.6; c.stroke();
  text(cta, W / 2, 523, 23, "#ffffff", "center", "bold", "Verdana, sans-serif");
}

function frame(now) {
  const dt = Math.min(0.1, (now - state.lastTick) / 1000);
  state.lastTick = now;
  if (state.mode === "play" && !shot) {
    state.left -= dt;
    if (state.left <= 0) {
      state.left = 0;
      state.mode = "timeout";
      chime("wrong");
      say(`Time up on ${level().name}. ${remaining()} differences were still hiding.`);
    }
  }
  const bg = c.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#1d1638"); bg.addColorStop(0.6, "#2a1f4a"); bg.addColorStop(1, "#191233");
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  drawHud(now);
  drawPanel(0, now);
  drawPanel(1, now);
  drawBottom(now);
  if (state.mode === "title") {
    overlay("🏮 Lantern Alley", [
      "Three paintings, each copied with a few quiet lies.",
      "Click every difference — on either picture.",
      "Green rings mark your finds on both sides;",
      "the red counter says how many still hide.",
      "Mouse, or arrow keys + Enter. H for a hint.",
    ], "▶  Start hunting");
  } else if (state.mode === "clear") {
    overlay(`${level().name} — solved!`, [
      `All ${level().diffs.length} differences found, ${state.mistakes} mistake${state.mistakes === 1 ? "" : "s"}.`,
      `Time left ${fmtTime(state.left)} · Score ${state.score}`,
      state.cleared.map((v, i) => `${v ? "★" : "☆"} ${LEVELS[i].name}`).join("   "),
    ], "Next painting ▶");
  } else if (state.mode === "final") {
    overlay("🏆 Keeper of the Lanterns", [
      "Every lie in all three paintings, found.",
      `Final score ${state.score}.`,
      "The alley, the harbor and the tea garden",
      "agree with themselves again — thanks to you.",
    ], "Play again ▶");
  } else if (state.mode === "timeout") {
    overlay("The lanterns went out…", [
      `${remaining()} difference${remaining() === 1 ? " was" : "s were"} still hiding in ${level().name}.`,
      `Score ${state.score}. The paintings are patient.`,
    ], "Try again ▶");
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
say(shot ? state.toast : "Lantern Alley. Press Enter or click to start.");
