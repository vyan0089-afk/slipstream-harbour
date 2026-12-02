// All sound is synthesised with WebAudio — no audio files, no network.
// The context is created on the first user gesture (Enter / click / key),
// so autoplay rules never block the game; in ?shot= mode no sound runs.
export function makeSoundSynth() {
  return {
    context: null,
    master: null,
    engineOsc: null,
    engineOsc2: null,
    engineGain: null,
    muted: false,
  };
}

/** Create (or resume) the audio context. Safe to call on every gesture. */
export function ensureAudio(synth) {
  try {
    if (!synth.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      synth.context = new AudioContext();
      synth.master = synth.context.createGain();
      synth.master.gain.value = synth.muted ? 0 : 0.5;
      synth.master.connect(synth.context.destination);
      // The engine hum: two detuned saws whose pitch follows the speed.
      synth.engineOsc = synth.context.createOscillator();
      synth.engineOsc.type = 'sawtooth';
      synth.engineOsc.frequency.value = 55;
      synth.engineOsc2 = synth.context.createOscillator();
      synth.engineOsc2.type = 'square';
      synth.engineOsc2.frequency.value = 82;
      synth.engineGain = synth.context.createGain();
      synth.engineGain.gain.value = 0;
      const filter = synth.context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 700;
      synth.engineOsc.connect(filter);
      synth.engineOsc2.connect(filter);
      filter.connect(synth.engineGain);
      synth.engineGain.connect(synth.master);
      synth.engineOsc.start();
      synth.engineOsc2.start();
    }
    if (synth.context.state === 'suspended') void synth.context.resume();
  } catch {
    // No audio on this browser: the game plays on silently.
  }
}

/** Engine pitch/volume follow the player's speed (0..1 of top speed). */
export function updateEngineSound(synth, speedRatio, boosting) {
  if (!synth.context || !synth.engineOsc) return;
  const t = synth.context.currentTime;
  const base = 55 + speedRatio * 165 + (boosting ? 45 : 0);
  synth.engineOsc.frequency.setTargetAtTime(base, t, 0.05);
  synth.engineOsc2.frequency.setTargetAtTime(base * 1.5 + 3, t, 0.05);
  synth.engineGain.gain.setTargetAtTime(0.035 + speedRatio * 0.05 + (boosting ? 0.03 : 0), t, 0.08);
}

function toneBurst(synth, frequency, duration, type, volume, slideTo) {
  if (!synth.context || !synth.master) return;
  try {
    const t = synth.context.currentTime;
    const osc = synth.context.createOscillator();
    const gain = synth.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + duration);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(synth.master);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  } catch { /* silence is acceptable */ }
}

function noiseBurst(synth, duration, volume, filterFrequency) {
  if (!synth.context || !synth.master) return;
  try {
    const t = synth.context.currentTime;
    const length = Math.max(1, Math.floor(synth.context.sampleRate * duration));
    const buffer = synth.context.createBuffer(1, length, synth.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = synth.context.createBufferSource();
    source.buffer = buffer;
    const filter = synth.context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFrequency;
    const gain = synth.context.createGain();
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(synth.master);
    source.start(t);
  } catch { /* silence is acceptable */ }
}

export const soundEffects = {
  countdownBeep(synth) { toneBurst(synth, 440, 0.12, 'sine', 0.25); },
  goBeep(synth) { toneBurst(synth, 880, 0.35, 'sine', 0.3); },
  boostWhoosh(synth) { noiseBurst(synth, 0.5, 0.22, 1400); },
  scrape(synth) { noiseBurst(synth, 0.16, 0.2, 900); },
  padChime(synth) { toneBurst(synth, 660, 0.12, 'triangle', 0.2, 990); },
  lapChime(synth) { toneBurst(synth, 523, 0.12, 'triangle', 0.22); toneBurst(synth, 784, 0.2, 'triangle', 0.22); },
  draftWind(synth) { noiseBurst(synth, 0.3, 0.08, 2400); },
  click(synth) { toneBurst(synth, 700, 0.06, 'square', 0.12); },
  fanfare(synth) {
    [523, 659, 784, 1047].forEach((freq, i) => {
      setTimeout(() => toneBurst(synth, freq, 0.28, 'triangle', 0.25), i * 130);
    });
  },
};

/** Mute / unmute the master gain. Returns the new muted state. */
export function toggleMute(synth) {
  synth.muted = !synth.muted;
  if (synth.master && synth.context) {
    synth.master.gain.setTargetAtTime(synth.muted ? 0 : 0.5, synth.context.currentTime, 0.02);
  }
  return synth.muted;
}
