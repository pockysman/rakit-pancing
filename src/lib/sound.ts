type AudioContextConstructor = typeof AudioContext;

let audioCtx: AudioContext | null = null;
let masterBus: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let lastHoverTime = 0;

const MIN_GAIN = 0.0001;

function safeFreq(freq: number): number {
  return Math.max(40, Math.min(18000, freq));
}

function safeGain(gain: number): number {
  return Math.max(MIN_GAIN, gain);
}

function jitter(value: number, amount = 0.04): number {
  return value * (1 + (Math.random() * 2 - 1) * amount);
}

function getAudioContext(createIfMissing = true): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    if (!createIfMissing) return null;
    const Ctx: AudioContextConstructor | undefined =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: AudioContextConstructor })
        .webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
    masterBus = null;
  }
  if (audioCtx.state === "suspended" && createIfMissing) {
    void audioCtx.resume().catch(() => undefined);
  }
  return audioCtx;
}

/**
 * Shared cozy close-mic master bus:
 * gentle low-pass warmth (~5.2 kHz) -> soft DynamicsCompressor -> master gain.
 * Keeps metallic "krench" & reel "krekek" crisp yet velvety on headphones.
 */
function getMasterBus(ctx: AudioContext): AudioNode {
  if (masterBus) return masterBus;

  const input = ctx.createGain();
  input.gain.setValueAtTime(1.0, ctx.currentTime);

  const warmthFilter = ctx.createBiquadFilter();
  warmthFilter.type = "lowpass";
  warmthFilter.frequency.setValueAtTime(5200, ctx.currentTime);
  warmthFilter.Q.setValueAtTime(0.6, ctx.currentTime);

  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-18, ctx.currentTime);
  compressor.knee.setValueAtTime(18, ctx.currentTime);
  compressor.ratio.setValueAtTime(3, ctx.currentTime);
  compressor.attack.setValueAtTime(0.004, ctx.currentTime);
  compressor.release.setValueAtTime(0.12, ctx.currentTime);

  const output = ctx.createGain();
  output.gain.setValueAtTime(0.92, ctx.currentTime);

  input.connect(warmthFilter);
  warmthFilter.connect(compressor);
  compressor.connect(output);
  output.connect(ctx.destination);

  masterBus = input;
  return masterBus;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.6);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  // Slightly pink-tilted white noise for warmer close-mic organic foley
  let b0 = 0;
  let b1 = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.96 * b0 + white * 0.08;
    b1 = 0.72 * b1 + white * 0.28;
    data[i] = Math.max(-1, Math.min(1, white * 0.62 + b1 * 0.3 + b0 * 0.15));
  }
  noiseBuffer = buffer;
  return buffer;
}

function withAudio(
  createIfMissing: boolean,
  fn: (ctx: AudioContext, dest: AudioNode) => void
): void {
  const ctx = getAudioContext(createIfMissing);
  if (!ctx) return;
  if (!createIfMissing && ctx.state !== "running") return;
  const dest = getMasterBus(ctx);
  fn(ctx, dest);
}

// ============================================================================
// Core ASMR Rakit Pancing Foley Primitives
// ============================================================================

/**
 * Single spinning-reel pawl tooth click ("krek").
 * Crisp mechanical transient + tiny spring steel ring + hollow reel-body thump.
 */
function playReelTooth(
  ctx: AudioContext,
  dest: AudioNode,
  when: number,
  options: { pitchScale?: number; volume?: number } = {}
): void {
  const pitch = jitter(options.pitchScale ?? 1, 0.05);
  const vol = jitter(options.volume ?? 0.22, 0.08);

  // 1. Crisp 9ms mechanical pawl click
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.setValueAtTime(safeFreq(2600 * pitch), when);
  band.Q.setValueAtTime(2.8, when);
  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(MIN_GAIN, when);
  nGain.gain.exponentialRampToValueAtTime(safeGain(vol * 0.95), when + 0.0018);
  nGain.gain.exponentialRampToValueAtTime(MIN_GAIN, when + 0.011);
  noise.connect(band);
  band.connect(nGain);
  nGain.connect(dest);
  noise.start(when, Math.random() * 0.35, 0.016);

  // 2. Paired steel clicker spring partials
  const ringFreqs = [1650 * pitch, 3050 * pitch];
  ringFreqs.forEach((rf, idx) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = idx === 0 ? "triangle" : "sine";
    osc.frequency.setValueAtTime(safeFreq(rf), when);
    osc.frequency.exponentialRampToValueAtTime(safeFreq(rf * 0.78), when + 0.016);
    g.gain.setValueAtTime(MIN_GAIN, when);
    g.gain.exponentialRampToValueAtTime(
      safeGain(vol * (idx === 0 ? 0.3 : 0.16)),
      when + 0.0015
    );
    g.gain.exponentialRampToValueAtTime(MIN_GAIN, when + 0.018);
    osc.connect(g);
    g.connect(dest);
    osc.start(when);
    osc.stop(when + 0.024);
  });

  // 3. Warm hollow reel-body resonance
  const body = ctx.createOscillator();
  const bGain = ctx.createGain();
  body.type = "sine";
  body.frequency.setValueAtTime(safeFreq(250 * pitch), when);
  body.frequency.exponentialRampToValueAtTime(safeFreq(140 * pitch), when + 0.022);
  bGain.gain.setValueAtTime(MIN_GAIN, when);
  bGain.gain.exponentialRampToValueAtTime(safeGain(vol * 0.42), when + 0.002);
  bGain.gain.exponentialRampToValueAtTime(MIN_GAIN, when + 0.025);
  body.connect(bGain);
  bGain.connect(dest);
  body.start(when);
  body.stop(when + 0.03);
}

/**
 * Hand-turned spinning reel burst ("krek-krek-krek-krek!").
 */
function playReelBurst(
  ctx: AudioContext,
  dest: AudioNode,
  delaysSec: number[],
  options: { pitchStart?: number; pitchStep?: number; volume?: number } = {}
): void {
  const start = options.pitchStart ?? 0.94;
  const step = options.pitchStep ?? 0.035;
  const baseVol = options.volume ?? 0.22;
  const now = ctx.currentTime;

  delaysSec.forEach((delay, idx) => {
    const slightTimeJitter = idx === 0 ? 0 : (Math.random() * 2 - 1) * 0.003;
    playReelTooth(ctx, dest, Math.max(now, now + delay + slightTimeJitter), {
      pitchScale: start + idx * step,
      volume: baseVol * (0.9 + Math.min(idx, 4) * 0.04),
    });
  });
}

/**
 * Brass snap swivel / bail-arm / hook clasp ("krench!").
 * Pre-snap metal scrape -> crisp damped inharmonic brass ring -> warm seat thump.
 */
function playMetalKrench(
  ctx: AudioContext,
  dest: AudioNode,
  when: number,
  options: { volume?: number; brightness?: number } = {}
): void {
  const vol = jitter(options.volume ?? 0.24, 0.06);
  const bright = jitter(options.brightness ?? 1.0, 0.05);

  // 1. Short metal friction pre-scrape (8ms)
  const scrape = ctx.createBufferSource();
  scrape.buffer = getNoiseBuffer(ctx);
  const sBand = ctx.createBiquadFilter();
  sBand.type = "bandpass";
  sBand.frequency.setValueAtTime(safeFreq(3100 * bright), when);
  sBand.frequency.exponentialRampToValueAtTime(safeFreq(4300 * bright), when + 0.01);
  sBand.Q.setValueAtTime(2.2, when);
  const sGain = ctx.createGain();
  sGain.gain.setValueAtTime(MIN_GAIN, when);
  sGain.gain.exponentialRampToValueAtTime(safeGain(vol * 0.72), when + 0.003);
  sGain.gain.exponentialRampToValueAtTime(MIN_GAIN, when + 0.016);
  scrape.connect(sBand);
  sBand.connect(sGain);
  sGain.connect(dest);
  scrape.start(when, Math.random() * 0.3, 0.022);

  // 2. Crisp damped inharmonic brass modes
  const snapTime = when + 0.006;
  const modes: Array<{ freq: number; amp: number; dur: number }> = [
    { freq: 1920 * bright, amp: 0.28, dur: 0.062 },
    { freq: 3380 * bright, amp: 0.2, dur: 0.048 },
    { freq: 4720 * bright, amp: 0.12, dur: 0.036 },
  ];
  modes.forEach((m) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(safeFreq(m.freq), snapTime);
    osc.frequency.exponentialRampToValueAtTime(safeFreq(m.freq * 0.96), snapTime + m.dur);
    g.gain.setValueAtTime(MIN_GAIN, snapTime);
    g.gain.exponentialRampToValueAtTime(safeGain(vol * m.amp), snapTime + 0.002);
    g.gain.exponentialRampToValueAtTime(MIN_GAIN, snapTime + m.dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(snapTime);
    osc.stop(snapTime + m.dur + 0.012);
  });

  // 3. Soft mechanical seat thump
  const thump = ctx.createOscillator();
  const tGain = ctx.createGain();
  thump.type = "triangle";
  thump.frequency.setValueAtTime(safeFreq(285 * bright), snapTime);
  thump.frequency.exponentialRampToValueAtTime(115, snapTime + 0.034);
  tGain.gain.setValueAtTime(MIN_GAIN, snapTime);
  tGain.gain.exponentialRampToValueAtTime(safeGain(vol * 0.38), snapTime + 0.0025);
  tGain.gain.exponentialRampToValueAtTime(MIN_GAIN, snapTime + 0.038);
  thump.connect(tGain);
  tGain.connect(dest);
  thump.start(snapTime);
  thump.stop(snapTime + 0.044);
}

/**
 * Warm close-mic wooden tackle-box / pier knock with optional soft hinge creak ("krrk").
 */
function playWoodBoxKnock(
  ctx: AudioContext,
  dest: AudioNode,
  when: number,
  options: { pitch?: number; volume?: number; withCreak?: boolean } = {}
): void {
  const pitch = jitter(options.pitch ?? 1.0, 0.04);
  const vol = jitter(options.volume ?? 0.2, 0.06);

  // Dual hollow wood box resonances
  const modes = [
    { freq: 165 * pitch, amp: 0.72, dur: 0.065 },
    { freq: 420 * pitch, amp: 0.34, dur: 0.04 },
  ];
  modes.forEach((m) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(safeFreq(m.freq), when);
    osc.frequency.exponentialRampToValueAtTime(safeFreq(m.freq * 0.68), when + m.dur);
    g.gain.setValueAtTime(MIN_GAIN, when);
    g.gain.exponentialRampToValueAtTime(safeGain(vol * m.amp), when + 0.003);
    g.gain.exponentialRampToValueAtTime(MIN_GAIN, when + m.dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(when);
    osc.stop(when + m.dur + 0.012);
  });

  // Short woody surface tap transient
  const tap = ctx.createBufferSource();
  tap.buffer = getNoiseBuffer(ctx);
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.setValueAtTime(safeFreq(950 * pitch), when);
  band.Q.setValueAtTime(2.4, when);
  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(MIN_GAIN, when);
  nGain.gain.exponentialRampToValueAtTime(safeGain(vol * 0.5), when + 0.002);
  nGain.gain.exponentialRampToValueAtTime(MIN_GAIN, when + 0.022);
  tap.connect(band);
  band.connect(nGain);
  nGain.connect(dest);
  tap.start(when, Math.random() * 0.3, 0.028);

  // Subtle 3-impulse wooden lid hinge creak ("krrk")
  if (options.withCreak) {
    [0.022, 0.044, 0.068].forEach((offset, i) => {
      const cWhen = when + offset;
      const cOsc = ctx.createOscillator();
      const cGain = ctx.createGain();
      cOsc.type = "triangle";
      cOsc.frequency.setValueAtTime(safeFreq(540 + i * 75), cWhen);
      cOsc.frequency.exponentialRampToValueAtTime(safeFreq(480 + i * 65), cWhen + 0.014);
      cGain.gain.setValueAtTime(MIN_GAIN, cWhen);
      cGain.gain.exponentialRampToValueAtTime(safeGain(vol * 0.14), cWhen + 0.002);
      cGain.gain.exponentialRampToValueAtTime(MIN_GAIN, cWhen + 0.016);
      cOsc.connect(cGain);
      cGain.connect(dest);
      cOsc.start(cWhen);
      cOsc.stop(cWhen + 0.02);
    });
  }
}

/**
 * Taut nylon / braided fishing-line rub ("sshh-zrrt").
 */
function playLineZip(
  ctx: AudioContext,
  dest: AudioNode,
  when: number,
  options: {
    duration?: number;
    startHz?: number;
    endHz?: number;
    volume?: number;
  } = {}
): void {
  const dur = options.duration ?? 0.075;
  const startHz = jitter(options.startHz ?? 1500, 0.06);
  const endHz = jitter(options.endHz ?? 2950, 0.06);
  const vol = jitter(options.volume ?? 0.14, 0.08);

  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);

  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.setValueAtTime(safeFreq(startHz), when);
  band.frequency.exponentialRampToValueAtTime(safeFreq(endHz), when + dur);
  band.Q.setValueAtTime(3.4, when);

  const g = ctx.createGain();
  g.gain.setValueAtTime(MIN_GAIN, when);
  g.gain.exponentialRampToValueAtTime(safeGain(vol), when + dur * 0.28);
  g.gain.exponentialRampToValueAtTime(MIN_GAIN, when + dur);

  noise.connect(band);
  band.connect(g);
  g.connect(dest);
  noise.start(when, Math.random() * 0.25, dur + 0.015);
}

/**
 * Soft pocket knot-guide paper flip / page rustle.
 */
function playPaperRustle(
  ctx: AudioContext,
  dest: AudioNode,
  when: number,
  options: { volume?: number } = {}
): void {
  const vol = jitter(options.volume ?? 0.14, 0.08);
  const dur = 0.088;

  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.setValueAtTime(1120, when);
  band.frequency.exponentialRampToValueAtTime(1920, when + dur);
  band.Q.setValueAtTime(1.15, when);

  const g = ctx.createGain();
  g.gain.setValueAtTime(MIN_GAIN, when);
  g.gain.exponentialRampToValueAtTime(safeGain(vol * 0.65), when + 0.018);
  g.gain.exponentialRampToValueAtTime(safeGain(vol), when + 0.042);
  g.gain.exponentialRampToValueAtTime(MIN_GAIN, when + dur);

  noise.connect(band);
  band.connect(g);
  g.connect(dest);
  noise.start(when, Math.random() * 0.25, dur + 0.015);
}

/**
 * Close-mic lakeside water droplet ("pluk") with soft surface ripple.
 */
function playWaterDroplet(
  ctx: AudioContext,
  dest: AudioNode,
  when: number,
  options: { startHz?: number; endHz?: number; volume?: number } = {}
): void {
  const startHz = jitter(options.startHz ?? 340, 0.05);
  const endHz = jitter(options.endHz ?? 840, 0.05);
  const vol = jitter(options.volume ?? 0.11, 0.08);

  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(safeFreq(startHz), when);
  osc.frequency.exponentialRampToValueAtTime(safeFreq(endHz), when + 0.095);
  g.gain.setValueAtTime(MIN_GAIN, when);
  g.gain.exponentialRampToValueAtTime(safeGain(vol), when + 0.012);
  g.gain.exponentialRampToValueAtTime(MIN_GAIN, when + 0.11);
  osc.connect(g);
  g.connect(dest);
  osc.start(when);
  osc.stop(when + 0.125);

  // Subtle 14ms surface ripple splash
  const ripple = ctx.createBufferSource();
  ripple.buffer = getNoiseBuffer(ctx);
  const rBand = ctx.createBiquadFilter();
  rBand.type = "bandpass";
  rBand.frequency.setValueAtTime(1600, when + 0.01);
  rBand.Q.setValueAtTime(2.0, when + 0.01);
  const rGain = ctx.createGain();
  rGain.gain.setValueAtTime(MIN_GAIN, when + 0.01);
  rGain.gain.exponentialRampToValueAtTime(safeGain(vol * 0.18), when + 0.015);
  rGain.gain.exponentialRampToValueAtTime(MIN_GAIN, when + 0.032);
  ripple.connect(rBand);
  rBand.connect(rGain);
  rGain.connect(dest);
  ripple.start(when + 0.01, Math.random() * 0.35, 0.028);
}

/**
 * Ultra-gentle acoustic damped pluck solely to sweeten medal rewards.
 */
function playSoftPluck(
  ctx: AudioContext,
  dest: AudioNode,
  freq: number,
  when: number,
  options: { volume?: number; duration?: number } = {}
): void {
  const vol = options.volume ?? 0.065;
  const dur = options.duration ?? 0.38;

  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(safeFreq(freq), when);
  g.gain.setValueAtTime(MIN_GAIN, when);
  g.gain.exponentialRampToValueAtTime(safeGain(vol), when + 0.008);
  g.gain.exponentialRampToValueAtTime(MIN_GAIN, when + dur);
  osc.connect(g);
  g.connect(dest);
  osc.start(when);
  osc.stop(when + dur + 0.02);
}

// ============================================================================
// Cozy ASMR Menu & Navigation SFX
// ============================================================================

/**
 * Whisper-soft reel pawl micro-tick on button hover.
 * Only plays if AudioContext is already unlocked to avoid autoplay warnings.
 */
export function playMenuHover(muted: boolean): void {
  if (muted) return;
  const nowMs = Date.now();
  if (nowMs - lastHoverTime < 80) return;
  lastHoverTime = nowMs;
  withAudio(false, (ctx, dest) => {
    playReelTooth(ctx, dest, ctx.currentTime, {
      pitchScale: 1.16,
      volume: 0.06,
    });
  });
}

/**
 * MULAI MAIN — "krek-krek-krek-krek-krek... krench!"
 * 5-click hand-turned spinning reel burst capped by a crisp bail-arm brass snap.
 */
export function playStartGame(muted: boolean): void {
  if (muted) return;
  withAudio(true, (ctx, dest) => {
    playReelBurst(ctx, dest, [0, 0.042, 0.078, 0.112, 0.15], {
      pitchStart: 0.9,
      pitchStep: 0.042,
      volume: 0.21,
    });
    playMetalKrench(ctx, dest, ctx.currentTime + 0.205, {
      volume: 0.25,
      brightness: 1.02,
    });
  });
}

/**
 * PILIH SIMPUL / open drawer — wooden tackle-box brass latch "krench" + lid hinge creak.
 */
export function playOpenMenu(muted: boolean): void {
  if (muted) return;
  withAudio(true, (ctx, dest) => {
    playMetalKrench(ctx, dest, ctx.currentTime, {
      volume: 0.21,
      brightness: 0.96,
    });
    playWoodBoxKnock(ctx, dest, ctx.currentTime + 0.045, {
      pitch: 0.95,
      volume: 0.2,
      withCreak: true,
    });
  });
}

/**
 * Choosing a specific knot — picking a hook "krench" + taut line zip + tiny reel "krek".
 */
export function playSelectKnot(muted: boolean): void {
  if (muted) return;
  withAudio(true, (ctx, dest) => {
    playMetalKrench(ctx, dest, ctx.currentTime, {
      volume: 0.17,
      brightness: 1.12,
    });
    playLineZip(ctx, dest, ctx.currentTime + 0.03, {
      duration: 0.068,
      startHz: 1550,
      endHz: 2850,
      volume: 0.14,
    });
    playReelTooth(ctx, dest, ctx.currentTime + 0.095, {
      pitchScale: 1.08,
      volume: 0.16,
    });
  });
}

/**
 * BUAT RANGKAIAN (Segera Hadir) — playful peeking/rattling spare brass tackle tray.
 */
export function playPreviewSoon(muted: boolean): void {
  if (muted) return;
  withAudio(true, (ctx, dest) => {
    playReelTooth(ctx, dest, ctx.currentTime, {
      pitchScale: 0.96,
      volume: 0.18,
    });
    playMetalKrench(ctx, dest, ctx.currentTime + 0.065, {
      volume: 0.15,
      brightness: 1.18,
    });
    playWoodBoxKnock(ctx, dest, ctx.currentTime + 0.135, {
      pitch: 1.12,
      volume: 0.14,
    });
  });
}

/**
 * "?" Cara Main / Info Langkah — flipping open Bang Mancing's pocket knot guide.
 */
export function playHelpChime(muted: boolean): void {
  if (muted) return;
  withAudio(true, (ctx, dest) => {
    playPaperRustle(ctx, dest, ctx.currentTime, { volume: 0.16 });
    playWoodBoxKnock(ctx, dest, ctx.currentTime + 0.055, {
      pitch: 1.06,
      volume: 0.15,
    });
  });
}

/**
 * Closing modal — softly setting wooden tackle-box lid shut + tiny latch "klik".
 */
export function playCloseModal(muted: boolean): void {
  if (muted) return;
  withAudio(true, (ctx, dest) => {
    playWoodBoxKnock(ctx, dest, ctx.currentTime, {
      pitch: 0.86,
      volume: 0.18,
    });
    playReelTooth(ctx, dest, ctx.currentTime + 0.055, {
      pitchScale: 0.92,
      volume: 0.13,
    });
  });
}

/**
 * Home button (returning to Main Menu) — setting rod gently on sunset pier + water drop.
 */
export function playBackHome(muted: boolean): void {
  if (muted) return;
  withAudio(true, (ctx, dest) => {
    playReelBurst(ctx, dest, [0, 0.065], {
      pitchStart: 1.02,
      pitchStep: -0.07,
      volume: 0.18,
    });
    playWoodBoxKnock(ctx, dest, ctx.currentTime + 0.135, {
      pitch: 0.82,
      volume: 0.2,
    });
    playWaterDroplet(ctx, dest, ctx.currentTime + 0.19, {
      startHz: 330,
      endHz: 710,
      volume: 0.08,
    });
  });
}

/**
 * Sound toggle — crisp 3-click mini reel check ("krek-krek-krek") when turned ON.
 */
export function playToggleSound(mutedAfterToggle: boolean): void {
  if (mutedAfterToggle) return;
  withAudio(true, (ctx, dest) => {
    playReelBurst(ctx, dest, [0, 0.048, 0.095], {
      pitchStart: 0.96,
      pitchStep: 0.05,
      volume: 0.19,
    });
  });
}

// ============================================================================
// Core ASMR Gameplay Foley (preserving all existing exported signatures)
// ============================================================================

export function playClick(muted: boolean): void {
  if (muted) return;
  withAudio(true, (ctx, dest) => {
    playWoodBoxKnock(ctx, dest, ctx.currentTime, {
      pitch: 1.15,
      volume: 0.12,
    });
    playReelTooth(ctx, dest, ctx.currentTime + 0.012, {
      pitchScale: 1.05,
      volume: 0.15,
    });
  });
}

export function playPlaceOk(muted: boolean): void {
  if (muted) return;
  withAudio(true, (ctx, dest) => {
    playLineZip(ctx, dest, ctx.currentTime, {
      duration: 0.065,
      startHz: 1450,
      endHz: 2700,
      volume: 0.13,
    });
    playMetalKrench(ctx, dest, ctx.currentTime + 0.052, {
      volume: 0.2,
      brightness: 1.06,
    });
  });
}

export function playPlaceError(muted: boolean): void {
  if (muted) return;
  withAudio(true, (ctx, dest) => {
    // Soft hollow wooden double-tap ("duk-duk")
    playWoodBoxKnock(ctx, dest, ctx.currentTime, {
      pitch: 0.72,
      volume: 0.19,
    });
    playWoodBoxKnock(ctx, dest, ctx.currentTime + 0.09, {
      pitch: 0.64,
      volume: 0.16,
    });
  });
}

export function playWindTick(muted: boolean, turnIndex: number): void {
  if (muted) return;
  const clamped = Math.max(0, Math.min(turnIndex, 8));
  const pitchScale = 0.88 + clamped * 0.045;
  withAudio(true, (ctx, dest) => {
    playLineZip(ctx, dest, ctx.currentTime, {
      duration: 0.058,
      startHz: 1200 + clamped * 120,
      endHz: 2150 + clamped * 140,
      volume: 0.12,
    });
    playReelTooth(ctx, dest, ctx.currentTime + 0.022, {
      pitchScale,
      volume: 0.2,
    });
  });
}

export function playWaterDrop(muted: boolean): void {
  if (muted) return;
  withAudio(true, (ctx, dest) => {
    playWaterDroplet(ctx, dest, ctx.currentTime, {
      startHz: 320,
      endHz: 790,
      volume: 0.12,
    });
    playWaterDroplet(ctx, dest, ctx.currentTime + 0.068, {
      startHz: 460,
      endHz: 990,
      volume: 0.085,
    });
  });
}

/**
 * Vintage brass scissors "krench-snik!" — blade shear scrape + snappy metal closure.
 */
export function playSnipCut(muted: boolean): void {
  if (muted) return;
  withAudio(true, (ctx, dest) => {
    const now = ctx.currentTime;

    // Blade shear scrape
    const shear = ctx.createBufferSource();
    shear.buffer = getNoiseBuffer(ctx);
    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.setValueAtTime(1950, now);
    band.frequency.exponentialRampToValueAtTime(4200, now + 0.055);
    band.Q.setValueAtTime(1.6, now);
    const sGain = ctx.createGain();
    sGain.gain.setValueAtTime(MIN_GAIN, now);
    sGain.gain.exponentialRampToValueAtTime(0.22, now + 0.004);
    sGain.gain.exponentialRampToValueAtTime(MIN_GAIN, now + 0.068);
    shear.connect(band);
    band.connect(sGain);
    sGain.connect(dest);
    shear.start(now, Math.random() * 0.25, 0.075);

    // Snappy metal blade close ("krench!")
    playMetalKrench(ctx, dest, now + 0.018, {
      volume: 0.24,
      brightness: 1.22,
    });
  });
}

export function playMedalFanfare(
  muted: boolean,
  medal: "gold" | "silver" | "bronze"
): void {
  if (muted) return;
  withAudio(true, (ctx, dest) => {
    const now = ctx.currentTime;
    if (medal === "gold") {
      // Celebratory spinning reel drag run ("krekekekekek!") + brass krench + soft acoustic chord
      playReelBurst(ctx, dest, [0, 0.036, 0.068, 0.098, 0.126, 0.156], {
        pitchStart: 0.88,
        pitchStep: 0.05,
        volume: 0.21,
      });
      playMetalKrench(ctx, dest, now + 0.205, {
        volume: 0.23,
        brightness: 1.12,
      });
      playSoftPluck(ctx, dest, 523.25, now + 0.22, { volume: 0.065, duration: 0.42 }); // C5
      playSoftPluck(ctx, dest, 659.25, now + 0.29, { volume: 0.06, duration: 0.46 });  // E5
      playSoftPluck(ctx, dest, 783.99, now + 0.36, { volume: 0.058, duration: 0.56 }); // G5
      playWaterDroplet(ctx, dest, now + 0.39, {
        startHz: 520,
        endHz: 1020,
        volume: 0.065,
      });
    } else if (medal === "silver") {
      playReelBurst(ctx, dest, [0, 0.044, 0.086, 0.128], {
        pitchStart: 0.92,
        pitchStep: 0.04,
        volume: 0.19,
      });
      playMetalKrench(ctx, dest, now + 0.175, {
        volume: 0.19,
        brightness: 1.02,
      });
      playSoftPluck(ctx, dest, 440.0, now + 0.19, { volume: 0.055, duration: 0.38 });
      playSoftPluck(ctx, dest, 659.25, now + 0.27, { volume: 0.055, duration: 0.46 });
    } else {
      playReelBurst(ctx, dest, [0, 0.055, 0.11], {
        pitchStart: 0.88,
        pitchStep: 0.035,
        volume: 0.18,
      });
      playWoodBoxKnock(ctx, dest, now + 0.165, { pitch: 0.98, volume: 0.18 });
      playSoftPluck(ctx, dest, 392.0, now + 0.18, { volume: 0.05, duration: 0.4 });
    }
  });
}

export function playCastSplash(muted: boolean): void {
  if (muted) return;
  withAudio(true, (ctx, dest) => {
    const now = ctx.currentTime;
    // Soft line whoosh off spool
    playLineZip(ctx, dest, now, {
      duration: 0.16,
      startHz: 920,
      endHz: 2400,
      volume: 0.1,
    });
    // Calm water splash + droplet
    const splash = ctx.createBufferSource();
    splash.buffer = getNoiseBuffer(ctx);
    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.setValueAtTime(860, now + 0.17);
    band.Q.setValueAtTime(1.1, now + 0.17);
    const g = ctx.createGain();
    g.gain.setValueAtTime(MIN_GAIN, now + 0.17);
    g.gain.exponentialRampToValueAtTime(0.16, now + 0.19);
    g.gain.exponentialRampToValueAtTime(MIN_GAIN, now + 0.42);
    splash.connect(band);
    band.connect(g);
    g.connect(dest);
    splash.start(now + 0.17, 0.05, 0.28);
    playWaterDroplet(ctx, dest, now + 0.2, {
      startHz: 300,
      endHz: 740,
      volume: 0.095,
    });
  });
}

export function playBiteAlert(muted: boolean): void {
  if (muted) return;
  withAudio(true, (ctx, dest) => {
    playReelBurst(ctx, dest, [0, 0.055, 0.115], {
      pitchStart: 1.05,
      pitchStep: 0.05,
      volume: 0.22,
    });
    playWaterDroplet(ctx, dest, ctx.currentTime + 0.04, {
      startHz: 420,
      endHz: 920,
      volume: 0.09,
    });
  });
}

export function playStrikeSuccess(muted: boolean): void {
  if (muted) return;
  playMedalFanfare(false, "gold");
}
