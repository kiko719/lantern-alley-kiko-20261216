// Tiny WebAudio chimes — synthesized, so the game ships no sound files.
let ctx = null;
let muted = false;

export function setMuted(v) { muted = v; }
export function isMuted() { return muted; }

function tone(freq, t0, dur, type = "sine", gain = 0.16) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t0); o.stop(t0 + dur + 0.02);
}

export function chime(kind) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    const t = ctx.currentTime;
    if (kind === "find") { tone(880, t, 0.22); tone(1318, t + 0.09, 0.3); tone(1760, t + 0.18, 0.36, "sine", 0.1); }
    else if (kind === "wrong") { tone(196, t, 0.22, "triangle", 0.14); tone(147, t + 0.1, 0.28, "triangle", 0.12); }
    else if (kind === "hint") { tone(1046, t, 0.3, "sine", 0.1); tone(1568, t + 0.14, 0.34, "sine", 0.08); }
    else if (kind === "clear") { [659, 880, 1046, 1318, 1760].forEach((f, i) => tone(f, t + i * 0.11, 0.42, "sine", 0.13)); }
    else if (kind === "click") { tone(660, t, 0.08, "triangle", 0.07); }
  } catch { /* sound is decoration; never break the game for it */ }
}
