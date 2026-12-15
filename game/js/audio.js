// Twinlight Atelier — Synthesized WebAudio chimes, feedback, and quiet ambience.

export function createAudioEngine(initialMuted = false) {
  let ctx = null;
  let muted = Boolean(initialMuted);
  let ambienceNodes = null;

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function scheduleTone(audioCtx, freq, startOffset, duration, type, peakGain, endFreq = null) {
    const now = audioCtx.currentTime + startOffset;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  function startAmbience() {
    if (muted || ambienceNodes) return;
    const audioCtx = ensureContext();
    if (!audioCtx) return;

    const master = audioCtx.createGain();
    master.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    master.gain.linearRampToValueAtTime(0.018, audioCtx.currentTime + 1.5);

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, audioCtx.currentTime);

    const freqs = [196.0, 293.66, 392.0];
    const oscs = freqs.map((f, idx) => {
      const osc = audioCtx.createOscillator();
      osc.type = idx === 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, audioCtx.currentTime);
      osc.connect(filter);
      osc.start();
      return osc;
    });

    const lfo = audioCtx.createOscillator();
    const lfoGain = audioCtx.createGain();
    lfo.frequency.setValueAtTime(0.14, audioCtx.currentTime);
    lfoGain.gain.setValueAtTime(90, audioCtx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    filter.connect(master);
    master.connect(audioCtx.destination);
    ambienceNodes = { master, oscs, lfo };
  }

  function stopAmbience() {
    if (!ambienceNodes) return;
    const { master, oscs, lfo } = ambienceNodes;
    ambienceNodes = null;
    try {
      if (ctx) {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
      }
      setTimeout(() => {
        for (const osc of oscs) {
          try { osc.stop(); } catch {}
        }
        try { lfo.stop(); } catch {}
      }, 250);
    } catch {}
  }

  function unlock() {
    if (muted) return;
    ensureContext();
    startAmbience();
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    if (muted) {
      stopAmbience();
    } else {
      ensureContext();
      startAmbience();
    }
  }

  function isMuted() {
    return muted;
  }

  function playFindChime(combo = 1) {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const semitoneLift = Math.min(combo - 1, 3) * 2;
    const scale = Math.pow(2, semitoneLift / 12);
    scheduleTone(audioCtx, 523.25 * scale, 0.0, 0.22, 'triangle', 0.14);
    scheduleTone(audioCtx, 783.99 * scale, 0.08, 0.34, 'sine', 0.16);
    scheduleTone(audioCtx, 1046.5 * scale, 0.15, 0.26, 'sine', 0.06);
  }

  function playWrongThud() {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    scheduleTone(audioCtx, 165, 0.0, 0.18, 'sawtooth', 0.07, 92);
    scheduleTone(audioCtx, 118, 0.02, 0.2, 'triangle', 0.09, 76);
  }

  function playHintShimmer() {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const notes = [587.33, 739.99, 880.0, 1174.66];
    notes.forEach((n, i) => {
      scheduleTone(audioCtx, n, i * 0.055, 0.38, 'sine', 0.08);
    });
  }

  function playCompleteArpeggio() {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    chord.forEach((freq, i) => {
      scheduleTone(audioCtx, freq, i * 0.085, 0.52, 'triangle', 0.12);
    });
  }

  function playTimerTick() {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    scheduleTone(audioCtx, 880, 0.0, 0.045, 'square', 0.028, 660);
  }

  function playUiClick() {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    scheduleTone(audioCtx, 420, 0.0, 0.05, 'triangle', 0.05, 300);
  }

  return {
    unlock,
    setMuted,
    isMuted,
    startAmbience,
    stopAmbience,
    playFindChime,
    playWrongThud,
    playHintShimmer,
    playCompleteArpeggio,
    playTimerTick,
    playUiClick,
  };
}
