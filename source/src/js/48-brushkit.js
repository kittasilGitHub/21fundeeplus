/* ================= shared pieces for the two brushing games ================= */
const BR_ANG = 0.42;
const fmtTime = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function clockBar(goal = 120) {
  const fill = h('i'), lab = h('b');
  const el = h('div', { class: 'clock', role: 'timer', 'aria-label': 'เวลาแปรงฟัน' }, h('span', { text: 'เวลาแปรง' }), h('div', { class: 'bar' }, fill), lab);
  let last = -1;
  const set = t => {
    const s = Math.floor(Math.min(t, goal));
    if (s === last) return; last = s;
    fill.style.width = (clamp(t / goal, 0, 1) * 100).toFixed(1) + '%';
    lab.textContent = fmtTime(Math.min(t, goal)) + ' / ' + fmtTime(goal);
    el.classList.toggle('full', t >= goal);
  };
  set(0);
  return { el, set };
}
/* an instruction strip under the scene: picture + bold line + small line */
function taskBox() {
  const side = h('div', { class: 'side' }), b = h('b'), s = h('span');
  const el = h('div', { class: 'task' }, side, h('div', {}, b, s));
  return { el, set(pic, big, small) { side.innerHTML = pic || ''; side.style.display = pic ? '' : 'none'; b.textContent = big || ''; s.textContent = small || ''; s.style.display = small ? '' : 'none'; } };
}
/* yellow plaque, a few food bits; drawn inside each tooth with an alpha */
function makePlaque(T) {
  const blobs = [];
  const n = randi(2, 4);
  for (let i = 0; i < n; i++) blobs.push({ lx: rand(-0.34, 0.34) * T.w, ly: rand(0.3, 0.85) * T.h, r: rand(7, 15), col: pick(['rgba(246,206,86,.93)', 'rgba(232,184,58,.92)', 'rgba(250,222,130,.92)']) });
  if (Math.random() < 0.6) blobs.push({ lx: rand(-0.28, 0.28) * T.w, ly: rand(0.35, 0.8) * T.h, r: rand(4, 7), col: pick(['#6cbf3c', '#8a5a2b', '#c9472f']), bit: true });
  const dots = Array.from({ length: 10 }, () => ({ lx: rand(-0.45, 0.45) * T.w, ly: rand(0.05, 0.95) * T.h, r: rand(1.5, 3.2) }));
  return { blobs, dots };
}
function drawPlaque(c, T, PL, a, from = 0) {
  if (a <= 0.01) return;
  c.save(); c.globalAlpha = Math.min(1, a);
  /* `from` (0..1) hides plaque near the gum first: a sweep from the gum toward the tip */
  if (from > 0) { const [x0, y0] = T.L2W(-T.w, T.h * from), [x1, y1] = T.L2W(T.w, T.h * from), [x2, y2] = T.L2W(T.w, T.h * 1.3), [x3, y3] = T.L2W(-T.w, T.h * 1.3); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.clip(); }
  const [bx, by] = T.L2W(0, T.h * 0.17);
  c.fillStyle = 'rgba(238,188,58,.95)'; c.beginPath(); c.ellipse(bx, by, T.w * 0.62, T.h * 0.2, T.ang, 0, Math.PI * 2); c.fill();
  for (const b of PL.blobs) { const [x, y] = T.L2W(b.lx, b.ly); c.fillStyle = b.col; c.beginPath(); if (b.bit) c.ellipse(x, y, b.r, b.r * 0.7, 0.5, 0, Math.PI * 2); else c.arc(x, y, b.r, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = 'rgba(205,150,35,.6)';
  for (const d of PL.dots) { const [x, y] = T.L2W(d.lx, d.ly); c.beginPath(); c.arc(x, y, d.r, 0, Math.PI * 2); c.fill(); }
  c.restore();
}
function foamAdd(list, area, x, y, n = 1, spread = 38) {
  for (let i = 0; i < n; i++) {
    if (list.length > 210) return;
    const fx = x + rand(-spread, spread), fy = y + rand(-14, 14);
    if (!area || HIT.isPointInPath(area, fx, fy)) list.push({ x: fx, y: fy, r: rand(5, 12), p: rand(0, 6) });
  }
}
function foamDraw(c, list) {
  for (const b of list) {
    c.beginPath(); c.arc(b.x, b.y, b.r + Math.sin(time * 3 + b.p), 0, Math.PI * 2);
    c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(130,190,225,.9)'; c.stroke();
  }
}
function makeGerm(x, y, r = 22) { return { x, y, r, alive: true, col: pick(GERM_COLS), phase: rand(0, 6), mood: 'naughty', shake: 0, born: 0 }; }
function drawGerms(c, list, tip) {
  for (const g of list) {
    if (!g.alive) continue;
    g.mood = tip && dist(g.x, g.y, tip[0], tip[1]) < 150 ? 'scared' : 'naughty';
    const s = Math.min(1, (g.born || 1));
    c.save(); c.translate(g.x, g.y); c.scale(s, s); c.translate(-g.x, -g.y);
    drawGerm(c, g.x, g.y, g.r, g);
    c.restore();
  }
}
function popGerm(stage, g) {
  if (!g.alive) return;
  g.alive = false;
  SFX.pop(); setTimeout(() => SFX.bloop(), 90);
  const [x, y] = stage.toClient(g.x, g.y);
  FX.dots(x, y, 12, g.col[0], 260, 420); FX.sparkle(x, y, 8);
  FX.text(x, y - 30, pick(['บ๊ายบาย!', 'อ๊าก!', 'หนีเร็ว!', 'ป๊อป!']), '#ffffff', 22);
}
/* little mouth pictures for the instruction strip (which teeth to brush) */
function zoneIcon(z) {
  const hi = '#ffcf4a', ink2 = INK;
  const tooth = (i, upper) => {
    const x = 60 + (i - 4.5) * 9.6, k = Math.abs(i - 4.5);
    const y = upper ? 24 + k * 1.3 : 56 - k * 1.3;
    const idx = Math.floor(k);   /* 0 = front, 3-4 = molars */
    const on = (z === 1 && upper && idx <= 2) || (z === 2 && !upper && idx <= 2) || (z === 3 && idx >= 3) || z === 5 || (z === 6 && upper) || (z === 7 && !upper);
    return `<rect x="${(x - 4.2).toFixed(1)}" y="${(upper ? y - 1 : y - 10).toFixed(1)}" width="8.4" height="11" rx="2.5" fill="${on ? hi : '#fff'}" stroke="${ink2}" stroke-width="1.8"/>`;
  };
  let t = '';
  for (let i = 0; i < 10; i++) t += tooth(i, true) + tooth(i, false);
  const tongue = z === 4 ? `<ellipse cx="60" cy="54" rx="24" ry="12" fill="${hi}" stroke="${ink2}" stroke-width="2"/>` : `<ellipse cx="60" cy="54" rx="24" ry="10" fill="#ff7f9b"/>`;
  return `<svg viewBox="0 0 120 80" aria-hidden="true"><ellipse cx="60" cy="40" rx="56" ry="36" fill="#e97a8f" stroke="${ink2}" stroke-width="3"/><ellipse cx="60" cy="40" rx="47" ry="28" fill="#7a1838"/>${tongue}${t}</svg>`;
}
function brushIcon(kind) {
  /* the brush with toothpaste: 'smear' (0–3) or 'width' (3–6) */
  const paste = kind === 'smear'
    ? `<rect x="26" y="34" width="44" height="5" rx="2.5" fill="#fff" stroke="#35d6bd" stroke-width="2"/>`
    : `<g><circle cx="40" cy="31" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="48" cy="30" r="7.5" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="55" cy="31" r="6.5" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M36 28l20 6" stroke="#35d6bd" stroke-width="2.5"/></g>`;
  return `<svg viewBox="0 0 120 80" aria-hidden="true"><rect x="24" y="38" width="48" height="15" rx="4" fill="#c3f6ee" stroke="${INK}" stroke-width="2.5"/><path d="M28 40v11M34 40v11M40 40v11M46 40v11M52 40v11M58 40v11M64 40v11" stroke="#7fd8c8" stroke-width="2"/><rect x="20" y="52" width="94" height="10" rx="5" fill="#35d6bd" stroke="${INK}" stroke-width="2.5"/>${paste}</svg>`;
}

/* ---------- the toothpaste step: hold to squeeze (or a quick dab for the little ones) ---------- */
class PasteStep {
  /* kind: 'smear' (แตะแค่พอเปียก, 0–3) or 'width' (เท่าความกว้างของแปรง, 3–6) */
  constructor(kind, onOk, onSay) {
    this.kind = kind; this.onOk = onOk; this.onSay = onSay || (() => { });
    this.len = 0; this.smear = 0; this.holding = false; this.sq = 0; this.state = 'idle'; this.wipe = 0; this.retries = 0; this.T = 30;
    this.downT = 0;
  }
  press() { if (this.state === 'idle') { this.holding = true; this.downT = 0; } }
  release() {
    if (!this.holding) return;
    this.holding = false;
    Sound.stopLoop('squeeze');
    if (this.state !== 'idle') return;
    if (this.kind === 'smear') {
      if (this.smear < 0.45) this.smear = 0.5;
      if (this.smear <= 1.2) return this.ok('แตะพอเปียก พอดีเลย');
      return this.tooMuch('เยอะไปนิด แค่แตะพอเปียกก็พอ');
    }
    const L0 = this.len, T = this.T;
    if (L0 < 1) return;
    if (L0 < T * 0.72) { this.onSay('ยังน้อยไป กดค้างบีบเพิ่มอีกนิด'); return; }
    if (L0 <= T * 1.38) return this.ok('พอดีเลย เท่าความกว้างของแปรง');
    return this.tooMuch('เยอะไปนิด เอาแค่เท่าความกว้างของแปรงนะ');
  }
  ok(msg) {
    this.state = 'ok'; SFX.sparkle(); this.onSay(msg);
    L.afterVoice(() => this.onOk(), 1200);   // let the voice finish "พอดีเลย" before the next step
  }
  tooMuch(msg) {
    this.retries++; this.state = 'wipe'; this.wipe = 1; SFX.wipe(); this.onSay(msg);
  }
  update(dt) {
    if (this.holding && this.state === 'idle') {
      this.downT += dt; this.sq = Math.min(1, this.sq + dt * 4); Loops.squeeze();
      if (this.kind === 'smear') { this.smear += dt * 1.5; if (this.smear > 1.2) this.len = (this.smear - 1.2) * 40; if (this.smear > 2.4) this.release(); }
      else { this.len += 34 * dt; if (this.len > this.T * 1.7) this.release(); }
    } else { this.sq = Math.max(0, this.sq - dt * 4); if (!this.holding) Sound.stopLoop('squeeze'); }
    if (this.state === 'wipe') { this.wipe -= dt * 2; if (this.wipe <= 0) { this.wipe = 0; this.len = 0; this.smear = 0; this.state = 'idle'; } }
  }
  /* the panel: a white card with a big toothbrush and the tube; s = stage scale (labels stay readable) */
  draw(c, vis, s = 0.5) {
    visRect(c, vis, 'rgba(42,27,94,.5)');
    const cx = (vis.x0 + vis.x1) / 2, cy = (vis.y0 + vis.y1) / 2;
    const w = Math.min(vis.x1 - vis.x0 - 50, 1040), hh = Math.min(vis.y1 - vis.y0 - 50, Math.max(520, w * 0.62));
    c.fillStyle = 'rgba(42,27,94,.25)'; rr(c, cx - w / 2 + 8, cy - hh / 2 + 12, w, hh, 44); c.fill();
    rr(c, cx - w / 2, cy - hh / 2, w, hh, 44); fillInk(c, '#ffffff', 6);
    c.save(); rr(c, cx - w / 2, cy - hh / 2, w, hh, 44); c.clip(); c.fillStyle = '#e9fbf7'; c.fillRect(cx - w / 2, cy + hh * 0.22, w, hh); c.restore();
    const BS = Math.min(2.4, (w * 0.84) / 374), BX = cx - 125 * BS, BY = cy + hh * 0.1;
    const k = this.state === 'wipe' ? this.wipe : 1;
    const shown = this.len * k, smear = this.smear * k;
    drawToothbrush(c, BX, BY, BS, 0, { paste: shown, smear: this.kind === 'smear' ? Math.min(smear, 1.2) : 0 });
    const fs = 21 / s;
    if (this.kind === 'width') {
      c.save(); c.translate(BX, BY); c.scale(BS, BS);
      c.setLineDash([6, 5]); c.lineDashOffset = -time * 12; c.lineWidth = 2.5; c.strokeStyle = 'rgba(42,27,94,.7)';
      rr(c, -46 - 11, -17 - 21, this.T + 22, 24, 12); c.stroke(); c.setLineDash([]);
      /* the width of the brush head, measured across the bristles */
      c.lineWidth = 3; c.strokeStyle = '#e2384f';
      c.beginPath(); c.moveTo(-63, -17); c.lineTo(-55, -17); c.moveTo(-59, -17); c.lineTo(-59, 16); c.moveTo(-63, 16); c.lineTo(-55, 16); c.stroke();
      c.restore();
      c.font = `600 ${fs}px Mitr, 'Leelawadee UI', Tahoma, sans-serif`;
      const lw = c.measureText('กว้างเท่านี้').width;
      drawLabel(c, 'กว้างเท่านี้', Math.max(cx - w / 2 + lw / 2 + 24, BX - 59 * BS), BY + 30 * BS + fs * 0.6, fs, '#e2384f');
    } else drawLabel(c, 'แตะแค่พอเปียก', BX, BY + 28 * BS + fs * 0.6, fs, '#e2384f');
    const tipX = this.kind === 'smear' ? -12 + Math.min(this.len, 30) : -46 + Math.min(shown, this.T * 1.7);
    const dab = this.kind === 'smear' && this.holding ? 6 : 0;
    drawTube(c, BX + tipX * BS + 6, BY - 47 * BS - 6 + dab, 0.95 * BS / 1.6, 1.15, this.sq, '1,000–1,500');
  }
}

/* used by the 3–6 brushing game and the floss game */
function strokeTracker() {
  /* counts back-and-forth strokes along an axis; a stroke = a turn after a short move */
  return {
    dir: 0, travel: 0, last: null,
    feed(p, ax) {
      if (!this.last) { this.last = p; return 0; }
      const d = (p[0] - this.last[0]) * ax[0] + (p[1] - this.last[1]) * ax[1];
      this.last = p;
      if (Math.abs(d) < 0.4) return 0;
      const s = Math.sign(d);
      let out = 0;
      if (this.dir !== 0 && s !== this.dir) { out = this.travel >= 9 && this.travel <= 260 ? 1 : this.travel > 260 ? -1 : 0; this.travel = 0; }
      this.dir = s; this.travel += Math.abs(d);
      return out;
    },
    reset() { this.dir = 0; this.travel = 0; this.last = null; }
  };
}

/* ---- voice clips: generated by tools/make_voice.py (เปรมวดี). Do not edit by hand. ---- */
Voice.addClips({
  "แตะพอเปียก พอดีเลย": "__MP3:tts/413cf46516dd.mp3__",
  "เยอะไปนิด แค่แตะพอเปียกก็พอ": "__MP3:tts/106912fe1cf2.mp3__",
  "ยังน้อยไป กดค้างบีบเพิ่มอีกนิด": "__MP3:tts/2ba4b4c71f6f.mp3__",
  "พอดีเลย เท่าความกว้างของแปรง": "__MP3:tts/acd2df6e84c2.mp3__",
  "เยอะไปนิด เอาแค่เท่าความกว้างของแปรงนะ": "__MP3:tts/063872928a3b.mp3__"
});
/* ---- end of generated voice clips ---- */
