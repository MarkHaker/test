// ===== WebAudio: бипы POST и интерфейсные звуки =====
let ctx = null;
function ac() { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); return ctx; }
function tone(freq, dur, type = 'square', vol = 0.04, when = 0) {
  try {
    const a = ac(); const o = a.createOscillator(); const g = a.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, a.currentTime + when);
    g.gain.linearRampToValueAtTime(vol, a.currentTime + when + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + when + dur);
    o.connect(g); g.connect(a.destination);
    o.start(a.currentTime + when); o.stop(a.currentTime + when + dur + 0.05);
  } catch (e) { /* no audio */ }
}
export const sfx = {
  click() { tone(1400, 0.03, 'square', 0.015); },
  buy()   { tone(880, 0.08, 'sine', 0.05); tone(1320, 0.1, 'sine', 0.05, 0.08); },
  error() { tone(160, 0.25, 'sawtooth', 0.06); },
  ok()    { tone(660, 0.09, 'sine', 0.05); tone(990, 0.12, 'sine', 0.05, 0.1); tone(1320, 0.18, 'sine', 0.05, 0.2); },
  postBeep() { tone(880, 0.35, 'square', 0.09); },
  errLongTwoShort() { tone(880, 0.5, 'square', 0.09); tone(880, 0.12, 'square', 0.09, 0.7); tone(880, 0.12, 'square', 0.09, 0.95); },
  coin()  { tone(1567, 0.06, 'square', 0.05); tone(2093, 0.2, 'square', 0.05, 0.06); },
  smoke() { tone(90, 0.8, 'sawtooth', 0.08); },
};
