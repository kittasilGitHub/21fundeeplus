/* ================= 0–3: แปรงฟันกับปุยฝ้าย (5 ด่าน, ถูสั้นๆ ซ้าย-ขวาจนคราบหมด ไม่จับเวลา, ใช้ผ้าชุบน้ำเช็ดฟอง ไม่บ้วนน้ำ) ================= */
/* recorded narration for this game (cut from แปรงฟัน_0-3_ปี.mp4; files in src/voice/brush03).
   Each key must match the text the game says exactly; lines without a clip use the device voice. */
Voice.addClips({
  'แตะยาสีฟันนิดเดียว แค่พอเปียกนะ': '__MP3:brush03/c01.mp3__',
  'แตะพอเปียก พอดีเลย': '__MP3:brush03/c02.mp3__',
  'แปรงฟันหน้าบน ถูไปมาสั้นๆ ซ้าย ขวา': '__MP3:brush03/c03.mp3__',
  'สะอาดเอี่ยมเลย': '__MP3:brush03/c04.mp3__',
  'ต่อไปฟันหน้าล่าง ถูไปมาสั้นๆ': '__MP3:brush03/c05.mp3__',
  'แปรงตรงฟันที่มีคราบสีเหลืองนะ': '__MP3:brush03/c06.mp3__',
  'ฟันกรามข้างในสุด แปรงให้ทั่วนะ': '__MP3:brush03/c07.mp3__',
  'เย้ สะอาดแล้ว': '__MP3:brush03/c08.mp3__',
  'เก่งมาก ใช้ผ้าชุบน้ำเช็ดฟองออกนะ': '__MP3:brush03/c09.mp3__',
  'เช็ดอีกครั้งนะ': '__MP3:brush03/c10.mp3__',
  'ฟันสะอาดแล้ว ขอบคุณนะ': '__MP3:brush03/c11.mp3__'
});
/* a small wet cloth (light blue, folded, with water drops) */
function drawCloth(c, x, y, s = 1, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.beginPath(); c.moveTo(-70, -46); c.quadraticCurveTo(0, -60, 70, -46); c.quadraticCurveTo(80, 0, 70, 46); c.quadraticCurveTo(0, 58, -70, 46); c.quadraticCurveTo(-80, 0, -70, -46); c.closePath();
  fillInk(c, '#9fd8ff', 6);
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-50, -18); c.quadraticCurveTo(0, -26, 50, -18); c.moveTo(-50, 14); c.quadraticCurveTo(0, 6, 50, 14); c.stroke();
  c.fillStyle = '#5bb6f5';
  [[-30, 62, 7], [6, 72, 9], [40, 60, 6]].forEach(([dx, dy, r]) => { c.beginPath(); c.moveTo(dx, dy - r * 1.6); c.quadraticCurveTo(dx + r, dy, dx, dy + r); c.quadraticCurveTo(dx - r, dy, dx, dy - r * 1.6); c.fill(); });
  c.restore();
}
views.brush03 = {
  title: 'แปรงฟันกับปุยฝ้าย', group: '03', child: true, music: 'brush',
  enter(root) {
    root.className = 'scene-view';
    const life = L, self = this;
    const LEVELS = ['ยาสีฟัน', 'ฟันหน้าบน', 'ฟันหน้าล่าง', 'ฟันกราม', 'เช็ดฟอง'];
    const lv = makeLevels(5, LEVELS);
    const card = h('div', { class: 'scene-card stage-card' });
    const bubble = makeBubble(card);
    const task = taskBox();
    const act = h('button', { class: 'btn big-act', type: 'button' });
    const hint = h('p', { class: 'hint' });
    root.append(lv.el, card, task.el, act, hint);

    const M = buildMouth();
    const P = { lip: '#e98a76', skin: '#f0a64e' };
    const IN_ZONE = [null, T => T.arch === 'U' && T.idx <= 2, T => T.arch === 'L' && T.idx <= 2, T => T.idx >= 3];
    const ZONE_SAY = [null, 'แปรงฟันหน้าบน ถูไปมาสั้นๆ ซ้าย ขวา', 'ต่อไปฟันหน้าล่าง ถูไปมาสั้นๆ', 'ฟันกรามข้างในสุด แปรงให้ทั่วนะ'];
    const NEED = 3.2;   /* each tooth needs a little brushing; a zone is done when all its teeth are clean (no timer) */
    const plq = M.teeth.map(T => makePlaque(T));
    const clean = M.teeth.map(() => 0);
    let level = -1, zoneT = [0, 0, 0, 0], total = 0, zoneDone = false, foam = [], germs = [], lastTip = null, moving = 0, sideways = 1, idle = 0, mood = 'calm';
    let hintT = 0, sayT = 0, wipes = 0, wipeT = 0, finished = false, bubbleT = 0;
    const say = (t, sec = 3.5) => { bubble.set(t, true); bubbleT = sec; };
    const paste = new PasteStep('smear', () => { if (life.alive) startLevel(1); }, t => say(t));

    const stage = this.stage = new Stage(card, {
      vx: 40, vy: 30, vw: 1100, vh: 720,
      down: () => { if (level === 0) { paste.press(); act.classList.add('held'); } idle = 0; },
      up: () => { if (level === 0) { paste.release(); act.classList.remove('held'); } lastTip = null; Sound.stopLoop('brush'); }
    });
    life.onKill(() => { stage.destroy(); Sound.stopLoops(); });

    /* hold the action button to squeeze (level 0) / tap to wipe the foam with a wet cloth (level 4) */
    const actDown = e => { if (level !== 0) return; e.preventDefault(); Sound.unlock(); paste.press(); act.classList.add('held'); try { act.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ } };
    const actUp = () => { if (level !== 0) return; paste.release(); act.classList.remove('held'); };
    life.on(act, 'pointerdown', actDown); life.on(act, 'pointerup', actUp); life.on(act, 'pointercancel', actUp); life.on(act, 'lostpointercapture', actUp);
    life.on(act, 'keydown', e => { if (level === 0 && (e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); paste.press(); } });
    life.on(act, 'keyup', e => { if (level === 0 && (e.key === ' ' || e.key === 'Enter')) actUp(); });
    life.on(act, 'click', () => { if (level === 4) doWipe(); });

    const zoneTeeth = z => M.teeth.filter(IN_ZONE[z]);
    function startLevel(n) {
      level = n; lv.set(n); idle = 0; zoneDone = false; hintT = 0;
      if (n === 0) {
        task.set(brushIcon('smear'), 'ยาสีฟันผสมฟลูออไรด์ 1,000–1,500 ppm', 'ฟันซี่แรก–3 ขวบ แตะแค่พอเปียก');
        act.style.display = ''; act.innerHTML = '<span>แตะยาสีฟัน</span>'; act.className = 'btn big-act';
        hint.textContent = 'ผู้ปกครองชวนลูกแตะปุ่ม หรือแตะที่หลอดยาสีฟันในจอ';
        say('แตะยาสีฟันนิดเดียว แค่พอเปียกนะ');
      } else if (n <= 3) {
        task.set(zoneIcon(n), `ด่าน ${n + 1}: ${LEVELS[n]}`, 'ปัดนิ้วไปมาสั้นๆ ซ้าย-ขวา บนฟันที่มีคราบ');
        act.style.display = 'none';
        hint.textContent = 'แปรงฟันที่มีคราบสีเหลืองให้สะอาด ครบ 3 ส่วน';
        say(ZONE_SAY[n]);
        germs = shuffle(zoneTeeth(n)).slice(0, 2).map(T => { const [x, y] = T.L2W(0, T.h * 0.56); const g = makeGerm(x, y, 21); g.tooth = T.id; return g; });
      } else {
        task.set(zoneIcon(5), 'ด่าน 5: ใช้ผ้าชุบน้ำเช็ดฟองออก', 'ไม่ต้องบ้วนน้ำ ฟลูออไรด์จะได้อยู่บนฟันนานๆ');
        act.style.display = ''; act.innerHTML = '<span>เช็ดฟอง</span>'; act.className = 'btn mint big-act';
        hint.textContent = 'ผู้ปกครองใช้ผ้าสะอาดชุบน้ำบิดหมาดๆ เช็ดฟองออกจากฟันและในปากลูก ไม่ต้องบ้วนน้ำตาม';
        say('เก่งมาก ใช้ผ้าชุบน้ำเช็ดฟองออกนะ');
        if (foam.length < 40) foamAdd(foam, M.opening, M.cx, M.cy, 50, 260);
        /* foam on every lower tooth too, so there is something to wipe top and bottom (added past foamAdd's cap) */
        M.teeth.filter(T => T.arch === 'L').forEach(T => {
          for (let i = 0; i < 7; i++) foam.push({ x: T.cx + rand(-T.w * 0.5, T.w * 0.5), y: T.cy + rand(-T.h * 0.45, T.h * 0.2), r: rand(6, 12), p: rand(0, 6) });
        });
      }
    }
    function finishZone() {
      zoneDone = true; Sound.stopLoop('brush'); mood = 'happy';
      zoneTeeth(level).forEach((T, i) => { clean[T.id] = 99; life.timeout(() => { const [x, y] = stage.toClient(T.cx, T.cy); FX.sparkle(x, y, 5, ['#ffffff', '#bff5ff', '#ffcf4a'], 160); }, i * 50); });
      germs.forEach(g => popGerm(stage, g));
      SFX.level();
      say(pick(['สะอาดเอี่ยมเลย', 'เย้ สะอาดแล้ว']));   // both have recorded clips
      life.afterVoice(() => startLevel(level + 1), 1500);
    }
    function doWipe() {
      if (level !== 4 || finished || wipeT > 0) return;
      Sound.unlock(); wipes++; SFX.wipe(); wipeT = 1;
      /* the cloth sweeps from left to right; foam on that side goes first, the second wipe takes the rest */
      foam.sort((a, b) => a.x - b.x);
      const n = wipes >= 2 ? foam.length : Math.ceil(foam.length * 0.6);
      foam.splice(0, n).forEach((b, i) => life.timeout(() => { const [x, y] = stage.toClient(b.x, b.y); FX.sparkle(x, y, 1, ['#ffffff', '#bff5ff'], 90); }, 60 + i * 8));
      mood = 'happy';
      if (wipes >= 2) {
        finished = true; act.disabled = true;
        lv.set(5);
        say('ฟันสะอาดแล้ว ขอบคุณนะ');
        life.afterVoice(() => finishSheet('brush03', {
          pic: PIC.brush03(), title: 'ฟันปุยฝ้ายสะอาดเอี่ยม!',
          text: 'แปรงสะอาดครบทุกซี่แล้ว ต่อไปพาลูกไปแปรงฟันจริงกันนะ',
          facts: [['2', 'ครั้งต่อวัน เช้าและก่อนนอน'], ['2', 'นาที ถูสั้นๆ ซ้าย-ขวาให้ทั่ว'], ['1', 'แตะยาสีฟันแค่พอเปียก เช็ดฟองออก ไม่บ้วนน้ำ']]
        }), 1400);
      } else say('เช็ดอีกครั้งนะ');
    }

    this._u = dt => {
      if (bubbleT > 0 && (bubbleT -= dt) <= 0 && level <= 3 && (level >= 1 || bubble.el.classList.contains('low'))) bubble.hide();
      if (wipeT > 0) wipeT = Math.max(0, wipeT - dt * 1.8);
      if (level === 0) paste.update(dt);
      else if (level >= 1 && level <= 3 && !zoneDone) {
        const Pp = stage.p;
        if (Pp.down) {
          const tip = stage.tip();
          if (lastTip) {
            const dx = tip[0] - lastTip[0], dy = tip[1] - lastTip[1], d = Math.hypot(dx, dy);
            if (d > 0.8) {
              moving = 0.18; idle = 0;
              sideways = Math.abs(dx) >= Math.abs(dy) * 0.7 ? Math.min(1, sideways + dt * 3) : Math.max(0, sideways - dt * 2.5);
              /* foam where the brush is. foamAdd stops at 210 bubbles, which the upper teeth (step 2) already fill,
                 so this game allows more, and the lower teeth (step 3) get foam too while the upper keep theirs */
              if (Math.random() < (level === 2 ? 0.8 : 0.5) && foam.length < 600) {
                for (let i = 0, n = level === 2 ? 2 : 1; i < n; i++) {
                  const fx = tip[0] + rand(-38, 38), fy = tip[1] + rand(-14, 14);
                  if (HIT.isPointInPath(M.opening, fx, fy)) foam.push({ x: fx, y: fy, r: rand(5, 12), p: rand(0, 6) });
                }
              }
            }
          }
          lastTip = tip;
          if (moving > 0) {
            let near = false;
            for (const T of M.teeth) {
              if (!IN_ZONE[level](T)) continue;
              if (dist(T.cx, T.cy, tip[0], tip[1]) < Math.max(T.w, T.h) * 0.95 || HIT.isPointInPath(T.path, tip[0], tip[1])) { clean[T.id] += dt; near = true; }
            }
            if (near) {
              const k = sideways > 0.35 ? 1 : 0.5;
              zoneT[level] += dt * k; total += dt * k; mood = 'happy'; Loops.brush();
              if (Math.random() < dt * 6) SFX.scrub();
            } else { Sound.stopLoop('brush'); mood = 'calm'; if ((hintT -= dt) <= 0) { hintT = 5; say('แปรงตรงฟันที่มีคราบสีเหลืองนะ', 2.6); } }
            if (sideways < 0.2 && (sayT -= dt) <= 0) { sayT = 7; say('ถูไปมาซ้าย-ขวาสั้นๆ นะ', 2.6); }
            moving -= dt;
          } else { Sound.stopLoop('brush'); mood = 'calm'; }
        } else { lastTip = null; idle += dt; mood = 'calm'; }
        /* germs leave when their tooth gets clean */
        for (const g of germs) { g.born = Math.min(1, (g.born || 0) + dt * 3); if (g.alive && clean[g.tooth] >= NEED * 0.7) popGerm(stage, g); }
        const zt = zoneTeeth(level), allClean = zt.every(T => clean[T.id] >= NEED * 0.8);
        if (allClean) finishZone();
      }
      render();
    };

    function render() {
      const c = stage.begin(), vis = stage.vis;
      drawBearHeadBG(c, M, vis, mood);
      const z = level >= 1 && level <= 3 ? level : 0;
      drawMouth(c, M, P, {
        tooth: T => ({ extra: c2 => { const a = clean[T.id] >= 99 ? 0 : 1 - clean[T.id] / NEED; if (a > 0) drawPlaque(c2, T, plq[T.id], a); } }),
        afterTeeth: c2 => {
          if (z && !zoneDone) {
            const k = 0.5 + 0.5 * Math.sin(time * 4);
            c2.save(); c2.lineWidth = 7; c2.strokeStyle = `rgba(255,207,74,${(0.35 + 0.45 * k).toFixed(2)})`;
            for (const T of M.teeth) if (IN_ZONE[z](T) && clean[T.id] < NEED * 0.8) c2.stroke(T.path);
            c2.restore();
          }
          foamDraw(c2, foam);
          drawGerms(c2, germs, stage.p.down ? stage.tip() : null);
        }
      });
      if (level === 4) {
        /* the wet cloth: waits beside the mouth, sweeps across it on each wipe */
        if (wipeT > 0) {
          const k = 1 - wipeT, x = lerp(Math.max(vis.x0 + 60, M.cx - M.orx), Math.min(vis.x1 - 60, M.cx + M.orx), k), y = M.cy + Math.sin(k * Math.PI * 3) * 18;
          drawCloth(c, x, y, 1.05, -0.15 + k * 0.3);
        } else if (!finished) {
          /* resting spot: upper right, above the mouth (the speech bubble covers the bottom), kept inside what the screen shows */
          const rx = Math.min(vis.x1 - 90, M.cx + M.orx * 0.7), ry = Math.max(vis.y0 + 75, M.cy - M.ory - 10);
          drawCloth(c, rx, ry + Math.sin(time * 2) * 6, 0.9, 0.2);
        }
      }
      /* the toothbrush */
      if (level >= 1 && level <= 3) {
        if (stage.p.down) { const [tx, ty] = stage.tip(); drawToothbrush(c, tx + Math.sin(time * 40) * 2, ty, 1, BR_ANG, { smear: 1 - Math.min(1, total / 20) }); }
        else drawToothbrush(c, M.cx + M.orx - 40, M.cy + M.ory + 70 + Math.sin(time * 2) * 6, 0.9, -0.5, { smear: 1 - Math.min(1, total / 20) });
        if (!zoneDone && !stage.p.down && idle > 2.2) {
          const zt = M.teeth.filter(T => IN_ZONE[level](T) && clean[T.id] < NEED * 0.8);
          const T = zt[0] || M.teeth.find(IN_ZONE[level]);
          if (T) { const k = (time * 1.1) % 1, x = T.cx - 90 + Math.abs(k * 2 - 1) * 180; drawHand(c, x, T.cy + 16, 0.4, 0.95); }
        }
      }
      if (level === 0) paste.draw(c, vis, stage.s);
    }
    this.debug = () => ({ level, total, zoneT: zoneT.slice(), clean: clean.slice(), germs: germs.filter(g => g.alive).length, foam: foam.length, paste: paste.state, zone: level >= 1 && level <= 3 ? zoneTeeth(level).map(T => stage.toClient(T.cx, T.cy)) : [] });
    startLevel(0);
    render();
  },
  update(dt) { if (this._u) this._u(dt); },
  exit() { this.stage = null; this._u = null; }
};

/* ---- voice clips: generated by tools/make_voice.py (เปรมวดี). Do not edit by hand. ---- */
Voice.addClips({
  "ถูไปมาซ้าย-ขวาสั้นๆ นะ": "__MP3:tts/a98c7cc8b6b7.mp3__"
});
/* ---- end of generated voice clips ---- */
