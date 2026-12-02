// audio.js — a few soft chimes on the game's own WebAudio clock: a pour for
// watering, a pluck for planting, a bell for harvest and a low note for the
// end of a day. No sound files: every tone is synthesised here.

let ctx = null;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.06, when = 0) {
  const a = audio();
  if (!a) return;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(gain, a.currentTime + when);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + when + dur);
  o.connect(g).connect(a.destination);
  o.start(a.currentTime + when);
  o.stop(a.currentTime + when + dur + 0.05);
}

export const sfx = {
  pour() { tone(520, 0.15, 'triangle'); tone(660, 0.12, 'sine', 0.04, 0.05); },
  plant() { tone(392, 0.18, 'triangle'); },
  harvest() { tone(523, 0.14, 'sine'); tone(659, 0.14, 'sine', 0.05, 0.09); tone(784, 0.2, 'sine', 0.05, 0.18); },
  compost() { tone(180, 0.2, 'sawtooth', 0.03); },
  dayEnd() { tone(196, 0.3, 'sine', 0.05); },
  coin() { tone(880, 0.1, 'square', 0.03); },
  refill() { tone(300, 0.2, 'sine', 0.05); },
};
