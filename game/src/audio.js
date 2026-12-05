// audio.js — tiny WebAudio feedback bleeps, generated offline with no sound files.
let context = null;
let enabled = true;

export function setSoundEnabled(value) {
  enabled = value;
}

export function isSoundEnabled() {
  return enabled;
}

function tone(frequency, seconds, delay = 0, type = "sine", volume = 0.08) {
  if (!enabled) return;
  try {
    context ??= new (window.AudioContext || window.webkitAudioContext)();
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + seconds);
  } catch {
    // Sound is decoration; a blocked AudioContext must never break the game.
  }
}

export function playTile(position) {
  tone(420 + position * 55, 0.09, 0, "triangle", 0.05);
}

export function playLink(combo) {
  tone(660, 0.12, 0, "triangle");
  tone(880 + combo * 40, 0.16, 0.09, "triangle");
}

export function playEcho() {
  tone(990, 0.14, 0, "sine");
  tone(1320, 0.2, 0.1, "sine");
}

export function playReverse() {
  tone(880, 0.12, 0, "square", 0.04);
  tone(587, 0.12, 0.1, "square", 0.04);
  tone(880, 0.18, 0.2, "square", 0.04);
}

export function playReject() {
  tone(196, 0.18, 0, "sawtooth", 0.045);
}

export function playWin() {
  [523, 659, 784, 1047].forEach((note, i) => tone(note, 0.24, i * 0.13, "triangle", 0.09));
}

export function playLose() {
  [392, 330, 262].forEach((note, i) => tone(note, 0.26, i * 0.16, "triangle", 0.08));
}
