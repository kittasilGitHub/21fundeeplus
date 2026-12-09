/* ================= boot: top buttons, screen-time nudge, the result sheet, start ================= */
function syncTop() {
  $('#btn-sfx').classList.toggle('off', !state.sfx);
  $('#btn-music').classList.toggle('off', !state.music);
}

/* a gentle nudge after a while in the game (WHO: little screen time for under-5s, less is better) */
let childTime = 0, nudged = false;
const NUDGE_AFTER = { '03': 300, '36': 900 };
function nudge() {
  nudged = true;
  openSheet([
    h('div', { class: 'pic', html: (PIC[GAME] || PIC.brush03)() }),
    h('h2', { text: 'พักสายตากันนะ' }),
    h('p', { text: GROUP === '03' ? 'เล่นกันมาสักพักแล้ว ชวนลูกไปแปรงฟันจริงหรือดื่มนมจากแก้วด้วยกัน' : 'เล่นมาสักพักแล้ว ลุกไปแปรงฟันจริงให้ครบ 2 นาที แล้วค่อยกลับมาเล่นต่อ' }),
    h('div', { class: 'row' }, btn('เล่นต่ออีกนิด', 'white', closeSheet), btn('กลับหน้าแรก', 'mint', () => go('home'), 'home'))
  ]);
}

let lastT = performance.now();
function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastT) / 1000)) * (window.__fdpSpeed || 1);
  lastT = now; time += dt;
  try {
    Tw.update(dt);
    if (current && current.update) current.update(dt);
    if (current && current.child && !document.hidden && !sheetEl.classList.contains('open')) {
      childTime += dt;
      if (!nudged && childTime > (NUDGE_AFTER[GROUP] || 600)) nudge();
    }
    FX.update(dt);
    FX.draw();
  } catch (e) { console.error(e); }
  requestAnimationFrame(frame);
}

/* the result sheet a game shows at the end: play again, or back to the cover */
function finishSheet(id, o = {}) {
  const stars = clamp(o.stars || 3, 1, 3);
  markDone(id, stars);
  const g = groupOf(id);
  SFX.win(); FX.confetti(80);
  if (g === '36') [0, 1, 2].forEach(i => { if (i < stars) setTimeout(() => SFX.star(i), 350 + i * 250); });
  const kids = [
    o.pic ? h('div', { class: 'pic', html: o.pic }) : null,
    h('h2', { text: o.title || 'เก่งมาก!' }),
    g === '36' ? h('div', { class: 'bigstars', html: [0, 1, 2].map(i => ICON.star.replace('<svg ', `<svg class="${i < stars ? 'on' : ''}" style="animation-delay:${0.25 + i * 0.25}s" `)).join('') }) : null,
    o.text ? h('p', { text: o.text }) : null,
    o.facts ? h('div', { class: 'facts' }, o.facts.map(([n, t]) => h('div', {}, h('b', { text: n }), h('span', { text: t })))) : null,
    h('div', { class: 'row' },
      btn('เล่นอีกครั้ง', 'white', () => go(id), 'again'),
      btn('กลับหน้าแรก', 'mint', () => go('home'), 'home'))
  ];
  openSheet(kids, { modal: true });
}

function start() {
  fxFit();
  Voice.init();
  syncTop();
  document.body.dataset.group = GROUP;
  $('#btn-home').addEventListener('click', () => { Sound.unlock(); SFX.click(); go('home'); });
  $('#btn-sfx').addEventListener('click', () => { Sound.unlock(); Sound.setSfx(!state.sfx); syncTop(); SFX.click(); });
  $('#btn-music').addEventListener('click', () => { Sound.unlock(); Sound.setMusic(!state.music); syncTop(); SFX.click(); });
  addEventListener('pointerdown', () => { Sound.unlock(); Voice.prime(); }, { capture: true });
  try {
    /* keep the pages for offline use when they are on a website (not inside another page's frame) */
    const hosted = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    let top = true;
    try { top = window.top === window.self; } catch (e) { top = false; }
    if (hosted && top && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
  } catch (e) { /* service workers not allowed in this frame */ }
  /* a game page always opens on its cover (the tap on "เริ่มเล่น" also lets the browser play sound and voice) */
  const r = location.hash.slice(1);
  const first = GAME ? (['guide', 'setup'].includes(r) ? r : 'cover') : (r === 'guide' ? 'guide' : 'hub');
  go(PAGE ? homeView() : first);
  requestAnimationFrame(frame);
}

window.__fdp = {
  go, view: () => currentName, state: () => JSON.parse(JSON.stringify(state)), game: GAME,
  set(o) { Object.assign(state, o); save(); }, reset() { resetState(); },
  debug: () => (current && current.debug ? current.debug() : null),
  cur: () => current,
  iconSVG: appIconSVG, nudge: () => { childTime = 9999; }
};
start();
