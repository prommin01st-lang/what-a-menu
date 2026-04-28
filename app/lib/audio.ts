type OscillatorType = 'sine' | 'square' | 'sawtooth' | 'triangle';

let audioCtx: AudioContext | null = null;
let isMuted = false;
let masterGain: GainNode | null = null;

/* Ambient background music */
let ambientAudio: HTMLAudioElement | null = null;
let ambientPlaying = false;

function getAudioContext(): AudioContext {
  if (typeof window === 'undefined') {
    throw new Error('AudioContext only available in browser');
  }
  if (!audioCtx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = new AC();
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(1, audioCtx.currentTime);
    masterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function getMasterGain(): GainNode {
  getAudioContext();
  if (!masterGain) {
    masterGain = audioCtx!.createGain();
    masterGain.gain.setValueAtTime(isMuted ? 0 : 1, audioCtx!.currentTime);
    masterGain.connect(audioCtx!.destination);
  }
  return masterGain;
}

export function toggleMute(): boolean {
  isMuted = !isMuted;
  if (masterGain && audioCtx) {
    masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
    masterGain.gain.setValueAtTime(masterGain.gain.value, audioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(isMuted ? 0 : 1, audioCtx.currentTime + 0.15);
  }
  if (ambientAudio) {
    ambientAudio.muted = isMuted;
  }
  return isMuted;
}

export function getMuteState(): boolean {
  return isMuted;
}

export function startAmbient() {
  try {
    if (ambientPlaying) return;
    if (typeof window === 'undefined') return;

    ambientAudio = new Audio('/audio/soft_loop_comedy_2.mp3');
    ambientAudio.loop = true;
    ambientAudio.volume = 0.042;
    ambientAudio.muted = isMuted;
    ambientAudio.setAttribute('aria-hidden', 'true');
    ambientAudio.style.display = 'none';
    document.body.appendChild(ambientAudio);

    const playPromise = ambientAudio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          ambientPlaying = true;
        })
        .catch(() => {
          ambientPlaying = false;
        });
    }

    ambientAudio.addEventListener('ended', () => {
      if (ambientAudio) ambientAudio.currentTime = 0;
    });
  } catch {
    // ignore
  }
}

export function stopAmbient() {
  if (ambientAudio) {
    ambientAudio.pause();
    ambientAudio.currentTime = 0;
    ambientAudio = null;
  }
  ambientPlaying = false;
}

export function playClickSound(clickCount: number) {
  try {
    if (isMuted) return;
    const ctx = getAudioContext();
    const master = getMasterGain();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    let type: OscillatorType = 'sine';
    let baseFreq = 400;
    let duration = 0.1;
    let vol = 0.1;

    if (clickCount >= 15) {
      type = 'sawtooth';
      baseFreq = 2000 + Math.random() * 1500;
      duration = 0.2;
      vol = 0.18;
    } else if (clickCount >= 10) {
      type = 'sawtooth';
      baseFreq = 1500 + Math.random() * 1000;
      duration = 0.18;
      vol = 0.15;
    } else if (clickCount >= 7) {
      type = 'square';
      baseFreq = 1000 + Math.random() * 500;
      duration = 0.15;
      vol = 0.13;
    } else if (clickCount >= 4) {
      type = 'square';
      baseFreq = 600 + Math.random() * 300;
      duration = 0.12;
      vol = 0.12;
    } else {
      type = 'sine';
      baseFreq = 400 + Math.random() * 200;
      duration = 0.1;
      vol = 0.1;
    }

    osc.type = type;
    osc.frequency.setValueAtTime(baseFreq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.5, ctx.currentTime + duration);

    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(master);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // ignore audio errors
  }
}

export function playExplosionSound() {
  try {
    if (isMuted) return;
    const ctx = getAudioContext();
    const master = getMasterGain();
    const duration = 1.5;
    const bufferSize = ctx.sampleRate * duration;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.35, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(60, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    noise.start();
  } catch {
    // ignore
  }
}

export function playCooldownBeep() {
  try {
    if (isMuted) return;
    const ctx = getAudioContext();
    const master = getMasterGain();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(120, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(60, ctx.currentTime + 0.4);

    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);

    osc.connect(gain);
    gain.connect(master);
    osc.start();
    osc.stop(ctx.currentTime + 0.4);
  } catch {
    // ignore
  }
}

export function playResultRevealSound(clickCount: number) {
  try {
    if (isMuted) return;
    const ctx = getAudioContext();
    const master = getMasterGain();
    const now = ctx.currentTime;

    if (clickCount >= 15) {
      /* Crazy glissando */
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(2000, now);
      osc.frequency.exponentialRampToValueAtTime(4000, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(500, now + 0.25);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (clickCount >= 10) {
      /* Fast chaotic arpeggio */
      const notes = [1200, 1800, 1000, 2200];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + i * 0.04);
        gain.gain.setValueAtTime(0, now + i * 0.04);
        gain.gain.linearRampToValueAtTime(0.14, now + i * 0.04 + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.08);
        osc.connect(gain);
        gain.connect(master);
        osc.start(now + i * 0.04);
        osc.stop(now + i * 0.04 + 0.08);
      });
    } else if (clickCount >= 7) {
      /* Tense square arpeggio */
      const notes = [800, 1200, 1600];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(freq, now + i * 0.06);
        gain.gain.setValueAtTime(0, now + i * 0.06);
        gain.gain.linearRampToValueAtTime(0.12, now + i * 0.06 + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.12);
        osc.connect(gain);
        gain.connect(master);
        osc.start(now + i * 0.06);
        osc.stop(now + i * 0.06 + 0.12);
      });
    } else if (clickCount >= 4) {
      /* Sharp square sweep */
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(1400, now + 0.18);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.10, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + 0.18);
    } else {
      /* Gentle sine sweep */
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(400, now);
      osc.frequency.exponentialRampToValueAtTime(800, now + 0.15);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.08, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + 0.15);
    }
  } catch {
    // ignore
  }
}

export function playLoadingTick(clickCount: number) {
  try {
    if (isMuted) return;
    const ctx = getAudioContext();
    const master = getMasterGain();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    const freq = clickCount >= 10 ? 2000 : clickCount >= 7 ? 1500 : 800;
    osc.type = clickCount >= 8 ? 'square' : 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);

    gain.gain.setValueAtTime(clickCount >= 8 ? 0.08 : 0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);

    osc.connect(gain);
    gain.connect(master);
    osc.start();
    osc.stop(ctx.currentTime + 0.06);
  } catch {
    // ignore
  }
}
