/* ================= bottle → cup: tap the cup (or straw cup) before the bottle reaches the mouth ================= */
/* the bear picks up a bottle, waits a moment, then lifts it toward the mouth */
function bottleActor(bear, slotXY, slotScale, svg) {
  const A = { bear, phase: 'idle', lift: 0, liftT: 3, waitT: 0, slotXY, slotScale, svg };
  A.grab = () => {
    bearHold(bear, 'bottle');
    bear.setEyes('open'); bear.setMouth('smile');
    A.phase = 'wait'; A.lift = 0; A.waitT = rand(0.7, 1.6);
    SFX.softPop();
    const [x, y] = bear.toClient(BOTTLE_POSE.rest.px, BOTTLE_POSE.rest.py); FX.sparkle(x, y, 6, ['#ffffff', '#ffcf4a']);
  };
  A.step = dt => {
    if (A.phase === 'wait') { A.waitT -= dt; if (A.waitT <= 0) A.phase = 'lift'; }
    if (A.phase === 'lift') {
      A.lift = Math.min(1, A.lift + dt / A.liftT);
      const k = ease.inOut(A.lift), R = BOTTLE_POSE.rest, Mo = BOTTLE_POSE.mouth, P = bear.pose;
      P.px = lerp(R.px, Mo.px, k); P.py = lerp(R.py, Mo.py, k); P.rot = lerp(R.rot, Mo.rot, k); P.head = lerp(R.head, Mo.head, k);
      bear.setMouth(A.lift > 0.62 ? 'o' : 'smile');
      if (A.lift >= 1) return 'late';
    }
    return null;
  };
  /* the bottle flies away with a sparkle; scene coordinates come from the bear slot */
  A.flyBottle = () => {
    const P = bear.pose, front = svg.querySelector('.front') || svg;
    const sx = slotXY[0] + P.px * slotScale, sy = slotXY[1] + P.py * slotScale, sc = P.sc * slotScale;
    const g = document.createElementNS(SVGNS, 'g');
    g.innerHTML = bottleMarkup(0);
    front.append(g);
    const vb = svg.viewBox.baseVal, tx = vb.x + vb.width + 60, ty = vb.y - 80;
    SFX.whoosh();
    tween(0.75, k => {
      g.setAttribute('transform', `translate(${lerp(sx, tx, k).toFixed(1)} ${(lerp(sy, ty, k) - Math.sin(k * Math.PI) * 60).toFixed(1)}) rotate(${(P.rot + k * 540).toFixed(0)}) scale(${(sc * (1 - 0.4 * k)).toFixed(3)})`);
      g.setAttribute('opacity', (1 - k * 0.6).toFixed(2));
    }, ease.inOut).then(() => g.remove(), () => g.remove());
    const [x, y] = svgToClient(svg, sx, sy); FX.sparkle(x, y, 14);
  };
  A.swap = async (type, color) => {
    A.phase = 'swap';
    A.flyBottle();
    bearHold(bear, type, color);
    bear.setEyes('happy');
    await bearSip(bear, type, 2);
    bearHold(bear, null);
    A.phase = 'idle';
  };
  A.late = async (life) => {
    A.phase = 'late';
    bear.setMouth('o'); bear.setEyes('closed'); SFX.suck();
    const [x, y] = bear.toClient(200, 200); FX.text(x, y - 40, 'จุ๊บๆ', '#ffd3da', 22);
    await life.wait(1300);
    bear.setEyes('sad'); bear.setMouth('frown');
    await bear.to(BOTTLE_POSE.rest, 0.4);
    bearHold(bear, null); bear.setEyes('open'); bear.setMouth('smile');
    A.phase = 'idle';
  };
  return A;
}

/* ---------- 0–3: ทันไหมนะ ---------- */
views.cup03 = {
  title: 'ทันไหมนะ', group: '03', child: true, music: 'day',
  enter(root) {
    root.className = 'scene-view';
    const life = L;
    const N = 6, TIMES = [3.6, 3.2, 2.9, 2.6, 2.3, 2.0];
    const score = h('div', { class: 'score' });
    for (let i = 0; i < N; i++) score.append(h('i'));
    const { card, svg } = sceneCard(kitchenScene(), 'kitchen');
    const bear = this.bear = new Bear(svg.querySelector('.bear-slot'));
    bearHold(bear, null);
    const bubble = makeBubble(card);
    const cupBtn = h('button', { class: 'cupbtn one', type: 'button', html: cupIcon('handles', 'sky') + '<span>แก้วนม</span>' });
    const hint = h('p', { class: 'hint', text: 'ผู้ปกครองชวนลูก: เห็นขวดนมแล้ว แตะแก้วนมเร็ว!' });
    root.append(score, card, cupBtn, hint);
    const A = this.actor = bottleActor(bear, [50, 66], 0.75, svg);
    let round = 0, slow = 0, done = false;
    const next = async () => {
      if (!life.alive || done) return;
      await life.wait(round === 0 ? 900 : 700);
      A.liftT = TIMES[round] + slow;
      A.grab();
      if (round === 0) bubble.set('ปุยฝ้ายจะดูดนมจากขวด แตะแก้วนมให้ทันนะ', true, bear);
    };
    const tap = async () => {
      Sound.unlock();
      cupBtn.classList.add('held'); life.timeout(() => cupBtn.classList.remove('held'), 140);
      if (A.phase !== 'wait' && A.phase !== 'lift') return;
      bubble.set(pick(['แก้วนม เก่งมาก', 'ทันแล้ว ดื่มจากแก้วนะ', 'บ๊ายบายขวดนม']), true, bear);
      $$('i', score)[round].classList.add('ok');
      round++; slow = 0;
      await A.swap('handles', 'sky');
      if (!life.alive) return;
      if (round >= N) return finish();
      next();
    };
    cupBtn.addEventListener('click', tap);
    this._u = dt => {
      const r = A.step(dt);
      if (r === 'late') {
        bubble.set('อุ๊ย ไม่ทัน ปุยฝ้ายดูดขวดซะแล้ว ลองใหม่นะ', true, bear);
        slow = Math.min(1.2, slow + 0.4);
        A.late(life).then(() => next());
      }
    };
    const finish = () => {
      done = true;
      bear.hop(20); bear.setEyes('happy');
      bubble.set('ดื่มจากแก้วเก่งแล้ว', true, bear);
      life.timeout(() => finishSheet('cup03', {
        pic: cupIcon('handles', 'sky'), title: 'ทันทุกครั้งเลย!',
        text: 'ต่อไปชวนลูกดื่มนมจากแก้วจริงนะ เลิกขวดนมในช่วงอายุ 12–18 เดือน และไม่ควรเกิน 2 ขวบ',
        facts: [['1', 'ดื่มนมจืดจากแก้วในมื้ออาหาร'], ['0', 'ไม่หลับคาขวดนม ฟันจะได้ไม่ผุ']]
      }), 1500);
    };
    this.debug = () => ({ round, phase: A.phase, lift: A.lift });
    next();
  },
  update(dt) { if (this._u) this._u(dt); if (this.bear) this.bear.update(dt); },
  exit() { this.bear = null; this.actor = null; this._u = null; }
};

/* ---------- 3–6: ภารกิจเปลี่ยนแก้ว (three friends, cup or straw) ---------- */
views.cup36 = {
  title: 'ภารกิจเปลี่ยนแก้ว', group: '36', child: true, music: 'day',
  enter(root) {
    root.className = 'scene-view';
    const life = L;
    const N = 10;
    const score = h('div', { class: 'score' });
    for (let i = 0; i < N; i++) score.append(h('i'));
    const card = h('div', { class: 'scene-card bench', style: 'background:#e3f6ff' });
    const mk = (type, color, label) => h('button', { class: 'cupbtn', type: 'button', 'data-type': type, html: cupIcon(type, color) + `<span>${label}</span>` });
    const bCup = mk('handles', 'berry', 'แก้วนม'), bStraw = mk('straw', 'leaf', 'หลอดดูด');
    const hint = h('p', { class: 'hint', text: 'เพื่อนหมีตัวไหนยกขวดนม กดแก้วนมหรือหลอดดูดให้ทัน' });
    root.append(score, card, h('div', { class: 'cupbtns' }, bCup, bStraw), hint);
    /* tall cards get two benches, wide cards one long bench */
    const cr = card.getBoundingClientRect(), tall = cr.height > cr.width * 1.05;
    const svg = svgEl(tall ? benchScene2() : benchScene(), { class: 'scene', viewBox: tall ? '0 0 400 600' : '0 30 600 430', preserveAspectRatio: 'xMidYMid meet' });
    card.append(svg);
    const kinds = ['koko', 'puifai', 'panpan'];
    const SLOTS = tall ? [[-14, 52, 0.47], [226, 52, 0.47], [106, 320, 0.47]] : [[4, 112, 0.48], [204, 112, 0.48], [404, 112, 0.48]];
    const actors = this.actors = kinds.map((k, i) => { const b = new Bear(svg.querySelector('.s' + i), k); bearHold(b, null); return bottleActor(b, [SLOTS[i][0], SLOTS[i][1]], SLOTS[i][2], svg); });
    const bubble = makeBubble(card);
    let made = 0, ok = 0, miss = 0, done = false, nextT = 1.2;
    const speed = () => lerp(2.6, 1.35, Math.min(1, made / (N - 1)));
    const launch = () => {
      const free = actors.filter(a => a.phase === 'idle');
      if (!free.length || made >= N) return;
      const a = pick(free);
      a.liftT = speed(); a.grab(); made++;
      if (made === 1) bubble.set('ใครยกขวด กดแก้วนมหรือหลอดดูดเลย', true);
    };
    const press = async (type, color, btnEl) => {
      Sound.unlock();
      btnEl.classList.add('held'); life.timeout(() => btnEl.classList.remove('held'), 140);
      const live = actors.filter(a => a.phase === 'wait' || a.phase === 'lift').sort((p, q) => q.lift - p.lift);
      if (!live.length) { bubble.set('ยังไม่มีเพื่อนหมียกขวดนะ', true); return; }
      const a = live[0];
      ok++;
      $$('i', score)[ok + miss - 1].classList.add('ok');
      bubble.set(type === 'straw' ? pick(['หลอดดูด เก่งมาก', 'ดูดจากหลอดนะ']) : pick(['แก้วนม เยี่ยมเลย', 'ดื่มจากแก้วนะ']), true);
      await a.swap(type, color);
    };
    bCup.addEventListener('click', () => press('handles', 'berry', bCup));
    bStraw.addEventListener('click', () => press('straw', 'leaf', bStraw));
    this._u = dt => {
      if (done) return;
      for (const a of actors) {
        const r = a.step(dt);
        if (r === 'late') {
          miss++;
          $$('i', score)[ok + miss - 1].classList.add('miss');
          bubble.set(pick(['อุ๊ย ไม่ทัน', 'ช้าไปนิด ตัวต่อไปนะ']), true);
          a.late(life);
        }
      }
      const busy = actors.filter(a => a.phase !== 'idle').length;
      if (made < N) {
        nextT -= dt;
        const allowTwo = made >= 5 && busy === 1 && Math.random() < 0.012;
        if ((busy === 0 && nextT <= 0) || allowTwo) { launch(); nextT = rand(0.6, 1.1); }
      } else if (busy === 0 && ok + miss >= N) finish();
    };
    const finish = () => {
      done = true;
      const stars = ok >= 9 ? 3 : ok >= 6 ? 2 : 1;
      actors.forEach(a => { a.bear.setEyes('happy'); a.bear.hop(16); });
      bubble.set(`เปลี่ยนทัน ${ok} จาก ${N} ครั้ง`, true);
      life.timeout(() => finishSheet('cup36', {
        stars, pic: `<svg viewBox="0 0 320 160" style="width:220px;height:110px">${cupIcon('handles', 'berry').replace(/<\/?svg[^>]*>/g, '')}<g transform="translate(160 0)">${cupIcon('straw', 'leaf').replace(/<\/?svg[^>]*>/g, '')}</g></svg>`,
        title: 'ภารกิจเปลี่ยนแก้วสำเร็จ!',
        text: `เปลี่ยนจากขวดเป็นแก้วหรือหลอดดูดทัน ${ok} จาก ${N} ครั้ง`,
        facts: [['1', 'ดื่มนมจืดจากแก้วหรือหลอดดูด ไม่ใช้ขวด'], ['2', 'อายุเกิน 2 ขวบแล้วไม่ควรดูดนมจากขวด']]
      }), 1300);
    };
    this.debug = () => ({ made, ok, miss, phases: actors.map(a => a.phase), lifts: actors.map(a => a.lift) });
  },
  update(dt) { if (this._u) this._u(dt); if (this.actors) this.actors.forEach(a => a.bear.update(dt)); },
  exit() { this.actors = null; this._u = null; }
};
