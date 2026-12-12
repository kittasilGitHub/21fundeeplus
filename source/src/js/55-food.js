/* ================= food games: 0–3 feed the bear (pick one of two), 3–6 sort onto the right plate ================= */
function foodImg(id, cls = '') { return h('img', { src: foodIcon(id), alt: '', class: cls, draggable: 'false' }); }
function flyImg(src, from, to, sec = 0.6, size = 110) {
  const el = h('div', { class: 'dragfood', style: `width:${size}px;height:${size}px` }, h('img', { src, alt: '' }));
  document.body.append(el);
  const place = (x, y, s) => { el.style.transform = `translate(${x - size / 2}px,${y - size / 2}px) scale(${s})`; el.style.left = '0'; el.style.top = '0'; };
  place(from[0], from[1], 1);
  return tween(sec, k => {
    const x = lerp(from[0], to[0], k), y = lerp(from[1], to[1], k) - Math.sin(k * Math.PI) * 90;
    place(x, y, lerp(1, 0.35, k));
  }, ease.inOut).then(() => el.remove(), () => el.remove());
}

/* ---------- 0–3: ป้อนอาหารปุยฝ้าย ---------- */
views.food03 = {
  title: 'ป้อนอาหารปุยฝ้าย', group: '03', child: true, music: 'day',
  enter(root) {
    root.className = 'scene-view';
    const life = L;
    const goods = shuffle(GOOD_FOODS.slice()), bads = shuffle(BAD_FOODS.slice());
    const N = goods.length;
    const score = h('div', { class: 'score', 'aria-label': 'จำนวนรอบ' });
    for (let i = 0; i < N; i++) score.append(h('i'));
    const { card, svg } = sceneCard(kitchenScene(), 'kitchen');
    const bear = this.bear = new Bear(svg.querySelector('.bear-slot'));
    bearHold(bear, null);
    const bubble = makeBubble(card);
    const choose = h('div', { class: 'choose' });
    const hint = h('p', { class: 'hint', text: 'ผู้ปกครองอ่านชื่ออาหารให้ลูกฟัง แล้วชวนลูกแตะอาหารที่ควรกิน' });
    root.append(score, card, choose, hint);
    let round = 0, busy = false;
    const mouth = () => bear.toClient(200, 228);
    const draw = () => {
      choose.innerHTML = '';
      const good = goods[round], bad = bads[round % bads.length];
      const pair = Math.random() < 0.5 ? [good, bad] : [bad, good];
      pair.forEach(f => {
        const b = h('button', { class: 'food', type: 'button', 'aria-label': f.name }, foodImg(f.id), h('b', { text: f.name }));
        b.addEventListener('click', () => pickFood(f, b));
        choose.append(b);
      });
      bubble.set(round === 0 ? 'ปุยฝ้ายหิวแล้ว ป้อนอาหารที่ดีต่อฟันนะ' : pick(['อันไหนดีต่อฟันนะ', 'ป้อนอะไรดีน้า', 'หิวอีกแล้ว']), true, bear);
    };
    const pickFood = async (f, b) => {
      if (busy || b.disabled) return;
      Sound.unlock();
      if (!f.good) {
        SFX.wrong(); b.classList.add('no'); b.disabled = true;
        bear.setMouth('frown'); bear.setEyes('sad'); bear.shakeHead();
        bubble.set(f.say + ' ไม่เอาดีกว่า', true, bear);
        life.timeout(() => { bear.setMouth('smile'); bear.setEyes('open'); }, 1400);
        return;
      }
      busy = true;
      $$('button', choose).forEach(x => { x.disabled = true; if (x !== b) x.style.opacity = '.4'; });
      b.classList.add('gone');
      bear.setMouth('open'); bear.setEyes('open');
      await flyImg(foodIcon(f.id), centerOf(b), mouth(), 0.65, 120);
      if (!life.alive) return;
      SFX.chomp(); bear.chew(1.3); bear.setEyes('happy');
      life.timeout(() => SFX.chomp(), 260); life.timeout(() => SFX.chomp(), 520);
      const [x, y] = mouth(); FX.hearts(x, y - 30, 6); FX.sparkle(x, y, 8);
      bubble.set(f.say, true, bear);
      $$('i', score)[round].classList.add('ok');
      round++;
      await life.waitVoice(1900);   // let the voice finish what the bear says about the food
      bear.setMouth('smile'); bear.setEyes('open');
      if (round >= N) return finish();
      busy = false; draw();
    };
    const finish = () => {
      bear.hop(20); bear.setEyes('happy');
      bubble.set('อิ่มแล้ว ฟันแข็งแรงด้วย ขอบคุณนะ', true, bear);
      life.afterVoice(() => finishSheet('food03', {
        pic: `<div class="row center" style="gap:2px">${GOOD_FOODS.map(f => `<img src="${foodIcon(f.id)}" alt="${f.name}" style="width:44px;height:44px">`).join('')}</div>`,
        title: 'ปุยฝ้ายอิ่มแล้ว!',
        text: 'อาหารที่ควรกิน: นมจืด ไข่ต้ม ฟักทอง กล้วย แตงโม บร็อคโคลี่ อะโวคาโด ส่วนน้ำอัดลม ลูกอม ช็อกโกแลต คุกกี้ โดนัท ไอศกรีม ไม่ควรกิน'
      }), 1500);
    };
    const slot = svg.querySelector('.bear-slot'); slot.classList.add('tap');
    slot.addEventListener('click', () => { if (busy) return; Sound.unlock(); SFX.giggle(); bear.hop(14); const [x, y] = bear.toClient(200, 150); FX.hearts(x, y, 4); });
    this.debug = () => ({ round, N, busy, buttons: $$('button', choose).map(b => b.getAttribute('aria-label')) });
    draw();
  },
  update(dt) { if (this.bear) this.bear.update(dt); },
  exit() { this.bear = null; }
};

/* the tooth buddy on the table: happy when the child sorts a food right, sad when it is wrong */
function toothMoodSVG(mood) {
  const ink = C.ink;
  const body = `<path d="M-72 -50C-76 -104 -26 -112 0 -88C26 -112 76 -104 72 -50C70 -10 64 30 50 70C42 96 22 100 18 78C14 56 8 44 0 44C-8 44 -14 56 -18 78C-22 100 -42 96 -50 70C-64 30 -70 -10 -72 -50Z" fill="${mood === 'sad' ? '#f3efe6' : '#fff'}" stroke="${ink}" stroke-width="7" stroke-linejoin="round"/>
  <path d="M-50 -66Q-58 -40 -52 -18" fill="none" stroke="#e8f4ff" stroke-width="9" stroke-linecap="round"/>`;
  if (mood === 'happy') return body + `
  <ellipse cx="-46" cy="-8" rx="13" ry="8" fill="#ff8fab"/><ellipse cx="46" cy="-8" rx="13" ry="8" fill="#ff8fab"/>
  <path d="M-38 -32Q-26 -46 -14 -32M14 -32Q26 -46 38 -32" fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round"/>
  <path d="M-26 -16Q0 26 26 -16Z" fill="#8e2145" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/><path d="M-12 2Q0 12 12 2Q8 -6 0 -5Q-8 -6 -12 2Z" fill="#ff8fa6"/>
  <g fill="#ffcf4a" stroke="${ink}" stroke-width="3" stroke-linejoin="round"><path d="M-92 -84l5 11 12 2-9 8 2 12-10-6-10 6 2-12-9-8 12-2z"/><path d="M88 -96l4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1z"/></g>`;
  if (mood === 'sad') return body + `
  <g fill="#9a6a3c"><circle cx="-34" cy="22" r="10"/><circle cx="32" cy="-62" r="7"/><circle cx="40" cy="36" r="6"/></g>
  <path d="M-40 -52L-16 -44M40 -52L16 -44" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>
  <ellipse cx="-26" cy="-30" rx="8" ry="9" fill="${ink}"/><ellipse cx="26" cy="-30" rx="8" ry="9" fill="${ink}"/><circle cx="-28" cy="-33" r="3" fill="#fff"/><circle cx="24" cy="-33" r="3" fill="#fff"/>
  <path d="M-18 2Q0 -14 18 2" fill="none" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>
  <path d="M30 -20Q24 -8 30 -2Q36 -8 30 -20Z" fill="#7fd3ff" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`;
  return toothBuddySVG();
}

/* ---------- 3–6: จัดจานฟันดี (drag or tap) ---------- */
function tableScene() {
  const p = uid('tb');
  return `<defs><pattern id="${p}c" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#fff"/><rect width="30" height="30" fill="#ff9db4" opacity=".55"/><rect x="30" y="30" width="30" height="30" fill="#ff9db4" opacity=".55"/></pattern>
  <pattern id="${p}w" width="44" height="44" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="3.5" fill="#ffe39a"/><circle cx="33" cy="33" r="3.5" fill="#ffe39a"/></pattern></defs>
  <rect x="-900" y="-900" width="2200" height="1800" fill="#fff3c4"/><rect x="-900" y="-900" width="2200" height="1800" fill="url(#${p}w)"/>
  <path d="M-900 230H1300V1300H-900Z" fill="url(#${p}c)"/><path d="M-900 230H1300" stroke="${C.ink}" stroke-width="6"/>
  <ellipse cx="200" cy="300" rx="150" ry="52" fill="#ffffff" stroke="${C.ink}" stroke-width="6"/><ellipse cx="200" cy="300" rx="112" ry="36" fill="#f3fbff" stroke="#bfe2f5" stroke-width="4"/>
  <g class="buddy" transform="translate(330 120) scale(.42)">${toothBuddySVG()}</g>`;
}
views.food36 = {
  title: 'จัดจานฟันดี', group: '36', child: true, music: 'day',
  enter(root) {
    root.className = 'scene-view';
    const life = L;
    const list = shuffle(FOODS.slice());
    const pill = h('div', { class: 'pill', style: 'align-self:center' });
    const { card, svg } = sceneCard(tableScene(), 'table', '0 20 400 400');
    const why = h('div', { class: 'why' });
    card.append(why);
    const bubble = makeBubble(card);
    const pileG = h('div', { class: 'pile' }), pileB = h('div', { class: 'pile' });
    const binG = h('button', { class: 'bin good', type: 'button', 'aria-label': 'ควรกิน' }, h('b', { html: '✓ ควรกิน' }), h('small', { text: 'ดีต่อฟันและร่างกาย' }), pileG);
    const binB = h('button', { class: 'bin bad', type: 'button', 'aria-label': 'ไม่ควรกิน' }, h('b', { html: '✗ ไม่ควรกิน' }), h('small', { text: 'หวาน ติดฟัน ฟันผุง่าย' }), pileB);
    const bins = h('div', { class: 'bins' }, binG, binB);
    const hint = h('p', { class: 'hint', text: 'ลากอาหารไปใส่ช่องที่ถูก หรือแตะช่องได้เลย' });
    root.append(pill, card, bins, hint);
    let i = 0, mistakes = 0, busy = false, item = null, drag = null;
    const buddy = svg.querySelector('.buddy');
    const setPill = () => { pill.textContent = `อาหาร ${Math.min(i + 1, list.length)} / ${list.length}`; };
    /* sit the food on the drawn plate (scene coords 200,300), whatever the card's shape */
    const placeItem = () => {
      if (!item) return;
      const m = svg.getScreenCTM(); if (!m) return;
      const cr = card.getBoundingClientRect();
      const px = m.a * 200 + m.e - cr.left - card.clientLeft, py = m.d * 300 + m.f - cr.top - card.clientTop;
      const w = Math.max(84, Math.min(170, m.a * 165));
      item.style.width = w + 'px';
      item.style.left = px + 'px';
      /* keep the name label clear of the explanation strip at the bottom of short (landscape) cards */
      const H = card.clientHeight;
      item.style.top = Math.max(w / 2 + 8, Math.min(py - w * 0.15, H - 66 - w / 2 - 14)) + 'px';
    };
    life.on(window, 'resize', placeItem);
    const show = () => {
      setPill();
      const f = list[i];
      item = h('div', { class: 'onplate', role: 'img', 'aria-label': f.name }, foodImg(f.id), h('b', { text: f.name }));
      card.append(item);
      placeItem();
      item.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,1.5,.4,1)' });
      item.addEventListener('pointerdown', startDrag);
      if (i > 0) buddy.innerHTML = toothMoodSVG('calm');   // a fresh food: back to the usual face
      if (i === 0) { bubble.set('ลากอาหารใส่ช่องที่ถูกนะ', true); life.timeout(() => bubble.hide(), 4000); }
      else Voice.say(f.name);
    };
    const overBin = (x, y) => [binG, binB].find(b => { const r = b.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; });
    function startDrag(e) {
      if (busy) return;
      e.preventDefault(); Sound.unlock();
      const f = list[i];
      try { item.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
      drag = { id: e.pointerId, el: h('div', { class: 'dragfood' }, h('img', { src: foodIcon(f.id), alt: '' })) };
      document.body.append(drag.el);
      item.style.opacity = '0.25';
      moveDrag(e);
    }
    function moveDrag(e) {
      if (!drag || e.pointerId !== drag.id) return;
      drag.el.style.left = e.clientX + 'px'; drag.el.style.top = e.clientY + 'px';
      const b = overBin(e.clientX, e.clientY);
      binG.classList.toggle('hot', b === binG); binB.classList.toggle('hot', b === binB);
    }
    function endDrag(e) {
      if (!drag || e.pointerId !== drag.id) return;
      const b = overBin(e.clientX, e.clientY);
      drag.el.remove(); drag = null;
      binG.classList.remove('hot'); binB.classList.remove('hot');
      if (item) item.style.opacity = '';
      if (b) decide(b === binG);
    }
    life.on(window, 'pointermove', moveDrag); life.on(window, 'pointerup', endDrag); life.on(window, 'pointercancel', endDrag);
    life.onKill(() => { if (drag) drag.el.remove(); });
    const buddyMood = good => {
      buddy.innerHTML = toothMoodSVG(good ? 'happy' : 'sad');
      buddy.animate(good
        ? [{ transform: 'translateY(0)' }, { transform: 'translateY(-16px)' }, { transform: 'translateY(0)' }, { transform: 'translateY(-8px)' }, { transform: 'translateY(0)' }]
        : [{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(7px)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(0)' }], { duration: good ? 560 : 420 });
    };
    async function decide(goodBin) {
      if (busy || !item) return;
      const f = list[i];
      bubble.hide();
      if (goodBin === f.good) {
        busy = true;
        SFX.good();
        const target = goodBin ? binG : binB;
        const from = centerOf(item);
        item.remove(); item = null;
        await flyImg(foodIcon(f.id), from, centerOf(target), 0.45, 100);
        if (!life.alive) return;
        (goodBin ? pileG : pileB).append(foodImg(f.id));
        target.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.07)' }, { transform: 'scale(1)' }], { duration: 300 });
        why.className = 'why ' + (f.good ? 'good' : 'bad');
        why.textContent = `${f.name}: ${f.why}`;
        Voice.say(f.name + ' ' + f.why);
        buddyMood(true);
        const [x, y] = centerOf(target); FX.sparkle(x, y, 10);
        i++;
        await life.waitVoice(1300);   // the next food comes only after the voice has finished
        if (!life.alive) return;
        busy = false;
        if (i >= list.length) return finish();
        show();
      } else {
        mistakes++;
        SFX.wrong();
        item.animate([{ transform: 'translate(-50%,-50%) rotate(0)' }, { transform: 'translate(-58%,-50%) rotate(-8deg)' }, { transform: 'translate(-42%,-50%) rotate(8deg)' }, { transform: 'translate(-50%,-50%)' }], { duration: 450 });
        why.className = 'why ' + (f.good ? 'good' : 'bad');
        why.textContent = f.good ? `${f.name} ควรกินนะ: ${f.why}` : `${f.name} ไม่ควรกินนะ: ${f.why}`;
        Voice.say(why.textContent);
        buddyMood(false);
        busy = true;                  // let the explanation finish before the child tries again
        await life.waitVoice(600);
        busy = false;
      }
    }
    binG.addEventListener('click', () => decide(true));
    binB.addEventListener('click', () => decide(false));
    const finish = () => {
      setPill(); why.textContent = '';
      const stars = mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1;
      bubble.set('จัดจานครบแล้ว เก่งมาก', true);
      life.afterVoice(() => finishSheet('food36', {
        stars, title: 'จัดจานฟันดีครบแล้ว!',
        pic: `<div class="row center" style="gap:2px">${GOOD_FOODS.map(f => `<img src="${foodIcon(f.id)}" alt="${f.name}" style="width:42px;height:42px">`).join('')}</div>`,
        text: mistakes ? `ตอบผิดไป ${mistakes} ครั้ง ลองใหม่ให้ได้ 3 ดาวนะ` : 'ไม่ผิดเลยสักครั้ง สุดยอด!',
        facts: [['✓', 'ผักผลไม้สด ไข่ นมจืด ดีต่อฟัน'], ['✗', 'ขนมหวาน ลูกอม น้ำอัดลม ทำให้ฟันผุ'], ['2', 'แปรงฟันวันละ 2 ครั้ง ระหว่างมื้อดื่มน้ำเปล่า']]
      }), 1100);
    };
    this.icons = () => FOODS.map(f => [f.id, f.name, foodIcon(f.id)]);   /* for the review sheet in the tests */
    this.debug = () => ({ i, n: list.length, mistakes, food: list[i] ? list[i].id : null, good: list[i] ? list[i].good : null, busy });
    show();
  }
};

/* ---- voice clips: generated by tools/make_voice.py (เปรมวดี). Do not edit by hand. ---- */
Voice.addClips({
  "ปุยฝ้ายหิวแล้ว ป้อนอาหารที่ดีต่อฟันนะ": "__MP3:tts/e4f7d796b3e0.mp3__",
  "อันไหนดีต่อฟันนะ": "__MP3:tts/82e28521ef83.mp3__",
  "ป้อนอะไรดีน้า": "__MP3:tts/86728cadff69.mp3__",
  "หิวอีกแล้ว": "__MP3:tts/de5359625581.mp3__",
  "อิ่มแล้ว ฟันแข็งแรงด้วย ขอบคุณนะ": "__MP3:tts/87d7e01c74ff.mp3__",
  "ลากอาหารใส่ช่องที่ถูกนะ": "__MP3:tts/b4351d8ef554.mp3__",
  "จัดจานครบแล้ว เก่งมาก": "__MP3:tts/25c516e397bb.mp3__",
  "นมจืด ดื่มแล้วฟันแข็งแรง": "__MP3:tts/9115a9a822ed.mp3__",
  "นมจืด": "__MP3:tts/ba49de113571.mp3__",
  "นมจืด มีแคลเซียม ฟันแข็งแรง ไม่มีน้ำตาลเพิ่ม": "__MP3:tts/3251c2ca7931.mp3__",
  "นมจืด ควรกินนะ: มีแคลเซียม ฟันแข็งแรง ไม่มีน้ำตาลเพิ่ม": "__MP3:tts/6e4ca0f35bc8.mp3__",
  "ไข่ต้ม อร่อย แข็งแรง": "__MP3:tts/66ed463ed547.mp3__",
  "ไข่ต้ม": "__MP3:tts/7da3ae9c5f86.mp3__",
  "ไข่ต้ม มีโปรตีน ช่วยให้ร่างกายแข็งแรง": "__MP3:tts/c5a384d6dc5d.mp3__",
  "ไข่ต้ม ควรกินนะ: มีโปรตีน ช่วยให้ร่างกายแข็งแรง": "__MP3:tts/c212a886c242.mp3__",
  "ฟักทอง ผักสีส้ม อร่อยจัง": "__MP3:tts/e87451b04fc3.mp3__",
  "ฟักทอง": "__MP3:tts/0eb4e016c052.mp3__",
  "ฟักทอง ผักสีส้ม มีวิตามินเอ ดีต่อเหงือก": "__MP3:tts/27158f6de46a.mp3__",
  "ฟักทอง ควรกินนะ: ผักสีส้ม มีวิตามินเอ ดีต่อเหงือก": "__MP3:tts/7eaa6a4f25e8.mp3__",
  "กล้วย ผลไม้สด อร่อย": "__MP3:tts/ec9feab47563.mp3__",
  "กล้วย": "__MP3:tts/825a812f7a6b.mp3__",
  "กล้วย ผลไม้สด กินแทนขนมหวานได้": "__MP3:tts/13dfd71ab279.mp3__",
  "กล้วย ควรกินนะ: ผลไม้สด กินแทนขนมหวานได้": "__MP3:tts/75500b5ff81b.mp3__",
  "แตงโม ฉ่ำน้ำ สดชื่น": "__MP3:tts/4d70717ffdc7.mp3__",
  "แตงโม": "__MP3:tts/242c95dec386.mp3__",
  "แตงโม ผลไม้ฉ่ำน้ำ สดชื่น ไม่ติดฟัน": "__MP3:tts/19dfcf542f60.mp3__",
  "แตงโม ควรกินนะ: ผลไม้ฉ่ำน้ำ สดชื่น ไม่ติดฟัน": "__MP3:tts/0ddaade21eda.mp3__",
  "บร็อคโคลี่ ผักสีเขียว เก่งมาก": "__MP3:tts/7c694d5beff9.mp3__",
  "บร็อคโคลี่": "__MP3:tts/6f2b0b82a977.mp3__",
  "บร็อคโคลี่ ผักสีเขียว มีแคลเซียมและวิตามิน": "__MP3:tts/a8314d2906e9.mp3__",
  "บร็อคโคลี่ ควรกินนะ: ผักสีเขียว มีแคลเซียมและวิตามิน": "__MP3:tts/1ec87ef5f3a6.mp3__",
  "อะโวคาโด นุ่มอร่อย": "__MP3:tts/45d7d633f8c7.mp3__",
  "อะโวคาโด": "__MP3:tts/814bf5f00400.mp3__",
  "อะโวคาโด มีไขมันดี ไม่มีน้ำตาล": "__MP3:tts/bd9b4fc705d4.mp3__",
  "อะโวคาโด ควรกินนะ: มีไขมันดี ไม่มีน้ำตาล": "__MP3:tts/aa757acbc46a.mp3__",
  "น้ำอัดลม หวานซ่า ฟันผุนะ ไม่เอาดีกว่า": "__MP3:tts/53bdf1b60a19.mp3__",
  "น้ำอัดลม": "__MP3:tts/5dd82258f48e.mp3__",
  "น้ำอัดลม มีน้ำตาลและกรด กัดเคลือบฟัน": "__MP3:tts/b240bd2a88ac.mp3__",
  "น้ำอัดลม ไม่ควรกินนะ: มีน้ำตาลและกรด กัดเคลือบฟัน": "__MP3:tts/bf6dbc14813e.mp3__",
  "ลูกอม หวานมาก ฟันผุนะ ไม่เอาดีกว่า": "__MP3:tts/2974c5d2e1c3.mp3__",
  "ลูกอม": "__MP3:tts/6a27c00fdfeb.mp3__",
  "ลูกอม อมนาน น้ำตาลเกาะฟันนาน ฟันผุง่าย": "__MP3:tts/378b68b2f03a.mp3__",
  "ลูกอม ไม่ควรกินนะ: อมนาน น้ำตาลเกาะฟันนาน ฟันผุง่าย": "__MP3:tts/08ec95edd4dc.mp3__",
  "ช็อกโกแลต หวานติดฟัน ไม่เอาดีกว่า": "__MP3:tts/a6d43e50a331.mp3__",
  "ช็อกโกแลต": "__MP3:tts/098c4eeb9cfb.mp3__",
  "ช็อกโกแลต หวานมาก ติดฟัน": "__MP3:tts/7a8074fe9995.mp3__",
  "ช็อกโกแลต ไม่ควรกินนะ: หวานมาก ติดฟัน": "__MP3:tts/ae25757e2bbe.mp3__",
  "คุกกี้ หวาน ติดฟัน ไม่เอาดีกว่า": "__MP3:tts/c7ef858138e2.mp3__",
  "คุกกี้": "__MP3:tts/a8c4a0f7c23a.mp3__",
  "คุกกี้ แป้งกับน้ำตาลติดร่องฟัน": "__MP3:tts/b631b85102d5.mp3__",
  "คุกกี้ ไม่ควรกินนะ: แป้งกับน้ำตาลติดร่องฟัน": "__MP3:tts/9d7aa9e46779.mp3__",
  "โดนัท หวานมาก ไม่เอาดีกว่า": "__MP3:tts/839bd5b5fa72.mp3__",
  "โดนัท": "__MP3:tts/767f2764a13d.mp3__",
  "โดนัท แป้งกับน้ำตาลติดฟันง่าย": "__MP3:tts/9895f490cf0f.mp3__",
  "โดนัท ไม่ควรกินนะ: แป้งกับน้ำตาลติดฟันง่าย": "__MP3:tts/0f3850814c88.mp3__",
  "ไอศกรีม หวานเย็น ฟันผุนะ ไม่เอาดีกว่า": "__MP3:tts/097e94b772f8.mp3__",
  "ไอศกรีม": "__MP3:tts/1766f3aa8c6a.mp3__",
  "ไอศกรีม หวานมาก กินบ่อยฟันผุ": "__MP3:tts/8706d75e2b14.mp3__",
  "ไอศกรีม ไม่ควรกินนะ: หวานมาก กินบ่อยฟันผุ": "__MP3:tts/f6cd826fff49.mp3__"
});
/* ---- end of generated voice clips ---- */
