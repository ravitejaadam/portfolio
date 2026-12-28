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
  const length = Math.max(1, Math.floor(ctx.sampleRate * 0.012)); // ~12ms buffer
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

  // 1. Primary transient: short 2400 Hz filtered noise snap (~10ms)
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(2400, now);
  filter.Q.setValueAtTime(0.9, now);

  const snapGain = ctx.createGain();
  snapGain.gain.setValueAtTime(0.045, now);
  snapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.01);

  noise.connect(filter);
  filter.connect(snapGain);
  snapGain.connect(ctx.destination);

  noise.start(now);
  noise.stop(now + 0.011);

  // 2. Soft body resonance: brief low triangle thump (180 Hz -> 85 Hz, ~18ms, gain <= 0.05)
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(180, now);
  osc.frequency.exponentialRampToValueAtTime(85, now + 0.018);

  const bodyGain = ctx.createGain();
  bodyGain.gain.setValueAtTime(0.04, now);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);

  osc.connect(bodyGain);
  bodyGain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.02);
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
