/* ================= foods (lists from v3.docx) and their sticker art ================= */
const FOODS = [
  { id: 'milk', name: 'นมจืด', good: true, why: 'มีแคลเซียม ฟันแข็งแรง ไม่มีน้ำตาลเพิ่ม', say: 'นมจืด ดื่มแล้วฟันแข็งแรง' },
  { id: 'egg', name: 'ไข่ต้ม', good: true, why: 'มีโปรตีน ช่วยให้ร่างกายแข็งแรง', say: 'ไข่ต้ม อร่อย แข็งแรง' },
  { id: 'pumpkin', name: 'ฟักทอง', good: true, why: 'ผักสีส้ม มีวิตามินเอ ดีต่อเหงือก', say: 'ฟักทอง ผักสีส้ม อร่อยจัง' },
  { id: 'banana', name: 'กล้วย', good: true, why: 'ผลไม้สด กินแทนขนมหวานได้', say: 'กล้วย ผลไม้สด อร่อย' },
  { id: 'watermelon', name: 'แตงโม', good: true, why: 'ผลไม้ฉ่ำน้ำ สดชื่น ไม่ติดฟัน', say: 'แตงโม ฉ่ำน้ำ สดชื่น' },
  { id: 'broccoli', name: 'บร็อคโคลี่', good: true, why: 'ผักสีเขียว มีแคลเซียมและวิตามิน', say: 'บร็อคโคลี่ ผักสีเขียว เก่งมาก' },
  { id: 'avocado', name: 'อะโวคาโด', good: true, why: 'มีไขมันดี ไม่มีน้ำตาล', say: 'อะโวคาโด นุ่มอร่อย' },
  { id: 'soda', name: 'น้ำอัดลม', good: false, why: 'มีน้ำตาลและกรด กัดเคลือบฟัน', say: 'น้ำอัดลม หวานซ่า ฟันผุนะ' },
  { id: 'candy', name: 'ลูกอม', good: false, why: 'อมนาน น้ำตาลเกาะฟันนาน ฟันผุง่าย', say: 'ลูกอม หวานมาก ฟันผุนะ' },
  { id: 'chocolate', name: 'ช็อกโกแลต', good: false, why: 'หวานมาก ติดฟัน', say: 'ช็อกโกแลต หวานติดฟัน' },
  { id: 'cookie', name: 'คุกกี้', good: false, why: 'แป้งกับน้ำตาลติดร่องฟัน', say: 'คุกกี้ หวาน ติดฟัน' },
  { id: 'donut', name: 'โดนัท', good: false, why: 'แป้งกับน้ำตาลติดฟันง่าย', say: 'โดนัท หวานมาก' },
  { id: 'icecream', name: 'ไอศกรีม', good: false, why: 'หวานมาก กินบ่อยฟันผุ', say: 'ไอศกรีม หวานเย็น ฟันผุนะ' }
];
const FOOD_MAP = Object.fromEntries(FOODS.map(f => [f.id, f]));
const GOOD_FOODS = FOODS.filter(f => f.good), BAD_FOODS = FOODS.filter(f => !f.good);

function carton(c, band, body, side, sweet) {
  c.lineJoin = 'round'; c.lineCap = 'round';
  c.lineWidth = 10; c.strokeStyle = INK; c.beginPath(); c.moveTo(10, -30); c.lineTo(15, -50); c.lineTo(28, -50); c.stroke();
  c.lineWidth = 4.5; c.strokeStyle = sweet ? '#ff5d73' : '#4aa8ff'; c.stroke();
  c.beginPath(); c.moveTo(24, -24); c.lineTo(36, -34); c.lineTo(36, 34); c.lineTo(24, 44); c.closePath(); fillInk(c, side, 4);
  c.beginPath(); c.moveTo(-28, -24); c.lineTo(-16, -34); c.lineTo(36, -34); c.lineTo(24, -24); c.closePath(); fillInk(c, '#ffffff', 4);
  c.beginPath(); c.rect(-28, -24, 52, 68); c.fillStyle = body; c.fill();
  c.fillStyle = band; c.fillRect(-28, 6, 52, 24);
  c.beginPath(); c.rect(-28, -24, 52, 68); ink(c, 4);
  c.beginPath(); c.moveTo(-28, 6); c.lineTo(24, 6); c.moveTo(-28, 30); c.lineTo(24, 30); ink(c, 3);
  if (sweet) {
    c.beginPath(); c.moveTo(-2, 11); c.bezierCurveTo(-13, 11, -12, 24, -2, 27); c.bezierCurveTo(8, 24, 9, 11, -2, 11); fillInk(c, '#ff3d5a', 2.5);
    c.fillStyle = '#3bb54a'; c.fillRect(-6, 8, 8, 4);
  } else {
    c.beginPath(); c.moveTo(-2, 10); c.quadraticCurveTo(9, 20, -2, 27); c.quadraticCurveTo(-13, 20, -2, 10); fillInk(c, '#ffffff', 2.5);
  }
  c.fillStyle = sweet ? '#e2384f' : '#2f7fd8';
  c.font = "600 16px Mitr, 'Leelawadee UI', Tahoma, sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(sweet ? 'หวาน' : 'จืด', -2, -9);
}
function unionFill(c, shapes, col, lw = 4.5) {
  c.lineWidth = lw * 2; c.strokeStyle = INK; c.lineJoin = 'round';
  for (const s of shapes) { c.beginPath(); s(); c.stroke(); }
  c.fillStyle = col;
  for (const s of shapes) { c.beginPath(); s(); c.fill(); }
}
const FOOD_ART = {
  milk(c) { carton(c, '#4aa8ff', '#ffffff', '#dbeeff', false); },
  egg(c) {
    c.beginPath(); c.ellipse(0, 4, 33, 42, 0, 0, Math.PI * 2); fillInk(c, '#ffffff', 4.5);
    c.beginPath(); c.ellipse(-16, -18, 5, 10, 0.4, 0, Math.PI * 2); c.fillStyle = '#e6f2ff'; c.fill();
    c.beginPath(); c.arc(0, 10, 19, 0, Math.PI * 2); fillInk(c, '#ffc31f', 4);
    c.beginPath(); c.arc(-6, 4, 6, 0, Math.PI * 2); c.fillStyle = '#ffe27a'; c.fill();
  },
  broccoli(c) {
    c.beginPath(); c.moveTo(-10, 4); c.lineTo(-14, 44); c.quadraticCurveTo(0, 50, 14, 44); c.lineTo(10, 4); c.closePath(); fillInk(c, '#9be36a', 4.5);
    const fl = [[-24, -6, 18], [24, -6, 18], [0, -22, 22], [-14, -30, 15], [16, -30, 15], [0, -2, 17]];
    unionFill(c, fl.map(([x, y, r]) => () => c.arc(x, y, r, 0, Math.PI * 2)), '#3fae49');
    c.fillStyle = '#2b8a3a'; [[-26, -2], [20, -10], [2, -28], [-8, -12], [12, 2]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 4, 0, Math.PI * 2); c.fill(); });
    c.fillStyle = '#86e07a'; [[-18, -16], [6, -36], [26, -16]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 3.5, 0, Math.PI * 2); c.fill(); });
  },
  candy(c) {
    c.beginPath(); c.moveTo(-22, 0); c.lineTo(-46, -19); c.lineTo(-40, 0); c.lineTo(-46, 19); c.closePath(); fillInk(c, '#ffc83d', 4);
    c.beginPath(); c.moveTo(22, 0); c.lineTo(46, -19); c.lineTo(40, 0); c.lineTo(46, 19); c.closePath(); fillInk(c, '#ffc83d', 4);
    c.beginPath(); c.ellipse(0, 0, 28, 23, 0, 0, Math.PI * 2); c.fillStyle = '#ff4a6e'; c.fill();
    c.save(); c.clip(); c.strokeStyle = '#ffffff'; c.lineWidth = 6;
    for (let i = -44; i < 40; i += 16) { c.beginPath(); c.moveTo(i, -26); c.lineTo(i + 20, 26); c.stroke(); }
    c.restore();
    c.beginPath(); c.ellipse(0, 0, 28, 23, 0, 0, Math.PI * 2); ink(c, 4.5);
  },
  soda(c) {
    c.fillStyle = '#fff'; c.strokeStyle = INK;
    [[30, -40, 5], [37, -52, 3.5], [27, -57, 2.5]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.lineWidth = 2.5; c.stroke(); });
    rr(c, -24, -38, 48, 84, 10); c.fillStyle = '#e8344d'; c.fill();
    c.save(); rr(c, -24, -38, 48, 84, 10); c.clip();
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-30, 6); c.bezierCurveTo(-10, -10, 10, 20, 30, 0); c.lineTo(30, 12); c.bezierCurveTo(10, 32, -10, 2, -30, 18); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-16, -34, 6, 76);
    c.fillStyle = 'rgba(42,27,94,.16)'; c.fillRect(12, -38, 12, 84);
    c.restore();
    rr(c, -24, -38, 48, 84, 10); ink(c, 4.5);
    c.beginPath(); c.ellipse(0, -38, 22, 6, 0, 0, Math.PI * 2); fillInk(c, '#c9d3e6', 4);
    rr(c, -6, -44, 14, 6, 3); fillInk(c, '#9aa7c2', 3);
  },
  donut(c) {
    c.beginPath(); c.arc(0, 4, 40, 0, Math.PI * 2); c.arc(0, 4, 14, 0, Math.PI * 2, true); c.fillStyle = '#e8a35c'; c.fill();
    c.beginPath(); c.arc(0, 4, 40, 0, Math.PI * 2); ink(c, 4.5);
    const ic = new Path2D();
    for (let i = 0; i <= 48; i++) { const a = (i / 48) * Math.PI * 2, r = 33 + Math.sin(a * 6) * 3.5, x = Math.cos(a) * r, y = 1 + Math.sin(a) * r; if (i) ic.lineTo(x, y); else ic.moveTo(x, y); }
    ic.closePath(); ic.moveTo(17, 1); ic.arc(0, 1, 17, 0, Math.PI * 2, true);
    c.fillStyle = '#ff8fc6'; c.fill(ic); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke(ic);
    const cols = ['#ffffff', '#ffc83d', '#35d6bd', '#7b6cff'];
    for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 24 + (i % 3) * 3; c.save(); c.translate(Math.cos(a) * r, 1 + Math.sin(a) * r); c.rotate(a * 1.7); c.fillStyle = cols[i % 4]; c.fillRect(-4, -1.5, 8, 3); c.restore(); }
    c.beginPath(); c.arc(0, 4, 14, 0, Math.PI * 2); ink(c, 4);
  },
  icecream(c) {
    c.beginPath(); c.moveTo(-22, 4); c.lineTo(22, 4); c.lineTo(0, 50); c.closePath(); c.fillStyle = '#f2b25c'; c.fill();
    c.save(); c.clip(); c.strokeStyle = 'rgba(160,90,30,.6)'; c.lineWidth = 3;
    for (let i = -40; i < 40; i += 10) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 30, 54); c.stroke(); c.beginPath(); c.moveTo(i + 30, 0); c.lineTo(i, 54); c.stroke(); }
    c.restore();
    c.beginPath(); c.moveTo(-22, 4); c.lineTo(22, 4); c.lineTo(0, 50); c.closePath(); ink(c, 4.5);
    unionFill(c, [() => c.arc(-12, -6, 17, 0, Math.PI * 2), () => c.arc(12, -6, 17, 0, Math.PI * 2)], '#ff9fc4');
    c.beginPath(); c.arc(12, -6, 17, 0, Math.PI * 2); c.fillStyle = '#8a5a3a'; c.fill(); ink(c, 4);
    c.beginPath(); c.arc(0, -26, 17, 0, Math.PI * 2); fillInk(c, '#fff1c9', 4.5);
    c.beginPath(); c.arc(4, -46, 6, 0, Math.PI * 2); fillInk(c, '#ff3d5a', 3.5);
  },
  chocolate(c) {
    c.save(); c.rotate(-0.25);
    rr(c, -26, -42, 52, 84, 6); fillInk(c, '#7a4a2a', 4.5);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { rr(c, -20 + i * 22, -36 + j * 20, 18, 16, 3); c.fillStyle = '#9a643a'; c.fill(); ink(c, 2.5, '#4b2b17'); }
    c.beginPath(); c.moveTo(-26, 6); c.lineTo(-15, 1); c.lineTo(-5, 7); c.lineTo(6, 1); c.lineTo(16, 7); c.lineTo(26, 2); c.lineTo(26, 36); c.quadraticCurveTo(26, 42, 20, 42); c.lineTo(-20, 42); c.quadraticCurveTo(-26, 42, -26, 36); c.closePath();
    fillInk(c, '#ff5d73', 4.5);
    c.fillStyle = '#ffc83d'; c.fillRect(-26, 20, 52, 9); c.beginPath(); c.rect(-26, 20, 52, 9); ink(c, 3);
    c.restore();
  },
  pumpkin(c) {
    c.beginPath(); c.moveTo(2, -34); c.quadraticCurveTo(0, -46, 8, -52); ink(c, 8); c.beginPath(); c.moveTo(2, -34); c.quadraticCurveTo(0, -46, 8, -52); ink(c, 4, '#6b8e23');
    for (const [x, rx] of [[-22, 20], [22, 20], [-8, 20], [8, 20]]) { c.beginPath(); c.ellipse(x, 4, rx, 34, 0, 0, Math.PI * 2); fillInk(c, '#ff9a2e', 4.5); }
    c.beginPath(); c.ellipse(0, 4, 18, 35, 0, 0, Math.PI * 2); fillInk(c, '#ffad4a', 4.5);
    c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-26, -6, 4, 12, 0.2, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.moveTo(6, -36); c.quadraticCurveTo(26, -50, 36, -36); c.quadraticCurveTo(20, -28, 6, -36); c.closePath(); fillInk(c, '#46c35a', 3.5);
  },
  banana(c) {
    c.save(); c.rotate(-0.35);
    const p = new Path2D(); p.moveTo(-44, -8); p.bezierCurveTo(-30, 32, 30, 34, 46, -6); p.bezierCurveTo(30, 14, -24, 16, -44, -8); p.closePath();
    c.fillStyle = '#ffd93b'; c.fill(p); c.lineWidth = 4.5; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(p);
    c.beginPath(); c.moveTo(-34, 4); c.bezierCurveTo(-18, 20, 18, 20, 36, 4); c.lineWidth = 3; c.strokeStyle = '#e0a800'; c.stroke();
    c.beginPath(); c.moveTo(46, -6); c.lineTo(52, -14); ink(c, 6, '#6b4a2b');
    c.beginPath(); c.arc(-44, -8, 3.5, 0, Math.PI * 2); c.fillStyle = '#6b4a2b'; c.fill();
    c.restore();
  },
  watermelon(c) {
    c.beginPath(); c.moveTo(-46, -14); c.quadraticCurveTo(0, 74, 46, -14); c.closePath(); fillInk(c, '#3fae49', 4.5);
    c.beginPath(); c.moveTo(-38, -14); c.quadraticCurveTo(0, 60, 38, -14); c.closePath(); c.fillStyle = '#e9fbd8'; c.fill();
    c.beginPath(); c.moveTo(-34, -14); c.quadraticCurveTo(0, 52, 34, -14); c.closePath(); c.fillStyle = '#ff4a5c'; c.fill();
    c.beginPath(); c.moveTo(-46, -14); c.lineTo(46, -14); ink(c, 4.5);
    c.fillStyle = INK; [[-14, 0], [6, 4], [20, -4], [-4, 16], [12, 20], [-22, -6]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x, y, 2.6, 4.2, 0.3, 0, Math.PI * 2); c.fill(); });
  },
  avocado(c) {
    const p = new Path2D(); p.moveTo(0, -44); p.bezierCurveTo(22, -44, 26, -16, 34, 6); p.bezierCurveTo(44, 34, 24, 50, 0, 50); p.bezierCurveTo(-24, 50, -44, 34, -34, 6); p.bezierCurveTo(-26, -16, -22, -44, 0, -44); p.closePath();
    c.fillStyle = '#2f7d32'; c.fill(p); c.lineWidth = 4.5; c.strokeStyle = INK; c.stroke(p);
    c.save(); c.translate(0, 4); c.scale(0.82, 0.84); c.fillStyle = '#d8f08a'; c.fill(p); c.restore();
    c.save(); c.translate(0, 6); c.scale(0.6, 0.62); c.fillStyle = '#eef9b8'; c.fill(p); c.restore();
    c.beginPath(); c.arc(0, 18, 15, 0, Math.PI * 2); fillInk(c, '#8a5a2b', 4);
    c.beginPath(); c.arc(-4, 13, 4.5, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,.45)'; c.fill();
  },
  cookie(c) {
    const p = new Path2D(); const N = 30;
    for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2, r = 40 + Math.sin(a * 7) * 2.2 + Math.sin(a * 3) * 1.5; const x = Math.cos(a) * r, y = Math.sin(a) * r; if (i) p.lineTo(x, y); else p.moveTo(x, y); }
    p.closePath(); c.fillStyle = '#e5a95b'; c.fill(p); c.lineWidth = 4.5; c.strokeStyle = INK; c.stroke(p);
    c.fillStyle = '#f2c37f'; c.beginPath(); c.ellipse(-12, -14, 16, 9, -0.4, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#5a341b'; [[-18, 6], [4, -20], [16, 4], [-2, 18], [22, -14], [-24, -14], [10, 24]].forEach(([x, y], i) => { c.beginPath(); c.ellipse(x, y, 5.5, 4.5, i, 0, Math.PI * 2); c.fill(); });
  }
};
function drawFoodSticker(c, f, x, y, s = 1, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.fillStyle = 'rgba(42,27,94,.2)'; c.beginPath(); c.arc(3, 6, 52, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(0, 0, 52, 0, Math.PI * 2); c.fillStyle = '#ffffff'; c.fill();
  c.lineWidth = 4.5; c.strokeStyle = INK; c.stroke();
  c.save(); c.scale(0.8, 0.8); FOOD_ART[f.id](c); c.restore();
  c.restore();
}
function foodIcon(id) { return iconURL('food_' + id, 120, 120, c => drawFoodSticker(c, FOOD_MAP[id], 60, 58, 1.04)); }
