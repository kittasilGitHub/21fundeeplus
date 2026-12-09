/* ================= audio: synthesized sounds, small music loops, Thai voice (no files needed) ================= */
const Sound = {
  ac: null, master: null, sfx: null, mus: null, noiseBuf: null, loops: {},
  unlock() {
    if (!this.ac) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        const ac = this.ac = new AC();
        this.master = ac.createGain(); this.master.gain.value = 0.9; this.master.connect(ac.destination);
        this.sfx = ac.createGain(); this.sfx.gain.value = state.sfx ? 1 : 0; this.sfx.connect(this.master);
        this.mus = ac.createGain(); this.mus.gain.value = state.music ? 0.42 : 0; this.mus.connect(this.master);
        const len = Math.floor(ac.sampleRate * 1.5), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        this.noiseBuf = buf;
        Voice.warm();
      } catch (e) { this.ac = null; return; }
    }
    if (this.ac.state === 'suspended') this.ac.resume().catch(() => { });
    Music.apply();
  },
  ok() { return !!(this.ac && state.sfx && this.ac.state === 'running'); },
  setSfx(on) {
    state.sfx = on; save();
    if (this.sfx) this.sfx.gain.setTargetAtTime(on ? 1 : 0, this.ac.currentTime, 0.02);
    if (!on) this.stopLoops();
  },
  setMusic(on) {
    state.music = on; save();
    if (on) this.unlock();
    if (this.mus) this.mus.gain.setTargetAtTime(on ? 0.42 : 0, this.ac.currentTime, 0.05);
    Music.apply();
  },
  duck(on) { if (this.mus && state.music) this.mus.gain.setTargetAtTime(on ? 0.13 : 0.42, this.ac.currentTime, 0.12); },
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
    const L0 = this.loops[name];
    if (!L0) return;
    delete this.loops[name];
    const t = this.ac.currentTime;
    try { L0.gain.gain.cancelScheduledValues(t); L0.gain.gain.setTargetAtTime(0, t, 0.04); } catch (e) { /* ignore */ }
    setTimeout(() => { L0.nodes.forEach(n => { try { n.stop(); } catch (e) { /* ignore */ } }); try { L0.gain.disconnect(); } catch (e) { /* ignore */ } }, 320);
  },
  stopLoops() { Object.keys(this.loops).forEach(k => this.stopLoop(k)); },
  /* keep exactly one tool loop running (or none) */
  only(name) { Object.keys(this.loops).forEach(k => { if (k !== name) this.stopLoop(k); }); if (name && Loops[name]) Loops[name](); }
};

function noiseSrc(ac) { const s = ac.createBufferSource(); s.buffer = Sound.noiseBuf; s.loop = true; return s; }
function loopGain(ac, out, v) { const g = ac.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(v, ac.currentTime, 0.03); g.connect(out); return g; }
const Loops = {
  brush() {
    Sound.loop('brush', (ac, out) => {
      const g = loopGain(ac, out, 0.06);
      const n = noiseSrc(ac);
      const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = 1.4;
      const lfo = ac.createOscillator(); lfo.frequency.value = 5; const lg = ac.createGain(); lg.gain.value = 1400; lfo.connect(lg); lg.connect(f.frequency);
      n.connect(f); f.connect(g); n.start(); lfo.start();
      return { gain: g, nodes: [n, lfo] };
    });
  },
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
  },
  floss() {
    Sound.loop('floss', (ac, out) => {
      const g = loopGain(ac, out, 0.05);
      const n = noiseSrc(ac); const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 3;
      const lfo = ac.createOscillator(); lfo.frequency.value = 6; const lg = ac.createGain(); lg.gain.value = 900; lfo.connect(lg); lg.connect(f.frequency);
      n.connect(f); f.connect(g); n.start(); lfo.start();
      return { gain: g, nodes: [n, lfo] };
    });
  }
};

const SFX = {
  click() { Sound.tone(720, 0.07, 'triangle', 0.12, 960); },
  pop() { Sound.tone(420, 0.14, 'sine', 0.24, 1300); Sound.noise(0.05, 0.05, 'highpass', 3000); },
  softPop() { Sound.tone(660, 0.12, 'sine', 0.16, 990); },
  bloop() { Sound.tone(900, 0.2, 'sine', 0.2, 220); },
  scrub() { Sound.noise(0.07, 0.07, 'bandpass', rand(2600, 3900), 1.2); },
  ting() { Sound.tone(1568, 0.22, 'triangle', 0.1); Sound.tone(2093, 0.28, 'sine', 0.07, null, 0.06); },
  gulp() { Sound.tone(300, 0.16, 'sine', 0.28, 120); Sound.tone(520, 0.08, 'sine', 0.08, 260, 0.05); },
  slurp() { Sound.noise(0.42, 0.08, 'bandpass', 700, 3, 2400); Sound.tone(240, 0.3, 'triangle', 0.05, 480); },
  suck() { Sound.noise(0.3, 0.07, 'bandpass', 500, 4, 900); Sound.tone(180, 0.25, 'sine', 0.06, 140); },
  sparkle() { [1319, 1568, 1976, 2637].forEach((f, i) => Sound.tone(f, 0.16, 'triangle', 0.09, null, i * 0.06)); },
  good() { Sound.tone(784, 0.1, 'triangle', 0.15); Sound.tone(1175, 0.16, 'triangle', 0.15, null, 0.08); },
  bad() { Sound.tone(220, 0.28, 'square', 0.05, 110); Sound.tone(160, 0.3, 'sine', 0.12, 90); },
  wrong() { Sound.tone(330, 0.12, 'triangle', 0.12, 260); Sound.tone(260, 0.16, 'triangle', 0.12, 210, 0.1); },
  found() { Sound.tone(988, 0.12, 'sine', 0.17); Sound.tone(1319, 0.2, 'sine', 0.15, null, 0.09); },
  giggle() { [880, 990, 880, 1046, 932].forEach((f, i) => Sound.tone(f, 0.07, 'triangle', 0.11, f * 1.08, i * 0.075)); },
  whoosh() { Sound.noise(0.6, 0.12, 'bandpass', 400, 0.9, 2600); },
  spit() { Sound.noise(0.32, 0.2, 'lowpass', 2400, 0.7, 380); Sound.tone(260, 0.2, 'sine', 0.1, 90); },
  splash() { Sound.noise(0.35, 0.16, 'lowpass', 3000, 0.8, 500); Sound.tone(900, 0.1, 'sine', 0.06, 500, 0.04); },
  drip() { Sound.tone(1300, 0.09, 'sine', 0.13, 600); },
  chomp() { Sound.noise(0.08, 0.13, 'lowpass', 900, 1); Sound.tone(330, 0.08, 'square', 0.04, 200); },
  win() { [523, 659, 784, 1047].forEach((f, i) => Sound.tone(f, 0.22, 'triangle', 0.15, null, i * 0.11)); [1047, 1319, 1568].forEach(f => Sound.tone(f, 0.6, 'sine', 0.06, null, 0.48)); },
  star(i) { Sound.tone(880 + i * 220, 0.2, 'triangle', 0.14); },
  tick() { Sound.tone(1200, 0.03, 'triangle', 0.06); },
  wipe() { Sound.noise(0.25, 0.1, 'bandpass', 900, 0.8, 2400); },
  twang() { Sound.tone(196, 0.3, 'triangle', 0.16, 150); Sound.tone(392, 0.12, 'sine', 0.08, 300); },
  ouch() { Sound.tone(520, 0.12, 'square', 0.06, 300); Sound.tone(300, 0.2, 'triangle', 0.1, 180, 0.08); },
  thanks() { [784, 988, 1175, 1568].forEach((f, i) => Sound.tone(f, 0.16, 'sine', 0.12, null, i * 0.09)); },
  level() { [659, 784, 988, 1319].forEach((f, i) => Sound.tone(f, 0.16, 'triangle', 0.12, null, i * 0.08)); },
  shutter() { Sound.noise(0.05, 0.2, 'highpass', 2500); Sound.noise(0.08, 0.12, 'bandpass', 1200, 1, null, 0.07); }
};

/* tiny step sequencer: original loops (play, brushing time, clinic) */
const Music = {
  wanted: null, playing: null, timer: null, step: 0, next: 0,
  tracks: {
    day: {
      bpm: 104, div: 2, type: 'triangle', vol: 0.07, bass: 'sine', bvol: 0.09,
      mel: [67, null, 72, null, 76, 74, 72, null, 69, null, 72, null, 74, null, null, null, 65, null, 69, null, 72, 71, 69, null, 67, null, 71, null, 72, null, null, null],
      low: [48, null, null, null, 55, null, null, null, 53, null, null, null, 48, null, null, null, 41, null, null, null, 48, null, null, null, 43, null, null, null, 48, null, null, null]
    },
    brush: {
      bpm: 120, div: 2, type: 'square', vol: 0.032, bass: 'triangle', bvol: 0.08,
      mel: [72, null, 74, 76, 79, null, 76, null, 77, null, 76, 74, 72, null, null, null, 72, null, 74, 76, 79, null, 81, null, 79, null, 77, 76, 74, null, null, null],
      low: [48, null, 55, null, 48, null, 55, null, 53, null, 57, null, 48, null, 55, null, 48, null, 55, null, 45, null, 52, null, 50, null, 55, null, 43, null, 47, null]
    },
    clinic: {
      bpm: 112, div: 2, type: 'triangle', vol: 0.065, bass: 'sine', bvol: 0.09,
      mel: [72, 76, 79, 76, 81, 79, 76, null, 76, 72, 74, 76, 69, null, 72, null, 77, 76, 74, 72, 74, 76, 77, null, 79, null, 74, 71, 74, 79, 76, null],
      low: [48, null, 55, null, 48, null, 55, null, 45, null, 52, null, 45, null, 52, null, 41, null, 48, null, 41, null, 48, null, 43, null, 50, null, 43, null, 47, null]
    }
  },
  want(name) { this.wanted = name || null; this.apply(); },
  apply() {
    const target = state.music && Sound.ac ? this.wanted : null;
    if (target === this.playing) return;
    this.stopNow();
    if (target && this.tracks[target]) { this.playing = target; this.step = 0; this.next = Sound.ac.currentTime + 0.15; this.tick(); }
  },
  stopNow() { this.playing = null; clearTimeout(this.timer); },
  note(m, t, dur, type, vol) {
    const ac = Sound.ac, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(Sound.mus); o.start(t); o.stop(t + dur + 0.05);
  },
  tick() {
    if (!this.playing) return;
    const tr = this.tracks[this.playing], ac = Sound.ac, sp = 60 / tr.bpm / tr.div;
    if (this.next < ac.currentTime - 0.1) this.next = ac.currentTime + 0.05;
    while (this.next < ac.currentTime + 0.35) {
      const i = this.step % tr.mel.length;
      if (tr.mel[i]) this.note(tr.mel[i], this.next, tr.dur || sp * 1.6, tr.type, tr.vol);
      const b = tr.low[i % tr.low.length];
      if (b) this.note(b, this.next, (tr.dur || sp * 1.8) * 0.9, tr.bass, tr.bvol);
      this.next += sp; this.step++;
    }
    this.timer = setTimeout(() => this.tick(), 90);
  }
};
document.addEventListener('visibilitychange', () => {
  if (!Sound.ac) return;
  if (document.hidden) { Sound.stopLoops(); Sound.ac.suspend().catch(() => { }); Voice.stop(); }
  else Sound.ac.resume().catch(() => { });
});

/* Thai voice through the browser's own speech engine; silent if the device has no Thai voice.
   Picks the most natural voice the device has, then sets a cute, gentle tone for that kind of voice. */
/* Edge lists its Thai voices with Thai names (เปรมวดี = female, นิวัฒน์ = male), so match both spellings */
const VOICE_FEMALE = /premwadee|เปรมวดี|achara|อัจฉรา|kanya|กัญญา|narisa|นริศา|female|ผู้หญิง/i;
const VOICE_MALE = /pattara|ภัทร|niwat|นิวัฒน์|\bmale\b|ผู้ชาย/i;
const VOICE_NATURAL = /natural|neural|online|premium|enhanced|siri/i;
function voiceScore(v) {
  const n = v.name || '';
  let s = 0;
  if (VOICE_NATURAL.test(n)) s += 40;           // Edge "Online (Natural)", iOS enhanced/premium
  if (VOICE_FEMALE.test(n)) s += 20;
  if (/google/i.test(n)) s += 15;               // Chrome / Android Thai voice (female)
  if (VOICE_MALE.test(n) && !VOICE_FEMALE.test(n)) s -= 30;
  if (v.localService === false) s += 3;
  return s;
}
/* rate / pitch per kind of voice: a little higher (cute) and a touch slower than normal (warm),
   but not so far that it stops sounding like a real person; a male voice needs a bigger lift to sound young */
function voiceTone(v) {
  const n = (v && v.name) || '';
  if (VOICE_MALE.test(n) && !VOICE_FEMALE.test(n)) return { rate: 0.95, pitch: 1.5 };
  if (VOICE_NATURAL.test(n)) return { rate: 1.0, pitch: 1.0 };   /* matched to the reference narration (แปรงฟัน_0-3_ปี.mp4): a warm woman's voice around 190 Hz, normal pace */    // e.g. Edge เปรมวดี: a bright, friendly woman's voice at normal pace
  return { rate: 0.97, pitch: 1.3 };
}
/* spoken only (the words on screen stay as written): soft endings that a warm grown-up uses with a small child */
const VOICE_WARM = [
  [/เก่งมาก$/, 'เก่งมากเลยจ้า'],
  [/แล้ว$/, 'แล้วจ้า'],
  [/(ต่อไป|ไปซอกต่อไป)$/, '$1กันเลยจ้า'],
  [/^สวัสดี$/, 'สวัสดีจ้า']
];
function voiceWarm(sentence) {
  const s = sentence.trim();
  if (s.length < 4 || /(จ้ะ|จ้า|จ๊ะ|ค่ะ|คะ)$/.test(s)) return s;
  for (const [re, to] of VOICE_WARM) if (re.test(s)) return s.replace(re, to);
  return s;
}
/* the whole line becomes ONE utterance, so the engine adds no long silences between bits.
   Spaces are kept only at real phrase breaks (where the voice takes a short, natural breath);
   very short bits such as "นะ" or "เบาๆ" are joined to the word before them */
function voiceText(text) {
  const t = String(text)
    .replace(/0–3/g, 'ศูนย์ถึงสาม').replace(/3–6/g, 'สามถึงหก')
    .replace(/(\S)-(\S)/g, '$1$2').replace(/–/g, ' ');
  const phrases = [];
  t.split(/[!?.\n]+/).forEach(sentence => {
    let cur = '';
    voiceWarm(sentence).split(/\s+/).filter(Boolean).forEach(w => {
      if (!cur) cur = w;
      else if (/\d$/.test(cur) || /^\d/.test(w)) cur += ' ' + w;          // "ครบ 2 นาที": numbers keep their space
      else if (w.length < 6 || cur.length < 6) cur += w;                    // glue short bits, no pause
      else { phrases.push(cur); cur = w; }
    });
    if (cur) phrases.push(cur);
  });
  return phrases.join(' ');
}
const Voice = {
  voice: null, tone: { rate: 0.96, pitch: 1.22 }, primed: false, run: 0,
  init() {
    if (!('speechSynthesis' in window)) return;
    const pickV = () => {
      try {
        const vs = speechSynthesis.getVoices() || [];
        const th = vs.filter(v => /^th(-|_|$)/i.test(v.lang || ''));
        th.sort((a, b) => voiceScore(b) - voiceScore(a));
        this.voice = th[0] || null;
        this.tone = voiceTone(this.voice);
      } catch (e) { this.voice = null; }
    };
    pickV();
    try { speechSynthesis.addEventListener('voiceschanged', pickV); } catch (e) { speechSynthesis.onvoiceschanged = pickV; }
  },
  /* recorded clips: a game can register real voice recordings for its lines (spoken text -> embedded mp3).
     A line with a clip plays the recording; any other line falls back to the device's Thai voice. */
  clips: {}, dec: {}, src: null, clipEnd: 0, pending: false,
  addClips(map) { Object.assign(this.clips, map); },
  hasClip(text) { return !!this.clips[String(text || '').trim()]; },
  decode(key) {
    if (!this.dec[key]) {
      this.dec[key] = new Promise(res => {
        try {
          const bin = atob(this.clips[key].split(',')[1]), u = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
          const p = Sound.ac.decodeAudioData(u.buffer, res, () => res(null));
          if (p && p.catch) p.catch(() => res(null));
        } catch (e) { res(null); }
      });
    }
    return this.dec[key];
  },
  /* decode every clip ahead of time once the audio engine exists, so the first line plays without delay */
  warm() { if (Sound.ac) Object.keys(this.clips).forEach(k => this.decode(k)); },
  stopClip() { if (this.src) { try { this.src.onended = null; this.src.stop(); } catch (e) { /* ignore */ } this.src = null; } this.pending = false; },
  available() { return !!this.voice || Object.keys(this.clips).length > 0; },
  prime() {
    if (this.primed || !('speechSynthesis' in window)) return;
    this.primed = true;
    try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) { /* ignore */ }
  },
  /* true while the guide is still talking (a clip, or the device voice with phrases queued) */
  busy() {
    if (!state.voice) return false;
    if (this.pending || (this.src && Sound.ac && Sound.ac.currentTime < this.clipEnd)) return true;
    try { return !!(this.voice && (speechSynthesis.speaking || speechSynthesis.pending)); } catch (e) { return false; }
  },
  say(text, opts = {}) {
    if (!state.voice || !text) return false;
    const key = String(text).trim();
    this.stopClip();
    try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    const run = ++this.run;
    if (this.clips[key] && Sound.ac) {
      this.pending = true;
      this.decode(key).then(buf => {
        if (run !== this.run) return;
        this.pending = false;
        if (!buf) { this.speak(text, opts, run); return; }
        const ac = Sound.ac, s = ac.createBufferSource();
        s.buffer = buf; s.connect(Sound.master);
        this.src = s; this.clipEnd = ac.currentTime + buf.duration;
        Sound.duck(true);
        s.onended = () => { if (this.src === s) this.src = null; if (run !== this.run) return; Sound.duck(false); if (opts.onend) opts.onend(); };
        s.start();
      });
      return true;
    }
    return this.speak(text, opts, run);
  },
  /* the device's own Thai voice */
  speak(text, opts, run) {
    if (!this.voice) return false;
    try {
      const line = voiceText(text);
      if (!line) return false;
      const u = new SpeechSynthesisUtterance(line);
      u.voice = this.voice; u.lang = this.voice.lang; u.volume = 1;
      u.rate = opts.rate || this.tone.rate; u.pitch = opts.pitch || this.tone.pitch;
      u.onstart = () => Sound.duck(true);
      u.onend = u.onerror = () => { if (run !== this.run) return; Sound.duck(false); if (opts.onend) opts.onend(); };
      speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  },
  stop() { this.stopClip(); this.run++; try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) { /* ignore */ } if (Sound.ac) Sound.duck(false); }
};
