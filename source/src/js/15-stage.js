/* ================= stage: a canvas that fills a scene card; games draw in their own units ================= */
class Stage {
  /* o: { vx, vy, vw, vh  (the part of the drawing that must always be visible),
          down(x, y, e), move(x, y, e), up(x, y, e), tipUp, tipLeft (touch: tool drawn above the finger, css px) } */
  constructor(card, o = {}) {
    this.o = Object.assign({ vx: 0, vy: 0, vw: 1000, vh: 700, tipUp: 42, tipLeft: 6, alignY: 0.5 }, o);
    this.card = card;
    this.cv = h('canvas', { class: 'stage-cv', 'aria-hidden': 'true' });
    card.prepend(this.cv);
    this.c = this.cv.getContext('2d');
    this.p = { x: 0, y: 0, down: false, type: 'mouse', id: null, inside: false };
    this.s = 1; this.ox = 0; this.oy = 0; this.dpr = 1; this.cw = 1; this.ch = 1;
    this.vis = { x0: 0, y0: 0, x1: 1000, y1: 700 };
    const cv = this.cv, P = this.p;
    const loc = e => this.toLocal(e.clientX, e.clientY);
    this._down = e => {
      e.preventDefault();
      Sound.unlock(); Voice.prime();
      if (P.down && P.id !== e.pointerId) return;
      const [x, y] = loc(e);
      Object.assign(P, { x, y, down: true, type: e.pointerType || 'mouse', id: e.pointerId, inside: true });
      try { cv.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
      if (this.o.down) this.o.down(x, y, e);
    };
    this._move = e => {
      if (P.down && e.pointerId !== P.id) return;
      const [x, y] = loc(e);
      P.x = x; P.y = y; P.inside = true;
      if (!P.down) P.type = e.pointerType || 'mouse';
      if (this.o.move) this.o.move(x, y, e);
    };
    this._up = e => {
      if (!P.down || e.pointerId !== P.id) return;
      P.down = false; P.id = null;
      if (this.o.up) this.o.up(P.x, P.y, e);
    };
    this._leave = () => { if (!P.down) P.inside = false; };
    cv.addEventListener('pointerdown', this._down);
    cv.addEventListener('pointermove', this._move);
    cv.addEventListener('pointerup', this._up);
    cv.addEventListener('pointercancel', this._up);
    cv.addEventListener('lostpointercapture', this._up);
    cv.addEventListener('pointerleave', this._leave);
    this.ro = null;
    try { this.ro = new ResizeObserver(() => this.fit()); this.ro.observe(card); } catch (e) { addEventListener('resize', this._rs = () => this.fit()); }
    this.fit();
  }
  fit() {
    const r = this.card.getBoundingClientRect();
    const cw = Math.max(1, r.width - 8), ch = Math.max(1, r.height - 8);   /* inside the 4px border */
    this.cw = cw; this.ch = ch;
    this.dpr = Math.min(2.5, window.devicePixelRatio || 1);
    const W = Math.round(cw * this.dpr), Hh = Math.round(ch * this.dpr);
    if (this.cv.width !== W) this.cv.width = W;
    if (this.cv.height !== Hh) this.cv.height = Hh;
    const { vx, vy, vw, vh, alignY } = this.o;
    this.s = Math.min(cw / vw, ch / vh);
    this.ox = (cw - vw * this.s) / 2 - vx * this.s;
    this.oy = (ch - vh * this.s) * alignY - vy * this.s;
    this.vis = { x0: -this.ox / this.s, y0: -this.oy / this.s, x1: (cw - this.ox) / this.s, y1: (ch - this.oy) / this.s };
  }
  setView(vx, vy, vw, vh) { Object.assign(this.o, { vx, vy, vw, vh }); this.fit(); }
  toLocal(cx, cy) { const r = this.cv.getBoundingClientRect(); return [(cx - r.left - this.ox) / this.s, (cy - r.top - this.oy) / this.s]; }
  toClient(x, y) { const r = this.cv.getBoundingClientRect(); return [r.left + this.ox + x * this.s, r.top + this.oy + y * this.s]; }
  /* where a held tool touches: above the finger on touch screens so the finger does not hide it */
  tip() { return this.p.type === 'touch' ? [this.p.x - this.o.tipLeft / this.s, this.p.y - this.o.tipUp / this.s] : [this.p.x, this.p.y]; }
  begin() {
    const c = this.c, d = this.dpr;
    c.setTransform(d, 0, 0, d, 0, 0);
    c.clearRect(0, 0, this.cw, this.ch);
    c.setTransform(d * this.s, 0, 0, d * this.s, d * this.ox, d * this.oy);
    return c;
  }
  /* fill everything that is visible (the card may be taller or wider than the view) */
  fillAll(c, style) { const v = this.vis; c.fillStyle = style; c.fillRect(v.x0 - 2, v.y0 - 2, v.x1 - v.x0 + 4, v.y1 - v.y0 + 4); }
  destroy() {
    if (this.ro) this.ro.disconnect(); else removeEventListener('resize', this._rs);
    const cv = this.cv;
    cv.removeEventListener('pointerdown', this._down); cv.removeEventListener('pointermove', this._move);
    cv.removeEventListener('pointerup', this._up); cv.removeEventListener('pointercancel', this._up);
    cv.removeEventListener('lostpointercapture', this._up); cv.removeEventListener('pointerleave', this._leave);
  }
}
/* a scene card that holds a stage */
function stageCard(cls, o) {
  const card = h('div', { class: 'scene-card stage-card ' + (cls || '') });
  return { card, make: () => new Stage(card, o) };
}
