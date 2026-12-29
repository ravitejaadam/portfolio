let audioCtx = null;
let noiseBuffer = null;
let enabled = false;
let lastClickMs = 0;

const COOLDOWN_MS = 60;

function getOrCreateContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  return audioCtx;
}

function getNoiseBuffer(ctx) {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.max(1, Math.floor(ctx.sampleRate * 0.02)); // ~20ms buffer
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    const decay = 1 - i / length;
    data[i] = (Math.random() * 2 - 1) * decay;
  }
  noiseBuffer = buffer;
  return noiseBuffer;
}

function triggerDualTransient(ctx) {
  const now = ctx.currentTime;

  // 1. Primary transient: crisp 2400 Hz filtered noise snap (~16ms)
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(2200, now);
  filter.Q.setValueAtTime(1.0, now);

  const snapGain = ctx.createGain();
  snapGain.gain.setValueAtTime(0.26, now);
  snapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.016);

  noise.connect(filter);
  filter.connect(snapGain);
  snapGain.connect(ctx.destination);

  noise.start(now);
  noise.stop(now + 0.018);

  // 2. Body resonance: punchy triangle thump (320 Hz -> 140 Hz, ~28ms)
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(320, now);
  osc.frequency.exponentialRampToValueAtTime(140, now + 0.028);

  const bodyGain = ctx.createGain();
  bodyGain.gain.setValueAtTime(0.22, now);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);

  osc.connect(bodyGain);
  bodyGain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.03);
}

function triggerBackgroundTap(ctx) {
  const now = ctx.currentTime;

  // 1. Dry percussive woodblock / tactile pop (540 Hz -> 240 Hz, ~24ms)
  const popOsc = ctx.createOscillator();
  popOsc.type = 'sine';
  popOsc.frequency.setValueAtTime(540, now);
  popOsc.frequency.exponentialRampToValueAtTime(240, now + 0.024);

  const popGain = ctx.createGain();
  popGain.gain.setValueAtTime(0.24, now);
  popGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);

  popOsc.connect(popGain);
  popGain.connect(ctx.destination);

  popOsc.start(now);
  popOsc.stop(now + 0.028);

  // 2. Micro-spark bandpass transient (~8ms, 1800 Hz)
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);

  const band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.setValueAtTime(1800, now);
  band.Q.setValueAtTime(2.5, now);

  const sparkGain = ctx.createGain();
  sparkGain.gain.setValueAtTime(0.14, now);
  sparkGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.008);

  noise.connect(band);
  band.connect(sparkGain);
  sparkGain.connect(ctx.destination);

  noise.start(now);
  noise.stop(now + 0.01);
}

export function isClickAudioEnabled() {
  return enabled;
}

export function setClickAudioEnabled(next) {
  enabled = Boolean(next);
  if (!enabled) return false;

  try {
    const ctx = getOrCreateContext();
    if (!ctx) return enabled;
    if (ctx.state === 'suspended') {
      ctx
        .resume()
        .then(() => {
          lastClickMs = performance.now();
          triggerDualTransient(ctx);
        })
        .catch(() => {});
    } else {
      lastClickMs = performance.now();
      triggerDualTransient(ctx);
    }
  } catch {
    // Ignore blocked AudioContext errors
  }

  return enabled;
}

export function playMechanicalClick() {
  if (!enabled) return;

  const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (nowMs - lastClickMs < COOLDOWN_MS) return;
  lastClickMs = nowMs;

  try {
    const ctx = getOrCreateContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx
        .resume()
        .then(() => triggerDualTransient(ctx))
        .catch(() => {});
      return;
    }
    triggerDualTransient(ctx);
  } catch {
    // Ignore blocked/suspended AudioContext errors
  }
}

export function playBackgroundClick() {
  if (!enabled) return;

  const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (nowMs - lastClickMs < COOLDOWN_MS) return;
  lastClickMs = nowMs;

  try {
    const ctx = getOrCreateContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx
        .resume()
        .then(() => triggerBackgroundTap(ctx))
        .catch(() => {});
      return;
    }
    triggerBackgroundTap(ctx);
  } catch {
    // Ignore blocked/suspended AudioContext errors
  }
}
