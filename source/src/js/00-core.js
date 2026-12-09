'use strict';
/* ================= core: state, helpers, views & routing, sheet, toast, tweens, particles ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const ease = {
  lin: t => t,
  out: t => 1 - Math.pow(1 - t, 3),
  inOut: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  back: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  sine: t => -(Math.cos(Math.PI * t) - 1) / 2
};
const reduceMotion = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
let uidN = 0;
const uid = p => (p || 'u') + (++uidN);
const INK = '#2a1b5e';
let time = 0;

/* ---------- saved progress (this browser only) ---------- */
const STORE_KEY = 'fdp_state_v1';
const DEFAULT_STATE = {
  v: 1, done: {}, stars: {},
  voice: true, sfx: true, music: true
};
const freshState = () => JSON.parse(JSON.stringify(DEFAULT_STATE));
/* earlier versions kept the child's name and photo for a certificate; the games no longer have one, so they are removed */
const OLD_KEYS = ['name', 'photo', 'profileAsked', 'group', 'certDate'];
let storageOK = true, oldFound = false;
function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const o = JSON.parse(raw);
      if (o && typeof o === 'object') {
        OLD_KEYS.forEach(k => { if (k in o) { delete o[k]; oldFound = true; } });
        return Object.assign(freshState(), o);
      }
    }
  } catch (e) { storageOK = false; }
  return freshState();
}
let state = loadState();
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); storageOK = true; return true; } catch (e) { storageOK = false; return false; }
}
if (oldFound) save();
function resetState() {
  const keep = { voice: state.voice, sfx: state.sfx, music: state.music };
  state = Object.assign(freshState(), keep);
  save();
}

/* ---------- the two age groups and their games ---------- */
const GROUPS = {
  '03': { label: '0–3 ปี', name: 'น้องเล็ก', who: 'เล่นคู่กับผู้ปกครอง' },
  '36': { label: '3–6 ปี', name: 'น้องโต', who: 'เล่นเองได้ มีผู้ปกครองอยู่ใกล้ๆ' }
};
const GAMES = {
  '03': ['brush03', 'food03', 'cup03'],
  '36': ['brush36', 'fill36', 'floss36', 'food36', 'cup36']
};
const groupOf = id => (GAMES['03'].includes(id) ? '03' : GAMES['36'].includes(id) ? '36' : '');
/* one game per page: build.mjs writes the game id on <body data-game="...">; index.html (the list of links) has none */
const GAME = groupOf(document.body.dataset.game || '') ? document.body.dataset.game : '';
const GROUP = groupOf(GAME);
/* other single pages (certificate.html): build.mjs writes <body data-page="..."> */
const PAGE = document.body.dataset.page || '';
function markDone(id, stars = 3) {
  const first = !state.done[id];
  state.done[id] = dateKey();   /* the day the game was last finished */
  state.stars[id] = Math.max(state.stars[id] || 0, stars);
  save();
  return { first };
}

/* ---------- dates ---------- */
function dateKey(d = new Date()) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

/* ---------- dom helpers ---------- */
function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) el.append(k);
  return el;
}
/* append children, skipping the ones a condition left out (a bare null would show up as the word "null") */
function put(el, ...kids) { for (const k of kids.flat()) if (k != null && k !== false) el.append(k); return el; }
const SVGNS = 'http://www.w3.org/2000/svg';
function svgEl(markup, attrs = {}) {
  const wrap = document.createElementNS(SVGNS, 'svg');
  for (const [k, v] of Object.entries(attrs)) wrap.setAttribute(k, v);
  wrap.innerHTML = markup;
  return wrap;
}
function svgToClient(svg, x, y) {
  const m = svg.getScreenCTM();
  if (!m) { const r = svg.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
  return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];
}
function clientToSvg(svg, x, y) {
  const m = svg.getScreenCTM();
  if (!m) return [x, y];
  const inv = m.inverse();
  return [inv.a * x + inv.c * y + inv.e, inv.b * x + inv.d * y + inv.f];
}
function centerOf(el) { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }

const ICON = {
  play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10-6.5z" fill="currentColor" stroke="none"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M19 12H6M11 6l-6 6 6 6"/></svg>',
  home: '<svg viewBox="0 0 24 24"><path d="M3.5 11.5 12 4.5l8.5 7"/><path d="M6 10v9.5h12V10"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  again: '<svg viewBox="0 0 24 24"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3 5.5 5.5"/></svg>',
  cup: '<svg viewBox="0 0 24 24"><path d="M6 6h12l-1.4 13.2a2 2 0 0 1-2 1.8H9.4a2 2 0 0 1-2-1.8z"/><path d="M6.3 9H3.8a1.8 1.8 0 0 0 0 3.6h2.9M17.7 9h2.5a1.8 1.8 0 0 1 0 3.6h-2.9"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>',
  swap: '<svg viewBox="0 0 24 24"><path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5"/></svg>',
  image: '<svg viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M4 17.5l5-4.5 4 3.5 3-2.5 4.5 3.5"/></svg>',
  camera: '<svg viewBox="0 0 24 24"><path d="M4 8.5h3.2L9 6h6l1.8 2.5H20v10.5H4z"/><circle cx="12" cy="13.3" r="3.4"/></svg>',
  move: '<svg viewBox="0 0 24 24"><path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M4.5 7h15M10 7V4.5h4V7M6.5 7l1 13h9l1-13"/></svg>',
  save: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5"/><path d="M4.5 16.5V20h15v-3.5"/></svg>',
  share: '<svg viewBox="0 0 24 24"><circle cx="17.5" cy="5.5" r="2.5"/><circle cx="6.5" cy="12" r="2.5"/><circle cx="17.5" cy="18.5" r="2.5"/><path d="M8.7 10.8l6.6-4M8.7 13.2l6.6 4"/></svg>'
};
function btn(label, cls, onclick, icon) {
  return h('button', {
    class: 'btn ' + (cls || ''), type: 'button', html: (icon ? ICON[icon] : '') + '<span>' + esc(label) + '</span>',
    onclick: e => { Sound.unlock(); SFX.click(); onclick(e); }
  });
}

/* ---------- toast ---------- */
const toastEl = $('#toast');
let toastTimer = 0;
function toast(msg, kind = '', ms = 2200) {
  toastEl.textContent = msg; toastEl.className = 'show ' + kind;
  clearTimeout(toastTimer); toastTimer = setTimeout(hideToast, ms);
}
function hideToast() { toastEl.className = ''; }

/* ---------- sheet (in-page dialog; alert/confirm are blocked in some frames) ---------- */
const sheetEl = $('#sheet');
let sheetClose = null;
function openSheet(content, opts = {}) {
  sheetEl.innerHTML = '';
  const card = h('div', { class: 'sheet-card ' + (opts.cls || '') }, content);
  sheetEl.append(card);
  sheetEl.classList.add('open');
  if (opts.modal) sheetEl.dataset.modal = '1'; else delete sheetEl.dataset.modal;
  sheetClose = opts.onClose || null;
  const f = card.querySelector('button');
  if (f) setTimeout(() => { try { f.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 60);
  return card;
}
function closeSheet() {
  if (!sheetEl.classList.contains('open')) return;
  sheetEl.classList.remove('open'); sheetEl.innerHTML = ''; delete sheetEl.dataset.modal;
  const f = sheetClose; sheetClose = null;
  if (f) try { f(); } catch (e) { console.error(e); }
}
sheetEl.addEventListener('click', e => { if (e.target === sheetEl && !sheetEl.dataset.modal) closeSheet(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !sheetEl.dataset.modal) closeSheet(); });
function confirmSheet(title, text, okLabel = 'ตกลง', cancelLabel = 'ยกเลิก', okCls = 'berry') {
  return new Promise(res => {
    let done = false;
    const finish = v => { if (done) return; done = true; closeSheet(); res(v); };
    openSheet([
      h('h2', { text: title }),
      text ? h('p', { text }) : null,
      h('div', { class: 'row' }, btn(cancelLabel, 'white', () => finish(false)), btn(okLabel, okCls, () => finish(true)))
    ], { onClose: () => { if (!done) { done = true; res(false); } } });
  });
}

/* ---------- per-view life: timers that die with the view ---------- */
function makeLife() {
  const timers = new Set(), offs = [];
  let alive = true;
  return {
    get alive() { return alive; },
    timeout(fn, ms) { const id = setTimeout(() => { timers.delete(id); if (alive) fn(); }, ms); timers.add(id); return id; },
    clear(id) { clearTimeout(id); timers.delete(id); },
    wait(ms) { return new Promise(res => this.timeout(res, ms)); },
    /* like timeout, but also waits until the voice guide has finished its sentence (at most 10 s),
       so the next step never cuts the voice off */
    afterVoice(fn, ms = 0) {
      const t0 = performance.now(); let heard = false;
      const tick = () => {
        const el = performance.now() - t0, busy = Voice.busy();
        if (busy) heard = true;
        if (el >= 10000 || (el >= ms && !busy)) this.timeout(fn, heard && el < 10000 ? 250 : 0);
        else this.timeout(tick, 100);
      };
      this.timeout(tick, Math.min(ms, 100));
    },
    waitVoice(ms) { return new Promise(res => this.afterVoice(res, ms)); },
    on(el, ev, fn, o) { el.addEventListener(ev, fn, o); offs.push(() => el.removeEventListener(ev, fn, o)); },
    onKill(fn) { offs.push(fn); },
    kill() { alive = false; timers.forEach(id => clearTimeout(id)); timers.clear(); offs.forEach(f => { try { f(); } catch (e) { console.error(e); } }); offs.length = 0; }
  };
}

/* ---------- tweens (cleared when the view changes; awaiting code simply stops) ---------- */
const Tw = {
  list: [],
  update(dt) {
    if (!this.list.length) return;
    const now = this.list.slice();
    for (const a of now) {
      a.t += dt;
      const k = Math.min(1, a.t / a.dur);
      try { a.fn(a.ez(k)); } catch (e) { console.error(e); }
      if (k >= 1) { const i = this.list.indexOf(a); if (i >= 0) this.list.splice(i, 1); a.res(); }
    }
  },
  clear() { this.list.length = 0; }
};
function tween(sec, fn, ez = ease.inOut) {
  return new Promise(res => {
    if (reduceMotion) sec = Math.min(sec, 0.12);
    if (sec <= 0) { fn(1); res(); return; }
    Tw.list.push({ t: 0, dur: sec, fn, ez, res });
  });
}

/* ---------- particles on a full-window canvas (client coordinates) ---------- */
const fxCv = $('#fx'), fxc = fxCv.getContext('2d');
let fxDpr = 1;
function fxFit() {
  fxDpr = Math.min(2, window.devicePixelRatio || 1);
  fxCv.width = Math.max(1, Math.round(innerWidth * fxDpr));
  fxCv.height = Math.max(1, Math.round(innerHeight * fxDpr));
}
addEventListener('resize', fxFit);
const FX = {
  list: [],
  add(p) { this.list.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, g: 0, life: 1, t: 0, size: 10, rot: 0, vr: 0, color: '#fff', drag: 0 }, p)); },
  n(k) { return reduceMotion ? Math.ceil(k / 3) : k; },
  sparkle(x, y, n = 10, colors = ['#ffcf4a', '#ffffff', '#ff6b8b', '#8fdcff'], spd = 260) {
    for (let i = 0; i < this.n(n); i++) {
      const a = Math.random() * Math.PI * 2, sp = rand(spd * 0.35, spd);
      this.add({ type: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, drag: 3, life: rand(0.5, 0.9), size: rand(9, 18), color: pick(colors), rot: rand(0, 3), vr: rand(-5, 5) });
    }
  },
  hearts(x, y, n = 6, spd = 160) {
    for (let i = 0; i < this.n(n); i++) this.add({ type: 'heart', x: x + rand(-30, 30), y: y + rand(-10, 10), vx: rand(-spd, spd) * 0.4, vy: -rand(spd * 0.5, spd), drag: 1.2, life: rand(1, 1.6), size: rand(12, 22), color: pick(['#ff6b8b', '#ff9db4', '#ff4f7a']) });
  },
  drops(x, y, n = 8, color = '#5cc4f2') {
    for (let i = 0; i < this.n(n); i++) { const a = rand(-2.6, -0.5); const sp = rand(80, 220); this.add({ type: 'drop', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 700, life: rand(0.5, 0.9), size: rand(5, 9), color }); }
  },
  bubbles(x, y, n = 6) {
    for (let i = 0; i < this.n(n); i++) this.add({ type: 'bubble', x: x + rand(-24, 24), y: y + rand(-8, 8), vx: rand(-30, 30), vy: -rand(40, 110), drag: 0.6, life: rand(0.8, 1.5), size: rand(5, 12) });
  },
  dots(x, y, n, color, spd = 220, g = 500) {
    for (let i = 0; i < this.n(n); i++) { const a = Math.random() * Math.PI * 2, sp = rand(60, spd); this.add({ type: 'dot', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80, g, life: rand(0.4, 0.8), size: rand(4, 9), color }); }
  },
  ring(x, y, color = '#ffffff', size = 60) { this.add({ type: 'ring', x, y, life: 0.5, size, color }); },
  confetti(n = 80) {
    const cols = ['#ffcf4a', '#ff6b8b', '#3fbf7f', '#8fdcff', '#c9c1ff', '#ffffff'];
    for (let i = 0; i < this.n(n); i++) this.add({ type: 'conf', x: rand(0, innerWidth), y: rand(-240, -20), vx: rand(-50, 50), vy: rand(130, 300), g: 80, life: rand(2.4, 3.6), size: rand(10, 17), color: pick(cols), rot: rand(0, 6), vr: rand(-8, 8) });
  },
  text(x, y, str, color = '#ffffff', size = 30) { this.add({ type: 'text', x, y, vy: -70, drag: 1.4, life: 1.2, str, color, size }); },
  update(dt) {
    for (const p of this.list) {
      p.t += dt; p.vy += p.g * dt;
      if (p.drag) { const f = Math.exp(-p.drag * dt); p.vx *= f; p.vy *= f; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    }
    if (this.list.length) this.list = this.list.filter(p => p.t < p.life);
  },
  draw() {
    const c = fxc;
    c.setTransform(fxDpr, 0, 0, fxDpr, 0, 0);
    c.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of this.list) {
      const k = 1 - p.t / p.life;
      c.save();
      c.globalAlpha = Math.min(1, k * 1.8);
      switch (p.type) {
        case 'spark': {
          const s = p.size * (0.55 + 0.45 * k);
          c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.color;
          c.beginPath();
          for (let i = 0; i < 8; i++) { const r = i % 2 ? s * 0.34 : s; const a = i * Math.PI / 4; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
          c.closePath(); c.fill();
          break;
        }
        case 'heart': {
          const s = p.size;
          c.translate(p.x, p.y); c.scale(s / 20, s / 20); c.fillStyle = p.color; c.strokeStyle = INK; c.lineWidth = 2.4;
          c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-14, -4, -8, -16, 0, -8); c.bezierCurveTo(8, -16, 14, -4, 0, 6); c.closePath(); c.fill(); c.stroke();
          break;
        }
        case 'drop':
          c.translate(p.x, p.y); c.rotate(Math.atan2(p.vy, p.vx) - Math.PI / 2);
          c.fillStyle = p.color; c.beginPath(); c.moveTo(0, -p.size * 1.4); c.quadraticCurveTo(p.size, 0, 0, p.size); c.quadraticCurveTo(-p.size, 0, 0, -p.size * 1.4); c.fill();
          break;
        case 'bubble':
          c.fillStyle = 'rgba(255,255,255,.88)'; c.strokeStyle = 'rgba(69,182,236,.9)'; c.lineWidth = 2;
          c.beginPath(); c.arc(p.x, p.y, p.size, 0, Math.PI * 2); c.fill(); c.stroke();
          break;
        case 'dot': c.fillStyle = p.color; c.beginPath(); c.arc(p.x, p.y, p.size * (0.5 + 0.5 * k), 0, Math.PI * 2); c.fill(); break;
        case 'chip':
          c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.color;
          c.beginPath(); c.moveTo(-p.size, -p.size * 0.4); c.lineTo(p.size * 0.6, -p.size * 0.7); c.lineTo(p.size, p.size * 0.5); c.lineTo(-p.size * 0.3, p.size * 0.7); c.closePath(); c.fill();
          break;
        case 'ring':
          c.globalAlpha = k; c.lineWidth = 6 * k + 1; c.strokeStyle = p.color;
          c.beginPath(); c.arc(p.x, p.y, p.size * (1.25 - k * 0.85), 0, Math.PI * 2); c.stroke();
          break;
        case 'conf':
          c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.color; c.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
          break;
        case 'text':
          c.font = `600 ${p.size}px Mitr, 'Leelawadee UI', Tahoma, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = INK; c.strokeText(p.str, p.x, p.y); c.fillStyle = p.color; c.fillText(p.str, p.x, p.y);
          break;
        default: break;
      }
      c.restore();
    }
  },
  clear() { this.list.length = 0; }
};

/* ---------- views & routing ---------- */
const views = {};
const viewEl = $('#view'), fader = $('#fader');
let current = null, currentName = '', switching = false, L = makeLife(), queued = null;
function homeView() { return PAGE === 'cert' ? 'cert' : GAME ? 'cover' : 'hub'; }
/* a game page shows its own game only; the list page shows the list and the parent guide */
function resolveView(name) {
  if (name === 'home' || !views[name]) return homeView();
  if (PAGE) return homeView();
  if (GAME) return (groupOf(name) && name !== GAME) || name === 'hub' ? homeView() : name;
  return name === 'guide' ? name : homeView();
}
function go(name, opts = {}) {
  name = resolveView(name);
  if (switching) { queued = [name, opts]; return; }
  switching = true;
  fader.classList.add('on');
  setTimeout(() => {
    try { if (current && current.exit) current.exit(); } catch (e) { console.error(e); }
    L.kill(); Tw.clear(); FX.clear(); Voice.stop(); Sound.stopLoops();
    closeSheet(); hideToast();
    viewEl.innerHTML = ''; viewEl.className = '';
    current = views[name]; currentName = name;
    document.body.dataset.view = name;
    $('#top-title').textContent = typeof current.title === 'function' ? current.title() : (current.title || '');
    fitTitle();
    L = makeLife();
    setRoute(name);
    Music.want(current.music === undefined ? 'day' : current.music);
    try { current.enter(viewEl, opts); } catch (e) { console.error(e); }
    viewEl.scrollTop = 0;
    fader.classList.remove('on');
    switching = false;
    if (queued) { const q = queued; queued = null; go(q[0], q[1]); }
  }, reduceMotion ? 30 : 190);
}
/* the top-bar title stays on one line: on a narrow phone it gets a little smaller rather than cut off */
function fitTitle() {
  const el = $('#top-title');
  el.style.fontSize = '';
  let px = parseFloat(getComputedStyle(el).fontSize) || 19;
  while (el.scrollWidth > el.clientWidth + 1 && px > 13) { px -= 1; el.style.fontSize = px + 'px'; }
}
addEventListener('resize', () => fitTitle());
function setRoute(name) {
  const want = name === homeView() ? '' : '#' + name;
  const now = location.hash === '#' ? '' : location.hash;
  if (now === want) return;
  try {
    if (want) location.hash = name;
    else history.replaceState(null, '', location.pathname + location.search);
  } catch (e) { /* routing not available in this frame */ }
}
addEventListener('hashchange', () => {
  const target = resolveView(location.hash.slice(1));
  if (target !== currentName) go(target);
});

/* speech bubble helper used by the child scenes */
function makeBubble(parent, cls = '') {
  const el = h('div', { class: 'bubble ' + cls, 'aria-live': 'polite' });
  parent.append(el);
  const forcedLow = / low/.test(' ' + cls);
  return {
    el,
    set(text, speak = true, who = null) {
      const ch = parent.clientHeight;
      el.classList.toggle('low', forcedLow || (ch > 0 && ch < 330));
      el.textContent = text || '';
      el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
      if (text && speak) { const ok = Voice.say(text); if (who && who.talk) who.talk(ok ? Math.min(3.2, 0.5 + text.length * 0.07) : 0.9); }
    },
    hide() { el.textContent = ''; }
  };
}

/* level chips for games with ด่าน */
function makeLevels(n, labels = []) {
  const el = h('div', { class: 'levels', role: 'list', 'aria-label': 'ด่าน' });
  for (let i = 0; i < n; i++) el.append(h('div', { class: 'lv', role: 'listitem' }, h('i', { text: String(i + 1) }), labels[i] ? h('b', { text: labels[i] }) : null));
  return {
    el,
    set(cur) { $$('.lv', el).forEach((d, i) => { d.classList.toggle('done', i < cur); d.classList.toggle('now', i === cur); }); }
  };
}
