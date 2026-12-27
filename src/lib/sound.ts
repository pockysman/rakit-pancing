type AudioContextConstructor = typeof AudioContext;

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx: AudioContextConstructor | undefined =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: AudioContextConstructor })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume().catch(() => undefined);
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = "sine",
  volume = 0.08,
  endFrequency?: number,
  delay = 0
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  if (endFrequency !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFrequency), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playClick(muted: boolean): void {
  if (muted) return;
  playTone(520, 0.06, "triangle", 0.05, 620);
}

export function playPlaceOk(muted: boolean): void {
  if (muted) return;
  playTone(523.25, 0.11, "sine", 0.08, 659.25);
  playTone(783.99, 0.14, "sine", 0.06, 783.99, 0.07);
}

export function playPlaceError(muted: boolean): void {
  if (muted) return;
  playTone(230, 0.14, "sawtooth", 0.04, 170);
}

export function playWindTick(muted: boolean, turnIndex: number): void {
  if (muted) return;
  const base = 392 + Math.min(turnIndex, 8) * 58;
  playTone(base, 0.08, "triangle", 0.075, base * 1.18);
}

export function playWaterDrop(muted: boolean): void {
  if (muted) return;
  playTone(320, 0.1, "sine", 0.09, 760);
  playTone(580, 0.08, "sine", 0.05, 920, 0.05);
}

export function playSnipCut(muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const bufferSize = Math.floor(ctx.sampleRate * 0.08);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.setValueAtTime(1900, ctx.currentTime);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.14, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start(ctx.currentTime);
  playTone(1250, 0.04, "triangle", 0.04, 600);
}

export function playMedalFanfare(
  muted: boolean,
  medal: "gold" | "silver" | "bronze"
): void {
  if (muted) return;
  if (medal === "gold") {
    playTone(523.25, 0.11, "triangle", 0.09);
    playTone(659.25, 0.11, "triangle", 0.09, undefined, 0.09);
    playTone(783.99, 0.12, "triangle", 0.09, undefined, 0.18);
    playTone(1046.5, 0.34, "sine", 0.11, undefined, 0.27);
  } else if (medal === "silver") {
    playTone(440, 0.12, "triangle", 0.08);
    playTone(554.37, 0.12, "triangle", 0.08, undefined, 0.1);
    playTone(659.25, 0.28, "sine", 0.09, undefined, 0.2);
  } else {
    playTone(392, 0.14, "triangle", 0.07);
    playTone(523.25, 0.24, "sine", 0.08, undefined, 0.12);
  }
}

export function playCastSplash(muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(300, 0.22, "sine", 0.04, 140);

  const bufferSize = Math.floor(ctx.sampleRate * 0.22);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(900, ctx.currentTime + 0.18);
  filter.Q.value = 1.2;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.09, ctx.currentTime + 0.18);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start(ctx.currentTime + 0.18);
}

export function playBiteAlert(muted: boolean): void {
  if (muted) return;
  playTone(680, 0.09, "triangle", 0.08, 860);
  playTone(860, 0.11, "triangle", 0.08, 1020, 0.12);
}

export function playStrikeSuccess(muted: boolean): void {
  if (muted) return;
  playTone(523.25, 0.12, "triangle", 0.09);
  playTone(659.25, 0.12, "triangle", 0.09, undefined, 0.09);
  playTone(783.99, 0.14, "triangle", 0.09, undefined, 0.18);
  playTone(1046.5, 0.32, "sine", 0.1, undefined, 0.27);
}
