/**
 * Procedural underwater soundscape, synthesised entirely with the Web Audio API.
 *
 * Why synthesis instead of a downloaded file: it needs no asset, carries no
 * licensing baggage, and can react to the journey (more whale-song as you drift
 * deeper). If you'd rather use real recordings, drop files in /public/audio and
 * swap `whaleCall`/`dolphinChirp` for buffer playback — the public API here
 * (resume / setMuted / setIntensity / dispose) stays the same.
 *
 * Layers:
 *  - a low "웅웅" drone: brown noise through a slowly-swept lowpass + sub sines
 *  - whale song: slow descending sine glissandos with vibrato, sent to reverb
 *  - dolphin chirps: short rising whistles with reverb tails
 */

export type Soundscape = {
  resume: () => Promise<void>;
  setMuted: (muted: boolean) => void;
  setIntensity: (value: number) => void;
  dispose: () => void;
};

type AudioContextCtor = typeof AudioContext;

function makeBrownNoise(ctx: AudioContext, seconds: number): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  return buffer;
}

function makeImpulseResponse(ctx: AudioContext, seconds: number, decay: number): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
    }
  }
  return buffer;
}

export function createSoundscape(): Soundscape | null {
  if (typeof window === "undefined") return null;
  const Ctor: AudioContextCtor | undefined =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext;
  if (!Ctor) return null;

  const ctx = new Ctor();

  const master = ctx.createGain();
  master.gain.value = 0; // starts silent; eased up on unmute
  master.connect(ctx.destination);

  // Reverb bus.
  const reverb = ctx.createConvolver();
  reverb.buffer = makeImpulseResponse(ctx, 3.4, 2.6);
  const reverbGain = ctx.createGain();
  reverbGain.gain.value = 0.85;
  reverb.connect(reverbGain).connect(master);

  // Ambient drone: brown noise → swept lowpass → gain.
  const noise = ctx.createBufferSource();
  noise.buffer = makeBrownNoise(ctx, 4);
  noise.loop = true;
  const lowpass = ctx.createBiquadFilter();
  lowpass.type = "lowpass";
  lowpass.frequency.value = 300;
  lowpass.Q.value = 0.8;
  const droneGain = ctx.createGain();
  droneGain.gain.value = 0.12;
  noise.connect(lowpass).connect(droneGain).connect(master);

  // LFOs that make the drone breathe ("웅웅").
  const cutoffLfo = ctx.createOscillator();
  cutoffLfo.frequency.value = 0.07;
  const cutoffLfoGain = ctx.createGain();
  cutoffLfoGain.gain.value = 130;
  cutoffLfo.connect(cutoffLfoGain).connect(lowpass.frequency);

  const ampLfo = ctx.createOscillator();
  ampLfo.frequency.value = 0.11;
  const ampLfoGain = ctx.createGain();
  ampLfoGain.gain.value = 0.05;
  ampLfo.connect(ampLfoGain).connect(droneGain.gain);

  // Sub sines for body.
  const sub1 = ctx.createOscillator();
  sub1.type = "sine";
  sub1.frequency.value = 54;
  const sub2 = ctx.createOscillator();
  sub2.type = "sine";
  sub2.frequency.value = 57.5;
  const subGain = ctx.createGain();
  subGain.gain.value = 0.06;
  sub1.connect(subGain);
  sub2.connect(subGain);
  subGain.connect(master);

  noise.start();
  cutoffLfo.start();
  ampLfo.start();
  sub1.start();
  sub2.start();

  let intensity = 0.4;
  let muted = true;
  let disposed = false;
  let callTimer = 0;

  function whaleCall() {
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    const startF = 230 + Math.random() * 170;
    const endF = 125 + Math.random() * 55;
    osc.frequency.setValueAtTime(startF, t0);
    osc.frequency.exponentialRampToValueAtTime(endF, t0 + 2.2);

    const vibrato = ctx.createOscillator();
    vibrato.frequency.value = 4.5 + Math.random() * 2.5;
    const vibratoGain = ctx.createGain();
    vibratoGain.gain.value = 6;
    vibrato.connect(vibratoGain).connect(osc.frequency);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(0.16, t0 + 0.5);
    env.gain.linearRampToValueAtTime(0.0001, t0 + 2.9);

    osc.connect(env);
    env.connect(master);
    env.connect(reverb);

    osc.start(t0);
    vibrato.start(t0);
    osc.stop(t0 + 3.1);
    vibrato.stop(t0 + 3.1);
  }

  function dolphinChirp() {
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    const f0 = 1100 + Math.random() * 600;
    osc.frequency.setValueAtTime(f0, t0);
    osc.frequency.exponentialRampToValueAtTime(f0 * 2.1, t0 + 0.12);
    osc.frequency.exponentialRampToValueAtTime(f0 * 1.4, t0 + 0.24);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(0.085, t0 + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.26);

    osc.connect(env);
    env.connect(master);
    env.connect(reverb);

    osc.start(t0);
    osc.stop(t0 + 0.3);
  }

  function schedule() {
    if (disposed) return;
    const delay = 7500 - intensity * 3800 + Math.random() * 7000;
    callTimer = window.setTimeout(() => {
      if (!muted) {
        if (Math.random() < 0.62) whaleCall();
        else dolphinChirp();
        if (Math.random() < 0.22) window.setTimeout(dolphinChirp, 380);
      }
      schedule();
    }, delay);
  }
  schedule();

  return {
    async resume() {
      if (ctx.state === "suspended") await ctx.resume();
    },
    setMuted(value: boolean) {
      muted = value;
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setTargetAtTime(value ? 0 : 0.3, t, 0.6);
    },
    setIntensity(value: number) {
      intensity = Math.min(1, Math.max(0, value));
      droneGain.gain.value = 0.09 + intensity * 0.06;
    },
    dispose() {
      disposed = true;
      window.clearTimeout(callTimer);
      try {
        noise.stop();
        cutoffLfo.stop();
        ampLfo.stop();
        sub1.stop();
        sub2.stop();
      } catch {
        // already stopped
      }
      void ctx.close();
    },
  };
}
