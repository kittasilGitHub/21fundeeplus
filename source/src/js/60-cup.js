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
      await life.waitVoice(round === 0 ? 900 : 700);   // the next bottle comes only after the voice has finished
      if (!life.alive || done) return;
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
      life.afterVoice(() => finishSheet('cup03', {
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

/* ---------- 3–6: ภารกิจเปลี่ยนแก้ว (three friends, a cup button under each one) ---------- */
views.cup36 = {
  title: 'ภารกิจเปลี่ยนแก้ว', group: '36', child: true, music: 'day',
  enter(root) {
    root.className = 'scene-view';
    const life = L;
    const N = 10;
    const score = h('div', { class: 'score' });
    for (let i = 0; i < N; i++) score.append(h('i'));
    const card = h('div', { class: 'scene-card bench', style: 'background:#e3f6ff' });
    const hint = h('p', { class: 'hint', text: 'เพื่อนหมีตัวไหนยกขวดนม รีบกดแก้วนมใต้ตัวนั้นให้ทัน' });
    root.append(score, card, hint);
    /* all three friends sit on one long bench so each one has its own button on the floor below;
       tall cards show more floor */
    const cr = card.getBoundingClientRect(), tall = cr.height > cr.width * 1.05;
    const svg = svgEl(benchScene(), { class: 'scene', viewBox: tall ? '0 -40 600 680' : '0 40 600 540', preserveAspectRatio: 'xMidYMid meet' });
    card.append(svg);
    const kinds = ['koko', 'puifai', 'panpan'];
    const SLOTS = [[4, 112, 0.48], [204, 112, 0.48], [404, 112, 0.48]];
    const BTN_X = [100, 300, 500], BTN_Y = 404, BTN_W = 150;   // scene units
    const btns = kinds.map(k => h('button', {
      class: 'cupbtn', type: 'button', 'aria-label': 'แก้วนมของ' + BEARS[k].name,
      style: 'position:absolute;z-index:2;flex-direction:column;gap:0;padding:2px 4px;min-height:0;border-radius:22px',
      html: cupIcon('handles', 'berry') + `<span style="font-size:.62em;line-height:1.1">${BEARS[k].name}</span>`
    }));
    card.append(...btns);
    const place = () => {
      const c = card.getBoundingClientRect(), m = svg.getScreenCTM();
      if (!m || !c.width) return;
      const w = BTN_W * m.a;
      btns.forEach((b, i) => {
        const [x, y] = svgToClient(svg, BTN_X[i], BTN_Y);
        Object.assign(b.style, { width: w + 'px', left: (x - c.left - w / 2) + 'px', top: (y - c.top) + 'px', fontSize: Math.max(14, w * 0.2) + 'px' });
        const ic = b.querySelector('svg'); ic.style.width = ic.style.height = Math.max(34, w * 0.42) + 'px';
      });
    };
    place();
    life.on(window, 'resize', place);
    let placeT = 0;
    const actors = this.actors = kinds.map((k, i) => { const b = new Bear(svg.querySelector('.s' + i), k); bearHold(b, null); return bottleActor(b, [SLOTS[i][0], SLOTS[i][1]], SLOTS[i][2], svg); });
    const bubble = makeBubble(card);
    let made = 0, ok = 0, miss = 0, done = false, nextT = 1.2;
    /* fast and slow lifts take turns, and both get quicker as the game goes on */
    const speed = () => {
      const k = Math.min(1, made / (N - 1));
      return made % 2 ? lerp(3.0, 2.1, k) * rand(0.9, 1.1) : lerp(1.9, 1.15, k) * rand(0.9, 1.1);
    };
    const launch = () => {
      const free = actors.filter(a => a.phase === 'idle');
      if (!free.length || made >= N) return;
      const a = pick(free);
      a.liftT = speed(); a.grab(); made++;
      if (made === 1) bubble.set('ใครยกขวด รีบกดแก้วนมใต้ตัวนั้นเลย', true);
    };
    const press = async (i, type, color, btnEl) => {
      Sound.unlock();
      btnEl.classList.add('held'); life.timeout(() => btnEl.classList.remove('held'), 140);
      const a = actors[i];
      if (a.phase !== 'wait' && a.phase !== 'lift') {
        /* this friend has no bottle: no penalty, just point at the right one */
        const other = actors.some(o => o.phase === 'wait' || o.phase === 'lift');
        bubble.set(other ? 'ไม่ใช่ตัวนี้ ดูว่าใครยกขวดนะ' : `${BEARS[a.bear.kind].name}ยังไม่ได้ยกขวดนะ`, true);
        return;
      }
      ok++;
      $$('i', score)[ok + miss - 1].classList.add('ok');
      bubble.set(pick(['แก้วนม เยี่ยมเลย', 'ดื่มจากแก้วนะ']), true);
      await a.swap(type, color);
    };
    btns.forEach((b, i) => b.addEventListener('click', () => press(i, 'handles', 'berry', b)));
    this._u = dt => {
      if ((placeT -= dt) <= 0) { placeT = 0.5; place(); }   // keep the buttons under the friends if the card changes size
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
        const allowTwo = made >= 2 && busy === 1 && Math.random() < 0.02;
        if ((busy === 0 && nextT <= 0) || allowTwo) { launch(); nextT = rand(0.6, 1.1); }
      } else if (busy === 0 && ok + miss >= N) finish();
    };
    const finish = () => {
      done = true;
      const stars = ok >= 9 ? 3 : ok >= 6 ? 2 : 1;
      actors.forEach(a => { a.bear.setEyes('happy'); a.bear.hop(16); });
      bubble.set(`เปลี่ยนทัน ${ok} จาก ${N} ครั้ง`, true);
      life.afterVoice(() => finishSheet('cup36', {
        stars, pic: cupIcon('handles', 'berry'),
        title: 'ภารกิจเปลี่ยนแก้วสำเร็จ!',
        text: `เปลี่ยนจากขวดเป็นแก้วนมทัน ${ok} จาก ${N} ครั้ง`,
        facts: [['1', 'ดื่มนมจืดจากแก้ว ไม่ใช้ขวด'], ['2', 'อายุเกิน 2 ขวบแล้วไม่ควรดูดนมจากขวด']]
      }), 1300);
    };
    this.debug = () => ({ made, ok, miss, phases: actors.map(a => a.phase), lifts: actors.map(a => a.lift) });
  },
  update(dt) { if (this._u) this._u(dt); if (this.actors) this.actors.forEach(a => a.bear.update(dt)); },
  exit() { this.actors = null; this._u = null; }
};

/* ---- voice clips: generated by tools/make_voice.py (เปรมวดี). Do not edit by hand. ---- */
Voice.addClips({
  "ปุยฝ้ายจะดูดนมจากขวด แตะแก้วนมให้ทันนะ": "__MP3:tts/a249e099008c.mp3__",
  "แก้วนม เก่งมาก": "__MP3:tts/d98278867ba1.mp3__",
  "ทันแล้ว ดื่มจากแก้วนะ": "__MP3:tts/cfe95bd54bc4.mp3__",
  "บ๊ายบายขวดนม": "__MP3:tts/6ce84fbc4caf.mp3__",
  "อุ๊ย ไม่ทัน ปุยฝ้ายดูดขวดซะแล้ว ลองใหม่นะ": "__MP3:tts/45b1588d6e8e.mp3__",
  "ดื่มจากแก้วเก่งแล้ว": "__MP3:tts/ef3d8b52beb3.mp3__",
  "ใครยกขวด รีบกดแก้วนมใต้ตัวนั้นเลย": "__MP3:tts/5f017b98beaf.mp3__",
  "ไม่ใช่ตัวนี้ ดูว่าใครยกขวดนะ": "__MP3:tts/d23ebc01a859.mp3__",
  "แก้วนม เยี่ยมเลย": "__MP3:tts/b38167777b41.mp3__",
  "ดื่มจากแก้วนะ": "__MP3:tts/be55b4aea678.mp3__",
  "อุ๊ย ไม่ทัน": "__MP3:tts/986a77745621.mp3__",
  "ช้าไปนิด ตัวต่อไปนะ": "__MP3:tts/4f5a8e0193bc.mp3__",
  "เปลี่ยนทัน 0 จาก 10 ครั้ง": "__MP3:tts/42ae51c79bae.mp3__",
  "เปลี่ยนทัน 1 จาก 10 ครั้ง": "__MP3:tts/4bf523c33d84.mp3__",
  "เปลี่ยนทัน 2 จาก 10 ครั้ง": "__MP3:tts/ad37091255ce.mp3__",
  "เปลี่ยนทัน 3 จาก 10 ครั้ง": "__MP3:tts/f271b8215d46.mp3__",
  "เปลี่ยนทัน 4 จาก 10 ครั้ง": "__MP3:tts/9725df771c3f.mp3__",
  "เปลี่ยนทัน 5 จาก 10 ครั้ง": "__MP3:tts/e0093ede4990.mp3__",
  "เปลี่ยนทัน 6 จาก 10 ครั้ง": "__MP3:tts/159869fa13f8.mp3__",
  "เปลี่ยนทัน 7 จาก 10 ครั้ง": "__MP3:tts/32578aea5687.mp3__",
  "เปลี่ยนทัน 8 จาก 10 ครั้ง": "__MP3:tts/c16615de69a5.mp3__",
  "เปลี่ยนทัน 9 จาก 10 ครั้ง": "__MP3:tts/dbd8954060d4.mp3__",
  "เปลี่ยนทัน 10 จาก 10 ครั้ง": "__MP3:tts/8362483ff9f0.mp3__",
  "โกโก้ยังไม่ได้ยกขวดนะ": "__MP3:tts/52841c21fff7.mp3__",
  "ปุยฝ้ายยังไม่ได้ยกขวดนะ": "__MP3:tts/134888f066bc.mp3__",
  "แพนแพนยังไม่ได้ยกขวดนะ": "__MP3:tts/e2376ace43d2.mp3__"
});
/* ---- end of generated voice clips ---- */
