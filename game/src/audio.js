// audio.js — one job: small synthesized sounds, no audio files.
// WebAudio oscillators only; created lazily on the first click so the
// page never asks for anything before the player acts.

let audioCtx = null;
let muted = false;

function ensureAudio() {
  if (audioCtx) return audioCtx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AC();
  } catch (e) {
    audioCtx = null;
  }
  return audioCtx;
}

function tone(freq, dur, type, vol, when) {
  const ctx = ensureAudio();
  if (!ctx || muted) return;
  try {
    const t0 = ctx.currentTime + (when || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  } catch (e) { /* sound is decoration; never break the game */ }
}

function playSound(name) {
  if (name === 'blip') tone(660, 0.08, 'triangle', 0.08);
  else if (name === 'select') tone(520, 0.07, 'triangle', 0.09);
  else if (name === 'start') {
    tone(392, 0.16, 'triangle', 0.1);
    tone(523, 0.16, 'triangle', 0.1, 0.12);
    tone(659, 0.24, 'triangle', 0.1, 0.24);
  } else if (name === 'door') {
    tone(180, 0.2, 'sawtooth', 0.05);
    tone(240, 0.14, 'triangle', 0.07, 0.08);
  } else if (name === 'use') tone(880, 0.1, 'sine', 0.08);
  else if (name === 'pickup') {
    tone(784, 0.1, 'triangle', 0.1);
    tone(1047, 0.18, 'triangle', 0.1, 0.09);
  } else if (name === 'bell') {
    // a bell toll: fundamental + harmonics, long decay
    tone(392, 1.6, 'sine', 0.16);
    tone(587, 1.2, 'sine', 0.08, 0.02);
    tone(784, 0.9, 'sine', 0.05, 0.04);
  } else if (name === 'win') {
    tone(523, 0.2, 'triangle', 0.11);
    tone(659, 0.2, 'triangle', 0.11, 0.15);
    tone(784, 0.2, 'triangle', 0.11, 0.3);
    tone(1047, 0.5, 'triangle', 0.11, 0.45);
    tone(392, 1.4, 'sine', 0.12, 0.5);
  }
}

function unlockAudio() {
  const ctx = ensureAudio();
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
