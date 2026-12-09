/* ================= 3–6: แปรงฟัน 5 ด่าน
   ยาสีฟันเท่าความกว้างแปรง › ด้านนอก (ถูสั้นๆ 10 ครั้ง แล้วปัด: ฟันบนปัดลง ฟันล่างปัดขึ้น) › ด้านใน › ด้านบดเคี้ยวฟันกราม › แปรงลิ้น
   ครบ 2 นาที (ถ้ายังไม่ครบ มีรอบไล่แบคทีเรีย) › คายฟองแล้วบ้วนน้ำออก ================= */
const avgOf = (arr, f) => arr.reduce((a, x) => a + f(x), 0) / Math.max(1, arr.length);

views.brush36 = {
  title: 'แปรงฟัน 5 ด่าน', group: '36', child: true, music: 'brush',
  enter(root) {
    root.className = 'scene-view';
    const life = L;
    const LEVELS = ['ยาสีฟัน', 'ด้านนอก', 'ด้านใน', 'บดเคี้ยว', 'ลิ้น'];
    const lv = makeLevels(5, LEVELS);
    const card = h('div', { class: 'scene-card stage-card' });
    const P = makePatient([4, 5, 6]);
    const badge = patientBadge(P, 'happy'); card.append(badge.el);
    const bubble = makeBubble(card);
    const task = taskBox(), clock = clockBar(120);
    const act = h('button', { class: 'btn big-act', type: 'button' });
    const hint = h('p', { class: 'hint' });
    root.append(lv.el, card, task.el, clock.el, act, hint);

    const M = buildMouth();
    const SECS = [
      { name: 'ฟันบนซ้าย', upper: true, f: T => T.arch === 'U' && T.side === -1 && T.idx >= 2 },
      { name: 'ฟันหน้าบน', upper: true, f: T => T.arch === 'U' && T.idx <= 1 },
      { name: 'ฟันบนขวา', upper: true, f: T => T.arch === 'U' && T.side === 1 && T.idx >= 2 },
      { name: 'ฟันล่างซ้าย', upper: false, f: T => T.arch === 'L' && T.side === -1 && T.idx >= 2 },
      { name: 'ฟันหน้าล่าง', upper: false, f: T => T.arch === 'L' && T.idx <= 1 },
      { name: 'ฟันล่างขวา', upper: false, f: T => T.arch === 'L' && T.side === 1 && T.idx >= 2 }
    ];
    SECS.forEach((S, i) => { S.i = i; S.teeth = M.teeth.filter(S.f); S.cx = avgOf(S.teeth, T => T.cx); S.cy = avgOf(S.teeth, T => T.cy); });
    const secOf = new Map(); SECS.forEach(S => S.teeth.forEach(T => secOf.set(T.id, S)));
    const plq = { 2: M.teeth.map(makePlaque), 3: M.teeth.map(makePlaque) };
    const mkState = () => SECS.map(() => ({ strokes: 0, done: false, anim: 0 }));
    const ss = { 2: mkState(), 3: mkState() };
    /* chewing surfaces: lower arch first, then upper */
    const ARCH = { L: buildArch({ cx: 500, cy: 200, a: 300, b: 300, upper: false }), U: buildArch({ cx: 500, cy: 520, a: 300, b: 300, upper: true }) };
    const AG = [];
    for (const key of ['L', 'U']) for (const side of [-1, 1]) {
      const teeth = ARCH[key].teeth.filter(T => T.molar && T.side === side);
      const ang = teeth[0].ang;
      AG.push({ key, side, teeth, cx: avgOf(teeth, T => T.x), cy: avgOf(teeth, T => T.y), ax: [Math.cos(ang), Math.sin(ang)], strokes: 0, done: false,
        bits: teeth.map(() => Array.from({ length: 5 }, () => ({ u: rand(-0.32, 0.32), v: rand(-0.3, 0.3), r: rand(6, 11), col: pick(['#8a5a2b', '#6cbf3c', 'rgba(238,188,58,.95)', '#c9472f']) }))) });
    }
    const NEED = 10;
    let level = -1, view = 'outer', sub = '', archKey = 'L', total = 0, foam = [], germs = [], idle = 0, mood = 'calm', bubbleT = 0, hintT = 0, wrongSweeps = 0, longT = 0;
    let tongue = 0, bonus = false, spitStep = 0, finished = false, lastTip = null, moveT = 0, overTarget = false;
    const trX = strokeTracker(), trY = strokeTracker();
    let hist = [];
    const say = (t, sec = 3.4) => { bubble.set(t, true); bubbleT = sec; };
    const paste = new PasteStep('width', () => { if (life.alive) startLevel(1); }, t => say(t));

    const stage = new Stage(card, {
      vx: 40, vy: 30, vw: 1100, vh: 720,
      down: () => { if (level === 0) { paste.press(); act.classList.add('held'); } idle = 0; hist = []; trX.reset(); trY.reset(); lastTip = stage.tip(); hist.push([performance.now() / 1000, lastTip[0], lastTip[1]]); },
      move: () => { if (stage.p.down) onMove(stage.tip()); },
      up: () => { if (level === 0) { paste.release(); act.classList.remove('held'); } lastTip = null; hist = []; Sound.stopLoop('brush'); }
    });
    /* input is handled per pointer event, so quick flicks are never missed */
    function onMove(tip) {
      if (!(level > 0)) return;
      if (lastTip) { const d = dist(tip[0], tip[1], lastTip[0], lastTip[1]); if (d > 0.8) { moveT = 0.16; idle = 0; if (Math.random() < 0.45 && level !== 4) foamAdd(foam, M.opening, tip[0], tip[1], 1); } }
      lastTip = tip;
      const now = performance.now() / 1000;
      hist.push([now, tip[0], tip[1]]); while (hist.length && now - hist[0][0] > 0.45) hist.shift();
      if (level === 2 || level === 3) overTarget = outerInner(tip);
      else if (level === 4) overTarget = chewing(tip);
      else if (level === 5) overTarget = tongueOrBonus(tip, 0);
    }
    life.onKill(() => { stage.destroy(); Sound.stopLoops(); });
    const VIEW_MOUTH = [40, 30, 1100, 720], VIEW_ARCH = [90, 130, 820, 460];

    const actDown = e => { if (level !== 0) return; e.preventDefault(); Sound.unlock(); paste.press(); act.classList.add('held'); try { act.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ } };
    const actUp = () => { if (level !== 0) return; paste.release(); act.classList.remove('held'); };
    life.on(act, 'pointerdown', actDown); life.on(act, 'pointerup', actUp); life.on(act, 'pointercancel', actUp); life.on(act, 'lostpointercapture', actUp);
    life.on(act, 'keydown', e => { if (level === 0 && (e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); paste.press(); } });
    life.on(act, 'keyup', e => { if (level === 0 && (e.key === ' ' || e.key === 'Enter')) actUp(); });
    life.on(act, 'click', () => { if (level === 5 && sub === 'spit') doSpit(); });

    function setTask() {
      if (level === 2 || level === 3) {
        const left = ss[level].filter(s => !s.done).length;
        task.set(sideDiagram(level === 2 ? 'out' : 'in'), `ด่าน ${level}: ${level === 2 ? 'ด้านนอก (ฝั่งแก้ม)' : 'ด้านใน (ฝั่งลิ้น)'}`, `ถูสั้นๆ ซ้าย-ขวา 10 ครั้ง แล้วปัด ฟันบนปัดลง ฟันล่างปัดขึ้น (เหลือ ${left} ส่วน)`);
      }
    }
    function startLevel(n) {
      level = n; lv.set(n); idle = 0; hist = []; trX.reset(); trY.reset();
      view = n === 2 ? 'inner' : n === 3 ? 'arch' : 'outer';
      badge.el.style.display = n === 0 ? 'none' : '';   /* the paste close-up is not the patient's face */
      if (n === 0) {
        task.set(brushIcon('width'), 'ยาสีฟันผสมฟลูออไรด์ 1,000–1,500 ppm', '3–6 ขวบ บีบเท่ากับความกว้างของแปรง');
        act.style.display = ''; act.innerHTML = '<span>กดค้างเพื่อบีบยาสีฟัน</span>'; act.className = 'btn big-act';
        hint.textContent = 'กดค้างแล้วปล่อยเมื่อยาสีฟันยาวพอดีกับกรอบ';
        stage.setView(...VIEW_MOUTH);
        say('บีบยาสีฟันให้เท่าความกว้างของแปรงนะ');
      } else if (n === 1 || n === 2) {
        level = n + 1;   /* internal: 2 = outer, 3 = inner */
        lv.set(n);
        stage.setView(...VIEW_MOUTH);
        act.style.display = 'none';
        hint.textContent = n === 1 ? 'ถูสั้นๆ จนครบ 10 ครั้ง แล้วลากนิ้วตามลูกศรเพื่อปัด' : 'ด้านในก็ทำเหมือนกัน ถูสั้นๆ 10 ครั้ง แล้วปัด';
        setTask();
        say(n === 1 ? 'แปรงด้านนอกก่อน ถูสั้นๆ ซ้าย ขวา สิบครั้ง' : 'ต่อไปด้านในฝั่งลิ้น ทำเหมือนเดิมนะ');
      } else if (n === 3) {
        level = 4; archKey = 'L'; lv.set(3); foam = [];
        stage.setView(...VIEW_ARCH);
        task.set(sideDiagram('top'), 'ด่าน 4: ด้านบดเคี้ยวของฟันกราม', 'ถูไปมาบนฟันกรามให้เศษอาหารหลุดออก (ฟันล่างก่อน แล้วฟันบน)');
        hint.textContent = 'ฟันกรามมีร่องลึก เศษอาหารชอบติด ต้องแปรงให้ทั่ว';
        say('ด้านบดเคี้ยวของฟันกราม ถูไปมาให้เศษอาหารหลุดนะ');
      } else if (n === 4) {
        level = 5; sub = 'tongue'; lv.set(4);
        stage.setView(...VIEW_MOUTH);
        task.set(sideDiagram('tongue'), 'ด่าน 5: แปรงลิ้น', 'ถูเบาๆ บนลิ้นให้คราบขาวหายไป');
        hint.textContent = 'แปรงลิ้นเบาๆ ช่วยลดแบคทีเรียและกลิ่นปาก';
        say('แปรงลิ้นเบาๆ ด้วยนะ');
      }
    }
    function secAt(x, y, k = 1) {
      let best = null, bd = 1e9;
      for (const S of SECS) for (const T of S.teeth) {
        const d = dist(T.cx, T.cy, x, y);
        if (d < Math.max(T.w, T.h) * 0.8 * k && d < bd) { bd = d; best = S; }
      }
      return best;
    }
    function sectionDone(S) {
      const st = ss[level][S.i];
      st.done = true;
      tween(0.4, k => { st.anim = k; }, ease.out);
      SFX.ting(); SFX.sparkle();
      S.teeth.forEach((T, i) => life.timeout(() => { const [x, y] = stage.toClient(T.cx, T.cy); FX.sparkle(x, y, 4, ['#ffffff', '#bff5ff', '#ffcf4a'], 150); }, i * 60));
      setTask();
      if (ss[level].every(s => s.done)) {
        Sound.stopLoop('brush'); SFX.level();
        say(level === 2 ? 'ด้านนอกสะอาดแล้ว เก่งมาก' : 'ด้านในสะอาดแล้ว เยี่ยมเลย');
        const nxt = level === 2 ? 2 : 3;
        level = -2;   /* pause input */
        life.afterVoice(() => startLevel(nxt), 1500);
      } else if (Math.random() < 0.5) say(pick(['สะอาดแล้ว', 'เก่งมาก ต่อไปเลย', 'ส่วนนี้สะอาดเอี่ยม']), 2.2);
    }
    function archDone(G) {
      G.done = true; SFX.ting(); SFX.sparkle();
      G.teeth.forEach((T, i) => life.timeout(() => { const [x, y] = stage.toClient(T.x, T.y); FX.sparkle(x, y, 5, ['#ffffff', '#ffcf4a'], 150); }, i * 80));
      const cur = AG.filter(g => g.key === archKey);
      if (cur.every(g => g.done)) {
        Sound.stopLoop('brush'); SFX.level();
        if (archKey === 'L') {
          say('ฟันกรามล่างสะอาดแล้ว ต่อไปฟันกรามบน');
          level = -2;
          life.afterVoice(() => { archKey = 'U'; level = 4; }, 1300);
        } else {
          say('ด้านบดเคี้ยวสะอาดแล้ว');
          level = -2;
          life.afterVoice(() => startLevel(4), 1400);
        }
      }
    }
    function startBonus() {
      bonus = true; sub = 'bonus';
      task.set(zoneIcon(5), 'แปรงต่อให้ครบ 2 นาที', 'ไล่แบคทีเรียที่ซ่อนอยู่บนฟัน จนนาฬิกาเต็ม');
      hint.textContent = 'แปรงฟันจริงก็ต้องแปรงให้ครบ 2 นาทีนะ';
      say('ยังไม่ครบ 2 นาทีเลย แปรงต่อไล่แบคทีเรียนะ');
    }
    function startSpit() {
      bonus = false; sub = 'spit'; spitStep = 0; Sound.stopLoop('brush');
      germs.forEach(g => popGerm(stage, g)); germs = [];
      SFX.level();
      task.set(zoneIcon(5), 'คายฟองแล้วบ้วนน้ำออก', 'ใช้น้ำน้อยๆ ฟลูออไรด์จะได้อยู่บนฟันนานๆ');
      act.style.display = ''; act.innerHTML = '<span>คายฟอง</span>'; act.className = 'btn mint big-act';
      hint.textContent = '';
      say('ครบ 2 นาทีแล้ว คายฟองออกนะ');
      if (foam.length < 50) foamAdd(foam, M.opening, M.cx, M.cy, 60, 260);
    }
    function doSpit() {
      if (finished) return;
      Sound.unlock();
      if (spitStep === 0) {
        spitStep = 1; SFX.spit();
        foam.splice(0).forEach(b => { const [x, y] = stage.toClient(b.x, b.y); FX.add({ type: 'bubble', x, y, vx: rand(-120, 120), vy: rand(160, 420), g: 900, life: rand(0.6, 1), size: b.r * stage.s * 1.4 }); });
        act.innerHTML = '<span>บ้วนน้ำออก</span>'; act.className = 'btn sky big-act';
        say('จิบน้ำนิดเดียว แล้วบ้วนออกนะ');
      } else {
        spitStep = 2; finished = true; act.disabled = true; SFX.splash();
        const [x, y] = stage.toClient(M.cx, M.cy + M.iry * 0.6);
        for (let i = 0; i < 18; i++) FX.add({ type: 'drop', x: x + rand(-40, 40), y, vx: rand(-160, 160), vy: rand(120, 420), g: 900, life: 0.8, size: rand(5, 9), color: 'rgba(140,210,255,.95)' });
        lv.set(5); mood = 'happy'; badge.mood('happy');
        say('ฟันสะอาดทั้งปากแล้ว');
        const stars = clamp(3 - (paste.retries ? 1 : 0) - (wrongSweeps >= 3 ? 1 : 0), 1, 3);
        life.afterVoice(() => finishSheet('brush36', {
          stars, pic: PIC.brush36(), title: 'แปรงครบ 5 ด่านแล้ว!',
          text: `ช่วยน้อง${P.name} แปรงครบทุกด้านและครบ 2 นาที`,
          facts: [['10', 'ถูสั้นๆ ซ้าย-ขวา แล้วปัดจากเหงือกไปปลายฟัน'], ['3', 'แปรงครบด้านนอก ด้านใน ด้านบดเคี้ยว และลิ้น'], ['2', 'นาที วันละ 2 ครั้ง เช้าและก่อนนอน']]
        }), 1400);
      }
    }

    /* ---------- per-frame brushing ---------- */
    this._u = dt => {
      if (bubbleT > 0 && (bubbleT -= dt) <= 0 && (level >= 1 || bubble.el.classList.contains('low'))) bubble.hide();
      if (level === 0) { paste.update(dt); return render(); }
      const Pp = stage.p;
      let brushing = false;
      if (Pp.down && level > 0) {
        if (moveT > 0) {
          moveT -= dt;
          brushing = overTarget;
          if (level === 5 && sub === 'bonus') tongueOrBonus(stage.tip(), dt);
        }
      } else idle += dt;
      if (brushing) { total += dt; mood = 'happy'; Loops.brush(); if (Math.random() < dt * 6) SFX.scrub(); }
      else { Sound.stopLoop('brush'); if (!Pp.down) mood = 'calm'; }
      if (level === 5 && sub === 'tongue' && tongue >= 8) { if (total < 120) startBonus(); else startSpit(); }
      if (level === 5 && sub === 'bonus') {
        if (total >= 120) startSpit();
        else if (germs.filter(g => g.alive).length < 2 && Math.random() < dt * 1.2) {
          const T = pick(M.teeth), [x, y] = T.L2W(0, T.h * 0.55), g = makeGerm(x, y, 20); g.hp = 0; g.born = 0; germs.push(g);
        }
      }
      for (const g of germs) g.born = Math.min(1, (g.born || 0) + dt * 3);
      germs = germs.filter(g => g.alive);
      if (longT > 0) longT -= dt;
      clock.set(total);
      render();
    };
    function outerInner(tip) {
      const S = secAt(tip[0], tip[1]);
      if (!S) { trX.reset(); return false; }
      const st = ss[level][S.i];
      if (!st.done) {
        const r = trX.feed(tip, [1, 0]);
        if (r === 1 && st.strokes < NEED) {
          st.strokes++;
          if (st.strokes === NEED) { SFX.good(); say(S.upper ? 'ครบ 10 ครั้ง ปัดลงจากเหงือกเลย' : 'ครบ 10 ครั้ง ปัดขึ้นจากเหงือกเลย', 2.6); }
        } else if (r === -1 && longT <= 0) { longT = 5; say('ถูสั้นๆ นะ ไม่ต้องลากยาว', 2.4); }
        /* the sweep: a quick vertical move from the gum toward the tip */
        if (hist.length > 2) {
          const [, x0, y0] = hist[0], dy = tip[1] - y0, dx = tip[0] - x0;
          if (Math.abs(dy) >= 55 && Math.abs(dy) > Math.abs(dx) * 1.3) {
            const S0 = secAt(x0, y0, 1.4) || secAt((x0 + tip[0]) / 2, (y0 + tip[1]) / 2, 1.4) || S;
            const st0 = ss[level][S0.i];
            hist = [];
            if (!st0.done) {
              if (st0.strokes < NEED) { if ((hintT -= 1) <= 0) { hintT = 3; say(`ถูสั้นๆ ก่อนอีก ${NEED - st0.strokes} ครั้ง`, 2); } }
              else if ((dy > 0) === S0.upper) sectionDone(S0);
              else { wrongSweeps++; SFX.wrong(); say(S0.upper ? 'ฟันบนปัดลงจากเหงือกนะ' : 'ฟันล่างปัดขึ้นจากเหงือกนะ', 2.4); }
            }
          }
        }
      }
      return true;
    }
    function chewing(tip) {
      const cur = AG.filter(g => g.key === archKey && !g.done);
      let G = null, bd = 1e9;
      for (const g of cur) { const d = dist(g.cx, g.cy, tip[0], tip[1]); if (d < 150 && d < bd) { bd = d; G = g; } }
      if (!G) { trX.reset(); return AG.some(g => g.key === archKey && dist(g.cx, g.cy, tip[0], tip[1]) < 150); }
      const r = trX.feed(tip, G.ax);
      if (r === 1) { G.strokes++; if (G.strokes >= NEED) archDone(G); }
      return true;
    }
    function tongueOrBonus(tip, dt) {
      if (sub === 'tongue') {
        if (!HIT.isPointInPath(M.tongue, tip[0], tip[1])) return false;
        const r1 = trX.feed(tip, [1, 0]), r2 = trY.feed(tip, [0, 1]);
        if (r1 === 1 || r2 === 1) { tongue++; if (tongue % 3 === 0) SFX.ting(); }
        return true;
      }
      if (sub === 'bonus') {
        let over = false;
        for (const T of M.teeth) if (dist(T.cx, T.cy, tip[0], tip[1]) < Math.max(T.w, T.h) * 0.85) { over = true; break; }
        if (dt > 0) for (const g of germs) if (g.alive && dist(g.x, g.y, tip[0], tip[1]) < 70) { g.hp += dt * 1.4; g.shake = 6; if (g.hp >= 1) popGerm(stage, g); }
        return over;
      }
      return false;
    }

    /* ---------- drawing ---------- */
    function drawCounters(c, st) {
      const fs = 20 / stage.s;
      for (const S of SECS) {
        const s0 = st[S.i];
        if (s0.done) continue;
        if (s0.strokes >= NEED) {
          /* ready: the teeth glow and a big arrow shows the sweep from the gum toward the tip */
          const kk = 0.5 + 0.5 * Math.sin(time * 5);
          c.save(); c.lineWidth = 8; c.strokeStyle = `rgba(255,207,74,${(0.45 + 0.5 * kk).toFixed(2)})`; S.teeth.forEach(T => c.stroke(T.path)); c.restore();
          const T = S.teeth[Math.floor(S.teeth.length / 2)], u = 1 / stage.s;
          const [bx, by] = T.L2W(0, 0), [ex, ey] = T.L2W(0, T.h);
          const L0 = Math.hypot(ex - bx, ey - by) || 1, ux = (ex - bx) / L0, uy = (ey - by) / L0;
          const half = 36 * u, mx = (bx + ex) / 2, my = (by + ey) / 2;
          const gx = mx - ux * half, gy = my - uy * half, tx = mx + ux * half, ty = my + uy * half;
          const k = (time * 1.3) % 1;
          c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
          c.lineWidth = 15 * u; c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(gx, gy); c.lineTo(tx, ty); c.stroke();
          c.lineWidth = 8 * u; c.strokeStyle = '#ff4f7a'; c.beginPath(); c.moveTo(gx, gy); c.lineTo(tx, ty); c.stroke();
          const hx = 15 * u, px = -uy, py = ux;
          c.fillStyle = '#ff4f7a'; c.strokeStyle = '#fff'; c.lineWidth = 4 * u;
          c.beginPath(); c.moveTo(tx + ux * hx, ty + uy * hx); c.lineTo(tx + px * hx - ux * hx * 0.3, ty + py * hx - uy * hx * 0.3); c.lineTo(tx - px * hx - ux * hx * 0.3, ty - py * hx - uy * hx * 0.3); c.closePath(); c.stroke(); c.fill();
          c.globalAlpha = 1 - k; c.fillStyle = '#ffcf4a'; c.beginPath(); c.arc(lerp(gx, tx, k), lerp(gy, ty, k), 7 * u, 0, Math.PI * 2); c.fill();
          c.restore();
        } else if (s0.strokes > 0) {
          const y = S.upper ? S.cy - 70 : S.cy + 70;
          c.save(); c.beginPath(); c.arc(S.cx, y, fs * 1.25, 0, Math.PI * 2); fillInk(c, 'rgba(255,255,255,.94)', 5);
          c.fillStyle = INK; c.font = `600 ${fs}px Mitr, 'Leelawadee UI', Tahoma, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText(`${s0.strokes}/10`, S.cx, y + 1);
          c.restore();
        }
      }
    }
    function plaqueFor(st, plqSet) {
      return T => ({ extra: c2 => {
        const S = secOf.get(T.id), s0 = st[S.i];
        if (s0.done && s0.anim >= 1) return;
        const a = s0.done ? 0.35 : 1 - 0.065 * s0.strokes;
        drawPlaque(c2, T, plqSet[T.id], a, s0.done ? s0.anim * 1.1 : 0);
      } });
    }
    function render() {
      const c = stage.begin(), vis = stage.vis;
      const tip = stage.p.down ? stage.tip() : null;
      if (view === 'outer') {
        drawKidHeadBG(c, M, P, vis, mood);
        drawMouth(c, M, P, {
          tooth: plaqueFor(ss[2], plq[2]),
          afterTongue: level === 5 && sub === 'tongue' ? c2 => {
            c2.save(); c2.clip(M.tongue); c2.globalAlpha = Math.max(0, 1 - tongue / 8);
            c2.fillStyle = 'rgba(255,247,238,.95)'; c2.beginPath(); c2.ellipse(M.cx, M.tongueTop + 60, M.irx * 0.42, 52, 0, 0, Math.PI * 2); c2.fill();
            c2.fillStyle = 'rgba(235,220,200,.85)'; for (let i = 0; i < 30; i++) { const a = i * 2.39, r = 8 + (i * 7) % 120; c2.beginPath(); c2.arc(M.cx + Math.cos(a) * r, M.tongueTop + 60 + Math.sin(a) * r * 0.35, 3, 0, Math.PI * 2); c2.fill(); }
            c2.restore();
          } : undefined,
          afterTeeth: c2 => { if (level === 2) drawCounters(c2, ss[2]); foamDraw(c2, foam); drawGerms(c2, germs, tip); }
        });
      } else if (view === 'inner') {
        drawInnerMouth(c, M, vis, {
          tooth: plaqueFor(ss[3], plq[3]),
          afterTeeth: c2 => { if (level === 3) drawCounters(c2, ss[3]); foamDraw(c2, foam); }
        });
      } else {
        const A = ARCH[archKey];
        drawArch(c, A, vis, {
          tooth: T => T.molar ? { extra: (c2, T2) => {
            const G = AG.find(g => g.key === archKey && g.teeth.includes(T2));
            const a = G.done ? 0 : 1 - G.strokes / NEED;
            if (a <= 0) return;
            const bits = G.bits[G.teeth.indexOf(T2)];
            c2.save(); c2.globalAlpha = a;
            for (const b of bits) { const [x, y] = T2.P(b.u * T2.w, b.v * T2.d); c2.fillStyle = b.col; c2.beginPath(); c2.ellipse(x, y, b.r, b.r * 0.75, b.u * 5, 0, Math.PI * 2); c2.fill(); }
            c2.restore();
          } } : { dim: true }
        });
        const fs = 20 / stage.s;
        for (const G of AG) if (G.key === archKey && !G.done) {
          const k = 0.5 + 0.5 * Math.sin(time * 4);
          c.save(); c.lineWidth = 8; c.strokeStyle = `rgba(255,207,74,${(0.35 + 0.5 * k).toFixed(2)})`; G.teeth.forEach(T => c.stroke(T.path)); c.restore();
          if (G.strokes > 0) {
            const x = G.cx + G.side * 120, y = G.cy;
            c.save(); c.beginPath(); c.arc(x, y, fs * 1.25, 0, Math.PI * 2); fillInk(c, 'rgba(255,255,255,.94)', 5);
            c.fillStyle = INK; c.font = `600 ${fs}px Mitr, 'Leelawadee UI', Tahoma, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(`${Math.min(G.strokes, 10)}/10`, x, y + 1); c.restore();
          }
        }
        drawLabel(c, archKey === 'L' ? 'ฟันล่าง (มองจากด้านบน)' : 'ฟันบน (มองจากด้านล่าง)', 500, archKey === 'L' ? 165 : 575, 18 / stage.s);
      }
      /* the toothbrush */
      if (level >= 1 || level === -2) {
        if (tip) drawToothbrush(c, tip[0] + Math.sin(time * 40) * 2, tip[1], view === 'arch' ? 0.9 : 1, BR_ANG, { paste: Math.max(0, 30 - total / 3) });
        else if (view !== 'arch') drawToothbrush(c, M.cx + M.orx - 30, M.cy + M.ory + 80 + Math.sin(time * 2) * 6, 0.9, -0.5, { paste: Math.max(0, 30 - total / 3) });
        /* a hint hand when nothing happens for a while */
        if (!tip && idle > 3 && (level === 2 || level === 3)) {
          const S = SECS.find(S0 => !ss[level][S0.i].done);
          if (S) {
            const st = ss[level][S.i];
            if (st.strokes < NEED) { const k = (time * 1.4) % 1, x = S.cx - 50 + Math.abs(k * 2 - 1) * 100; drawHand(c, x, S.cy + 14, 0.4, 0.95); }
            else { const k = (time * 0.9) % 1, y = S.upper ? S.cy - 60 + k * 120 : S.cy + 60 - k * 120; drawHand(c, S.cx + 10, y, 0.3, 0.95); }
          }
        } else if (!tip && idle > 3 && level === 4) {
          const G = AG.find(g => g.key === archKey && !g.done);
          if (G) { const k = Math.abs(((time * 1.2) % 1) * 2 - 1) - 0.5; drawHand(c, G.cx + G.ax[0] * 80 * k, G.cy + G.ax[1] * 80 * k + 10, 0.4, 0.95); }
        }
      }
      if (level === 0) paste.draw(c, vis, stage.s);
    }
    this.debug = () => ({
      level, sub, archKey, total, tongue, bonus, finished, paste: paste.state,
      secs: (level === 2 || level === 3) ? SECS.map(S => ({ ...ss[level][S.i], upper: S.upper, pts: S.teeth.map(T => stage.toClient(T.cx, T.cy)), c: stage.toClient(S.cx, S.cy) })) : [],
      groups: level === 4 ? AG.filter(g => g.key === archKey).map(g => ({ done: g.done, strokes: g.strokes, c: stage.toClient(g.cx, g.cy), ax: g.ax })) : [],
      tongueC: stage.toClient(M.cx, M.tongueTop + 60), germs: germs.map(g => stage.toClient(g.x, g.y)), scale: stage.s
    });
    startLevel(0);
    render();
  },
  update(dt) { if (this._u) this._u(dt); },
  exit() { this._u = null; }
};
