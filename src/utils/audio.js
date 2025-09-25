// Lightweight audio manager using WebAudio API (no assets required)
let ctx;
function getCtx() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { /* ignore */ }
  }
  return ctx;
}
function beep({ freq = 440, duration = 120, type = 'sine', gain = 0.05 } = {}) {
  const ac = getCtx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.value = gain;
  osc.connect(g);
  g.connect(ac.destination);
  const now = ac.currentTime;
  osc.start(now);
  osc.stop(now + duration / 1000);
}
export function sfxDeal() {
  beep({ freq: 880, duration: 50, type: 'triangle', gain: 0.03 });
}
export function sfxBet() {
  beep({ freq: 320, duration: 80, type: 'square', gain: 0.04 });
}
export function sfxWin() {
  beep({ freq: 660, duration: 120, type: 'sine', gain: 0.06 });
  setTimeout(() => beep({ freq: 880, duration: 120, type: 'sine', gain: 0.06 }), 130);
}
export function sfxLose() {
  beep({ freq: 240, duration: 160, type: 'sawtooth', gain: 0.05 });
}
export function sfxClick() {
  beep({ freq: 520, duration: 60, type: 'square', gain: 0.04 });
}
