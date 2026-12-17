/* ================= 3–6: ไหมขัดฟัน (4 ขั้นตามเอกสาร v3)
   1 เลื่อยผ่านจุดสัมผัสเบาๆ (กดลงตรงๆ จะบาดเหงือก) 2 โอบตัว C 3 ขึ้น-ลง 2–3 ครั้งทีละซี่ 4 เลื่อยออก (one gap; no wiping step) ================= */
/* the real floss pick shown on the cover (photo supplied by the project owner) */
GAME_INFO.floss36.photo = { src: '__IMG:floss-pick.png__', cap: 'ไหมขัดฟันแบบมีด้ามจับ (ของจริง)', note: 'ผู้ปกครองช่วยใช้ให้ลูกได้นะ' };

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
    const GAPS = [{ flip: false, name: 'ซอกฟันกรามล่าง ซ้าย' }];   /* one gap only */
    GAPS.forEach(() => gapsEl.append(h('i')));
    const card = h('div', { class: 'scene-card stage-card' });
    const bubble = makeBubble(card);
    const task = taskBox();
    const hint = h('p', { class: 'hint' });
    root.append(...(GAPS.length > 1 ? [gapsEl] : []), lv.el, card, task.el, hint);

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
    /* the camera sits further back, like the picture on a floss pack: a row of teeth, the gum,
       and the whole floss pick going down into the gap. TW is the width of one tooth. */
    let bx0 = 1e9, by0 = 1e9;
    for (let yc = 120; yc <= 560; yc += 4) for (let xc = 200; xc <= 800; xc += 2) if (HIT.isPointInPath(CROWNS.m, xc, yc)) { if (xc < bx0) bx0 = xc; if (yc < by0) by0 = yc; break; }
    const TW = 500 - (TXA + bx0 * SA), CROWN_TOP = TYA + by0 * SA;
    const VIEW = { x: 500 - TW * 1.2, y: CROWN_TOP - 135, w: TW * 2.4 };
    VIEW.h = GUMY + 95 - VIEW.y;
    const Z = VIEW.w / 500;                            /* finger moves are scaled by this, so the moves feel as before */
    const GD = 500 - (TXA + 560 * SA);
    const gum = new Path2D();
    gum.moveTo(-600, GUMY + 10);
    for (const cx of [500 - TW, 500, 500 + TW]) {
      gum.lineTo(cx - TW / 2, GUMY + 10);
      gum.quadraticCurveTo(cx - GD, GUMY + 26, cx - 48, PAPY + 46); gum.quadraticCurveTo(cx - 14, PAPY + 4, cx, PAPY);
      gum.quadraticCurveTo(cx + 14, PAPY + 4, cx + 48, PAPY + 46); gum.quadraticCurveTo(cx + GD, GUMY + 26, cx + TW / 2, GUMY + 10);
    }
    gum.lineTo(1600, GUMY + 10); gum.lineTo(1600, 1400); gum.lineTo(-600, 1400); gum.closePath();
    const faceAt = side => { const x = TXA + 560 * SA, y = TYA + 440 * SA; return side < 0 ? [x, y] : [1000 - x, y]; };

    const stage = new Stage(card, { vx: 190, vy: 150, vw: 620, vh: 500, tipUp: 0, tipLeft: 0, down: (x, y) => down(x, y), move: (x, y) => move(x, y), up: () => up() });
    life.onKill(() => { stage.destroy(); Sound.stopLoops(); });

    let gi = 0, flip = false, step = 'saw', fy = CY - 60, fx = 500, wrapK = 0, wrapSide = 0, snaps = 0, ouchT = 0, mood = 'calm';
    let plaque = { A: 1, B: 1 }, food = 1, cycles = { A: 0, B: 0 }, reachedBottom = false, flossDirt = 0, sawT = 0, finished = false;
    let drag = null;
    const tr = strokeTracker();
    /* spoken lines wait their turn so no sentence is cut off; a line marked 'skip' (the stroke count) is left out if something is still being said */
    let sayChain = Promise.resolve(), saysWaiting = 0;
    const say = (t, sec = 3.2, skip = false) => {
      if (skip && (saysWaiting || Voice.busy())) return;
      saysWaiting++;
      sayChain = sayChain.then(async () => {
        await life.waitVoice(0);
        saysWaiting--;
        if (!life.alive) return;
        bubble.set(t, true); life.timeout(() => { if (bubble.el.textContent === t) bubble.hide(); }, sec * 1000);
      });
    };
    const voiceQuiet = async ms => { await life.waitVoice(ms); while (life.alive && (saysWaiting || Voice.busy())) await life.waitVoice(150); };
    const toScene = (x, y) => [x, flip ? 800 - y : y];
    const toClientS = (x, y) => stage.toClient(x, flip ? 800 - y : y);
    const bits = Array.from({ length: 7 }, (_, i) => ({ x: 500 + rand(-10, 10), y: CY + 18 + i * 7 + rand(-3, 3), r: rand(3.5, 7), col: pick(['#6cbf3c', '#8a5a2b', '#a8732f', '#6cbf3c']) }));
    const plq = side => Array.from({ length: 9 }, (_, i) => { const y = yTop + 4 + (i / 8) * (GUMY - yTop + 10); return { y, d: rand(4, 15), r: rand(6, 11) }; });
    let plqA = plq(-1), plqB = plq(1);

    function setStep(s) {
      step = s;
      const idx = { saw: 0, wrapA: 1, cleanA: 2, wrapB: 1, cleanB: 2, out: 3, done: 4 }[s];
      lv.set(idx);
      const G = GAPS[gi];
      if (s === 'saw') {
        task.set(flossDiagram(0), 'ขั้นที่ 1: เลื่อยผ่านจุดสัมผัสเบาๆ', 'ลากนิ้วไปมาซ้าย-ขวา จนไหมหล่นลงไปในซอกเอง ห้ามกดลงตรงๆ เพราะจะโดนเหงือกระหว่างฟัน');
        hint.textContent = G.name;
        say(gi === 0 ? 'เลื่อยไปมาเบาๆ จนไหมหล่นลงไปในซอกนะ' : 'ซอกต่อไป เลื่อยเบาๆ เหมือนเดิม');
      } else if (s === 'wrapA') {
        task.set(flossDiagram(1), 'ขั้นที่ 2: โอบเส้นไหมเป็นรูปตัว C', 'ภาพนี้มองจากด้านบน ลากนิ้วไปทางซ้าย ให้ไหมโอบฟันซี่ซ้ายเป็นรูปตัว C ตามเส้นประ');
        say('ดึงด้ามไหมเอียงไปทางฟันซี่ซ้าย ให้โอบเป็นตัว C');
      } else if (s === 'cleanA' || s === 'cleanB') {
        const left = s === 'cleanA';
        task.set(flossDiagram(2), `ขั้นที่ 3: ถูขึ้น-ลงตามผิวฟันซี่${left ? 'ซ้าย' : 'ขวา'}`, 'ลากนิ้วลงไปใต้ขอบเหงือกเล็กน้อย แล้วขึ้นมาถึงจุดที่ฟันชิดกัน 2–3 ครั้ง');
        say(left ? 'ถูขึ้นลงเบาๆ สามครั้งนะ' : 'ฟันซี่ขวาก็ถูขึ้นลงเหมือนกัน');
      } else if (s === 'wrapB') {
        task.set(flossDiagram(1), 'ขั้นที่ 2: สลับไปโอบฟันซี่ขวา', 'ภาพนี้มองจากด้านบน ลากนิ้วไปทางขวา ให้ไหมโอบฟันซี่ขวาเป็นรูปตัว C ตามเส้นประ');
        say('ไม่ต้องเอาไหมออก สลับไปโอบฟันอีกซี่ได้เลย');
      } else if (s === 'out') {
        task.set(flossDiagram(0), 'ขั้นที่ 4: เลื่อยไหมออกเบาๆ', 'ลากนิ้วไปมาซ้าย-ขวา ไหมจะค่อยๆ ขึ้นมาจากซอกฟัน');
        say('เลื่อยเบาๆ ดึงไหมออกมานะ');
      }
    }
    /* finish the sentence first: hold the game (the finger has to lift and press again) until the voice stops */
    async function nextStep(s) {
      step = 'wait'; drag = null; Sound.stopLoop('floss');
      await voiceQuiet(500);
      if (life.alive && !finished) setStep(s);
    }
    function startGap(i) {
      gi = i; flip = GAPS[i].flip;
      fy = CY - 60; fx = 500; wrapK = 0; wrapSide = 0; plaque = { A: 1, B: 1 }; food = 1; cycles = { A: 0, B: 0 }; reachedBottom = false; flossDirt = 0;
      plqA = plq(-1); plqB = plq(1); mood = 'calm'; tr.reset();
      stage.setView(VIEW.x, flip ? 800 - VIEW.y - VIEW.h : VIEW.y, VIEW.w, VIEW.h);
      setStep('saw');
    }
    function down(x, y) {
      const [sx, sy] = toScene(x, y);
      drag = { x0: sx, y0: sy, rx0: sx, ry0: sy, fy0: fy, hist: [[performance.now() / 1000, sx, sy]] };
      tr.reset(); tr.feed([sx, sy], [1, 0]);
    }
    function up() { drag = null; Sound.stopLoop('floss'); }
    function move(x, y) {
      if (!drag || finished) return;
      let [sx, sy] = toScene(x, y);
      sx = drag.rx0 + (sx - drag.rx0) / Z; sy = drag.ry0 + (sy - drag.ry0) / Z;
      const now = performance.now() / 1000;
      drag.hist.push([now, sx, sy]); while (drag.hist.length && now - drag.hist[0][0] > 0.28) drag.hist.shift();
      if (step === 'saw' || step === 'out') {
        fx = clamp(500 + (sx - drag.x0) * 0.35, 480, 520);
        const r = tr.feed([sx, sy], [1, 0]);
        if (step === 'saw') {
          /* pressing straight down snaps the floss onto the gum */
          const [, hx, hy] = drag.hist[0];
          if (fy < CY + 4 && sy - hy > 46 && Math.abs(sx - hx) < 26) return snap();
          if (r === 1) { sawT = 0.25; fy += fy < CY - 12 ? 8 : 5; SFX.scrub(); if (fy >= CY + 6) passed(); }
        } else if (r === 1) { sawT = 0.25; fy -= 10; SFX.scrub(); if (fy <= CY - 46) { fy = CY - 60; gapDone(); } }
      } else if (step === 'wrapA' || step === 'wrapB') {
        const dx = sx - drag.x0, want = step === 'wrapA' ? -1 : 1;
        wrapK = clamp(dx * want / 46, 0, 1);
        wrapSide = want;
        if (dx * want >= 46) { wrapK = 1; SFX.twang(); nextStep(step === 'wrapA' ? 'cleanA' : 'cleanB'); return; }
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
          if (cycles[side] >= 3) { Sound.stopLoop('floss'); SFX.level(); mood = 'happy'; if (side === 'A') { wrapK = 0; nextStep('wrapB'); } else { wrapK = 0; wrapSide = 0; nextStep('out'); } return; }
          else say(`${cycles[side]} ครั้งแล้ว`, 1.4, true);
        }
      }
    }
    function passed() {
      fy = CY + 6; SFX.twang();
      food = 0.5; mood = 'calm';
      const [cx, cy] = toClientS(500, CY + 30); FX.dots(cx, cy, 8, '#6cbf3c', 160, 400);
      say('ไหมหล่นลงไปแล้ว เก่งมาก');
      { const [tx, ty] = toClientS(500, CY - 30); FX.text(tx, ty, 'ลงแล้ว!', '#ffffff', 26); }
      tween(0.5, k => { fy = lerp(CY + 6, yTop + 24, k); }, ease.out).then(() => { if (life.alive) nextStep('wrapA'); });
      step = 'sliding';
    }
    function snap() {
      snaps++; drag = null; SFX.ouch(); mood = 'ouch'; ouchT = 1.2;
      step = 'snapped';
      tween(0.12, k => { fy = lerp(fy, PAPY + 6, k); }, ease.lin);
      say('โอ๊ย! อย่ากดไหมลงตรงๆ เหงือกจะบาด ค่อยๆ เลื่อยไปมานะ', 3.6);
      life.timeout(() => { tween(0.4, k => { fy = lerp(PAPY + 6, CY - 60, k); }, ease.inOut).then(() => { if (life.alive) { mood = 'calm'; nextStep('saw'); } }); }, 900);
    }
    /* the floss is out: this gap is done, straight on to the next one */
    async function gapDone() {
      step = 'between'; Sound.stopLoop('floss'); SFX.good(); SFX.sparkle();
      $$('i', gapsEl)[gi].classList.add('ok');
      if (gi + 1 < GAPS.length) { say('ซอกนี้สะอาดแล้ว ไปซอกต่อไป'); await voiceQuiet(1100); if (life.alive) startGap(gi + 1); }
      else finish();
    }
    function finish() {
      finished = true; lv.set(4); mood = 'happy';
      say(GAPS.length > 1 ? 'ซอกฟันสะอาดครบทุกซอกแล้ว' : 'ซอกฟันสะอาดแล้ว เก่งมาก');
      const stars = snaps === 0 ? 3 : snaps <= 2 ? 2 : 1;
      life.afterVoice(() => finishSheet('floss36', {
        stars, pic: PIC.floss36(), title: 'ซอกฟันสะอาดแล้ว!',
        text: snaps ? `กดไหมลงตรงๆ ไป ${snaps} ครั้ง ครั้งหน้าค่อยๆ เลื่อยนะ` : 'เลื่อยเบาๆ ไม่บาดเหงือกเลย เก่งมาก',
        facts: [['1', 'เลื่อยไหมผ่านจุดที่ฟันชิดกันเบาๆ'], ['C', 'โอบเส้นไหมรอบฟัน แล้วถูขึ้น-ลง 2–3 ครั้ง'], ['1', 'ใช้ไหมขัดฟันวันละครั้ง ผู้ปกครองช่วยทำให้']]
      }), 1000);
    }

    /* ---------- drawing ---------- */
    function drawTeeth(c) {
      for (const [side, dx] of [[-1, -TW], [1, TW], [-1, 0], [1, 0]]) {   /* neighbours first, then the two teeth by the gap */
        c.save();
        c.translate(dx, 0);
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
      let attach = [fx, fy];
      if (fy >= CY && wrapSide !== 0 && wrapK > 0) {
        /* hugging one tooth like a C: the floss follows the side of that tooth */
        const side = wrapSide, xs = y => (side < 0 ? xA(y) + 3 : xB(y) - 3);
        const k = wrapK, y0 = fy - 34 * k, y1 = fy + 30 * k;
        const p = new Path2D(); p.moveTo(xs(y0), y0); p.quadraticCurveTo(xs(fy) + side * 2, fy, xs(y1), y1);
        stroke(p);
        attach = [lerp(500, xs(fy) - side * 10, k), fy];
      }
      /* the strand between the two prongs, seen from the side: a short piece at the tip */
      const st = new Path2D(); st.moveTo(attach[0], attach[1]); st.lineTo(attach[0] + BACK[0], attach[1] + BACK[1]);
      c.lineWidth = 15; c.strokeStyle = INK; c.stroke(st); c.lineWidth = 9; c.strokeStyle = col; c.stroke(st);
      return attach;
    }
    const BACK = [-44, -62];                             /* where the far prong sits, seen from the side */
    function pickPath(ax, ay) {
      const L = 118, top = ay - L, p = new Path2D();
      p.moveTo(ax, ay + 2); p.lineTo(ax, top + 26);
      p.quadraticCurveTo(ax, top - 22, ax + 46, top - 26);   /* the arch of the pick */
      p.lineTo(ax + 120, top - 30);
      p.lineTo(ax + 430, top - 190);                          /* the handle */
      return p;
    }
    /* the far prong, behind the teeth */
    function drawBackProng(c, at) {
      const [ax, ay] = at, p = pickPath(ax + BACK[0], ay + BACK[1]);
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      c.lineWidth = 21; c.strokeStyle = INK; c.stroke(p); c.lineWidth = 12; c.strokeStyle = '#a88ae0'; c.stroke(p);
      c.restore();
    }
    function drawFlosser(c, at) {
      const [ax, ay] = at, p = pickPath(ax, ay);
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      c.lineWidth = 23; c.strokeStyle = INK; c.stroke(p);
      c.lineWidth = 14; c.strokeStyle = '#c9a6ff'; c.stroke(p);
      /* the wide grip of the handle */
      const g = new Path2D(); g.moveTo(ax + 200, ay - 118 - 73); g.lineTo(ax + 430, ay - 118 - 190);
      c.lineWidth = 36; c.strokeStyle = INK; c.stroke(g); c.lineWidth = 27; c.strokeStyle = '#c9a6ff'; c.stroke(g);
      c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.moveTo(ax + 225, ay - 118 - 92); c.lineTo(ax + 400, ay - 118 - 182); c.stroke();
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
    /* ---- step 2 seen from above: the floss bends into a C around one tooth ---- */
    function roundRect(c, x, y, w, hh, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + hh, r); c.arcTo(x + w, y + hh, x, y + hh, r); c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function drawTopView(c, vis) {
      const vy = flip ? 800 - VIEW.y - VIEW.h : VIEW.y, cy = vy + VIEW.h * 0.55;
      const R = Math.min(TW * 0.36, VIEW.h * 0.2), side = wrapSide || (step === 'wrapB' ? 1 : -1), k = wrapK;
      /* gum around the teeth */
      c.fillStyle = GUM; roundRect(c, 500 - R * 3.4, cy - R * 1.45, R * 6.8, R * 2.9, R * 0.9); c.fill();
      c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
      /* two molars from above, touching at x = 500 */
      for (const sd of [-1, 1]) {
        const tx = 500 + sd * (R + 1), a = sd < 0 ? plaque.A : plaque.B;
        c.save(); c.translate(tx, cy);
        roundRect(c, -R, -R, R * 2, R * 2, R * 0.85); c.fillStyle = '#fffdf7'; c.fill();
        c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
        c.strokeStyle = 'rgba(150,170,210,.75)'; c.lineWidth = 4; c.lineCap = 'round';      /* grooves on the biting surface */
        c.beginPath(); c.moveTo(-R * 0.45, 0); c.lineTo(R * 0.45, 0); c.moveTo(0, -R * 0.4); c.lineTo(0, R * 0.4); c.stroke();
        if (a > 0.02) {                                                                       /* plaque on the side facing the gap */
          c.globalAlpha = a; c.fillStyle = 'rgba(238,188,58,.95)';
          for (let i = 0; i < 5; i++) { const an = (i - 2) * 0.42; c.beginPath(); c.arc(-sd * Math.cos(an) * (R - 11), Math.sin(an) * (R - 11), 7, 0, Math.PI * 2); c.fill(); }
          c.globalAlpha = 1;
        }
        c.restore();
      }
      /* the floss runs from the cheek side to the tongue side through the gap; with k it wraps the chosen tooth */
      const yT = cy - R * 1.3, yB = cy + R * 1.3, tx = 500 + side * (R + 1);
      const pts = [[500, yT]];
      for (let i = 0; i <= 28; i++) {                     /* around the tooth from the cheek side to the tongue side */
        const th = lerp(-1.95, 1.95, i / 28), hx = tx - side * Math.cos(th) * (R + 6), hy = cy + Math.sin(th) * (R + 6);
        pts.push([lerp(500, hx, k), lerp(lerp(yT, yB, i / 28), hy, k)]);
      }
      pts.push([500, yB]);
      const dirt = flossDirt, col = `rgb(${Math.round(lerp(120, 200, dirt))},${Math.round(lerp(232, 170, dirt))},${Math.round(lerp(214, 90, dirt))})`;
      c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.lineWidth = 12; c.strokeStyle = INK; c.stroke(); c.lineWidth = 7; c.strokeStyle = col; c.stroke();
      /* the pick: a prong at each end of the floss, joined by the frame, handle to the right */
      const fr = new Path2D();
      fr.moveTo(500, yT); fr.lineTo(500, yT - 26); fr.quadraticCurveTo(500, yT - 46, 530, yT - 46); fr.lineTo(500 + R * 2.4, yT - 46);
      fr.quadraticCurveTo(500 + R * 2.9, yT - 46, 500 + R * 2.9, cy); fr.quadraticCurveTo(500 + R * 2.9, yB + 46, 500 + R * 2.4, yB + 46);
      fr.lineTo(530, yB + 46); fr.quadraticCurveTo(500, yB + 46, 500, yB + 26); fr.lineTo(500, yB);
      fr.moveTo(500 + R * 2.9, cy); fr.lineTo(500 + R * 2.9 + 400, cy);
      c.lineWidth = 21; c.strokeStyle = INK; c.stroke(fr); c.lineWidth = 12; c.strokeStyle = '#c9a6ff'; c.stroke(fr);
      /* where we are looking from, and which side is which */
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = `600 ${Math.round(R * 0.4)}px ${getComputedStyle(document.body).fontFamily}`;
      c.fillText('👀 มองจากด้านบน', 500, cy + R * 2.15);
      c.font = `500 ${Math.round(R * 0.3)}px ${getComputedStyle(document.body).fontFamily}`;
      c.fillStyle = 'rgba(255,255,255,.85)'; c.fillText('ฝั่งแก้ม', 500 - R * 2.4, yT - 10); c.fillText('ฝั่งลิ้น', 500 - R * 2.4, yB + 10);
      /* a dashed "C" showing the shape to make */
      if (k < 1) {
        c.save(); c.setLineDash([9, 9]); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.9)';
        c.beginPath(); c.arc(tx, cy, R + 16, side < 0 ? -1.9 : Math.PI - 1.9, side < 0 ? 1.9 : Math.PI + 1.9); c.stroke(); c.restore();
      }
      /* a hint hand */
      if (!stage.p.down) { const kk = (time * 1.2) % 1; drawHand(c, 500 + side * R * 1.1 * kk, cy + R * 0.2, 0.3, 0.9); }
    }
    function render() {
      const c = stage.begin(), vis = stage.vis;
      const g = c.createRadialGradient(500, 400, 60, 500, 400, 760); g.addColorStop(0, '#b8325a'); g.addColorStop(1, '#4a0b20');
      visRect(c, vis, g);
      if (step === 'wrapA' || step === 'wrapB') { drawTopView(c, vis); return; }   /* step 2 is easiest to see from above */
      c.save();
      if (flip) { c.translate(0, 800); c.scale(1, -1); }
      drawFood(c);
      if (step !== 'done') {
        /* the far prong goes behind the teeth */
        const wk = fy >= CY && wrapSide !== 0 ? wrapK : 0;
        drawBackProng(c, [wk ? lerp(500, (wrapSide < 0 ? xA(fy) + 3 : xB(fy) - 3) - wrapSide * 10, wk) : fx, fy]);
      }
      drawTeeth(c);
      drawGum(c);
      let at = [fx, fy];
      if (step !== 'done') at = flossPath(c);
      /* guides: the contact point and the up-down range */
      if (step === 'saw' && fy < CY) {
        /* the gum between the teeth: the floss must not be pushed down onto it */
        const fs = 20 / stage.s, lx = 500 + 70, ly = GUMY + 62;
        c.save(); c.lineWidth = 4; c.strokeStyle = '#fff'; c.setLineDash([7, 6]);
        c.beginPath(); c.moveTo(lx - 26, ly - 12); c.lineTo(506, PAPY + 10); c.stroke(); c.setLineDash([]);
        c.font = `600 ${fs}px ${getComputedStyle(document.body).fontFamily}`; c.textBaseline = 'middle';
        const tw1 = c.measureText('เหงือกระหว่างฟัน').width, tw2 = c.measureText('ระวังอย่ากดโดน').width, bw = Math.max(tw1, tw2) + fs;
        if (flip) { c.translate(0, 2 * ly); c.scale(1, -1); }
        c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 3; roundRect(c, lx - 26, ly - fs * 1.25, bw, fs * 2.5, fs * 0.5); c.fill(); c.stroke();
        c.fillStyle = INK; c.fillText('เหงือกระหว่างฟัน', lx - 26 + fs / 2, ly - fs * 0.55);
        c.fillStyle = '#e0325f'; c.fillText('ระวังอย่ากดโดน', lx - 26 + fs / 2, ly + fs * 0.6);
        c.restore();
      }
      if (step === 'saw' && fy < CY) { const k = (time * 2) % 1; c.save(); c.globalAlpha = 1 - k; c.lineWidth = 5; c.strokeStyle = '#ffcf4a'; c.beginPath(); c.arc(500, CY, 16 + k * 18, 0, Math.PI * 2); c.stroke(); c.restore(); }
      if (step === 'cleanA' || step === 'cleanB') {
        const xs = step === 'cleanA' ? xA(yTop) - 46 : xB(yTop) + 46, yb = yBottomOf();
        c.save(); c.lineWidth = 6; c.strokeStyle = 'rgba(255,255,255,.85)'; c.setLineDash([10, 9]); c.beginPath(); c.moveTo(xs, yTop); c.lineTo(xs, yb); c.stroke(); c.setLineDash([]);
        c.fillStyle = '#ffcf4a'; c.beginPath(); c.arc(xs, fy, 11, 0, Math.PI * 2); c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
        c.restore();
      }
      drawFlosser(c, at);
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

/* ---- voice clips: generated by tools/make_voice.py (เปรมวดี). Do not edit by hand. ---- */
Voice.addClips({
  "เลื่อยไปมาเบาๆ จนไหมหล่นลงไปในซอกนะ": "__MP3:tts/d0f4c334b8aa.mp3__",
  "ซอกต่อไป เลื่อยเบาๆ เหมือนเดิม": "__MP3:tts/f3e4a78b7ea9.mp3__",
  "ดึงด้ามไหมเอียงไปทางฟันซี่ซ้าย ให้โอบเป็นตัว C": "__MP3:tts/a51b0ef96779.mp3__",
  "ถูขึ้นลงเบาๆ สามครั้งนะ": "__MP3:tts/3cce75517a6e.mp3__",
  "ฟันซี่ขวาก็ถูขึ้นลงเหมือนกัน": "__MP3:tts/5d9b24e9424c.mp3__",
  "ไม่ต้องเอาไหมออก สลับไปโอบฟันอีกซี่ได้เลย": "__MP3:tts/03dea1f70e6e.mp3__",
  "เลื่อยเบาๆ ดึงไหมออกมานะ": "__MP3:tts/6a635c8c69de.mp3__",
  "ลากไปทางซ้ายนะ": "__MP3:tts/d941e3dc8a20.mp3__",
  "ลากไปทางขวานะ": "__MP3:tts/bdc88fbf2a4a.mp3__",
  "ไหมหล่นลงไปแล้ว เก่งมาก": "__MP3:tts/f793665706b9.mp3__",
  "โอ๊ย! อย่ากดไหมลงตรงๆ เหงือกจะบาด ค่อยๆ เลื่อยไปมานะ": "__MP3:tts/1a28cae4e633.mp3__",
  "ซอกนี้สะอาดแล้ว ไปซอกต่อไป": "__MP3:tts/94b2a4310963.mp3__",
  "ซอกฟันสะอาดครบทุกซอกแล้ว": "__MP3:tts/df2ea0c37b29.mp3__",
  "ซอกฟันสะอาดแล้ว เก่งมาก": "__MP3:tts/3bb703ea8d46.mp3__",
  "1 ครั้งแล้ว": "__MP3:tts/ca99dcf50c5f.mp3__",
  "2 ครั้งแล้ว": "__MP3:tts/27f66f93e2a6.mp3__"
});
/* ---- end of generated voice clips ---- */
