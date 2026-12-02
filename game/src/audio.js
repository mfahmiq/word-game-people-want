// Sound: tiny synthesized bleeps through WebAudio, no audio files. The audio
// context is created on the first user gesture, so it never blocks the page.
let ctx = null;

function audio() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = AC ? new AC() : null;
  } catch {
    ctx = null;
  }
  return ctx;
}

function blip(freq, ms, type, gainValue, when = 0) {
  const ac = audio();
  if (!ac) return;
  try {
    if (ac.state === 'suspended') void ac.resume();
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(gainValue, ac.currentTime + when);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + ms / 1000);
    osc.connect(gain).connect(ac.destination);
    osc.start(ac.currentTime + when);
    osc.stop(ac.currentTime + when + ms / 1000 + 0.02);
  } catch {
    // Sound is garnish: a failure here must never break the game.
  }
}

export function soundPick() { blip(520, 70, 'sine', 0.08); }
export function soundUnpick() { blip(300, 60, 'sine', 0.06); }
export function soundBrew() {
  blip(392, 90, 'triangle', 0.1);
  blip(523, 90, 'triangle', 0.1, 0.07);
  blip(659, 140, 'triangle', 0.1, 0.14);
}
export function soundOrder() {
  blip(784, 100, 'sine', 0.1);
  blip(1047, 160, 'sine', 0.1, 0.08);
}
export function soundBad() { blip(140, 160, 'sawtooth', 0.05); }
export function soundBubble() { blip(880 + Math.random() * 320, 50, 'sine', 0.03); }
export function soundTick() { blip(660, 40, 'square', 0.03); }
