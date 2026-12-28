/* ==========================================================================
   三国立志传 · 风云录 — 古风合成音效引擎 (js/audio.js)
   ========================================================================== */

window.SGAudio = (() => {
  let ctx = null;
  let enabled = true;

  function ensureCtx() {
    if (!enabled) return null;
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
      }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    } catch {
      return null;
    }
  }

  function tone(freq, duration, type = 'triangle', gainVal = 0.08, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gainVal, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  return {
    isEnabled() { return enabled; },
    toggle() {
      enabled = !enabled;
      if (enabled) this.click();
      return enabled;
    },
    click() {
      tone(523.25, 0.07, 'triangle', 0.055);
      tone(784.0, 0.05, 'sine', 0.03, 0.02);
    },
    coin() {
      tone(880, 0.09, 'sine', 0.06);
      tone(1174.66, 0.14, 'sine', 0.055, 0.055);
    },
    clash() {
      tone(220, 0.12, 'sawtooth', 0.07);
      tone(660, 0.14, 'square', 0.045, 0.015);
      tone(140, 0.18, 'triangle', 0.08, 0.04);
    },
    drum() {
      const c = ensureCtx();
      if (!c) return;
      const t = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(145, t);
      osc.frequency.exponentialRampToValueAtTime(52, t + 0.22);
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    },
    fanfare() {
      // 五声音阶上行：宫商角徵羽
      [523.25, 587.33, 659.25, 783.99, 1046.5].forEach((f, i) => {
        tone(f, 0.28, 'triangle', 0.065, i * 0.075);
      });
    },
    debateHit() {
      tone(440, 0.08, 'triangle', 0.06);
      tone(659.25, 0.15, 'triangle', 0.065, 0.045);
    },
    fail() {
      tone(330, 0.15, 'triangle', 0.06);
      tone(247, 0.24, 'triangle', 0.06, 0.1);
    }
  };
})();
