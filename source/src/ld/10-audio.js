/* ================= audio: synthesized sfx + a tiny music loop (no files needed) ================= */
const Sound = {
  ac: null, master: null, sfx: null, mus: null, noiseBuf: null, loops: {},
  sfxOn: store.get('sfx', true), musicOn: store.get('music', true),
  unlock() {
    if (!this.ac) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        const ac = this.ac = new AC();
        this.master = ac.createGain(); this.master.gain.value = 0.9; this.master.connect(ac.destination);
        this.sfx = ac.createGain(); this.sfx.gain.value = this.sfxOn ? 1 : 0; this.sfx.connect(this.master);
        this.mus = ac.createGain(); this.mus.gain.value = this.musicOn ? 0.5 : 0; this.mus.connect(this.master);
        const len = Math.floor(ac.sampleRate * 1.5), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        this.noiseBuf = buf;
      } catch (e) { this.ac = null; return; }
    }
    if (this.ac.state === 'suspended') this.ac.resume().catch(() => { });
    if (this.musicOn) Music.start();
  },
  ok() { return !!(this.ac && this.sfxOn && this.ac.state === 'running'); },
  setSfx(on) {
    this.sfxOn = on; store.set('sfx', on);
    if (this.sfx) this.sfx.gain.setTargetAtTime(on ? 1 : 0, this.ac.currentTime, 0.02);
    if (!on) this.stopLoops();
  },
  setMusic(on) {
    this.musicOn = on; store.set('music', on);
    if (on) { this.unlock(); if (this.mus) this.mus.gain.setTargetAtTime(0.5, this.ac.currentTime, 0.05); Music.start(); }
    else { if (this.mus) this.mus.gain.setTargetAtTime(0, this.ac.currentTime, 0.05); Music.stop(); }
  },
  tone(f, dur = 0.12, type = 'sine', vol = 0.2, f2 = null, delay = 0) {
    if (!this.ok()) return;
    const ac = this.ac, t = ac.currentTime + delay;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.sfx); o.start(t); o.stop(t + dur + 0.05);
  },
  noise(dur = 0.1, vol = 0.15, ftype = 'bandpass', freq = 2000, q = 1, f2 = null, delay = 0) {
    if (!this.ok()) return;
    const ac = this.ac, t = ac.currentTime + delay;
    const s = ac.createBufferSource(); s.buffer = this.noiseBuf;
    const f = ac.createBiquadFilter(); f.type = ftype; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.sfx);
    s.start(t, Math.random()); s.stop(t + dur + 0.05);
  },
  loop(name, build) {
    if (!this.ok() || this.loops[name]) return;
    try { this.loops[name] = build(this.ac, this.sfx); } catch (e) { /* ignore */ }
  },
  stopLoop(name) {
    const L = this.loops[name];
    if (!L) return;
    delete this.loops[name];
    const t = this.ac.currentTime;
    try { L.gain.gain.cancelScheduledValues(t); L.gain.gain.setTargetAtTime(0, t, 0.04); } catch (e) { /* ignore */ }
    setTimeout(() => { L.nodes.forEach(n => { try { n.stop(); } catch (e) { /* ignore */ } }); try { L.gain.disconnect(); } catch (e) { /* ignore */ } }, 320);
  },
  stopLoops() { Object.keys(this.loops).forEach(k => this.stopLoop(k)); },
  /* keep exactly one tool loop running (or none) */
  only(name) { Object.keys(this.loops).forEach(k => { if (k !== name) this.stopLoop(k); }); if (name && Loops[name]) Loops[name](); }
};

function noiseSrc(ac) { const s = ac.createBufferSource(); s.buffer = Sound.noiseBuf; s.loop = true; return s; }
function loopGain(ac, out, v) { const g = ac.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(v, ac.currentTime, 0.03); g.connect(out); return g; }
const Loops = {
  drill() {
    Sound.loop('drill', (ac, out) => {
      const g = loopGain(ac, out, 0.045);
      const o1 = ac.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = 540;
      const o2 = ac.createOscillator(); o2.type = 'sine'; o2.frequency.value = 1080;
      const lfo = ac.createOscillator(); lfo.frequency.value = 26;
      const lg = ac.createGain(); lg.gain.value = 22; lfo.connect(lg); lg.connect(o1.frequency); lg.connect(o2.frequency);
      const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2300;
      o1.connect(f); o2.connect(f); f.connect(g);
      [o1, o2, lfo].forEach(n => n.start());
      return { gain: g, nodes: [o1, o2, lfo] };
    });
  },
  spray() {
    Sound.loop('spray', (ac, out) => {
      const g = loopGain(ac, out, 0.09);
      const n = noiseSrc(ac); const f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1700;
      n.connect(f); f.connect(g); n.start();
      return { gain: g, nodes: [n] };
    });
  },
  suction() {
    Sound.loop('suction', (ac, out) => {
      const g = loopGain(ac, out, 0.11);
      const n = noiseSrc(ac); const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 650; f.Q.value = 0.9;
      const lfo = ac.createOscillator(); lfo.frequency.value = 7; const lg = ac.createGain(); lg.gain.value = 260; lfo.connect(lg); lg.connect(f.frequency);
      n.connect(f); f.connect(g); n.start(); lfo.start();
      return { gain: g, nodes: [n, lfo] };
    });
  },
  squeeze() {
    Sound.loop('squeeze', (ac, out) => {
      const g = loopGain(ac, out, 0.08);
      const n = noiseSrc(ac); const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520; f.Q.value = 4;
      const lfo = ac.createOscillator(); lfo.frequency.value = 5; const lg = ac.createGain(); lg.gain.value = 240; lfo.connect(lg); lg.connect(f.frequency);
      n.connect(f); f.connect(g); n.start(); lfo.start();
      return { gain: g, nodes: [n, lfo] };
    });
  },
  composite() { Loops.squeeze(); },
  cure() {
    Sound.loop('cure', (ac, out) => {
      const g = loopGain(ac, out, 0.04);
      const o1 = ac.createOscillator(); o1.type = 'sine'; o1.frequency.value = 392;
      const o2 = ac.createOscillator(); o2.type = 'triangle'; o2.frequency.value = 588;
      o1.frequency.linearRampToValueAtTime(784, ac.currentTime + 2.6); o2.frequency.linearRampToValueAtTime(1176, ac.currentTime + 2.6);
      o1.connect(g); o2.connect(g); o1.start(); o2.start();
      return { gain: g, nodes: [o1, o2] };
    });
  },
  polish() {
    Sound.loop('polish', (ac, out) => {
      const g = loopGain(ac, out, 0.05);
      const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 230;
      const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
      const n = noiseSrc(ac); const nf = ac.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 1600; const ng = ac.createGain(); ng.gain.value = 0.6;
      o.connect(f); f.connect(g); n.connect(nf); nf.connect(ng); ng.connect(g); o.start(); n.start();
      return { gain: g, nodes: [o, n] };
    });
  }
};

const SFX = {
  click() { Sound.tone(720, 0.07, 'triangle', 0.12, 960); },
  pop() { Sound.tone(420, 0.14, 'sine', 0.24, 1300); Sound.noise(0.05, 0.05, 'highpass', 3000); },
  bloop() { Sound.tone(900, 0.2, 'sine', 0.2, 220); },
  scrub() { Sound.noise(0.07, 0.07, 'bandpass', rand(2600, 3900), 1.2); },
  ting() { Sound.tone(1568, 0.22, 'triangle', 0.1); Sound.tone(2093, 0.28, 'sine', 0.07, null, 0.06); },
  sparkle() { [1319, 1568, 1976, 2637].forEach((f, i) => Sound.tone(f, 0.16, 'triangle', 0.09, null, i * 0.06)); },
  good() { Sound.tone(784, 0.1, 'triangle', 0.15); Sound.tone(1175, 0.16, 'triangle', 0.15, null, 0.08); },
  bad() { Sound.tone(220, 0.28, 'square', 0.06, 110); Sound.tone(160, 0.3, 'sine', 0.14, 90); },
  spit() { Sound.noise(0.32, 0.2, 'lowpass', 2400, 0.7, 380); Sound.tone(260, 0.2, 'sine', 0.1, 90); },
  wipe() { Sound.noise(0.25, 0.1, 'bandpass', 900, 0.8, 2400); },
  win() { [523, 659, 784, 1047].forEach((f, i) => Sound.tone(f, 0.22, 'triangle', 0.15, null, i * 0.11)); [1047, 1319, 1568].forEach(f => Sound.tone(f, 0.6, 'sine', 0.06, null, 0.48)); },
  star(i) { Sound.tone(880 + i * 220, 0.2, 'triangle', 0.14); },
  wrong() { Sound.tone(330, 0.12, 'triangle', 0.12, 260); Sound.tone(260, 0.16, 'triangle', 0.12, 210, 0.1); },
  found() { Sound.tone(988, 0.12, 'sine', 0.17); Sound.tone(1319, 0.2, 'sine', 0.15, null, 0.09); },
  chomp() { Sound.noise(0.08, 0.13, 'lowpass', 900, 1); Sound.tone(330, 0.08, 'square', 0.04, 200); }
};

const Music = {
  on: false, timer: null, step: 0, next: 0, bpm: 112,
  mel: [72, 76, 79, 76, 81, 79, 76, null, 76, 72, 74, 76, 69, null, 72, null, 77, 76, 74, 72, 74, 76, 77, null, 79, null, 74, 71, 74, 79, 76, null],
  bass: [48, null, 55, null, 48, null, 55, null, 45, null, 52, null, 45, null, 52, null, 41, null, 48, null, 41, null, 48, null, 43, null, 50, null, 43, null, 47, null],
  start() { if (this.on || !Sound.ac || !Sound.musicOn) return; this.on = true; this.next = Sound.ac.currentTime + 0.12; this.tick(); },
  stop() { this.on = false; clearTimeout(this.timer); },
  note(m, t, dur, type, vol) {
    const ac = Sound.ac, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(Sound.mus); o.start(t); o.stop(t + dur + 0.05);
  },
  tick() {
    if (!this.on) return;
    const ac = Sound.ac, sp = 60 / this.bpm / 2;
    if (this.next < ac.currentTime - 0.1) this.next = ac.currentTime + 0.05;
    while (this.next < ac.currentTime + 0.3) {
      const i = this.step % 32;
      if (this.mel[i]) this.note(this.mel[i], this.next, sp * 1.6, 'triangle', 0.075);
      if (this.bass[i]) this.note(this.bass[i], this.next, sp * 1.8, 'sine', 0.1);
      this.next += sp; this.step++;
    }
    this.timer = setTimeout(() => this.tick(), 80);
  }
};
document.addEventListener('visibilitychange', () => {
  if (!Sound.ac) return;
  if (document.hidden) { Sound.stopLoops(); Sound.ac.suspend().catch(() => { }); }
  else Sound.ac.resume().catch(() => { });
});
