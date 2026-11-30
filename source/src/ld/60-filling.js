/* ================= game 2: อุดฟัน ================= */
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

scenes.filling = (() => {
  const TOOLS = [
    { id: 'mirror', name: 'กระจกส่องฟัน' }, { id: 'drill', name: 'หัวกรอฟัน' }, { id: 'spray', name: 'ที่ฉีดน้ำ' },
    { id: 'suction', name: 'ที่ดูดน้ำ' }, { id: 'composite', name: 'วัสดุอุดฟัน' }, { id: 'cure', name: 'ไฟฉายแสง' }, { id: 'polish', name: 'หัวขัดเงา' }
  ];
  const STEPS = [
    { tool: 'drill', text: 'กรอเอาส่วนที่ผุออก กดค้างที่รอยดำ', done: 'กรอสะอาดแล้ว!' },
    { tool: 'spray', text: 'ฉีดน้ำล้างเศษฟันในโพรง', done: 'ล้างสะอาดแล้ว!' },
    { tool: 'suction', text: 'ดูดน้ำออกให้โพรงฟันแห้ง', done: 'แห้งแล้ว!' },
    { tool: 'composite', text: 'ป้ายวัสดุสีเหมือนฟันลงไปให้เต็มโพรง', done: 'อุดเต็มแล้ว!' },
    { tool: 'cure', text: 'ฉายแสงสีฟ้าค้างไว้ ให้วัสดุแข็งตัว', done: 'แข็งตัวแล้ว!' },
    { tool: 'polish', text: 'ถูไปมา ขัดฟันให้เรียบและเงา', done: 'เงาวับเลย!' }
  ];
  const toolName = id => TOOLS.find(t => t.id === id).name;
  let M, P, phase, banner, card, pill, tray, toolBtns, selTool, cavs, cur, zoom, view, wrongs, checkT, loopNow, polishT, examHintDone;

  function makeCavities() {
    const molars = shuffle(M.teeth.filter(T => T.type === 'm1' || T.type === 'm2'));
    const front = shuffle(M.teeth.filter(T => (T.type === 'ci' || T.type === 'li') && T.arch === 'U'));
    const list = [molars[0], molars[1], Math.random() < 0.6 ? molars[2] : front[0]];
    return list.map((T, i) => {
      const molar = T.type[0] === 'm';
      const lx = rand(-0.1, 0.1) * T.w, ly = T.h * (molar ? 0.58 : 0.5), r = T.w * 0.19;
      const [x, y] = T.L2W(lx, ly);
      return { T, kind: molar ? 'm' : 'i', lx, ly, r, x, y, mini: blobPath(x, y, r, i * 2.1 + 0.5), found: false, done: false, seed: rand(0, 6) };
    });
  }
  function maskedAlpha(x, mask, n) { const d = x.getImageData(0, 0, n, n).data; let s = 0; for (let i = 3, j = 0; i < d.length; i += 4, j++) if (mask[j]) s += d[i]; return s; }
  function startCase(cav) {
    const kind = cav.kind, cx = 560 + rand(-34, 34), cy = kind === 'm' ? 294 : 302, R = 62;
    const C = { x: cx, y: cy, R, path: blobPath(cx, cy, R, cav.seed) };
    const N = 360, ox = Math.round(cx - N / 2), oy = Math.round(cy - N / 2);
    const mk = () => { const cvs = document.createElement('canvas'); cvs.width = N; cvs.height = N; const x = cvs.getContext('2d', { willReadFrequently: true }); x.translate(-ox, -oy); return { cvs, x }; };
    const dec = mk(), dx = dec.x;
    dx.save(); dx.clip(CROWNS[kind]);
    const g = dx.createRadialGradient(cx, cy, R * 0.75, cx, cy, R * 1.35); g.addColorStop(0, 'rgba(150,95,40,.75)'); g.addColorStop(1, 'rgba(150,95,40,0)');
    dx.fillStyle = g; dx.beginPath(); dx.arc(cx, cy, R * 1.35, 0, Math.PI * 2); dx.fill();
    dx.fillStyle = '#5a341b'; dx.fill(C.path);
    dx.save(); dx.clip(C.path);
    dx.fillStyle = '#3a200f'; for (let i = 0; i < 9; i++) { dx.beginPath(); dx.arc(cx + rand(-40, 40), cy + rand(-30, 30), rand(8, 20), 0, Math.PI * 2); dx.fill(); }
    dx.fillStyle = 'rgba(20,10,5,.85)'; dx.beginPath(); dx.ellipse(cx + rand(-10, 10), cy + rand(-6, 6), 22, 16, rand(0, 3), 0, Math.PI * 2); dx.fill();
    dx.fillStyle = 'rgba(170,120,70,.55)'; for (let i = 0; i < 22; i++) { dx.beginPath(); dx.arc(cx + rand(-50, 50), cy + rand(-40, 40), rand(2, 4), 0, Math.PI * 2); dx.fill(); }
    dx.restore(); dx.restore();
    const fil = mk();
    fil.x.fillStyle = '#000'; fil.x.fill(C.path);
    const md = fil.x.getImageData(0, 0, N, N).data, mask = new Uint8Array(N * N); let mc = 0;
    for (let i = 0, j = 0; i < md.length; i += 4, j++) if (md[i + 3] > 200) { mask[j] = 1; mc++; }
    fil.x.save(); fil.x.setTransform(1, 0, 0, 1, 0, 0); fil.x.clearRect(0, 0, N, N); fil.x.restore();
    cur = { cav, kind, C, ox, oy, N, dec, decInit: Math.max(1, maskedAlpha(dec.x, mask, N)), fil, mask, maskCount: mc, step: 0, water: 0, cure: 0, polish: 0, cov: 0, face: 'sad', done: false, remain: 1 };
  }
  function enter() {
    P = makePatient([5, 6, 7, 8, 9]);
    M = buildMouth();
    cavs = makeCavities();
    phase = 'intro'; view = 'over'; zoom = null; cur = null; selTool = null; wrongs = 0; checkT = 0; loopNow = null; polishT = 0; examHintDone = false;
    card = makePatientCard(P, 'nervous');
    banner = makeBanner(); banner.set('ภารกิจอุดฟัน', `น้อง${P.name} ปวดฟัน มาช่วยรักษากัน`); banner.progress(null);
    pill = addUI(h('div', { class: 'pill', style: 'left:16px;top:122px' }, h('span', { text: '' })));
    updatePill();
    toolBtns = {};
    tray = addUI(h('div', { class: 'tray dim' }, TOOLS.map(t => (toolBtns[t.id] = h('button', {
      class: 'tool', type: 'button', 'data-tool': t.id, 'aria-label': t.name, onclick: () => pickTool(t.id)
    }, h('img', { src: toolIcon(t.id), alt: '' }), h('span', { text: t.name }))))));
    showIntro();
  }
  function updatePill() {
    if (!pill) return;
    const found = cavs.filter(q => q.found).length, done = cavs.filter(q => q.done).length;
    pill.firstChild.textContent = phase === 'exam' || phase === 'intro' ? `พบฟันผุ ${found}/${cavs.length}` : `รักษาแล้ว ${done}/${cavs.length}`;
  }
  function showIntro() {
    const seq = ['mirror', 'drill', 'spray', 'suction', 'composite', 'cure', 'polish'];
    const items = [];
    seq.forEach((id, i) => { if (i) items.push(h('i', { text: '›' })); items.push(h('figure', {}, h('img', { src: toolIcon(id), alt: '' }), toolName(id))); });
    openPanel([
      h('h2', { text: 'ภารกิจอุดฟัน' }),
      h('p', { text: `น้อง${P.name} ปวดฟัน! มาช่วยหมอฟันหาฟันผุ แล้วอุดฟันให้หายกันนะ` }),
      h('div', { class: 'mini-steps' }, items),
      h('p', { class: 'note', text: 'เลือกเครื่องมือทางขวาตามลำดับ แล้วกดค้างหรือถูบนฟัน' }),
      h('div', { class: 'row' }, btn('เริ่มรักษา', 'big', startExam, 'play'))
    ]);
  }
  function setTray() {
    for (const t of TOOLS) {
      const b = toolBtns[t.id];
      b.classList.toggle('sel', selTool === t.id);
      const nextTool = phase === 'treat' && cur && !cur.done && STEPS[cur.step] ? STEPS[cur.step].tool : (phase === 'exam' ? 'mirror' : null);
      b.classList.toggle('next', nextTool === t.id && selTool !== t.id);
    }
    tray.classList.toggle('dim', phase === 'select' || phase === 'intro' || phase === 'done');
  }
  function startExam() {
    closePanel(); phase = 'exam'; selTool = 'mirror';
    banner.set('ขั้นที่ 1', `ใช้กระจกส่องหาฟันผุให้ครบ ${cavs.length} ซี่`);
    updatePill(); setTray();
  }
  function pickTool(id) {
    Sound.unlock();
    if (phase === 'exam') { if (id !== 'mirror') { SFX.wrong(); toast('ตอนนี้ใช้กระจกส่องหาฟันผุก่อนนะ', 'bad'); } else { selTool = 'mirror'; SFX.click(); } setTray(); return; }
    if (phase === 'select') { SFX.wrong(); toast('แตะที่ฟันซี่ที่มีเครื่องหมาย ! ก่อนนะ', 'info'); return; }
    if (phase !== 'treat' || !cur || cur.done || zoom) return;
    const need = STEPS[cur.step].tool;
    if (id === need) { selTool = id; SFX.click(); }
    else { wrongs++; SFX.wrong(); toast(`ยังก่อนน้า ตอนนี้ใช้ “${toolName(need)}”`, 'bad'); }
    setTray();
  }
  function cavAt(x, y) { return cavs.find(q => q.found && !q.done && (dist(x, y, q.x, q.y) < 60 || HIT.isPointInPath(q.T.path, x, y))); }
  function startTreat(cav) {
    startCase(cav);
    phase = 'treat'; selTool = null;
    zoom = { dir: 'in', t: 0, x: cav.x, y: cav.y, onEnd: () => { view = 'close'; } };
    setBanner(); updatePill(); setTray();
    SFX.pop();
  }
  function setBanner() { banner.set(`ขั้น ${cur.step + 1}/6`, STEPS[cur.step].text); banner.progress(cur.step / 6); }
  function completeStep() {
    const st = STEPS[cur.step];
    SFX.good(); FX.sparkle(cur.C.x, cur.C.y, 10);
    toast(st.done, 'good', 1.4);
    cur.step++; selTool = null; Sound.only(null); loopNow = null;
    if (cur.step >= STEPS.length) { toothDone(); setTray(); return; }
    cur.face = cur.step <= 2 ? 'brave' : 'calm';
    setBanner(); setTray();
  }
  function toothDone() {
    cur.done = true; cur.face = 'happy'; cur.cav.done = true;
    banner.progress(1);
    SFX.win(); FX.sparkle(560, 330, 26, ['#ffc83d', '#ffffff', '#35d6bd', '#ff5d73'], 380); FX.confetti(26);
    toast('เย้! ฟันหายผุแล้ว', 'good', 1.6);
    updatePill();
    setTimeout(() => {
      if (sceneName !== 'filling' || !cur) return;
      const c0 = cur.cav;
      zoom = { dir: 'out', t: 0, x: c0.x, y: c0.y, onEnd: () => { view = 'over'; cur = null; afterTooth(); } };
    }, 1500);
  }
  function afterTooth() {
    if (cavs.every(q => q.done)) { finishAll(); return; }
    phase = 'select';
    banner.set('เลือกซี่ต่อไป', 'แตะฟันซี่ที่มีเครื่องหมาย ! เพื่อรักษาต่อ'); banner.progress(null);
    updatePill(); setTray();
  }
  function finishAll() {
    phase = 'done'; card.mood('happy'); setTray();
    banner.set('เสร็จแล้ว', `น้อง${P.name} ยิ้มได้แล้ว`); banner.progress(null);
    SFX.win(); FX.confetti(70);
    setTimeout(showResult, 900);
  }
  function showResult() {
    if (sceneName !== 'filling' || phase !== 'done') return;
    const stars = wrongs <= 1 ? 3 : wrongs <= 4 ? 2 : 1;
    saveBest('filling', stars);
    openPanel([
      h('h2', { text: 'ฟันหายผุแล้ว!' }),
      starsEl(stars, true),
      h('p', { text: `อุดฟันให้น้อง${P.name} ครบ ${cavs.length} ซี่ เก่งมาก` }),
      h('div', { class: 'two' },
        h('div', { class: 'col bad' }, h('h3', { text: 'ฟันผุเกิดจากอะไร' }), h('p', { class: 'note', text: 'เชื้อโรคในคราบจุลินทรีย์กินน้ำตาลและแป้ง แล้วปล่อยกรดออกมากัดฟันจนเป็นรู' })),
        h('div', { class: 'col good' }, h('h3', { text: 'ป้องกันได้ง่ายๆ' }), h('ul', { class: 'reasons' }, h('li', { text: 'แปรงฟันด้วยยาสีฟันผสมฟลูออไรด์' }), h('li', { text: 'ลดขนมหวานและน้ำหวาน' }), h('li', { text: 'ตรวจฟันกับหมอฟันทุก 6 เดือน' })))
      ),
      h('div', { class: 'row' }, btn('รักษาคนไข้คนต่อไป', 'mint', () => go('filling'), 'again'), btn('กลับเมนู', 'white', () => go('menu'), 'home'))
    ]);
  }

  /* ----- input ----- */
  function examCheck() {
    if (phase !== 'exam') return;
    const [tx, ty] = tip();
    for (const q of cavs) {
      if (q.found || dist(tx, ty, q.x, q.y) > 52) continue;
      q.found = true; examHintDone = true;
      SFX.found(); FX.ring(q.x, q.y, '#ff5d73', 46);
      const n = cavs.filter(z => z.found).length;
      updatePill();
      if (n >= cavs.length) {
        toast('เจอครบแล้ว! แตะฟันผุเพื่อเริ่มรักษา', 'good', 2.4);
        setTimeout(() => { if (phase === 'exam') { phase = 'select'; selTool = null; banner.set('เลือกฟัน', 'แตะฟันซี่ที่มีเครื่องหมาย ! เพื่อเริ่มรักษา'); updatePill(); setTray(); } }, 700);
      } else toast(`เจอฟันผุแล้ว ${n}/${cavs.length}`, 'info', 1.4);
    }
  }
  function down(x, y) {
    if (zoom) return;
    if (phase === 'exam') { examCheck(); return; }
    if (phase === 'select') { const q = cavAt(x, y); if (q) startTreat(q); else toast('แตะฟันซี่ที่มีเครื่องหมาย ! นะ', 'info', 1.2); return; }
    if (phase === 'treat' && !selTool && !cur.done) { toast(`เลือก “${toolName(STEPS[cur.step].tool)}” ทางขวาก่อนนะ`, 'info', 1.6); }
  }
  let lastMove = null;
  function move(x, y) {
    if (phase === 'exam' && (pointer.down || pointer.type === 'mouse')) examCheck();
    if (phase === 'treat' && cur && !zoom && !cur.done && pointer.down && selTool === 'polish' && STEPS[cur.step].tool === 'polish') {
      const t = tip();
      if (lastMove && HIT.isPointInPath(CROWNS[cur.kind], t[0], t[1])) {
        const L = dist(t[0], t[1], lastMove[0], lastMove[1]);
        cur.polish = Math.min(1, cur.polish + L / 1500); polishT = 0.15;
        if (Math.random() < 0.25) FX.sparkle(t[0], t[1], 1, ['#ffffff', '#bff5ff'], 120);
      }
      lastMove = t;
    } else lastMove = null;
  }
  function up() { lastMove = null; }

  /* ----- update ----- */
  function drillAt(x, y, k) {
    const d = cur.dec.x; d.save(); d.globalCompositeOperation = 'destination-out';
    const g = d.createRadialGradient(x, y, 0, x, y, 32); g.addColorStop(0, `rgba(0,0,0,${k})`); g.addColorStop(0.7, `rgba(0,0,0,${k * 0.75})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    d.fillStyle = g; d.beginPath(); d.arc(x, y, 32, 0, Math.PI * 2); d.fill(); d.restore();
  }
  function paintFill(x, y) {
    const f = cur.fil.x; f.save(); f.clip(cur.C.path);
    const g = f.createRadialGradient(x - 7, y - 7, 2, x, y, 26); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#f7eedb');
    f.fillStyle = g; f.beginPath(); f.arc(x, y, 26, 0, Math.PI * 2); f.fill(); f.restore();
  }
  function coverage() {
    const d = cur.fil.x.getImageData(0, 0, cur.N, cur.N).data; let n = 0;
    for (let i = 3, j = 0; i < d.length; i += 4, j++) if (cur.mask[j] && d[i] > 200) n++;
    return cur.maskCount ? n / cur.maskCount : 1;
  }
  function update(dt) {
    if (zoom) { zoom.t += dt / 0.55; if (zoom.t >= 1) { const z = zoom; zoom = null; if (z.onEnd) z.onEnd(); } }
    document.body.classList.toggle('tool-cursor', !!selTool && pointer.type === 'mouse' && (phase === 'treat' || phase === 'exam'));
    if (phase !== 'treat' || !cur || cur.done || zoom) { if (loopNow) { Sound.only(null); loopNow = null; } return; }
    const st = STEPS[cur.step], C = cur.C;
    let loop = null;
    polishT -= dt;
    if (pointer.down && selTool === st.tool) {
      const [tx, ty] = tip(), d = dist(tx, ty, C.x, C.y);
      switch (st.tool) {
        case 'drill':
          if (d < C.R * 1.45) {
            drillAt(tx, ty, Math.min(1, 7 * dt)); loop = 'drill';
            if (Math.random() < 0.6) FX.add({ type: 'chip', x: tx, y: ty, vx: rand(-220, 220), vy: rand(-280, -60), g: 900, life: 0.6, size: rand(3, 6), rot: rand(0, 6), vr: rand(-10, 10), color: pick(['#5a341b', '#8a5a2b', '#efd29b']) });
          }
          break;
        case 'spray':
          if (d < C.R * 1.7) {
            cur.water = Math.min(1, cur.water + dt * 0.6); loop = 'spray';
            for (let i = 0; i < 2; i++) FX.add({ type: 'drop', x: tx, y: ty, vx: (C.x - tx) * 2.6 + rand(-70, 70), vy: (C.y - ty) * 2.6 + rand(-70, 70), life: 0.32, size: rand(3, 5), color: 'rgba(130,205,255,.95)' });
          }
          break;
        case 'suction':
          if (d < C.R * 1.7 && cur.water > 0) {
            cur.water = Math.max(0, cur.water - dt * 0.65); loop = 'suction';
            const sx = C.x + rand(-40, 40), sy = C.y + rand(-20, 30);
            FX.add({ type: 'drop', x: sx, y: sy, vx: (tx - sx) * 3.2, vy: (ty - sy) * 3.2, life: 0.3, size: rand(3, 5), color: 'rgba(130,205,255,.95)' });
          }
          break;
        case 'composite':
          if (d < C.R * 1.35) { paintFill(tx, ty); loop = 'composite'; }
          break;
        case 'cure':
          if (d < C.R * 1.9) { cur.cure = Math.min(1, cur.cure + dt / 2.6); loop = 'cure'; }
          break;
        case 'polish':
          if (polishT > 0) loop = 'polish';
          break;
        default: break;
      }
    }
    if (loop !== loopNow) { Sound.only(loop); loopNow = loop; }
    if ((checkT -= dt) <= 0) {
      checkT = 0.2;
      if (st.tool === 'drill') { cur.remain = maskedAlpha(cur.dec.x, cur.mask, cur.N) / cur.decInit; banner.progress((cur.step + (1 - cur.remain)) / 6); if (cur.remain < 0.1) { const d = cur.dec.x; d.save(); d.setTransform(1, 0, 0, 1, 0, 0); d.clearRect(0, 0, cur.N, cur.N); d.restore(); completeStep(); return; } }
      if (st.tool === 'composite') { cur.cov = coverage(); banner.progress((cur.step + cur.cov) / 6); if (cur.cov >= 0.96) { const f = cur.fil.x; f.save(); f.clip(cur.C.path); f.fillStyle = '#fbf4e4'; f.fillRect(C.x - 100, C.y - 100, 200, 200); f.restore(); cur.cov = 1; completeStep(); return; } }
    }
    if (st.tool === 'spray') { banner.progress((cur.step + cur.water) / 6); if (cur.water >= 1) completeStep(); }
    else if (st.tool === 'suction') { banner.progress((cur.step + 1 - cur.water) / 6); if (cur.water <= 0) completeStep(); }
    else if (st.tool === 'cure') { banner.progress((cur.step + cur.cure) / 6); if (cur.cure >= 1) completeStep(); }
    else if (st.tool === 'polish') { banner.progress((cur.step + cur.polish) / 6); if (cur.polish >= 1) completeStep(); }
  }

  /* ----- draw ----- */
  function cavityLayers(c) {
    const C = cur.C;
    c.save(); c.clip(C.path);
    c.fillStyle = '#f5dfb3'; c.fillRect(C.x - 100, C.y - 100, 200, 200);
    c.lineWidth = 30; c.strokeStyle = 'rgba(130,80,35,.3)'; c.stroke(C.path);
    c.fillStyle = 'rgba(130,80,35,.18)'; c.beginPath(); c.ellipse(C.x, C.y + 16, 40, 22, 0, 0, Math.PI * 2); c.fill();
    if (cur.water > 0) {
      const top = C.y + C.R * 0.86 - cur.water * C.R * 1.85;
      c.fillStyle = 'rgba(80,185,255,.62)'; c.beginPath(); c.moveTo(C.x - 100, top);
      for (let x = -100; x <= 100; x += 10) c.lineTo(C.x + x, top + Math.sin(x * 0.08 + time * 6) * 3);
      c.lineTo(C.x + 100, C.y + 100); c.lineTo(C.x - 100, C.y + 100); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(C.x - 30, top + 8); c.lineTo(C.x + 10, top + 8); c.stroke();
    }
    c.restore();
    c.drawImage(cur.dec.cvs, cur.ox, cur.oy);
    if (cur.step >= 3) {
      c.drawImage(cur.fil.cvs, cur.ox, cur.oy);
      if (cur.cure > 0) { c.save(); c.clip(C.path); c.globalAlpha = cur.cure * 0.92; c.fillStyle = '#fffbf2'; c.fillRect(C.x - 100, C.y - 100, 200, 200); c.restore(); }
      if (cur.cure < 1 && cur.step === 4 && pointer.down && selTool === 'cure') { c.save(); c.clip(C.path); c.fillStyle = 'rgba(120,190,255,.3)'; c.fillRect(C.x - 100, C.y - 100, 200, 200); c.restore(); }
      if (cur.cov > 0.15) { c.save(); c.globalAlpha = 0.45 * (1 - cur.polish); c.lineWidth = 3; c.strokeStyle = '#c9b089'; c.stroke(C.path); c.restore(); }
    }
    if (cur.polish > 0) {
      c.save(); c.globalAlpha = cur.polish; c.strokeStyle = '#ffffff'; c.lineCap = 'round';
      c.lineWidth = 11; c.beginPath(); c.moveTo(440, 262); c.quadraticCurveTo(470, 232, 520, 224); c.stroke();
      c.lineWidth = 7; c.beginPath(); c.moveTo(642, 252); c.quadraticCurveTo(684, 262, 704, 302); c.stroke();
      c.restore();
    }
  }
  function drawCloseup(c) {
    const g = c.createRadialGradient(560, 330, 80, 560, 360, 780); g.addColorStop(0, '#9b2a4f'); g.addColorStop(1, '#3e0717');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (const ox of [-410, 410]) {
      c.save(); c.translate(ox, 30);
      c.fillStyle = '#f7f1e6'; c.fill(CROWNS.m); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(CROWNS.m);
      c.restore();
    }
    drawCloseTooth(c, { kind: cur.kind, face: cur.face, inside: cavityLayers });
    c.fillStyle = GUM; c.fill(GUM_CU);
    c.save(); c.clip(GUM_CU); c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(560, 560, 300, 18, 0, 0, Math.PI * 2); c.fill(); c.restore();
    c.lineWidth = 7; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(GUM_CU);
    if (cur.done) { drawSpark(c, 430, 230, 18 + Math.sin(time * 8) * 4, 0, '#ffffff'); drawSpark(c, 700, 260, 13, 0.5, '#ffc83d'); }
  }
  function drawOverview(c) {
    drawFaceBG(c, M, P);
    const by = {}; for (const q of cavs) by[q.T.id] = q;
    drawMouth(c, M, P, {
      tooth: T => by[T.id] ? {
        extra: (c2) => {
          const q = by[T.id];
          if (q.done) { c2.fillStyle = '#fff6e6'; c2.fill(q.mini); c2.lineWidth = 2; c2.strokeStyle = 'rgba(160,130,90,.55)'; c2.stroke(q.mini); return; }
          const k = q.found ? 1 : 0.8;
          c2.save(); c2.translate(q.x, q.y); c2.scale(k, k); c2.translate(-q.x, -q.y);
          c2.fillStyle = 'rgba(160,105,45,.55)'; c2.beginPath(); c2.arc(q.x, q.y, q.r * 1.55, 0, Math.PI * 2); c2.fill();
          c2.fillStyle = '#4b2b17'; c2.fill(q.mini);
          c2.fillStyle = '#1e0f06'; c2.beginPath(); c2.arc(q.x, q.y, q.r * 0.42, 0, Math.PI * 2); c2.fill();
          c2.restore();
        }
      } : undefined
    });
    for (const q of cavs) {
      if (q.done) { drawSpark(c, q.x + 14, q.y - 14, 9 + Math.sin(time * 6 + q.seed) * 3, 0, '#ffffff'); continue; }
      if (!q.found) continue;
      const k = (time * 1.5) % 1;
      c.save(); c.globalAlpha = 1 - k; c.lineWidth = 5; c.strokeStyle = '#ff5d73'; c.beginPath(); c.arc(q.x, q.y, q.r * 1.6 + k * 24, 0, Math.PI * 2); c.stroke(); c.restore();
      const [bx, by2] = q.T.L2W(0, q.T.h + 30);
      c.beginPath(); c.arc(bx, by2, 19, 0, Math.PI * 2); fillInk(c, '#ff5d73', 4);
      c.fillStyle = '#fff'; c.font = "600 26px Mitr, 'Leelawadee UI', Tahoma, sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', bx, by2 + 1);
    }
  }
  function draw(c) {
    if (zoom) {
      const e = easeOut(Math.min(1, zoom.t)), k = zoom.dir === 'in' ? e : 1 - e;
      c.save(); c.translate(zoom.x, zoom.y); c.scale(1 + k * 3, 1 + k * 3); c.translate(-zoom.x, -zoom.y); drawOverview(c); c.restore();
      if (cur) { c.save(); c.globalAlpha = clamp((k - 0.25) / 0.75, 0, 1); c.translate(560, 360); const s2 = 0.6 + 0.4 * k; c.scale(s2, s2); c.translate(-560, -360); drawCloseup(c); c.restore(); }
    } else if (view === 'close' && cur) drawCloseup(c);
    else drawOverview(c);
    FX.draw(c);
    const showTool = selTool && !zoom && (pointer.down || (pointer.type === 'mouse' && pointer.inside));
    if (phase === 'exam') {
      if (showTool) {
        const [tx, ty] = tip(), R = 74;
        c.save(); c.beginPath(); c.arc(tx, ty, R, 0, Math.PI * 2); c.clip();
        c.translate(tx, ty); c.scale(1.8, 1.8); c.translate(-tx, -ty); drawOverview(c);
        c.restore();
        drawMirrorLens(c, tx, ty, R);
      }
      if (!examHintDone && !pointer.down) {
        const k = (time * 0.6) % 1, a = k * Math.PI * 2;
        drawHand(c, M.cx + Math.cos(a) * 260, M.cy + Math.sin(a) * 120, 0.3);
      }
    } else if (phase === 'treat' && showTool && view === 'close') {
      const [tx, ty] = tip();
      drawTool(c, selTool, tx, ty, 1, TOOL_ANG, { on: pointer.down && loopNow === selTool });
    } else if (phase === 'select') {
      const q = cavs.find(z => z.found && !z.done);
      if (q && !pointer.down) drawHand(c, q.x + 8, q.y + 10, 0.5 + 0.5 * Math.sin(time * 6));
    }
  }
  function exit() { document.body.classList.remove('tool-cursor'); }
  function debug() {
    return { phase, view, zoom: !!zoom, step: cur ? cur.step : -1, cavs: cavs.map(q => ({ x: q.x, y: q.y, found: q.found, done: q.done })), cav: cur ? [cur.C.x, cur.C.y] : null, wrongs, remain: cur ? cur.remain : 1, cov: cur ? cur.cov : 0 };
  }
  return { enter, exit, update, draw, down, move, up, debug };
})();
