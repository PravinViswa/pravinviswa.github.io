/** Synthesized cockpit audio — no files, all Web Audio. Starts only after a user click. */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let hum: GainNode | null = null;
let engineBus: GainNode | null = null;
let fxBus: GainNode | null = null;
const ls = typeof localStorage !== "undefined" ? localStorage : null;
const num = (k: string, d: number) => { const v = parseFloat(ls?.getItem(k) ?? ""); return isNaN(v) ? d : Math.min(1, Math.max(0, v)); };
let muted = ls?.getItem("ship-muted") === "1";
let engineVol = num("ship-vol-engine", 0.6);
let fxVol = num("ship-vol-fx", 0.8);
const listeners = new Set<(m: boolean) => void>();

const ac = () => {
  if (!ctx) {
    const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!C) return null;
    ctx = new C();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.6;
    master.connect(ctx.destination);
    engineBus = ctx.createGain(); engineBus.gain.value = engineVol; engineBus.connect(master);
    fxBus = ctx.createGain(); fxBus.gain.value = fxVol; fxBus.connect(master);
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
};

const noiseBuffer = (c: AudioContext, secs = 2) => {
  const b = c.createBuffer(1, c.sampleRate * secs, c.sampleRate);
  const d = b.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; } // brown noise
  return b;
};

/** Low engine rumble + soft drone, looped. */
export const startAmbience = () => {
  const c = ac(); if (!c || !engineBus || hum) return;
  hum = c.createGain(); hum.gain.value = 0; hum.connect(engineBus!);
  const n = c.createBufferSource(); n.buffer = noiseBuffer(c, 4); n.loop = true;
  const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 180;
  n.connect(lp).connect(hum); n.start();
  [55, 82.5].forEach((f, i) => {
    const o = c.createOscillator(); o.type = "sine"; o.frequency.value = f;
    const g = c.createGain(); g.gain.value = i ? 0.025 : 0.05;
    const lfo = c.createOscillator(); lfo.frequency.value = 0.15 + i * 0.07;
    const lg = c.createGain(); lg.gain.value = 0.02; lfo.connect(lg).connect(g.gain); lfo.start();
    o.connect(g).connect(hum!); o.start();
  });
  hum.gain.linearRampToValueAtTime(0.35, c.currentTime + 2.5);
};

/** Haptic buzz on devices that support it; off for reduced motion. */
export const buzz = (p: number | number[]) => {
  try {
    if (typeof navigator === "undefined" || !("vibrate" in navigator)) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    navigator.vibrate(p);
  } catch { /* ignore */ }
};

/** Mechanical toggle click. */
export const playSwitch = (on = true) => {
  buzz(on ? 12 : 8);
  const c = ac(); if (!c || !fxBus) return;
  const t = c.currentTime;
  const s = c.createBufferSource(); s.buffer = noiseBuffer(c, 0.05);
  const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = on ? 3200 : 2200; bp.Q.value = 2;
  const g = c.createGain(); g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
  s.connect(bp).connect(g).connect(fxBus!); s.start(t);
  const o = c.createOscillator(); o.frequency.value = on ? 1200 : 800;
  const og = c.createGain(); og.gain.setValueAtTime(0.05, t + 0.04); og.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
  o.connect(og).connect(fxBus!); o.start(t + 0.04); o.stop(t + 0.15);
};

/** Short confirm beep (system online). */
export const playBeep = (pitch = 880) => {
  buzz(20);
  const c = ac(); if (!c || !fxBus) return;
  const t = c.currentTime;
  const o = c.createOscillator(); o.type = "triangle"; o.frequency.value = pitch;
  const g = c.createGain(); g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
  o.connect(g).connect(fxBus!); o.start(t); o.stop(t + 0.2);
};

/** Filtered-noise whoosh for scene transitions; longer + rising for warp. */
export const playWhoosh = (secs = 1.2, rise = false) => {
  buzz(rise ? [40, 60, 60, 60, 90, 60, 140] : [25, 40, 25]);
  const c = ac(); if (!c || !fxBus) return;
  const t = c.currentTime;
  const s = c.createBufferSource(); s.buffer = noiseBuffer(c, secs + 0.2);
  const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 1.2;
  bp.frequency.setValueAtTime(rise ? 150 : 900, t);
  bp.frequency.exponentialRampToValueAtTime(rise ? 2400 : 200, t + secs);
  const g = c.createGain(); g.gain.setValueAtTime(0.001, t);
  g.gain.exponentialRampToValueAtTime(rise ? 1.2 : 0.6, t + secs * 0.6);
  g.gain.exponentialRampToValueAtTime(0.001, t + secs);
  s.connect(bp).connect(g).connect(fxBus!); s.start(t); s.stop(t + secs + 0.2);
  if (rise) {
    const o = c.createOscillator(); o.type = "sawtooth";
    o.frequency.setValueAtTime(40, t); o.frequency.exponentialRampToValueAtTime(160, t + secs);
    const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 300;
    const og = c.createGain(); og.gain.setValueAtTime(0.001, t); og.gain.exponentialRampToValueAtTime(0.12, t + secs * 0.7); og.gain.exponentialRampToValueAtTime(0.001, t + secs);
    o.connect(lp).connect(og).connect(fxBus!); o.start(t); o.stop(t + secs);
  }
};

export const isMuted = () => muted;
export const setMuted = (m: boolean) => {
  muted = m;
  localStorage.setItem("ship-muted", m ? "1" : "0");
  if (ctx && master) master.gain.setTargetAtTime(m ? 0 : 0.6, ctx.currentTime, 0.1);
  listeners.forEach((l) => l(m));
};
export const onMute = (l: (m: boolean) => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export const getVolumes = () => ({ engine: engineVol, fx: fxVol });
export const setVolume = (kind: "engine" | "fx", v: number) => {
  v = Math.min(1, Math.max(0, v));
  if (kind === "engine") engineVol = v; else fxVol = v;
  ls?.setItem(`ship-vol-${kind}`, String(v));
  const bus = kind === "engine" ? engineBus : fxBus;
  if (ctx && bus) bus.gain.setTargetAtTime(v, ctx.currentTime, 0.05);
};
