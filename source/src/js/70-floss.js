/* ================= 3–6: ไหมขัดฟัน (4 ขั้นตามเอกสาร v3)
   1 เลื่อยผ่านจุดสัมผัสเบาๆ (กดลงตรงๆ จะบาดเหงือก) 2 โอบตัว C 3 ขึ้น-ลง 2–3 ครั้งทีละซี่ 4 เลื่อยออกแล้วเช็ดไหม ================= */
function flossDiagram(step) {
  const ink2 = INK, mint = '#35d6bd';
  const teeth = `<rect x="14" y="16" width="44" height="48" rx="16" fill="#fff" stroke="${ink2}" stroke-width="3"/><rect x="62" y="16" width="44" height="48" rx="16" fill="#fff" stroke="${ink2}" stroke-width="3"/>`;
  if (step === 0) return `<svg viewBox="0 0 120 80" aria-hidden="true">${teeth}<path d="M60 4V76" stroke="${mint}" stroke-width="4"/><path d="M40 40H80M40 40l6-5M40 40l6 5M80 40l-6-5M80 40l-6 5" fill="none" stroke="#ff4f7a" stroke-width="3" stroke-linecap="round"/></svg>`;
  if (step === 1) return `<svg viewBox="0 0 120 80" aria-hidden="true">${teeth}<path d="M60 4C60 14 52 16 54 28C56 36 56 44 54 52C52 64 60 66 60 76" fill="none" stroke="${mint}" stroke-width="4"/><path d="M58 18C44 22 44 58 58 62" fill="none" stroke="#ffcf4a" stroke-width="3" stroke-dasharray="4 3"/><text x="60" y="78" text-anchor="middle" font-family="Mitr,sans-serif" font-weight="600" font-size="12" fill="#ff4f7a">C</text></svg>`;
  if (step === 2) return `<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M30 70C24 48 26 18 50 14C60 12 64 20 66 30V70Z" fill="#fff" stroke="${ink2}" stroke-width="3" stroke-linejoin="round"/><path d="M14 66Q50 56 96 66V80H14Z" fill="#ff93ac"/><path d="M70 30V66" stroke="${mint}" stroke-width="4"/><path d="M86 24V68M86 24l-5 7M86 24l5 7M86 68l-5-7M86 68l5-7" fill="none" stroke="#ff4f7a" stroke-width="3" stroke-linecap="round"/></svg>`;
  return `<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M20 28L60 14L100 28L96 66L60 76L24 66Z" fill="#fff" stroke="${ink2}" stroke-width="3" stroke-linejoin="round"/><path d="M34 34L60 26L86 34" fill="none" stroke="#c9e9ff" stroke-width="3"/><path d="M44 50h32" stroke="${mint}" stroke-width="4" stroke-linecap="round"/><circle cx="52" cy="52" r="3" fill="#8a5a2b"/><circle cx="64" cy="48" r="2.5" fill="#6cbf3c"/></svg>`;
}

views.floss36 = {
  title: 'ไหมขัดฟัน', group: '36', child: true, music: 'clinic',
  enter(root) {
    root.className = 'scene-view';
    const life = L;
    const lv = makeLevels(4, ['เลื่อยผ่าน', 'โอบตัว C', 'ขึ้น-ลง', 'เอาออก']);
    const gapsEl = h('div', { class: 'score', 'aria-label': 'ซอกฟันที่ทำแล้ว' });
    const GAPS = [{ flip: false, name: 'ซอกฟันกรามล่าง ซ้าย' }, { flip: true, name: 'ซอกฟันกรามบน ขวา' }, { flip: false, name: 'ซอกฟันกรามล่าง ขวา' }];
    GAPS.forEach(() => gapsEl.append(h('i')));
    const card = h('div', { class: 'scene-card stage-card' });
    const bubble = makeBubble(card);
    const task = taskBox();
    const act = h('button', { class: 'btn big-act', type: 'button', style: 'display:none' });
    const hint = h('p', { class: 'hint' });
    root.append(gapsEl, lv.el, card, task.el, act, hint);

    /* ---- geometry: two molars touching at (500, CY); the right tooth is the mirror image ---- */
    const SA = 0.78;
    let maxX = 0, maxY = 300;
    for (let yc = 250; yc <= 470; yc += 2) for (let xc = 800; xc >= 600; xc--) if (HIT.isPointInPath(CROWNS.m, xc, yc)) { if (xc > maxX) { maxX = xc; maxY = yc; } break; }
    const CY = 300, TXA = 499 - maxX * SA, TYA = CY - maxY * SA;
    const edge = [];
    for (let yc = maxY; yc <= 545; yc += 2) { let x = null; for (let xc = 800; xc >= 560; xc--) if (HIT.isPointInPath(CROWNS.m, xc, yc)) { x = xc; break; } if (x != null) edge.push([TYA + yc * SA, TXA + x * SA]); }
    const xA = y => { if (y <= edge[0][0]) return edge[0][1]; for (let i = 1; i < edge.length; i++) if (edge[i][0] >= y) { const [y0, x0] = edge[i - 1], [y1, x1] = edge[i]; return lerp(x0, x1, (y - y0) / (y1 - y0 || 1)); } return edge[edge.length - 1][1]; };
    const xB = y => 1000 - xA(y);
    const PAPY = CY + 70;                              /* tip of the gum between the teeth */
    const GUMY = TYA + 470 * SA;                       /* gum line on the teeth */
    const yBottomOf = () => PAPY + 14;                 /* a little under the gum edge */
    const yTop = CY + 8;
    const gum = new Path2D();
    gum.moveTo(-200, GUMY + 6); gum.quadraticCurveTo(TXA + 560 * SA, GUMY + 26, 452, PAPY + 46); gum.quadraticCurveTo(486, PAPY + 4, 500, PAPY);
    gum.quadraticCurveTo(514, PAPY + 4, 548, PAPY + 46); gum.quadraticCurveTo(1000 - (TXA + 560 * SA), GUMY + 26, 1200, GUMY + 6);
    gum.lineTo(1200, 1300); gum.lineTo(-200, 1300); gum.closePath();
    const faceAt = side => { const x = TXA + 560 * SA, y = TYA + 440 * SA; return side < 0 ? [x, y] : [1000 - x, y]; };

    const stage = new Stage(card, { vx: 190, vy: 150, vw: 620, vh: 500, tipUp: 0, tipLeft: 0, down: (x, y) => down(x, y), move: (x, y) => move(x, y), up: () => up() });
    life.onKill(() => { stage.destroy(); Sound.stopLoops(); });

    let gi = 0, flip = false, step = 'saw', fy = CY - 60, fx = 500, wrapK = 0, wrapSide = 0, snaps = 0, ouchT = 0, mood = 'calm';
    let plaque = { A: 1, B: 1 }, food = 1, cycles = { A: 0, B: 0 }, reachedBottom = false, flossDirt = 0, tissue = 0, sawT = 0, finished = false;
    let drag = null;
    const tr = strokeTracker();
    const say = (t, sec = 3.2) => { bubble.set(t, true); life.timeout(() => { if (bubble.el.textContent === t) bubble.hide(); }, sec * 1000); };
    const toScene = (x, y) => [x, flip ? 800 - y : y];
    const toClientS = (x, y) => stage.toClient(x, flip ? 800 - y : y);
    const bits = Array.from({ length: 7 }, (_, i) => ({ x: 500 + rand(-10, 10), y: CY + 18 + i * 7 + rand(-3, 3), r: rand(3.5, 7), col: pick(['#6cbf3c', '#8a5a2b', '#a8732f', '#6cbf3c']) }));
    const plq = side => Array.from({ length: 9 }, (_, i) => { const y = yTop + 4 + (i / 8) * (GUMY - yTop + 10); return { y, d: rand(4, 15), r: rand(6, 11) }; });
    let plqA = plq(-1), plqB = plq(1);

    function setStep(s) {
      step = s;
      const idx = { saw: 0, wrapA: 1, cleanA: 2, wrapB: 1, cleanB: 2, out: 3, wipe: 3, done: 4 }[s];
      lv.set(idx);
      act.style.display = s === 'wipe' ? '' : 'none';
      const G = GAPS[gi];
      if (s === 'saw') {
        task.set(flossDiagram(0), 'ขั้นที่ 1: เลื่อยผ่านจุดสัมผัสเบาๆ', 'ลากนิ้วไปมาซ้าย-ขวา ไหมจะค่อยๆ ผ่านจุดที่ฟันชิดกันลงไป ห้ามกดลงตรงๆ');
        hint.textContent = G.name;
        say(gi === 0 ? 'วางไหมตรงซอกฟัน แล้วเลื่อยไปมาเบาๆ นะ' : 'ซอกต่อไป เลื่อยเบาๆ เหมือนเดิม');
      } else if (s === 'wrapA') {
        task.set(flossDiagram(1), 'ขั้นที่ 2: โอบเส้นไหมเป็นรูปตัว C', 'ลากนิ้วไปทางซ้าย ให้ไหมโอบฟันซี่ซ้าย');
        say('ดึงด้ามไหมเอียงไปทางฟันซี่ซ้าย ให้โอบเป็นตัว C');
      } else if (s === 'cleanA' || s === 'cleanB') {
        const left = s === 'cleanA';
        task.set(flossDiagram(2), `ขั้นที่ 3: ถูขึ้น-ลงตามผิวฟันซี่${left ? 'ซ้าย' : 'ขวา'}`, 'ลากนิ้วลงไปใต้ขอบเหงือกเล็กน้อย แล้วขึ้นมาถึงจุดที่ฟันชิดกัน 2–3 ครั้ง');
        say(left ? 'ถูขึ้นลงเบาๆ สามครั้งนะ' : 'ฟันซี่ขวาก็ถูขึ้นลงเหมือนกัน');
      } else if (s === 'wrapB') {
        task.set(flossDiagram(1), 'ขั้นที่ 2: สลับไปโอบฟันซี่ขวา', 'ลากนิ้วไปทางขวา ให้ไหมโอบฟันซี่ขวาเป็นตัว C');
        say('สลับไปโอบฟันซี่ขวาในซอกเดียวกัน');
      } else if (s === 'out') {
        task.set(flossDiagram(0), 'ขั้นที่ 4: เลื่อยไหมออกเบาๆ', 'ลากนิ้วไปมาซ้าย-ขวา ไหมจะค่อยๆ ขึ้นมาจากซอกฟัน');
        say('เลื่อยเบาๆ ดึงไหมออกมานะ');
      } else if (s === 'wipe') {
        task.set(flossDiagram(3), 'ขั้นที่ 4: เช็ดคราบที่ติดเส้นไหม', 'เช็ดด้วยกระดาษทิชชู หรือล้างน้ำสะอาด ก่อนไปซอกถัดไป');
        act.innerHTML = '<span>เช็ดไหมด้วยทิชชู</span>'; act.className = 'btn mint big-act';
        say('เช็ดเส้นไหมให้สะอาดก่อนนะ');
      }
    }
    function startGap(i) {
      gi = i; flip = GAPS[i].flip;
      fy = CY - 60; fx = 500; wrapK = 0; wrapSide = 0; plaque = { A: 1, B: 1 }; food = 1; cycles = { A: 0, B: 0 }; reachedBottom = false; flossDirt = 0; tissue = 0;
      plqA = plq(-1); plqB = plq(1); mood = 'calm'; tr.reset();
      stage.setView(250, flip ? 260 : 180, 500, 360);
      setStep('saw');
    }
    function down(x, y) {
      const [sx, sy] = toScene(x, y);
      drag = { x0: sx, y0: sy, fy0: fy, hist: [[performance.now() / 1000, sx, sy]] };
      tr.reset(); tr.feed([sx, sy], [1, 0]);
    }
    function up() { drag = null; Sound.stopLoop('floss'); }
    function move(x, y) {
      if (!drag || finished) return;
      const [sx, sy] = toScene(x, y), now = performance.now() / 1000;
      drag.hist.push([now, sx, sy]); while (drag.hist.length && now - drag.hist[0][0] > 0.28) drag.hist.shift();
      if (step === 'saw' || step === 'out') {
        fx = clamp(500 + (sx - drag.x0) * 0.35, 480, 520);
        const r = tr.feed([sx, sy], [1, 0]);
        if (step === 'saw') {
          /* pressing straight down snaps the floss onto the gum */
          const [, hx, hy] = drag.hist[0];
          if (fy < CY + 4 && sy - hy > 46 && Math.abs(sx - hx) < 26) return snap();
          if (r === 1) { sawT = 0.25; fy += fy < CY - 12 ? 8 : 5; SFX.scrub(); if (fy >= CY + 6) passed(); }
        } else if (r === 1) { sawT = 0.25; fy -= 10; SFX.scrub(); if (fy <= CY - 46) { fy = CY - 60; setStep('wipe'); SFX.good(); } }
      } else if (step === 'wrapA' || step === 'wrapB') {
        const dx = sx - drag.x0, want = step === 'wrapA' ? -1 : 1;
        wrapK = clamp(dx * want / 46, 0, 1);
        wrapSide = want;
        if (dx * want >= 46) { wrapK = 1; SFX.twang(); setStep(step === 'wrapA' ? 'cleanA' : 'cleanB'); drag.y0 = sy; drag.fy0 = fy; }
        else if (dx * want < -40 && !drag.warned) { drag.warned = true; say(step === 'wrapA' ? 'ลากไปทางซ้ายนะ' : 'ลากไปทางขวานะ', 2.4); }
      } else if (step === 'cleanA' || step === 'cleanB') {
        const side = step === 'cleanA' ? 'A' : 'B';
        const yb = yBottomOf();
        fy = clamp(drag.fy0 + (sy - drag.y0), yTop, yb);
        sawT = 0.2; Loops.floss();
        if (fy >= yb - 10) { if (!reachedBottom) { reachedBottom = true; SFX.tick(); } }
        if (reachedBottom && fy <= yTop + 10) {
          reachedBottom = false; cycles[side]++; SFX.ting(); flossDirt = Math.min(1, flossDirt + 0.18);
          plaque[side] = Math.max(0, 1 - cycles[side] / 3);
          const [cx, cy] = toClientS(side === 'A' ? xA(fy + 20) : xB(fy + 20), fy + 20); FX.sparkle(cx, cy, 6, ['#ffffff', '#bff5ff', '#ffcf4a'], 140);
          if (cycles[side] >= 3) { Sound.stopLoop('floss'); SFX.level(); mood = 'happy'; if (side === 'A') { wrapK = 0; setStep('wrapB'); } else { wrapK = 0; wrapSide = 0; setStep('out'); } }
          else say(`${cycles[side]} ครั้งแล้ว`, 1.4);
        }
      }
    }
    function passed() {
      fy = CY + 6; SFX.twang();
      food = 0.5; mood = 'calm';
      const [cx, cy] = toClientS(500, CY + 30); FX.dots(cx, cy, 8, '#6cbf3c', 160, 400);
      say('ผ่านจุดสัมผัสแล้ว เก่งมาก');
      tween(0.5, k => { fy = lerp(CY + 6, yTop + 24, k); }, ease.out).then(() => { if (life.alive) setStep('wrapA'); });
      step = 'sliding';
    }
    function snap() {
      snaps++; drag = null; SFX.ouch(); mood = 'ouch'; ouchT = 1.2;
      step = 'snapped';
      tween(0.12, k => { fy = lerp(fy, PAPY + 6, k); }, ease.lin);
      say('โอ๊ย! อย่ากดไหมลงตรงๆ เหงือกจะบาด ค่อยๆ เลื่อยไปมานะ', 3.6);
      life.timeout(() => { tween(0.4, k => { fy = lerp(PAPY + 6, CY - 60, k); }, ease.inOut).then(() => { if (life.alive) { mood = 'calm'; setStep('saw'); } }); }, 900);
    }
    act.addEventListener('click', async () => {
      if (step !== 'wipe') return;
      Sound.unlock(); SFX.wipe();
      step = 'wiping'; act.disabled = true;
      await tween(0.6, k => { tissue = k; flossDirt = (1 - k) * flossDirt; }, ease.inOut);
      if (!life.alive) return;
      act.disabled = false;
      $$('i', gapsEl)[gi].classList.add('ok');
      SFX.sparkle();
      if (gi + 1 < GAPS.length) { say('ซอกนี้สะอาดแล้ว ไปซอกต่อไป'); await life.waitVoice(1100); startGap(gi + 1); }
      else finish();
    });
    function finish() {
      finished = true; lv.set(4); act.style.display = 'none'; mood = 'happy';
      say('ซอกฟันสะอาดครบทุกซอกแล้ว');
      const stars = snaps === 0 ? 3 : snaps <= 2 ? 2 : 1;
      life.afterVoice(() => finishSheet('floss36', {
        stars, pic: PIC.floss36(), title: 'ซอกฟันสะอาดแล้ว!',
        text: snaps ? `กดไหมลงตรงๆ ไป ${snaps} ครั้ง ครั้งหน้าค่อยๆ เลื่อยนะ` : 'เลื่อยเบาๆ ไม่บาดเหงือกเลย เก่งมาก',
        facts: [['1', 'เลื่อยไหมผ่านจุดที่ฟันชิดกันเบาๆ'], ['C', 'โอบเส้นไหมรอบฟัน แล้วถูขึ้น-ลง 2–3 ครั้ง'], ['1', 'ใช้ไหมขัดฟันวันละครั้ง ผู้ปกครองช่วยทำให้']]
      }), 1000);
    }

    /* ---------- drawing ---------- */
    function drawTeeth(c) {
      for (const side of [-1, 1]) {
        c.save();
        if (side > 0) { c.translate(1000, 0); c.scale(-1, 1); }
        c.translate(TXA, TYA); c.scale(SA, SA);
        c.fillStyle = '#fffdf7'; c.fill(CROWNS.m);
        c.save(); c.clip(CROWNS.m);
        const g = c.createLinearGradient(356, 0, 764, 0); g.addColorStop(0.58, 'rgba(150,185,230,0)'); g.addColorStop(1, 'rgba(140,175,225,.38)');
        c.fillStyle = g; c.fillRect(340, 170, 440, 380);
        c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(400, 300); c.quadraticCurveTo(394, 360, 406, 420); c.stroke();
        c.restore();
        c.lineWidth = 7; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(CROWNS.m);
        c.restore();
      }
      /* plaque on the two surfaces facing the gap (the right tooth is drawn mirrored) */
      for (const side of [-1, 1]) {
        const a = side < 0 ? plaque.A : plaque.B, list = side < 0 ? plqA : plqB;
        if (a <= 0.02) continue;
        c.save();
        if (side > 0) { c.translate(1000, 0); c.scale(-1, 1); }
        c.translate(TXA, TYA); c.scale(SA, SA); c.clip(CROWNS.m); c.scale(1 / SA, 1 / SA); c.translate(-TXA, -TYA);
        c.globalAlpha = a;
        for (const p0 of list) { c.fillStyle = 'rgba(238,188,58,.95)'; c.beginPath(); c.arc(xA(p0.y) - p0.d, p0.y, p0.r, 0, Math.PI * 2); c.fill(); }
        c.fillStyle = 'rgba(205,150,35,.7)';
        for (const p0 of list) { c.beginPath(); c.arc(xA(p0.y) - p0.d * 0.5, p0.y + 4, 2.5, 0, Math.PI * 2); c.fill(); }
        c.restore();
      }
    }
    function drawGum(c) {
      c.fillStyle = ouchT > 0 ? `rgb(${255},${Math.round(147 - 80 * ouchT)},${Math.round(172 - 90 * ouchT)})` : GUM;
      c.fill(gum); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(gum);
      c.save(); c.clip(gum); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(500, GUMY + 70, 360, 20, 0, 0, Math.PI * 2); c.fill(); c.restore();
    }
    function drawFood(c) {
      if (food <= 0.02) return;
      c.save(); c.globalAlpha = food;
      for (const b of bits) { c.fillStyle = b.col; c.beginPath(); c.ellipse(b.x, b.y, b.r, b.r * 0.7, b.x, 0, Math.PI * 2); c.fill(); }
      c.restore();
    }
    function flossPath(c) {
      const W0 = 6;
      c.lineCap = 'round'; c.lineJoin = 'round';
      const dirt = flossDirt;
      const col = `rgb(${Math.round(lerp(120, 200, dirt))},${Math.round(lerp(232, 170, dirt))},${Math.round(lerp(214, 90, dirt))})`;
      const stroke = p => { c.lineWidth = W0 + 5; c.strokeStyle = INK; c.stroke(p); c.lineWidth = W0; c.strokeStyle = col; c.stroke(p); };
      const p = new Path2D();
      let attach = [fx, fy];
      if (fy < CY) { p.moveTo(500 - 62, fy); p.lineTo(500 + 62, fy); attach = [fx, fy]; }
      else if (wrapSide !== 0 && wrapK > 0) {
        const side = wrapSide, xs = y => (side < 0 ? xA(y) + 3 : xB(y) - 3);
        const k = wrapK, y0 = fy - 34 * k, y1 = fy + 30 * k;
        p.moveTo(xs(y0), y0); p.quadraticCurveTo(xs(fy) + side * 2, fy, xs(y1), y1);
        const ox = side < 0 ? xB(fy) - 3 : xA(fy) + 3;
        const p2 = new Path2D(); p2.moveTo(xs(fy), fy); p2.lineTo(ox, fy);
        stroke(p2);
        attach = [lerp(500, xs(fy) - side * 10, k), fy];
      } else { p.moveTo(xA(fy) + 2, fy); p.lineTo(xB(fy) - 2, fy); attach = [fx, fy]; }
      stroke(p);
      return attach;
    }
    function drawFlosser(c, at) {
      const [ax, ay] = at, top = ay - 150;
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      c.lineWidth = 22; c.strokeStyle = INK; c.beginPath(); c.moveTo(ax, ay + 4); c.lineTo(ax, top); c.lineTo(ax + 40, top - 30); c.lineTo(ax + 250, top - 330); c.stroke();
      c.lineWidth = 12; c.strokeStyle = '#c9a6ff'; c.stroke();
      c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.moveTo(ax + 60, top - 52); c.lineTo(ax + 200, top - 250); c.stroke();
      c.restore();
    }
    function drawFace(c, x, y, m) {
      c.save(); c.translate(x, y); const s = SA; c.scale(s, s);
      c.fillStyle = 'rgba(255,110,140,.42)'; for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * 80, 24, 18, 11, 0, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = INK; c.strokeStyle = INK; c.lineWidth = 8; c.lineCap = 'round';
      if (m === 'happy') { for (const sx of [-1, 1]) { c.beginPath(); c.arc(sx * 44, 0, 14, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } c.beginPath(); c.moveTo(-26, 24); c.quadraticCurveTo(0, 56, 26, 24); c.closePath(); c.fillStyle = '#8e2145'; c.fill(); c.stroke(); }
      else if (m === 'ouch') { for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 44 - 12, -10); c.lineTo(sx * 44 + 12, 6); c.moveTo(sx * 44 + 12, -10); c.lineTo(sx * 44 - 12, 6); c.stroke(); } c.beginPath(); c.ellipse(0, 36, 14, 18, 0, 0, Math.PI * 2); c.fillStyle = '#8e2145'; c.fill(); c.stroke(); }
      else { for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * 44, 0, 11, 14, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(sx * 44 - 4, -6, 4.5, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); c.fillStyle = INK; } c.beginPath(); c.moveTo(-18, 30); c.quadraticCurveTo(0, 44, 18, 30); c.stroke(); }
      c.restore();
    }
    function render() {
      const c = stage.begin(), vis = stage.vis;
      const g = c.createRadialGradient(500, 400, 60, 500, 400, 760); g.addColorStop(0, '#b8325a'); g.addColorStop(1, '#4a0b20');
      visRect(c, vis, g);
      c.save();
      if (flip) { c.translate(0, 800); c.scale(1, -1); }
      drawFood(c);
      drawTeeth(c);
      drawGum(c);
      let at = [fx, fy];
      if (step !== 'done') at = flossPath(c);
      /* guides: the contact point and the up-down range */
      if (step === 'saw' && fy < CY) { const k = (time * 2) % 1; c.save(); c.globalAlpha = 1 - k; c.lineWidth = 5; c.strokeStyle = '#ffcf4a'; c.beginPath(); c.arc(500, CY, 16 + k * 18, 0, Math.PI * 2); c.stroke(); c.restore(); }
      if (step === 'cleanA' || step === 'cleanB') {
        const xs = step === 'cleanA' ? xA(yTop) - 46 : xB(yTop) + 46, yb = yBottomOf();
        c.save(); c.lineWidth = 6; c.strokeStyle = 'rgba(255,255,255,.85)'; c.setLineDash([10, 9]); c.beginPath(); c.moveTo(xs, yTop); c.lineTo(xs, yb); c.stroke(); c.setLineDash([]);
        c.fillStyle = '#ffcf4a'; c.beginPath(); c.arc(xs, fy, 11, 0, Math.PI * 2); c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
        c.restore();
      }
      drawFlosser(c, at);
      if (tissue > 0) {
        const tx = 500 + 160, ty = CY - 150 + Math.sin(tissue * Math.PI) * -20;
        c.save(); c.globalAlpha = Math.min(1, tissue * 3) * (tissue > 0.85 ? (1 - tissue) / 0.15 : 1);
        c.beginPath(); c.moveTo(tx - 70, ty - 40); c.lineTo(tx + 70, ty - 50); c.lineTo(tx + 80, ty + 46); c.lineTo(tx - 76, ty + 50); c.closePath(); fillInk(c, '#ffffff', 5);
        c.fillStyle = '#8a5a2b'; c.beginPath(); c.arc(tx - 10, ty + 6, 6, 0, Math.PI * 2); c.fill(); c.fillStyle = '#6cbf3c'; c.beginPath(); c.arc(tx + 12, ty, 5, 0, Math.PI * 2); c.fill();
        c.restore();
      }
      c.restore();
      const fm = mood === 'ouch' ? 'ouch' : (plaque.A <= 0 && step !== 'saw' ? 'happy' : mood);
      const [lx, ly] = faceAt(-1), [rx, ry] = faceAt(1);
      drawFace(c, lx, flip ? 800 - ly + 10 : ly, plaque.A <= 0 ? 'happy' : fm === 'ouch' ? 'ouch' : 'calm');
      drawFace(c, rx, flip ? 800 - ry + 10 : ry, plaque.B <= 0 ? 'happy' : fm === 'ouch' ? 'ouch' : 'calm');
      /* a hint hand */
      if (!stage.p.down && !finished) {
        const k = (time * 1.2) % 1;
        if (step === 'saw' || step === 'out') drawHand(c, 440 + Math.abs(k * 2 - 1) * 120, flip ? 800 - (CY - 110) : CY - 110, 0.3, 0.9);
        else if (step === 'wrapA' || step === 'wrapB') { const d = step === 'wrapA' ? -1 : 1; drawHand(c, 500 + d * 70 * k, flip ? 800 - (CY - 80) : CY - 80, 0.3, 0.9); }
        else if (step === 'cleanA' || step === 'cleanB') { const yy = lerp(yTop, yBottomOf(), Math.abs(k * 2 - 1)); drawHand(c, 500 + (step === 'cleanA' ? -90 : 90), flip ? 800 - yy : yy, 0.3, 0.9); }
      }
    }
    this._u = dt => {
      if (ouchT > 0) ouchT = Math.max(0, ouchT - dt);
      if (sawT > 0) { sawT -= dt; if (step === 'saw' || step === 'out') Loops.floss(); } else if (step !== 'cleanA' && step !== 'cleanB') Sound.stopLoop('floss');
      render();
    };
    this._jump = i => startGap(i);
    this.debug = () => ({ gi, step, fy, CY, yTop, yb: yBottomOf(), cycles: { ...cycles }, snaps, finished, flip, center: stage.toClient(500, flip ? 800 - CY : CY), scale: stage.s });
    startGap(0);
    render();
  },
  update(dt) { if (this._u) this._u(dt); },
  exit() { this._u = null; }
};
