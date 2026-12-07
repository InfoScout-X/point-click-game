// The Lamplighter's Last Night — synthesised sound, no audio files.
// WebAudio only, started on the first user gesture; M toggles mute.

let audioCtx = null;
let muted = false;

export function ensureAudio() {
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, start, dur, type, gain) {
  if (muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(0, ctx.currentTime + start);
  amp.gain.linearRampToValueAtTime(gain, ctx.currentTime + start + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + dur + 0.05);
}

export function playClick() {
  tone(620, 0, 0.07, 'triangle', 0.08);
}

export function playPage() {
  if (muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const len = ctx.sampleRate * 0.18;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) * 0.12;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.connect(ctx.destination);
  src.start();
}

export function playKey() {
  tone(1240, 0, 0.1, 'sine', 0.1);
  tone(1860, 0.06, 0.14, 'sine', 0.08);
}

export function playUnlock() {
  tone(320, 0, 0.09, 'square', 0.05);
  tone(480, 0.09, 0.12, 'square', 0.05);
}

export function playWin() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((n, i) => tone(n, i * 0.14, 0.5, 'triangle', 0.1));
}
