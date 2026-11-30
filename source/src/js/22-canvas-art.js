/* ================= canvas art: mouth, teeth, germs, tools, toothbrush (ported from หมอฟันตัวน้อย) ================= */
const HIT = document.createElement('canvas').getContext('2d');
function rr(c, x, y, w, h, r) {
  c.beginPath();
  r = Math.min(r, w / 2, h / 2);
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function ink(c, w = 4, col = INK) { c.lineWidth = w; c.strokeStyle = col; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
function fillInk(c, col, w = 4) { c.fillStyle = col; c.fill(); ink(c, w); }
function drawSpark(c, x, y, r, rot = 0, color = '#fff') {
  c.save(); c.translate(x, y); c.rotate(rot); c.beginPath();
  c.moveTo(0, -r); c.quadraticCurveTo(r * 0.16, -r * 0.16, r, 0); c.quadraticCurveTo(r * 0.16, r * 0.16, 0, r);
  c.quadraticCurveTo(-r * 0.16, r * 0.16, -r, 0); c.quadraticCurveTo(-r * 0.16, -r * 0.16, 0, -r);
  c.fillStyle = color; c.fill(); c.restore();
}
/* path builder with a local frame: origin (ax, ay), rotation ang */
function tpath(ax, ay, ang) {
  const co = Math.cos(ang), si = Math.sin(ang), p = new Path2D();
  const T = (x, y) => [ax + x * co - y * si, ay + x * si + y * co];
  const api = {
    p,
    M(x, y) { const a = T(x, y); p.moveTo(a[0], a[1]); return api; },
    L(x, y) { const a = T(x, y); p.lineTo(a[0], a[1]); return api; },
    Q(cx, cy, x, y) { const a = T(cx, cy), b = T(x, y); p.quadraticCurveTo(a[0], a[1], b[0], b[1]); return api; },
    C(ax1, ay1, ax2, ay2, x, y) { const a = T(ax1, ay1), b = T(ax2, ay2), d = T(x, y); p.bezierCurveTo(a[0], a[1], b[0], b[1], d[0], d[1]); return api; },
    Z() { p.closePath(); return api; }
  };
  return api;
}
/* tutorial hand: fingertip at (x, y) */
const HAND_PATH = (() => {
  const p = new Path2D();
  p.moveTo(-10, 6); p.quadraticCurveTo(-10, -6, 0, -6); p.quadraticCurveTo(10, -6, 10, 6); p.lineTo(10, 40);
  p.quadraticCurveTo(12, 32, 21, 33); p.quadraticCurveTo(30, 34, 30, 44);
  p.quadraticCurveTo(33, 37, 41, 40); p.quadraticCurveTo(48, 43, 47, 52);
  p.quadraticCurveTo(52, 48, 57, 53); p.quadraticCurveTo(62, 58, 58, 70);
  p.quadraticCurveTo(54, 92, 32, 96); p.lineTo(16, 96); p.quadraticCurveTo(-4, 94, -10, 76);
  p.lineTo(-24, 56); p.quadraticCurveTo(-30, 46, -22, 42); p.quadraticCurveTo(-15, 40, -10, 48);
  p.closePath();
  return p;
})();
function drawHand(c, x, y, press = 0, s = 0.95) {
  c.save(); c.translate(x, y);
  if (press > 0) { c.globalAlpha = 0.7 * press; c.lineWidth = 5; c.strokeStyle = '#fff'; c.beginPath(); c.arc(0, 0, 18 + (1 - press) * 22, 0, Math.PI * 2); c.stroke(); c.globalAlpha = 1; }
  c.rotate(-0.38); c.scale(s * (1 - press * 0.08), s * (1 - press * 0.08));
  c.fillStyle = 'rgba(42,27,94,.25)'; c.save(); c.translate(5, 7); c.fill(HAND_PATH); c.restore();
  c.fillStyle = '#ffffff'; c.fill(HAND_PATH); c.lineWidth = 4.5; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(HAND_PATH);
  c.beginPath(); c.moveTo(20, 50); c.lineTo(22, 60); c.moveTo(38, 55); c.lineTo(39, 63); c.lineWidth = 3; c.stroke();
  rr(c, 8, 92, 40, 16, 5); fillInk(c, '#ff5d73', 4);
  c.restore();
}

/* ---------- patients ---------- */
const SKINS = ['#ffdcc2', '#f6c7a1', '#e3aa82', '#c48a5e', '#9a6440'];
const HAIRS = ['#2b1d18', '#3d2618', '#1f1a33', '#5b3a24'];
const KIDS = [['ข้าวหอม', 'g'], ['ใบเตย', 'g'], ['มะปราง', 'g'], ['น้ำใส', 'g'], ['ฟ้าใส', 'g'], ['ภูผา', 'b'], ['ต้นกล้า', 'b'], ['ข้าวปั้น', 'b'], ['ก้อง', 'b'], ['ปลาวาฬ', 'b']];
let lastKid = '';
function makePatient(ages) {
  let k;
  do { k = pick(KIDS); } while (k[0] === lastKid);
  lastKid = k[0];
  const si = randi(0, SKINS.length - 1);
  return {
    name: k[0], girl: k[1] === 'g', age: pick(ages), skin: SKINS[si], lip: si > 2 ? '#d65f79' : '#f0738c',
    hair: pick(HAIRS), style: k[1] === 'g' ? pick(['pig', 'bob', 'buns']) : pick(['short', 'spiky', 'bowl'])
  };
}
function drawKidFace(c, x, y, r, P, mood = 'happy') {
  c.save(); c.translate(x, y); const k = r / 50; c.scale(k, k);
  c.lineJoin = 'round'; c.lineCap = 'round';
  if (P.style === 'pig') for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * 47, 12, 12, 19, sx * 0.5, 0, Math.PI * 2); fillInk(c, P.hair); }
  if (P.style === 'buns') for (const sx of [-1, 1]) { c.beginPath(); c.arc(sx * 31, -40, 14, 0, Math.PI * 2); fillInk(c, P.hair); }
  if (P.style === 'bob') { c.beginPath(); c.moveTo(-47, 26); c.bezierCurveTo(-60, -40, -30, -58, 0, -56); c.bezierCurveTo(30, -58, 60, -40, 47, 26); c.closePath(); fillInk(c, P.hair); }
  for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * 42, 6, 9, 12, 0, 0, Math.PI * 2); fillInk(c, P.skin); }
  c.beginPath(); c.ellipse(0, 4, 41, 43, 0, 0, Math.PI * 2); fillInk(c, P.skin);
  c.beginPath();
  if (P.style === 'spiky') { c.moveTo(-41, 0); c.bezierCurveTo(-46, -40, -20, -50, -8, -48); c.lineTo(-2, -60); c.lineTo(8, -47); c.lineTo(20, -56); c.lineTo(22, -43); c.bezierCurveTo(40, -38, 46, -20, 41, 0); c.bezierCurveTo(30, -22, 10, -26, 0, -22); c.bezierCurveTo(-14, -26, -32, -20, -41, 0); }
  else if (P.style === 'bowl') { c.moveTo(-44, -2); c.bezierCurveTo(-46, -48, 46, -48, 44, -2); c.bezierCurveTo(20, -14, -20, -14, -44, -2); }
  else { c.moveTo(-41, 2); c.bezierCurveTo(-44, -44, 30, -54, 41, -6); c.bezierCurveTo(24, -24, 6, -20, -8, -30); c.bezierCurveTo(-16, -12, -30, -8, -41, 2); }
  c.closePath(); fillInk(c, P.hair);
  c.fillStyle = 'rgba(255,110,130,.45)';
  for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * 25, 20, 8, 5, 0, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = INK; c.strokeStyle = INK; c.lineWidth = 4;
  if (mood === 'nervous') {
    for (const sx of [-1, 1]) { c.beginPath(); c.arc(sx * 15, 5, 5, 0, Math.PI * 2); c.fill(); c.beginPath(); c.moveTo(sx * 8, -9); c.lineTo(sx * 22, -4); c.stroke(); }
    c.beginPath(); c.moveTo(-11, 27); c.quadraticCurveTo(-5.5, 22, 0, 27); c.quadraticCurveTo(5.5, 32, 11, 27); c.stroke();
  } else if (mood === 'open') {
    for (const sx of [-1, 1]) { c.beginPath(); c.arc(sx * 15, 3, 5.5, 0, Math.PI * 2); c.fill(); }
    c.beginPath(); c.ellipse(0, 26, 10, 12, 0, 0, Math.PI * 2); fillInk(c, '#8e2145', 3.5);
  } else {
    for (const sx of [-1, 1]) { c.beginPath(); c.arc(sx * 15, 6, 7, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
    c.beginPath(); c.moveTo(-14, 19); c.quadraticCurveTo(0, 40, 14, 19); c.closePath(); fillInk(c, '#ffffff', 3.5);
  }
  c.restore();
}
/* a small face badge for the patient (sits on the scene card) */
function patientBadge(P, mood) {
  const cvs = h('canvas', { width: 160, height: 160 });
  const draw = m => { const c = cvs.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 160, 160); drawKidFace(c, 80, 88, 58, P, m); };
  draw(mood);
  const el = h('div', { class: 'patient' }, cvs, h('b', { text: 'น้อง' + P.name }));
  return { el, mood: draw };
}

/* ---------- mouth (front view, open wide) ---------- */
const GUM = '#ff93ac', TONGUE = '#ff7f9b';
function toothPath(T) {
  const { w, h: hh, type } = T, hw = w / 2;
  const P = tpath(T.ax, T.ay, T.ang);
  P.M(-hw * 0.8, hh * 0.12).Q(0, -hh * 0.14, hw * 0.8, hh * 0.12);
  if (type === 'c') {
    P.C(hw * 1.02, hh * 0.34, hw * 1.0, hh * 0.6, hw * 0.86, hh * 0.76).Q(hw * 0.46, hh, 0, hh).Q(-hw * 0.46, hh, -hw * 0.86, hh * 0.76).C(-hw * 1.0, hh * 0.6, -hw * 1.02, hh * 0.34, -hw * 0.8, hh * 0.12);
  } else if (type === 'm1' || type === 'm2') {
    P.C(hw * 1.04, hh * 0.3, hw * 1.04, hh * 0.6, hw * 0.96, hh * 0.8).Q(hw * 0.9, hh, hw * 0.5, hh).Q(hw * 0.16, hh, 0, hh * 0.9).Q(-hw * 0.16, hh, -hw * 0.5, hh).Q(-hw * 0.9, hh, -hw * 0.96, hh * 0.8).C(-hw * 1.04, hh * 0.6, -hw * 1.04, hh * 0.3, -hw * 0.8, hh * 0.12);
  } else {
    P.C(hw * 1.0, hh * 0.36, hw * 1.02, hh * 0.66, hw * 0.96, hh * 0.86).Q(hw * 0.92, hh, hw * 0.62, hh).L(-hw * 0.62, hh).Q(-hw * 0.92, hh, -hw * 0.96, hh * 0.86).C(-hw * 1.02, hh * 0.66, -hw * 1.0, hh * 0.36, -hw * 0.8, hh * 0.12);
  }
  P.Z();
  return P.p;
}
function buildMouth(o = {}) {
  const M = Object.assign({ cx: 590, cy: 432, irx: 395, iry: 210, lip: 46, inset: 15 }, o);
  M.orx = M.irx + M.lip; M.ory = M.iry + M.lip * 0.85;
  const a = M.irx, b = M.iry;
  const pt = t => [M.cx + a * Math.cos(t), M.cy + b * Math.sin(t)];
  const inN = t => { const nx = -Math.cos(t) / a, ny = -Math.sin(t) / b, l = Math.hypot(nx, ny); return [nx / l, ny / l]; };
  const tAt = (t0, dir, s) => { let t = t0, acc = 0, p = pt(t); while (acc < s) { t += 0.002 * dir; const q = pt(t); acc += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; } return t; };
  const U = [['ci', 74, 92], ['li', 64, 82], ['c', 62, 88], ['m1', 70, 66], ['m2', 66, 58]];
  const L = [['ci', 54, 70], ['li', 56, 70], ['c', 58, 76], ['m1', 68, 60], ['m2', 66, 56]];
  const gap = 4;
  M.teeth = [];
  for (const [arch, list, t0] of [['U', U, Math.PI * 1.5], ['L', L, Math.PI * 0.5]]) {
    for (const side of [-1, 1]) {
      let s = gap / 2;
      list.forEach(([type, w, hh], i) => {
        const sc = s + w / 2; s += w + gap;
        const t = tAt(t0, arch === 'U' ? side : -side, sc);
        const [bx, by] = pt(t), [nx, ny] = inN(t);
        const T = { id: M.teeth.length, arch, side, idx: i, type, w, h: hh, nx, ny, ax: bx + nx * M.inset, ay: by + ny * M.inset, ang: Math.atan2(-nx, ny) };
        const co = Math.cos(T.ang), si = Math.sin(T.ang);
        T.L2W = (lx, ly) => [T.ax + lx * co - ly * si, T.ay + lx * si + ly * co];
        T.path = toothPath(T);
        [T.cx, T.cy] = T.L2W(0, hh * 0.52);
        M.teeth.push(T);
      });
    }
  }
  M.order = [...M.teeth].sort((p, q) => q.idx - p.idx);
  M.opening = new Path2D(); M.opening.ellipse(M.cx, M.cy, a, b, 0, 0, Math.PI * 2);
  M.tongue = new Path2D(); M.tongue.ellipse(M.cx, M.cy + b * 0.66, a * 0.6, b * 0.56, 0, 0, Math.PI * 2);
  M.tongueTop = M.cy + b * 0.66 - b * 0.56;
  const { cx, cy, orx, ory } = M, lp = new Path2D();
  lp.moveTo(cx - orx, cy + 6);
  lp.bezierCurveTo(cx - orx, cy - ory * 0.75, cx - orx * 0.45, cy - ory * 1.02, cx - orx * 0.13, cy - ory * 0.98);
  lp.quadraticCurveTo(cx, cy - ory * 0.86, cx + orx * 0.13, cy - ory * 0.98);
  lp.bezierCurveTo(cx + orx * 0.45, cy - ory * 1.02, cx + orx, cy - ory * 0.75, cx + orx, cy + 6);
  lp.bezierCurveTo(cx + orx, cy + ory * 0.85, cx + orx * 0.45, cy + ory * 1.04, cx, cy + ory * 1.04);
  lp.bezierCurveTo(cx - orx * 0.45, cy + ory * 1.04, cx - orx, cy + ory * 0.85, cx - orx, cy + 6);
  lp.closePath();
  M.lips = lp;
  return M;
}
function visRect(c, vis, style) { c.fillStyle = style; c.fillRect(vis.x0 - 2, vis.y0 - 2, vis.x1 - vis.x0 + 4, vis.y1 - vis.y0 + 4); }
function drawFaceBG(c, M, P, vis) {
  visRect(c, vis, P.skin);
  const g = c.createRadialGradient(M.cx, M.cy, 220, M.cx, M.cy, 880);
  g.addColorStop(0, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(70,20,40,.24)');
  visRect(c, vis, g);
  c.fillStyle = 'rgba(255,105,125,.26)';
  for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(M.cx + sx * (M.orx + 92), M.cy + 50, 78, 50, 0, 0, Math.PI * 2); c.fill(); }
  c.save(); c.translate(M.cx, M.cy - M.ory - 70);
  c.lineWidth = 6; c.strokeStyle = 'rgba(42,27,94,.5)'; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-30, 2); c.quadraticCurveTo(-46, 24, -20, 32); c.moveTo(30, 2); c.quadraticCurveTo(46, 24, 20, 32); c.stroke();
  c.fillStyle = 'rgba(42,27,94,.32)'; c.beginPath(); c.ellipse(-11, 27, 7, 4, -0.3, 0, Math.PI * 2); c.ellipse(11, 27, 7, 4, 0.3, 0, Math.PI * 2); c.fill();
  c.restore();
}
function drawTooth(c, T, o = {}) {
  c.save();
  c.fillStyle = o.color || '#fffdf7'; c.fill(T.path);
  c.save(); c.clip(T.path);
  const [g0x, g0y] = T.L2W(0, 0), [g1x, g1y] = T.L2W(0, T.h);
  const g = c.createLinearGradient(g0x, g0y, g1x, g1y);
  g.addColorStop(0, 'rgba(226,200,150,.8)'); g.addColorStop(0.3, 'rgba(255,250,235,0)'); g.addColorStop(1, 'rgba(185,212,240,.32)');
  c.fillStyle = g; c.fillRect(T.cx - 90, T.cy - 90, 180, 180);
  const sg = c.createLinearGradient(T.cx - T.w / 2, 0, T.cx + T.w / 2, 0);
  sg.addColorStop(0.55, 'rgba(160,190,230,0)'); sg.addColorStop(1, 'rgba(140,170,220,.3)');
  c.fillStyle = sg; c.fillRect(T.cx - 90, T.cy - 90, 180, 180);
  const [h0x, h0y] = T.L2W(-T.w * 0.24 * (T.arch === 'U' ? 1 : -1), T.h * 0.3), [h1x, h1y] = T.L2W(-T.w * 0.26 * (T.arch === 'U' ? 1 : -1), T.h * 0.6);
  c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = Math.max(5, T.w * 0.1); c.lineCap = 'round';
  c.beginPath(); c.moveTo(h0x, h0y); c.lineTo(h1x, h1y); c.stroke();
  if (o.extra) o.extra(c, T);
  c.restore();
  c.lineWidth = 4; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(T.path);
  c.restore();
}
function drawMouth(c, M, P, o = {}) {
  c.save();
  c.fillStyle = P.lip; c.fill(M.lips);
  c.save(); c.clip(M.lips);
  c.fillStyle = 'rgba(255,255,255,.24)'; c.beginPath(); c.ellipse(M.cx, M.cy + M.ory * 0.93, M.orx * 0.42, 14, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(60,0,30,.12)'; c.beginPath(); c.ellipse(M.cx, M.cy - M.ory * 0.98, M.orx * 0.5, 16, 0, 0, Math.PI * 2); c.fill();
  c.restore();
  const g = c.createRadialGradient(M.cx, M.cy - 10, 30, M.cx, M.cy, M.irx);
  g.addColorStop(0, '#3e0717'); g.addColorStop(0.7, '#7a1838'); g.addColorStop(1, '#a3304f');
  c.fillStyle = g; c.fill(M.opening);
  c.save(); c.clip(M.opening);
  c.fillStyle = TONGUE; c.fill(M.tongue);
  c.save(); c.clip(M.tongue); c.fillStyle = 'rgba(200,40,80,.16)'; c.beginPath(); c.ellipse(M.cx, M.tongueTop + 140, M.irx * 0.62, 92, 0, 0, Math.PI * 2); c.fill(); c.restore();
  c.lineWidth = 4; c.strokeStyle = 'rgba(42,27,94,.45)'; c.stroke(M.tongue);
  c.beginPath(); c.moveTo(M.cx, M.tongueTop + 24); c.quadraticCurveTo(M.cx + 4, M.tongueTop + 58, M.cx, M.tongueTop + 92); c.lineWidth = 4; c.strokeStyle = 'rgba(175,40,80,.4)'; c.stroke();
  if (o.afterTongue) o.afterTongue(c);
  c.lineWidth = (M.inset + 13) * 2; c.strokeStyle = GUM; c.stroke(M.opening);
  for (const T of M.order) drawTooth(c, T, o.tooth ? o.tooth(T) : undefined);
  if (o.afterTeeth) o.afterTeeth(c);
  c.restore();
  c.lineJoin = 'round';
  c.lineWidth = 6; c.strokeStyle = INK; c.stroke(M.lips);
  c.lineWidth = 5; c.stroke(M.opening);
  c.restore();
}

/* ---------- germs ---------- */
const GERM_COLS = [['#8be36b', '#4fae3a'], ['#b99cff', '#7d5ce6'], ['#ffb25b', '#e07d22'], ['#5fd4ff', '#2b9fd1']];
function drawGerm(c, x, y, r, g) {
  const t = time + g.phase;
  c.save();
  c.translate(x + (g.shake ? Math.sin(time * 70) * g.shake : 0), y + Math.sin(t * 3) * r * 0.06);
  const sq = 1 + Math.sin(t * 6) * 0.04; c.scale(sq, 2 - sq);
  c.lineJoin = 'round'; c.lineCap = 'round';
  c.lineWidth = 3.5; c.strokeStyle = INK;
  for (const sx of [-1, 1]) {
    c.beginPath(); c.moveTo(sx * r * 0.25, -r * 0.85); c.quadraticCurveTo(sx * r * 0.45, -r * 1.25, sx * r * 0.32, -r * 1.42); c.stroke();
    c.beginPath(); c.arc(sx * r * 0.32, -r * 1.44, r * 0.13, 0, Math.PI * 2); c.fillStyle = g.col[1]; c.fill(); c.stroke();
  }
  c.beginPath();
  const N = 36;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2, rr2 = r * (1 + 0.09 * Math.sin(a * 7 + t * 2.2));
    const px = Math.cos(a) * rr2, py = Math.sin(a) * rr2;
    if (i) c.lineTo(px, py); else c.moveTo(px, py);
  }
  c.closePath(); c.fillStyle = g.col[0]; c.fill(); c.lineWidth = 4; c.stroke();
  c.fillStyle = g.col[1];
  for (const [sx, sy, sr] of [[-0.48, 0.38, 0.16], [0.44, 0.46, 0.12], [0.2, -0.6, 0.1]]) { c.beginPath(); c.arc(sx * r, sy * r, sr * r, 0, Math.PI * 2); c.fill(); }
  const scared = g.mood === 'scared';
  for (const ex of [-0.33, 0.33]) {
    c.beginPath(); c.ellipse(ex * r, -0.14 * r, r * (scared ? 0.27 : 0.23), r * (scared ? 0.31 : 0.25), 0, 0, Math.PI * 2);
    c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.stroke();
    c.beginPath(); c.arc(ex * r + (scared ? 0 : r * 0.05), -0.1 * r, r * (scared ? 0.08 : 0.11), 0, Math.PI * 2); c.fillStyle = INK; c.fill();
  }
  c.lineWidth = 3.5;
  if (scared) {
    for (const sx of [-1, 1]) { c.beginPath(); c.arc(sx * r * 0.33, -0.52 * r, r * 0.18, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
    c.beginPath(); c.ellipse(0, r * 0.34, r * 0.13, r * 0.17, 0, 0, Math.PI * 2); c.fillStyle = '#5a1030'; c.fill(); c.stroke();
  } else {
    for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * r * 0.55, -0.5 * r); c.lineTo(sx * r * 0.14, -0.38 * r); c.stroke(); }
    c.beginPath(); c.moveTo(-r * 0.34, r * 0.22); c.quadraticCurveTo(0, r * 0.62, r * 0.34, r * 0.22); c.closePath();
    c.fillStyle = '#5a1030'; c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.fillRect(-r * 0.06, r * 0.24, r * 0.15, r * 0.13);
  }
  c.restore();
}

/* ---------- mascot: น้องฟันดี ---------- */
const MASCOT = (() => {
  const p = new Path2D();
  p.moveTo(-72, -50);
  p.bezierCurveTo(-76, -104, -26, -112, 0, -88);
  p.bezierCurveTo(26, -112, 76, -104, 72, -50);
  p.bezierCurveTo(70, -10, 64, 30, 50, 70);
  p.bezierCurveTo(42, 96, 22, 100, 18, 78);
  p.bezierCurveTo(14, 56, 8, 44, 0, 44);
  p.bezierCurveTo(-8, 44, -14, 56, -18, 78);
  p.bezierCurveTo(-22, 100, -42, 96, -50, 70);
  p.bezierCurveTo(-64, 30, -70, -10, -72, -50);
  p.closePath();
  return p;
})();
const SPOTS = [[-34, -58, 12], [36, -18, 11], [-10, 22, 12]];
function drawMascot(c, x, y, s = 1, st = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.lineJoin = 'round'; c.lineCap = 'round';
  if (!st.noShadow) { c.fillStyle = 'rgba(42,27,94,.16)'; c.beginPath(); c.ellipse(0, 100, 60, 11, 0, 0, Math.PI * 2); c.fill(); }
  const wave = st.wave ? Math.sin(time * 7) * 0.45 : 0;
  c.lineWidth = 9; c.strokeStyle = INK;
  c.beginPath(); c.moveTo(-66, -4); c.quadraticCurveTo(-94, 6, -100, 34); c.stroke();
  c.beginPath(); c.arc(-100, 40, 11, 0, Math.PI * 2); fillInk(c, '#ffffff', 4.5);
  c.save(); c.translate(66, -12); c.rotate(st.wave ? -1.1 + wave : (st.armUp ? -1.4 : 0));
  c.lineWidth = 9; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(30, 6, 36, 34); c.stroke();
  c.beginPath(); c.arc(36, 42, 11, 0, Math.PI * 2); fillInk(c, '#ffffff', 4.5);
  c.restore();
  c.fillStyle = '#ffffff'; c.fill(MASCOT);
  c.save(); c.clip(MASCOT);
  c.fillStyle = 'rgba(150,195,245,.33)'; c.beginPath(); c.ellipse(60, 4, 38, 118, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#ffffff'; c.lineWidth = 9; c.beginPath(); c.moveTo(-50, -66); c.quadraticCurveTo(-58, -40, -52, -18); c.stroke();
  for (let i = 0; i < (st.spots || 0) && i < SPOTS.length; i++) {
    const [sx, sy, sr] = SPOTS[i];
    c.fillStyle = 'rgba(170,110,50,.5)'; c.beginPath(); c.arc(sx, sy, sr * 1.5, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#4b2b17'; c.beginPath(); c.ellipse(sx, sy, sr, sr * 0.85, 0.5, 0, Math.PI * 2); c.fill();
  }
  c.restore();
  c.lineWidth = 6; c.strokeStyle = INK; c.stroke(MASCOT);
  const mood = st.mood || 'happy';
  c.fillStyle = 'rgba(255,110,140,.5)';
  for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * 44, -10, 10, 6, 0, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = INK; c.strokeStyle = INK; c.lineWidth = 5;
  const blink = !st.noBlink && Math.sin(time * 1.3 + (st.seed || 0)) > 0.985;
  if (mood === 'chew' || mood === 'joy') {
    for (const sx of [-1, 1]) { c.beginPath(); c.arc(sx * 26, -30, 10, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
  } else if (blink) {
    for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 26 - 9, -32); c.lineTo(sx * 26 + 9, -32); c.stroke(); }
  } else {
    const er = mood === 'wow' ? 12 : 10;
    for (const sx of [-1, 1]) {
      c.beginPath(); c.ellipse(sx * 26, -33, er * 0.85, er, 0, 0, Math.PI * 2); c.fillStyle = INK; c.fill();
      c.beginPath(); c.arc(sx * 26 - 3, -37, er * 0.33, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill();
    }
    if (mood === 'sad') { c.lineWidth = 4.5; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 14, -52); c.lineTo(sx * 36, -46); c.stroke(); } }
  }
  c.lineWidth = 5;
  if (mood === 'sad') {
    c.beginPath(); c.moveTo(-14, -4); c.quadraticCurveTo(0, -16, 14, -4); c.stroke();
  } else if (mood === 'wow') {
    c.beginPath(); c.ellipse(0, -6, 10, 12, 0, 0, Math.PI * 2); fillInk(c, '#8e2145', 4.5);
  } else if (mood === 'chew') {
    const k = Math.sin(time * 22) > 0 ? 1 : 0;
    c.beginPath(); c.moveTo(-14, -10); c.quadraticCurveTo(-7, -4 + k * 4, 0, -10); c.quadraticCurveTo(7, -4 + k * 4, 14, -10); c.stroke();
  } else {
    const op = st.open || 0;
    c.beginPath(); c.moveTo(-18, -14); c.quadraticCurveTo(0, 8 + op * 18, 18, -14); c.closePath(); fillInk(c, '#8e2145', 4.5);
    c.save(); c.clip(); c.fillStyle = '#ff7f9b'; c.beginPath(); c.ellipse(0, 2 + op * 12, 9, 6, 0, 0, Math.PI * 2); c.fill(); c.restore();
  }
  if (st.shine) { drawSpark(c, -58, -86, 13 + Math.sin(time * 8) * 3, 0, '#ffc83d'); drawSpark(c, 62, -76, 9, 0.4, '#ffffff'); }
  c.restore();
}

/* ---------- toothbrush, paste, tube (origin = bristle centre) ---------- */
const BRUSH_BODY = (() => {
  const p = new Path2D();
  p.moveTo(-50, 15); p.lineTo(44, 15); p.bezierCurveTo(70, 15, 90, 19, 112, 20); p.lineTo(292, 22);
  p.quadraticCurveTo(312, 23, 312, 36); p.quadraticCurveTo(312, 49, 292, 50); p.lineTo(112, 40);
  p.bezierCurveTo(90, 39, 70, 33, 44, 33); p.lineTo(-50, 33); p.quadraticCurveTo(-62, 33, -62, 24); p.quadraticCurveTo(-62, 15, -50, 15);
  p.closePath(); return p;
})();
function drawPaste(c, x0, len, y = -17) {
  if (len <= 0.5) return;
  const pts = [];
  for (let i = 0; i <= len; i += 6) pts.push([x0 + i, y - 9 - Math.sin(i / 8) * 2.2]);
  pts.push([x0 + len, y - 9]);
  c.save();
  c.lineWidth = 3.5; c.strokeStyle = INK;
  for (const [px, py] of pts) { c.beginPath(); c.arc(px, py, 10, 0, Math.PI * 2); c.stroke(); }
  c.fillStyle = '#ffffff';
  const u = new Path2D();
  for (const [px, py] of pts) { u.moveTo(px + 10, py); u.arc(px, py, 10, 0, Math.PI * 2); }
  c.fill(u);
  c.save(); c.clip(u);
  c.strokeStyle = '#35d6bd'; c.lineWidth = 5;
  for (let i = -20; i < len + 20; i += 13) { c.beginPath(); c.moveTo(x0 + i, y - 22); c.lineTo(x0 + i + 10, y + 2); c.stroke(); }
  c.strokeStyle = '#ff5d73'; c.lineWidth = 2.5;
  for (let i = -14; i < len + 20; i += 13) { c.beginPath(); c.moveTo(x0 + i, y - 22); c.lineTo(x0 + i + 10, y + 2); c.stroke(); }
  c.restore();
  c.restore();
}
function drawToothbrush(c, x, y, s = 1, ang = 0, o = {}) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  c.lineJoin = 'round'; c.lineCap = 'round';
  c.fillStyle = o.color || '#35d6bd'; c.fill(BRUSH_BODY);
  c.save(); c.clip(BRUSH_BODY);
  c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(120, 26, 168, 7);
  c.fillStyle = 'rgba(42,27,94,.14)'; c.fillRect(-70, 30, 400, 24);
  c.restore();
  c.lineWidth = 4; c.strokeStyle = INK; c.stroke(BRUSH_BODY);
  for (let i = 0; i < 8; i++) { const bx = -47 + i * 12.1; rr(c, bx, -17, 10.5, 34, 4); c.fillStyle = i % 2 ? '#ffffff' : '#c3f6ee'; c.fill(); }
  rr(c, -49, -17, 98, 33, 6); ink(c, 3.5);
  if (o.smear) {
    c.save(); rr(c, -49, -17, 98, 33, 6); c.clip();
    const k = Math.min(1, o.smear);
    c.fillStyle = `rgba(255,255,255,${(0.55 + 0.4 * k).toFixed(2)})`; c.fillRect(-52, -20, 104, 5 + 7 * k);
    c.fillStyle = `rgba(53,214,189,${(0.35 + 0.4 * k).toFixed(2)})`;
    for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(-43 + i * 12.1, -15, 2.2 + 1.6 * k, 0, Math.PI * 2); c.fill(); }
    c.restore();
  }
  if (o.paste) drawPaste(c, -46, o.paste);
  c.restore();
}
function drawTube(c, x, y, s, ang, sq, ppm) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s); c.lineJoin = 'round';
  rr(c, -26, -11, 28, 22, 5); fillInk(c, '#ffffff', 4);
  c.beginPath(); c.moveTo(-24, -15); c.lineTo(-48, -36); c.lineTo(-48, 36); c.lineTo(-24, 15); c.closePath(); fillInk(c, '#e8f7f4', 4);
  const pinch = sq * 11;
  const body = new Path2D();
  body.moveTo(-48, -36); body.bezierCurveTo(-110, -38 + pinch, -180, -40 + pinch * 0.6, -236, -42); body.lineTo(-236, 42);
  body.bezierCurveTo(-180, 40 - pinch * 0.6, -110, 38 - pinch, -48, 36); body.closePath();
  c.fillStyle = '#ffffff'; c.fill(body);
  c.save(); c.clip(body);
  c.fillStyle = '#35d6bd'; c.fillRect(-240, -46, 58, 92);
  c.fillStyle = '#ff5d73'; c.fillRect(-182, -46, 8, 92);
  c.fillStyle = 'rgba(42,27,94,.1)'; c.fillRect(-240, 20, 200, 30);
  c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = "600 16px Mitr, 'Leelawadee UI', Tahoma, sans-serif"; c.fillText('ยาสีฟันผสม', -112, -17); c.fillText('ฟลูออไรด์', -112, 2);
  c.font = (String(ppm).length > 6 ? "600 13px" : "600 17px") + " Mitr, 'Leelawadee UI', Tahoma, sans-serif"; c.fillStyle = '#e2384f'; c.fillText(ppm + ' ppm', -112, 22);
  c.restore();
  c.lineWidth = 4; c.strokeStyle = INK; c.stroke(body);
  rr(c, -252, -46, 18, 92, 4); fillInk(c, '#ff5d73', 4);
  c.lineWidth = 2; c.strokeStyle = 'rgba(42,27,94,.45)';
  for (let i = -34; i <= 34; i += 11) { c.beginPath(); c.moveTo(-249, i); c.lineTo(-237, i); c.stroke(); }
  c.restore();
}

/* ---------- dental tools (tip at origin, body along +x) ---------- */
const TOOL_ANG = 0.62;
function cyl(c, x0, x1, r0, r1, col, lw = 4) {
  const p = new Path2D();
  p.moveTo(x0, -r0); p.lineTo(x1, -r1); p.quadraticCurveTo(x1 + r1 * 0.7, 0, x1, r1); p.lineTo(x0, r0); p.quadraticCurveTo(x0 - r0 * 0.7, 0, x0, -r0); p.closePath();
  c.fillStyle = col; c.fill(p);
  c.save(); c.clip(p);
  const m = Math.max(r0, r1);
  c.fillStyle = 'rgba(42,27,94,.17)'; c.fillRect(x0 - r0, m * 0.25, x1 - x0 + r1 + r0 + 4, m);
  c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(x0 + 2, -m * 0.62, x1 - x0 - 2, Math.max(2.5, m * 0.26));
  c.restore();
  c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(p);
  return p;
}
function drawTool(c, kind, x, y, s = 1, ang = TOOL_ANG, st = {}) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  c.lineJoin = 'round'; c.lineCap = 'round';
  const spin = st.on ? time * 40 : 0;
  switch (kind) {
    case 'mirror': {
      cyl(c, 30, 92, 4, 5, '#b8c3d9', 3.5);
      cyl(c, 90, 262, 8, 10, '#d9e0ee');
      c.lineWidth = 2.5; c.strokeStyle = 'rgba(42,27,94,.5)';
      for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(150 + i * 12, -8); c.lineTo(150 + i * 12, 8); c.stroke(); }
      c.beginPath(); c.arc(0, 0, 36, 0, Math.PI * 2); fillInk(c, '#9aa7c2', 4);
      const g = c.createLinearGradient(-28, -28, 28, 28); g.addColorStop(0, '#f2fdff'); g.addColorStop(1, '#86d0ee');
      c.beginPath(); c.arc(0, 0, 27, 0, Math.PI * 2); c.fillStyle = g; c.fill(); ink(c, 3);
      c.beginPath(); c.arc(0, 0, 19, Math.PI * 1.1, Math.PI * 1.5); ink(c, 5, 'rgba(255,255,255,.95)');
      break;
    }
    case 'drill': {
      cyl(c, 0, 30, 3, 4, '#f2c14e', 3);
      c.save(); c.beginPath(); c.rect(2, -5, 26, 10); c.clip(); c.strokeStyle = 'rgba(42,27,94,.55)'; c.lineWidth = 2;
      for (let i = -2; i < 8; i++) { const ox = ((i * 6 + spin) % 36 + 36) % 36 - 6; c.beginPath(); c.moveTo(ox, -5); c.lineTo(ox + 5, 5); c.stroke(); }
      c.restore();
      cyl(c, 28, 66, 7, 14, '#c7d2e8');
      cyl(c, 64, 248, 15, 18, '#eef3fb');
      c.fillStyle = '#4aa8ff'; c.fillRect(80, -15, 12, 30); c.beginPath(); c.rect(80, -15, 12, 30); ink(c, 3);
      cyl(c, 246, 286, 13, 13, '#9aa7c2');
      c.lineWidth = 22; c.strokeStyle = INK; c.beginPath(); c.moveTo(286, 0); c.quadraticCurveTo(330, 4, 350, 40); c.stroke();
      c.lineWidth = 14; c.strokeStyle = '#7f8bb0'; c.stroke();
      if (st.on) { for (let i = 0; i < 3; i++) { c.globalAlpha = 0.5; c.lineWidth = 3; c.strokeStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, 10 + i * 6 + (time * 60 % 6), Math.PI * 0.8, Math.PI * 1.2); c.stroke(); } c.globalAlpha = 1; }
      break;
    }
    case 'spray': {
      cyl(c, 0, 56, 3.5, 4.5, '#c7d2e8', 3.5);
      cyl(c, 54, 214, 13, 15, '#eef3fb');
      rr(c, 112, -26, 18, 12, 4); fillInk(c, '#4aa8ff', 3.5);
      rr(c, 140, -26, 18, 12, 4); fillInk(c, '#ffc83d', 3.5);
      c.lineWidth = 20; c.strokeStyle = INK; c.beginPath(); c.moveTo(214, 0); c.quadraticCurveTo(260, 6, 284, 44); c.stroke();
      c.lineWidth = 12; c.strokeStyle = '#7f8bb0'; c.stroke();
      break;
    }
    case 'suction': {
      c.lineWidth = 22; c.strokeStyle = INK; c.beginPath(); c.moveTo(26, 0); c.bezierCurveTo(90, 0, 150, -10, 270, 40); c.stroke();
      c.lineWidth = 14; c.strokeStyle = '#e9f6ff'; c.stroke();
      c.lineWidth = 4; c.strokeStyle = '#4aa8ff'; c.stroke();
      cyl(c, -2, 32, 7, 8, '#ffffff', 4);
      c.beginPath(); c.arc(-2, 0, 4, 0, Math.PI * 2); c.fillStyle = INK; c.fill();
      break;
    }
    case 'composite': {
      cyl(c, 0, 36, 3.5, 5, '#ffffff', 3.5);
      c.beginPath(); c.arc(0, 0, 5, 0, Math.PI * 2); fillInk(c, '#fff3d4', 2.5);
      cyl(c, 34, 176, 12, 12, '#fff6e4');
      c.fillStyle = '#f2d9a8'; c.fillRect(48, -9, 80, 18);
      c.fillStyle = INK; c.font = "600 13px Mitr, 'Leelawadee UI', Tahoma, sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('A2', 150, 1);
      cyl(c, 174, 232, 5, 5, '#9aa7c2', 3.5);
      rr(c, 230, -20, 10, 40, 4); fillInk(c, '#ff5d73', 3.5);
      break;
    }
    case 'cure': {
      if (st.on) {
        const g = c.createRadialGradient(0, 0, 4, 0, 0, 96); g.addColorStop(0, 'rgba(120,200,255,.85)'); g.addColorStop(1, 'rgba(80,140,255,0)');
        c.fillStyle = g; c.beginPath(); c.arc(0, 0, 96, 0, Math.PI * 2); c.fill();
      }
      cyl(c, 0, 46, 7, 8, '#64cbff', 3.5);
      c.beginPath(); c.arc(0, 0, 6, 0, Math.PI * 2); c.fillStyle = st.on ? '#ffffff' : '#bfe8ff'; c.fill(); ink(c, 3);
      c.beginPath(); c.ellipse(52, 0, 6, 28, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(255,150,60,.92)'; c.fill(); ink(c, 3.5);
      cyl(c, 58, 252, 15, 18, '#f4f6fb');
      rr(c, 116, -24, 22, 11, 4); fillInk(c, '#35d6bd', 3.5);
      break;
    }
    case 'polish': {
      c.save(); c.rotate(st.on ? Math.sin(time * 50) * 0.08 : 0);
      c.beginPath(); c.moveTo(-6, -13); c.lineTo(16, -10); c.lineTo(16, 10); c.lineTo(-6, 13); c.quadraticCurveTo(-11, 0, -6, -13); c.closePath(); fillInk(c, '#ff9fb8', 3.5);
      c.restore();
      cyl(c, 16, 40, 3, 4, '#c7d2e8', 3);
      cyl(c, 38, 72, 7, 14, '#c7d2e8');
      cyl(c, 70, 248, 15, 18, '#eef3fb');
      c.fillStyle = '#35d6bd'; c.fillRect(86, -15, 12, 30); c.beginPath(); c.rect(86, -15, 12, 30); ink(c, 3);
      cyl(c, 246, 286, 13, 13, '#9aa7c2');
      c.lineWidth = 22; c.strokeStyle = INK; c.beginPath(); c.moveTo(286, 0); c.quadraticCurveTo(330, 4, 350, 40); c.stroke();
      c.lineWidth = 14; c.strokeStyle = '#7f8bb0'; c.stroke();
      break;
    }
    default: break;
  }
  c.restore();
}

/* ---------- icon helper: draw into an offscreen canvas and return a data URL ---------- */
const iconCache = {};
function iconURL(key, w, hgt, fn) {
  if (iconCache[key]) return iconCache[key];
  const c = document.createElement('canvas'); c.width = w * 2; c.height = hgt * 2;
  const x = c.getContext('2d'); x.scale(2, 2);
  try { fn(x, w, hgt); } catch (e) { console.error(e); }
  return (iconCache[key] = c.toDataURL('image/png'));
}
function toolIcon(kind) {
  return iconURL('tool_' + kind, 100, 100, c => drawTool(c, kind, 16, 18, 0.3, 0.74, {}));
}

/* ---------- toothpaste size references ---------- */
function drawCorn(c, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.moveTo(0, -14); c.bezierCurveTo(12, -14, 14, 2, 8, 12); c.quadraticCurveTo(0, 18, -8, 12); c.bezierCurveTo(-14, 2, -12, -14, 0, -14); c.closePath();
  fillInk(c, '#ffd23f', 3.5);
  c.beginPath(); c.ellipse(-3, -4, 3, 5, 0.3, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,.65)'; c.fill();
  c.restore();
}

/* ---------- close-up tooth for the filling game ---------- */
function crownPath(kind) {
  const p = new Path2D();
  if (kind === 'i') {
    p.moveTo(430, 540); p.bezierCurveTo(408, 470, 396, 330, 404, 236); p.quadraticCurveTo(408, 190, 456, 186);
    p.lineTo(664, 186); p.quadraticCurveTo(712, 190, 716, 236); p.bezierCurveTo(724, 330, 712, 470, 690, 540); p.closePath();
  } else {
    p.moveTo(400, 540); p.bezierCurveTo(370, 480, 350, 390, 356, 310); p.bezierCurveTo(360, 230, 395, 186, 455, 183);
    p.bezierCurveTo(505, 181, 535, 212, 560, 220); p.bezierCurveTo(585, 212, 615, 181, 665, 183);
    p.bezierCurveTo(725, 186, 760, 230, 764, 310); p.bezierCurveTo(770, 390, 750, 480, 720, 540); p.closePath();
  }
  return p;
}
const CROWNS = { m: crownPath('m'), i: crownPath('i') };
const GUM_CU = (() => {
  const p = new Path2D();
  p.moveTo(-10, 730); p.lineTo(-10, 548); p.bezierCurveTo(170, 520, 300, 476, 380, 500); p.quadraticCurveTo(560, 548, 740, 500);
  p.bezierCurveTo(820, 476, 950, 520, 1100, 548); p.lineTo(1100, 730); p.closePath();
  return p;
})();
function blobPath(x, y, R, seed = 0) {
  const p = new Path2D(), N = 48;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    const r = R * (1 + 0.12 * Math.sin(3 * a + seed) + 0.07 * Math.sin(5 * a + seed * 2.3) + 0.04 * Math.sin(9 * a + seed * 0.7));
    const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.86;
    if (i) p.lineTo(px, py); else p.moveTo(px, py);
  }
  p.closePath();
  return p;
}
function drawToothFace(c, kind, mood) {
  const ey = 404, my = 452;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  c.fillStyle = 'rgba(255,110,140,.42)';
  for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(560 + sx * 92, 440, 20, 12, 0, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = INK; c.strokeStyle = INK; c.lineWidth = 8;
  if (mood === 'brave') {
    for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(560 + sx * 50 - 16, ey); c.quadraticCurveTo(560 + sx * 50, ey + 10, 560 + sx * 50 + 16, ey); c.stroke(); }
    c.beginPath(); c.moveTo(540, my); c.quadraticCurveTo(560, my + 14, 580, my); c.stroke();
  } else if (mood === 'sad') {
    for (const sx of [-1, 1]) {
      c.beginPath(); c.ellipse(560 + sx * 50, ey, 11, 14, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.moveTo(560 + sx * 30, ey - 30); c.lineTo(560 + sx * 66, ey - 22); c.stroke();
    }
    c.beginPath(); c.moveTo(536, my + 10); c.quadraticCurveTo(560, my - 10, 584, my + 10); c.stroke();
    c.fillStyle = '#7fd0ff'; c.beginPath(); c.moveTo(616, ey + 20); c.quadraticCurveTo(626, ey + 36, 616, ey + 44); c.quadraticCurveTo(606, ey + 36, 616, ey + 20); c.fill();
  } else {
    const big = mood === 'happy';
    for (const sx of [-1, 1]) {
      c.beginPath(); c.ellipse(560 + sx * 50, ey, big ? 14 : 11, big ? 17 : 14, 0, 0, Math.PI * 2); c.fillStyle = INK; c.fill();
      c.beginPath(); c.arc(560 + sx * 50 - 4, ey - 6, big ? 5.5 : 4, 0, Math.PI * 2); c.fillStyle = '#ffffff'; c.fill();
    }
    c.beginPath(); c.moveTo(530, my - 6); c.quadraticCurveTo(560, my + (big ? 40 : 24), 590, my - 6); c.closePath();
    c.fillStyle = '#8e2145'; c.fill(); c.lineWidth = 6; c.stroke();
  }
  c.restore();
}
function drawCloseTooth(c, o) {
  const crown = CROWNS[o.kind || 'm'];
  c.save();
  c.fillStyle = '#fffdf7'; c.fill(crown);
  c.save(); c.clip(crown);
  const g = c.createLinearGradient(356, 0, 764, 0); g.addColorStop(0.58, 'rgba(150,185,230,0)'); g.addColorStop(1, 'rgba(140,175,225,.38)');
  c.fillStyle = g; c.fillRect(340, 170, 440, 380);
  const g2 = c.createLinearGradient(0, 420, 0, 540); g2.addColorStop(0, 'rgba(226,200,150,0)'); g2.addColorStop(1, 'rgba(226,200,150,.75)');
  c.fillStyle = g2; c.fillRect(340, 410, 440, 140);
  c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 16; c.lineCap = 'round';
  c.beginPath(); c.moveTo(400, 300); c.quadraticCurveTo(394, 360, 406, 420); c.stroke();
  if (o.decay && o.cav) {
    c.fillStyle = 'rgba(160,105,45,.55)'; c.beginPath(); c.arc(o.cav.x, o.cav.y, 86, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#4b2b17'; c.fill(o.cav.path);
  }
  if (o.inside) o.inside(c);
  c.restore();
  c.lineWidth = 7; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(crown);
  drawToothFace(c, o.kind, o.face || 'sad');
  c.restore();
}
function drawMirrorLens(c, x, y, R) {
  c.save(); c.translate(x, y);
  c.save(); c.rotate(TOOL_ANG); cyl(c, R + 2, R + 70, 6, 7, '#b8c3d9', 4); cyl(c, R + 68, R + 230, 10, 12, '#d9e0ee'); c.restore();
  c.beginPath(); c.arc(0, 0, R + 8, 0, Math.PI * 2); c.arc(0, 0, R - 1, 0, Math.PI * 2, true); c.fillStyle = '#9aa7c2'; c.fill();
  c.beginPath(); c.arc(0, 0, R + 8, 0, Math.PI * 2); ink(c, 4.5);
  c.beginPath(); c.arc(0, 0, R - 1, 0, Math.PI * 2); ink(c, 3.5);
  c.beginPath(); c.arc(0, 0, R - 14, Math.PI * 1.08, Math.PI * 1.45); ink(c, 7, 'rgba(255,255,255,.85)');
  c.restore();
}

function drawLabel(c, text, x, y, size = 20, col = INK) {
  c.save();
  c.font = `600 ${size}px Mitr, 'Leelawadee UI', Tahoma, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = '#ffffff'; c.strokeText(text, x, y);
  c.fillStyle = col; c.fillText(text, x, y);
  c.restore();
}

/* ---------- whole heads around the mouth (portrait screens show more of the face) ---------- */
function drawBearHeadBG(c, M, vis, mood = 'calm') {
  const fur = '#f0a64e', cx = M.cx, top = M.cy - M.ory;
  visRect(c, vis, '#bfeeff');
  for (const sx of [-1, 1]) {
    c.beginPath(); c.arc(cx + sx * 500, top - 560, 170, 0, Math.PI * 2); fillInk(c, fur, 9);
    c.beginPath(); c.arc(cx + sx * 500, top - 548, 92, 0, Math.PI * 2); c.fillStyle = '#ff9db4'; c.fill();
  }
  c.beginPath(); c.ellipse(cx, M.cy - 190, 760, 760, 0, 0, Math.PI * 2); fillInk(c, fur, 10);
  const g = c.createRadialGradient(cx, M.cy - 200, 300, cx, M.cy - 200, 780);
  g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(150,70,10,.18)');
  c.fillStyle = g; c.beginPath(); c.ellipse(cx, M.cy - 190, 755, 755, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.ellipse(cx, M.cy - 26, M.orx + 120, M.ory + 170, 0, 0, Math.PI * 2); fillInk(c, '#fff3dc', 7);
  c.fillStyle = 'rgba(255,110,140,.42)';
  for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(cx + sx * (M.orx + 160), M.cy - 40, 74, 46, 0, 0, Math.PI * 2); c.fill(); }
  c.beginPath(); c.ellipse(cx, top - 92, 70, 46, 0, 0, Math.PI * 2); c.fillStyle = INK; c.fill();
  c.beginPath(); c.ellipse(cx - 22, top - 106, 22, 11, -0.2, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill();
  drawEyes(c, cx, top - 260, 250, mood, '#2a1b5e');
}
function drawEyes(c, cx, y, gap, mood, col) {
  c.save(); c.lineCap = 'round'; c.lineWidth = 16; c.strokeStyle = col; c.fillStyle = col;
  for (const sx of [-1, 1]) {
    const x = cx + sx * gap;
    if (mood === 'happy') { c.beginPath(); c.arc(x, y + 22, 42, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
    else if (mood === 'sad') { c.beginPath(); c.ellipse(x, y, 26, 32, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.moveTo(x - sx * 50, y - 70); c.lineTo(x + sx * 30, y - 52); c.stroke(); }
    else {
      const blink = Math.sin(time * 1.4 + sx) > 0.985;
      if (blink) { c.beginPath(); c.moveTo(x - 30, y); c.lineTo(x + 30, y); c.stroke(); }
      else { c.beginPath(); c.ellipse(x, y, 30, 38, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(x - 9, y - 14, 11, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); c.fillStyle = col; }
    }
  }
  c.restore();
}
function drawKidHeadBG(c, M, P, vis, mood = 'calm') {
  const cx = M.cx, top = M.cy - M.ory;
  visRect(c, vis, '#c8f0ff');
  for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(cx + sx * 700, M.cy - 200, 90, 130, 0, 0, Math.PI * 2); fillInk(c, P.skin, 9); }
  const head = new Path2D(); head.ellipse(cx, M.cy - 200, 700, 760, 0, 0, Math.PI * 2);
  c.fillStyle = P.skin; c.fill(head); c.lineWidth = 10; c.strokeStyle = INK; c.stroke(head);
  c.save(); c.clip(head);
  const g = c.createRadialGradient(cx, M.cy, 240, cx, M.cy, 900);
  g.addColorStop(0, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(70,20,40,.2)');
  c.fillStyle = g; c.fillRect(cx - 800, M.cy - 1000, 1600, 1700);
  c.beginPath(); c.moveTo(cx - 760, top - 560); c.bezierCurveTo(cx - 400, top - 640, cx - 200, top - 470, cx, top - 520); c.bezierCurveTo(cx + 220, top - 580, cx + 420, top - 470, cx + 760, top - 560);
  c.lineTo(cx + 760, M.cy - 1100); c.lineTo(cx - 760, M.cy - 1100); c.closePath(); c.fillStyle = P.hair; c.fill(); ink(c, 9);
  c.restore();
  c.fillStyle = 'rgba(255,105,125,.3)';
  for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(cx + sx * (M.orx + 120), M.cy - 10, 80, 50, 0, 0, Math.PI * 2); c.fill(); }
  c.save(); c.translate(cx, top - 70);
  c.lineWidth = 8; c.strokeStyle = 'rgba(42,27,94,.5)'; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-34, -10); c.quadraticCurveTo(-52, 24, -22, 34); c.moveTo(34, -10); c.quadraticCurveTo(52, 24, 22, 34); c.stroke();
  c.restore();
  drawEyes(c, cx, top - 250, 230, mood, INK);
  c.save(); c.lineCap = 'round'; c.lineWidth = 14; c.strokeStyle = P.hair;
  for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(cx + sx * 180, top - 340); c.quadraticCurveTo(cx + sx * 230, top - 370, cx + sx * 290, top - 345); c.stroke(); }
  c.restore();
}

/* ---------- the mouth seen from the tongue: inner (tongue-side) surfaces of the teeth ----------
   the roof of the mouth above, the tongue below, and the light coming in through the open lips in the middle */
function drawInnerMouth(c, M, vis, o = {}) {
  const a = M.irx, b = M.iry, cx = M.cx, cy = M.cy;
  c.fillStyle = '#f590aa'; c.fillRect(vis.x0 - 2, vis.y0 - 2, vis.x1 - vis.x0 + 4, cy - vis.y0 + 2);
  c.fillStyle = TONGUE; c.fillRect(vis.x0 - 2, cy, vis.x1 - vis.x0 + 4, vis.y1 - cy + 2);
  const sg = c.createLinearGradient(vis.x0, 0, vis.x1, 0);
  sg.addColorStop(0, 'rgba(120,20,50,.38)'); sg.addColorStop(0.22, 'rgba(120,20,50,0)'); sg.addColorStop(0.78, 'rgba(120,20,50,0)'); sg.addColorStop(1, 'rgba(120,20,50,.38)');
  visRect(c, vis, sg);
  /* ridges on the roof of the mouth, just behind the front teeth */
  c.save(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 12; c.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const yy = cy - b - M.inset - 70 - i * 44; const w0 = 90 + i * 14; c.beginPath(); c.moveTo(cx - w0, yy + 14); c.quadraticCurveTo(cx - w0 / 2, yy - 16, cx - 10, yy); c.moveTo(cx + w0, yy + 14); c.quadraticCurveTo(cx + w0 / 2, yy - 16, cx + 10, yy); c.stroke(); }
  c.strokeStyle = 'rgba(200,60,100,.35)'; c.lineWidth = 7; c.beginPath(); c.moveTo(cx, cy - b - M.inset - 50); c.lineTo(cx, vis.y0 - 10); c.stroke();
  /* the middle of the tongue */
  c.strokeStyle = 'rgba(175,40,80,.42)'; c.lineWidth = 8; c.beginPath(); c.moveTo(cx, cy + b + M.inset + 46); c.quadraticCurveTo(cx + 8, cy + b + 180, cx, vis.y1 + 10); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.2)'; for (let i = 0; i < 36; i++) { const ang = i * 2.39, r = 40 + (i * 37) % 260; c.beginPath(); c.arc(cx + Math.cos(ang) * r * 1.4, cy + b + 120 + Math.abs(Math.sin(ang)) * r * 0.6, 5, 0, Math.PI * 2); c.fill(); }
  c.restore();
  /* through the open lips: the inside of the lips and the light outside */
  const g = c.createRadialGradient(cx, cy, 30, cx, cy, a);
  g.addColorStop(0, '#fffaf2'); g.addColorStop(0.5, '#ffd3dc'); g.addColorStop(1, '#e2648a');
  c.fillStyle = g; c.fill(M.opening);
  c.lineWidth = (M.inset + 13) * 2; c.strokeStyle = GUM; c.stroke(M.opening);
  c.lineWidth = 3; c.strokeStyle = 'rgba(42,27,94,.3)'; c.stroke(M.opening);
  for (const T of M.order) drawTooth(c, T, Object.assign({ color: '#fffaf0', extra: (c2, T2) => {
    const [x, y] = T2.L2W(0, T2.h * 0.3);
    c2.fillStyle = 'rgba(230,205,160,.55)'; c2.beginPath(); c2.ellipse(x, y, T2.w * 0.28, T2.h * 0.16, T2.ang, 0, Math.PI * 2); c2.fill();
    if (o.extra) o.extra(c2, T2);
  } }, o.tooth ? o.tooth(T) : {}));
  if (o.afterTeeth) o.afterTeeth(c);
}

/* ---------- a dental arch seen from above (lower) or below (upper): chewing surfaces ---------- */
function buildArch(o) {
  const A = Object.assign({ cx: 500, cy: 520, a: 300, b: 330, upper: false }, o);
  const { cx, cy, a, b } = A;
  /* lower: front at the bottom (t = π/2); upper: front at the top (t = 3π/2) */
  const t0 = A.upper ? Math.PI * 1.5 : Math.PI * 0.5;
  const pt = t => [cx + a * Math.cos(t), cy + b * Math.sin(t)];
  const tAt = (dir, s) => { let t = t0, acc = 0, p = pt(t); while (acc < s) { t += 0.002 * dir; const q = pt(t); acc += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; } return t; };
  const LIST = [['ci', 58, 30], ['li', 52, 30], ['c', 54, 50], ['m1', 84, 78], ['m2', 92, 84]];
  A.teeth = [];
  for (const side of [-1, 1]) {
    let s = 3;
    LIST.forEach(([type, w, d], i) => {
      const sc = s + w / 2; s += w + 7;
      const dir = A.upper ? side : -side;
      const t = tAt(dir, sc);
      const [x, y] = pt(t);
      const tx = -a * Math.sin(t), ty = b * Math.cos(t), ang = Math.atan2(ty, tx);
      A.teeth.push({ id: A.teeth.length, side, idx: i, type, w, d, x, y, ang, molar: i >= 3 });
    });
  }
  A.gum = new Path2D();
  const N = 60, tEnd = Math.max(...A.teeth.map(T => Math.abs(Math.atan2(T.y - cy, T.x - cx))));
  for (let i = 0; i <= N; i++) {
    const t = A.upper ? Math.PI + (i / N) * Math.PI : (i / N) * Math.PI;
    const [x, y] = pt(t);
    if (i) A.gum.lineTo(x, y); else A.gum.moveTo(x, y);
  }
  void tEnd;
  return A;
}
function archToothPath(T) {
  const p = new Path2D(), co = Math.cos(T.ang), si = Math.sin(T.ang);
  const P = (x, y) => [T.x + x * co - y * si, T.y + x * si + y * co];
  const hw = T.w / 2, hd = T.d / 2;
  const pts = [];
  const N = 28;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2, cs = Math.cos(a), sn = Math.sin(a);
    const k = T.molar ? 0.62 : T.type === 'c' ? 1.2 : 0.42;   /* squareness */
    const px = Math.sign(cs) * Math.pow(Math.abs(cs), k) * hw, py = Math.sign(sn) * Math.pow(Math.abs(sn), k) * hd;
    pts.push(P(px, py));
  }
  pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  p.closePath();
  T.path = p;
  T.P = P;
  return p;
}
function drawArch(c, A, vis, o = {}) {
  const { cx, cy, a, b } = A;
  visRect(c, vis, '#ffc6d4');
  const g = c.createRadialGradient(cx, cy, 60, cx, cy, 760); g.addColorStop(0, '#ffdbe4'); g.addColorStop(1, '#f290ab');
  visRect(c, vis, g);
  /* inside the arch: tongue (lower) or roof of the mouth (upper) */
  c.save();
  c.beginPath(); c.ellipse(cx, cy, a - 64, b - 64, 0, A.upper ? Math.PI : 0, A.upper ? Math.PI * 2 : Math.PI); c.closePath();
  c.fillStyle = A.upper ? '#ff9fb6' : TONGUE; c.fill();
  c.clip();
  if (A.upper) {
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 9; c.lineCap = 'round';
    for (let i = 0; i < 4; i++) { const yy = cy - b + 120 + i * 36; c.beginPath(); c.moveTo(cx - 80 - i * 12, yy + 12); c.quadraticCurveTo(cx - 40, yy - 14, cx - 8, yy); c.moveTo(cx + 80 + i * 12, yy + 12); c.quadraticCurveTo(cx + 40, yy - 14, cx + 8, yy); c.stroke(); }
  } else {
    c.beginPath(); c.moveTo(cx, cy + 40); c.lineTo(cx, cy + b - 110); c.lineWidth = 7; c.strokeStyle = 'rgba(175,40,80,.4)'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(cx + rand(-140, 140), cy + rand(40, b - 120), 4, 0, Math.PI * 2); c.fill(); }
  }
  c.restore();
  c.lineWidth = 118; c.strokeStyle = GUM; c.lineCap = 'round'; c.stroke(A.gum);
  c.lineWidth = 4; c.strokeStyle = 'rgba(42,27,94,.3)'; c.stroke(A.gum);
  for (const T of A.teeth) {
    if (!T.path) archToothPath(T);
    const st = o.tooth ? o.tooth(T) : {};
    c.save();
    c.fillStyle = st.dim ? '#efe7dc' : '#fffdf7'; c.fill(T.path);
    c.save(); c.clip(T.path);
    if (T.molar) {
      c.strokeStyle = 'rgba(190,160,120,.75)'; c.lineWidth = 5; c.lineCap = 'round';
      const [x0, y0] = T.P(-T.w * 0.3, 0), [x1, y1] = T.P(T.w * 0.3, 0), [x2, y2] = T.P(0, -T.d * 0.3), [x3, y3] = T.P(0, T.d * 0.3);
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.moveTo(x2, y2); c.lineTo(x3, y3); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.9)';
      for (const [u, v] of [[-0.24, -0.22], [0.24, -0.22], [-0.24, 0.22], [0.24, 0.22]]) { const [x, y] = T.P(u * T.w, v * T.d); c.beginPath(); c.arc(x, y, T.w * 0.09, 0, Math.PI * 2); c.fill(); }
    }
    if (st.extra) st.extra(c, T);
    c.restore();
    c.lineWidth = 4; c.strokeStyle = st.dim ? 'rgba(42,27,94,.45)' : INK; c.lineJoin = 'round'; c.stroke(T.path);
    c.restore();
  }
}

/* ---------- a tiny diagram of one tooth showing which side to brush (svg for the hud) ---------- */
function sideDiagram(which) {
  const hi = '#ffcf4a', ink2 = '#2a1b5e';
  const out = which === 'out', inn = which === 'in', top = which === 'top', tng = which === 'tongue';
  if (tng) return `<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M20 70C20 30 40 12 60 12C80 12 100 30 100 70Q60 84 20 70Z" fill="#ff7f9b" stroke="${ink2}" stroke-width="5"/><path d="M60 22V62" stroke="rgba(175,40,80,.5)" stroke-width="5" stroke-linecap="round"/><path d="M84 30L66 66" stroke="${hi}" stroke-width="9" stroke-linecap="round"/></svg>`;
  return `<svg viewBox="0 0 120 90" aria-hidden="true">
  <text x="10" y="86" font-family="Mitr,sans-serif" font-weight="600" font-size="13" fill="${ink2}">แก้ม</text><text x="84" y="86" font-family="Mitr,sans-serif" font-weight="600" font-size="13" fill="${ink2}">ลิ้น</text>
  <path d="M30 70C24 50 26 22 44 16C52 13 56 20 60 20C64 20 68 13 76 16C94 22 96 50 90 70Z" fill="#fff" stroke="${ink2}" stroke-width="5" stroke-linejoin="round"/>
  ${out ? `<path d="M30 68C25 50 27 26 40 18" fill="none" stroke="${hi}" stroke-width="10" stroke-linecap="round"/>` : ''}
  ${inn ? `<path d="M90 68C95 50 93 26 80 18" fill="none" stroke="${hi}" stroke-width="10" stroke-linecap="round"/>` : ''}
  ${top ? `<path d="M42 18C50 14 54 22 60 22C66 22 70 14 78 18" fill="none" stroke="${hi}" stroke-width="10" stroke-linecap="round"/>` : ''}
  <path d="M18 74Q60 60 102 74" fill="none" stroke="#ff93ac" stroke-width="10" stroke-linecap="round"/></svg>`;
}
