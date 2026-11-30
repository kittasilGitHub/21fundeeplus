'use strict';
/* ================= core: stage, input, scenes, ui helpers, particles ================= */
const W = 1280, H = 720;
const INK = '#2a1b5e';
const $ = (s, r = document) => r.querySelector(s);
const stage = $('#stage'), cv = $('#cv'), ctx = cv.getContext('2d'), sceneLayer = $('#scene-ui');
let S = 1, K = 1, time = 0;
const reduceMotion = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();

const store = {
  get(k, d) { try { const v = localStorage.getItem('ld_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('ld_' + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
};

const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeBack = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------- layout: fit a 1280x720 stage into the safe area ---------- */
const safeEl = $('#safe');
function fit() {
  const r = safeEl.getBoundingClientRect();
  const vw = r.width || innerWidth, vh = r.height || innerHeight;
  S = Math.min(vw / W, vh / H);
  const ox = r.left + (vw - W * S) / 2, oy = r.top + (vh - H * S) / 2;
  stage.style.transform = `translate(${ox}px,${oy}px) scale(${S})`;
  K = Math.min(S * (window.devicePixelRatio || 1), 2.4);
  cv.width = Math.max(1, Math.round(W * K));
  cv.height = Math.max(1, Math.round(H * K));
  document.body.classList.toggle('portrait', innerHeight > innerWidth * 1.15 && innerWidth < 900);
}
addEventListener('resize', fit);
addEventListener('orientationchange', () => setTimeout(fit, 250));

/* ---------- input ---------- */
const pointer = { x: W / 2, y: H / 2, down: false, type: 'mouse', id: null, inside: false };
const keys = {};
function toStage(e) { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) / S, (e.clientY - r.top) / S]; }
/* where a held tool actually touches: above the finger on touch screens so the finger does not hide it */
function tip() { return pointer.type === 'touch' ? [pointer.x - 14, pointer.y - 58] : [pointer.x, pointer.y]; }
cv.addEventListener('pointerdown', e => {
  e.preventDefault();
  Sound.unlock();
  if (pointer.down && pointer.id !== e.pointerId) return;
  const [x, y] = toStage(e);
  Object.assign(pointer, { x, y, down: true, type: e.pointerType || 'mouse', id: e.pointerId, inside: true });
  try { cv.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
  if (scene && scene.down) scene.down(x, y, e);
});
cv.addEventListener('pointermove', e => {
  if (pointer.down && e.pointerId !== pointer.id) return;
  const [x, y] = toStage(e);
  pointer.x = x; pointer.y = y; pointer.inside = true;
  if (!pointer.down) pointer.type = e.pointerType || 'mouse';
  if (scene && scene.move) scene.move(x, y, e);
});
function endPointer(e) {
  if (!pointer.down || e.pointerId !== pointer.id) return;
  pointer.down = false; pointer.id = null;
  if (scene && scene.up) scene.up(pointer.x, pointer.y, e);
}
cv.addEventListener('pointerup', endPointer);
cv.addEventListener('pointercancel', endPointer);
cv.addEventListener('lostpointercapture', endPointer);
cv.addEventListener('pointerleave', e => { if (!pointer.down) pointer.inside = false; });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { keys[e.key] = true; if (scene && scene.key) scene.key(e.key, true, e); });
addEventListener('keyup', e => { keys[e.key] = false; if (scene && scene.key) scene.key(e.key, false, e); });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

/* ---------- scenes & routing (#brush, #filling, #food) ---------- */
const scenes = {};
let scene = null, sceneName = '', switching = false;
const fader = $('#fader');
function go(name, opts = {}) {
  if (!scenes[name]) name = 'menu';
  if (switching) return;
  switching = true;
  fader.classList.add('on');
  setTimeout(() => {
    try { if (scene && scene.exit) scene.exit(); } catch (e) { console.error(e); }
    Sound.stopLoops();
    clearSceneUI();
    FX.clear();
    pointer.down = false;
    document.body.classList.remove('tool-cursor');
    scene = scenes[name]; sceneName = name;
    document.body.dataset.scene = name;
    setRoute(name);
    try { if (scene.enter) scene.enter(opts); } catch (e) { console.error(e); }
    fader.classList.remove('on');
    switching = false;
  }, reduceMotion ? 40 : 240);
}
function setRoute(name) {
  const want = name === 'menu' ? '' : '#' + name;
  const now = location.hash === '#' ? '' : location.hash;
  if (now === want) return;
  try {
    if (want) location.hash = name;
    else history.replaceState(null, '', location.pathname + location.search);
  } catch (e) { /* routing not available in this frame */ }
}
addEventListener('hashchange', () => {
  const r = location.hash.slice(1);
  const target = scenes[r] && r !== 'menu' ? r : 'menu';
  if (target !== sceneName) go(target);
});

/* ---------- dom helpers ---------- */
function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid);
  return el;
}
function addUI(el) { sceneLayer.append(el); return el; }
function clearSceneUI() { sceneLayer.innerHTML = ''; hideToast(); closePanel(); }

function makeBanner() {
  const chip = h('span', { class: 'chip' }), txt = h('span', { class: 'txt' }), fill = h('i'), bar = h('div', { class: 'bar' }, fill);
  const el = addUI(h('div', { class: 'banner' }, chip, txt, bar));
  return {
    el,
    set(c, t) {
      chip.textContent = c; txt.textContent = t;
      el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
    },
    progress(p) {
      if (p == null) { bar.style.display = 'none'; return; }
      bar.style.display = ''; fill.style.width = Math.round(clamp(p, 0, 1) * 100) + '%';
    },
    hide(v) { el.style.display = v ? 'none' : ''; }
  };
}

const toastEl = $('#toast');
let toastT = 0;
function toast(msg, kind = '', dur = 2.2) { toastEl.textContent = msg; toastEl.className = 'show ' + kind; toastT = dur; }
function hideToast() { toastEl.className = ''; toastT = 0; }

const panelEl = $('#panel');
function openPanel(content, cls = '') {
  panelEl.innerHTML = '';
  const card = h('div', { class: 'card ' + cls }, content);
  panelEl.append(card);
  panelEl.classList.add('open');
  const f = card.querySelector('button');
  if (f) setTimeout(() => { try { f.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 60);
  return card;
}
function closePanel() { panelEl.classList.remove('open'); panelEl.innerHTML = ''; }

const ICON = {
  play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10-6.5z" fill="currentColor"/></svg>',
  again: '<svg viewBox="0 0 24 24"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/></svg>',
  home: '<svg viewBox="0 0 24 24"><path d="M3.5 11.5 12 4.5l8.5 7"/><path d="M6 10v9.5h12V10"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6"/></svg>'
};
function btn(label, cls, onclick, icon) {
  return h('button', { class: 'btn ' + (cls || ''), type: 'button', html: (icon ? ICON[icon] : '') + label, onclick: e => { Sound.unlock(); SFX.click(); onclick(e); } });
}
const STAR_SVG = '<svg viewBox="0 0 64 64"><path d="M32 5l8.3 17.2 18.9 2.6-13.8 13.1 3.5 18.8L32 47.6l-16.9 9.1 3.5-18.8L4.8 24.8l18.9-2.6z"/></svg>';
function starsEl(n, big) {
  const el = h('div', { class: 'stars' + (big ? ' big' : '') });
  for (let i = 0; i < 3; i++) {
    const s = h('span', { class: 'star' + (i < n ? ' on' : ''), html: STAR_SVG });
    if (big) s.style.animationDelay = (0.25 + i * 0.25) + 's';
    el.append(s);
  }
  if (big) for (let i = 0; i < n; i++) setTimeout(() => SFX.star(i), 300 + i * 250);
  return el;
}
function saveBest(key, stars) { const b = store.get('best_' + key, 0); if (stars > b) store.set('best_' + key, stars); }

/* ---------- particles ---------- */
const FX = {
  list: [],
  add(p) { this.list.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, g: 0, life: 1, t: 0, size: 10, rot: 0, vr: 0, color: '#fff', drag: 0 }, p)); },
  sparkle(x, y, n = 8, colors = ['#ffc83d', '#ffffff', '#35d6bd'], spd = 240) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = rand(spd * 0.35, spd);
      this.add({ type: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, drag: 3, life: rand(0.45, 0.85), size: rand(8, 17), color: pick(colors), rot: rand(0, 3), vr: rand(-5, 5) });
    }
  },
  text(x, y, str, color = '#ffffff', size = 32) { this.add({ type: 'text', x, y, vy: -80, drag: 1.5, life: 1.1, str, color, size }); },
  ring(x, y, color = '#ffffff', size = 60) { this.add({ type: 'ring', x, y, life: 0.5, size, color }); },
  dots(x, y, n, color, spd = 220, g = 500) {
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, sp = rand(60, spd); this.add({ type: 'dot', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80, g, life: rand(0.4, 0.8), size: rand(4, 9), color }); }
  },
  confetti(n = 70) {
    const cols = ['#ffc83d', '#ff5d73', '#35d6bd', '#7b6cff', '#ffffff'];
    for (let i = 0; i < n; i++) this.add({ type: 'conf', x: rand(0, W), y: rand(-260, -20), vx: rand(-60, 60), vy: rand(140, 320), g: 90, life: rand(2.4, 3.6), size: rand(10, 18), color: pick(cols), rot: rand(0, 6), vr: rand(-8, 8) });
  },
  update(dt) {
    for (const p of this.list) {
      p.t += dt; p.vy += p.g * dt;
      if (p.drag) { const f = Math.exp(-p.drag * dt); p.vx *= f; p.vy *= f; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    }
    if (this.list.length) this.list = this.list.filter(p => p.t < p.life);
  },
  draw(c) {
    for (const p of this.list) {
      const k = 1 - p.t / p.life;
      c.save();
      c.globalAlpha = Math.min(1, k * 1.8);
      switch (p.type) {
        case 'spark': drawSpark(c, p.x, p.y, p.size * (0.55 + 0.45 * k), p.rot, p.color); break;
        case 'text':
          c.font = `600 ${p.size}px Mitr, 'Leelawadee UI', Tahoma, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.lineJoin = 'round'; c.lineWidth = 8; c.strokeStyle = INK; c.strokeText(p.str, p.x, p.y); c.fillStyle = p.color; c.fillText(p.str, p.x, p.y);
          break;
        case 'ring':
          c.globalAlpha = k; c.lineWidth = 7 * k + 1; c.strokeStyle = p.color;
          c.beginPath(); c.arc(p.x, p.y, p.size * (1.25 - k * 0.85), 0, Math.PI * 2); c.stroke();
          break;
        case 'conf': c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.color; c.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); break;
        case 'dot': c.fillStyle = p.color; c.beginPath(); c.arc(p.x, p.y, p.size * (0.5 + 0.5 * k), 0, Math.PI * 2); c.fill(); break;
        case 'chip':
          c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.color;
          c.beginPath(); c.moveTo(-p.size, -p.size * 0.4); c.lineTo(p.size * 0.6, -p.size * 0.7); c.lineTo(p.size, p.size * 0.5); c.lineTo(-p.size * 0.3, p.size * 0.7); c.closePath(); c.fill();
          break;
        case 'drop':
          c.translate(p.x, p.y); c.rotate(Math.atan2(p.vy, p.vx) - Math.PI / 2);
          c.fillStyle = p.color; c.beginPath(); c.moveTo(0, -p.size * 1.4); c.quadraticCurveTo(p.size, 0, 0, p.size); c.quadraticCurveTo(-p.size, 0, 0, -p.size * 1.4); c.fill();
          break;
        case 'bubble':
          c.fillStyle = 'rgba(255,255,255,.92)'; c.strokeStyle = 'rgba(120,190,230,.9)'; c.lineWidth = 2;
          c.beginPath(); c.arc(p.x, p.y, p.size, 0, Math.PI * 2); c.fill(); c.stroke();
          break;
        default: break;
      }
      c.restore();
    }
  },
  clear() { this.list.length = 0; }
};

/* ---------- main loop ---------- */
let lastT = performance.now();
function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastT) / 1000));
  lastT = now; time += dt;
  if (toastT > 0 && (toastT -= dt) <= 0) hideToast();
  try {
    if (scene && scene.update) scene.update(dt);
    FX.update(dt);
    ctx.setTransform(K, 0, 0, K, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (scene && scene.draw) scene.draw(ctx);
  } catch (e) { console.error(e); }
  requestAnimationFrame(frame);
}
