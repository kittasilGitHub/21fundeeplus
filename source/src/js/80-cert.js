/* ================= เกียรติบัตร (certificate.html): the grown-up picks a photo, types the child's name, saves a picture =================
   The photo and the name stay in this page only: nothing is saved in the browser and nothing is sent anywhere. */
const CERT_W = 1600, CERT_H = 900;
/* the photo fills the left side and fades out to the right */
const PH_X = 0, PH_Y = 0, PH_W = 960, PH_H = 900;
/* the text block on the right */
const RC = 1205;
const CERT_THEMES = {
  hero: { label: 'ฮีโร่', head: 'ฮีโร่ฟันดีตัวจิ๋ว', sub: 'ยิ้มสดใส ใจเกินร้อย!', grad: ['#ffb51f', '#ff6a1f', '#ec2f3c'] },
  space: { label: 'อวกาศ', head: 'เก่งไม่ธรรมดา!', sub: 'แปรงฟัน ดูแลฟันได้เองแล้ว', grad: ['#ff5cae', '#e5228a'] },
  forest: { label: 'นักสำรวจ', head: 'นักสำรวจฟันดี', sub: 'ดูแลฟันเก่งทุกวัน!', grad: ['#34c157', '#11843a'] },
  art: { label: 'ศิลปิน', head: 'ตั้งใจดีมาก!', sub: 'ดูแลฟันได้อย่างต่อเนื่อง', grad: ['#ff6fb0', '#e3287f'] },
  sport: { label: 'นักกีฬา', head: 'ปลดล็อกความเก่ง', sub: 'ดูแลฟันได้เยี่ยม!', grad: ['#25b54e', '#e6287f'] }
};
const CERT_TIPS = [
  { icon: 'brush', bg: '#f1e9ff', lines: ['แปรงฟัน', 'เช้า-ก่อนนอน'] },
  { icon: 'tube', bg: '#ebe9ff', lines: ['ยาสีฟัน', 'ฟลูออไรด์', 'ใช้ตั้งแต่ซี่แรก'] },
  { icon: 'bottle', bg: '#fff3d4', lines: ['เลิกขวดนม', 'ลดหวาน'] },
  { icon: 'dentist', bg: '#e0f6f2', lines: ['ตรวจฟัน', 'หาหมอฟัน'] }
];
/* everything the grown-up chose (in memory only) */
const cert = { img: null, crop: null, photo: null, name: '', theme: 'hero', head: CERT_THEMES.hero.head, sub: CERT_THEMES.hero.sub, editedHead: false, editedSub: false };
const CERT_FRAMED = (() => { try { return window.top !== window.self; } catch (e) { return true; } })();

/* ---------- pictures used on the certificate (svg drawn into the canvas) ---------- */
function certSvgImage(markup, w, hh) {
  const svg = markup.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${hh}" `);
  return new Promise(res => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}
/* pictures from src/img, embedded into the page by the build (see srcOf in build.mjs) */
const CERT_LOGO = '__IMG:logo-21plus.png__';   // 21+ วันฟันดี logo, bottom-left of the bar
const CERT_MASCOT = '__IMG:logofundee.png__';  // superhero tooth mascot, bottom-left of the picture
function certPngImage(src) {
  return new Promise(res => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = src;
  });
}
function tipIconSVG(k) {
  const ink = C.ink;
  if (k === 'brush') return `<svg viewBox="0 0 100 100"><g transform="translate(26 74) rotate(-45) scale(.6)">${toothbrushSVG('#ff6b8b')}</g></svg>`;
  if (k === 'tube') return `<svg viewBox="0 0 100 100"><g transform="rotate(-32 50 52)"><path d="M14 36H70L80 44V60L70 68H14Q10 52 14 36Z" fill="#69b8ff" stroke="${ink}" stroke-width="4.5" stroke-linejoin="round"/>
    <rect x="80" y="45" width="10" height="14" rx="2" fill="#fff" stroke="${ink}" stroke-width="4"/><path d="M24 46H62" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M24 56H50" stroke="#2f6fe0" stroke-width="4" stroke-linecap="round"/><path d="M14 36V68" stroke="${ink}" stroke-width="4.5"/></g></svg>`;
  if (k === 'bottle') return `<svg viewBox="0 0 100 100"><g transform="translate(50 56) scale(.78)">${bottleMarkup(1)}</g><path d="M20 22L80 84" stroke="#ff4f68" stroke-width="9" stroke-linecap="round"/></svg>`;
  return `<svg viewBox="0 0 100 100"><g transform="translate(44 58) scale(.42)">${toothBuddySVG()}</g><path d="M74 44L88 70" stroke="${ink}" stroke-width="6" stroke-linecap="round"/><circle cx="72" cy="36" r="12" fill="#cfeaff" stroke="${ink}" stroke-width="4.5"/></svg>`;
}
let certPics = null;
function certPictures() {
  if (!certPics) {
    certPics = Promise.all([
      certPngImage(CERT_MASCOT),
      certSvgImage(`<svg viewBox="-110 -130 220 250">${toothBuddySVG()}</svg>`, 220, 250),
      certPngImage(CERT_LOGO),
      ...CERT_TIPS.map(t => certSvgImage(tipIconSVG(t.icon), 200, 200))
    ]).then(([hero, tooth, logo, ...tips]) => ({ hero, tooth, logo, tips }));
  }
  return certPics;
}
let certFontsReady = null;
function certFonts() {
  if (!certFontsReady) {
    certFontsReady = Promise.all(['500 40px Mitr', '600 40px Mitr', '700 40px Mali', '600 40px Mali']
      .map(f => document.fonts ? document.fonts.load(f, 'กขฟันดี') : null)).catch(() => { });
  }
  return certFontsReady;
}

/* ---------- drawing helpers ---------- */
const MITR = "Mitr, 'Leelawadee UI', Tahoma, sans-serif", MALI = "Mali, 'Leelawadee UI', Tahoma, sans-serif";
function seeded(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function rrect(c, x, y, w, hh, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + hh, r); c.arcTo(x + w, y + hh, x, y + hh, r); c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function starAt(c, x, y, r, inner = 0.46) { c.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * inner : r, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); }
function twinkle(c, x, y, r, col = '#fff') {
  c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r);
  c.fillStyle = col; c.fill();
}
function fitText(c, txt, maxW, size, weight, family, min = 24) {
  let s = size; c.font = `${weight} ${s}px ${family}`;
  while (c.measureText(txt).width > maxW && s > min) { s -= 2; c.font = `${weight} ${s}px ${family}`; }
  return s;
}
function crownAt(c, x, y, w, rot = 0) {
  const hh = w * 0.62;
  c.save(); c.translate(x, y); c.rotate(rot);
  const g = c.createLinearGradient(0, -hh / 2, 0, hh / 2); g.addColorStop(0, '#fff07a'); g.addColorStop(1, '#f2a91f');
  c.beginPath(); c.moveTo(-w / 2, hh * 0.32); c.lineTo(-w / 2, -hh * 0.3); c.lineTo(-w * 0.24, 0); c.lineTo(0, -hh * 0.5); c.lineTo(w * 0.24, 0); c.lineTo(w / 2, -hh * 0.3); c.lineTo(w / 2, hh * 0.32); c.closePath();
  c.fillStyle = g; c.fill(); c.lineJoin = 'round'; c.lineWidth = Math.max(2, w * 0.045); c.strokeStyle = '#c9860e'; c.stroke();
  c.fillStyle = '#ffd23a'; rrect(c, -w / 2, hh * 0.2, w, hh * 0.22, w * 0.05); c.fill(); c.stroke();
  [[-w / 2, -hh * 0.3], [0, -hh * 0.5], [w / 2, -hh * 0.3]].forEach(([px, py]) => { c.beginPath(); c.arc(px, py, w * 0.07, 0, Math.PI * 2); c.fillStyle = '#fff6b0'; c.fill(); c.stroke(); });
  c.beginPath(); c.arc(0, hh * 0.31, w * 0.06, 0, Math.PI * 2); c.fillStyle = '#ff5c8a'; c.fill();
  c.restore();
}
function laurelAt(c, x, y, s, dir) {
  c.save(); c.translate(x, y); c.scale(dir * s, s);
  c.strokeStyle = '#d9a01c'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(18, 52); c.quadraticCurveTo(-22, 10, 2, -50); c.stroke();
  for (let i = 0; i < 5; i++) {
    const t = i / 4, px = 18 * (1 - t) * (1 - t) + 2 * (-22) * t * (1 - t) * 1 + 2 * t * t, py = 52 * (1 - t) * (1 - t) + 2 * 10 * t * (1 - t) - 50 * t * t;
    [[-1, -0.7], [1, 0.5]].forEach(([side, a]) => {
      c.save(); c.translate(px, py); c.rotate(a - t * 0.5);
      c.beginPath(); c.ellipse(side * 13, 0, 14, 6.5, 0, 0, Math.PI * 2);
      c.fillStyle = side < 0 ? '#ffd24a' : '#f3b62b'; c.fill(); c.restore();
    });
  }
  c.restore();
}

/* ---------- backgrounds, one per theme ---------- */
function cloud(c, x, y, s, a = 0.95) {
  c.save(); c.globalAlpha = a; c.fillStyle = '#fff';
  [[0, 0, 60], [55, -20, 70], [120, 0, 58], [60, 18, 60]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); c.fill(); });
  c.restore();
}
function drawBackground(c, theme) {
  const W = CERT_W, Hh = CERT_H, r = seeded(theme.length * 977 + 13);
  let g;
  if (theme === 'hero') {
    g = c.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, '#8fd0ff'); g.addColorStop(0.55, '#d8f0ff'); g.addColorStop(1, '#ffffff');
    c.fillStyle = g; c.fillRect(0, 0, W, Hh);
    c.save(); c.globalAlpha = 0.28; c.fillStyle = '#fff';
    for (let i = 0; i < 9; i++) { const a = -0.15 + i * 0.2; c.beginPath(); c.moveTo(380, -60); c.lineTo(380 + Math.cos(a) * 1900, -60 + Math.sin(a) * 1900); c.lineTo(380 + Math.cos(a + 0.08) * 1900, -60 + Math.sin(a + 0.08) * 1900); c.closePath(); c.fill(); }
    c.restore();
    cloud(c, 820, 640, 1.4, 0.9); cloud(c, 1350, 690, 1.6, 0.85); cloud(c, -40, 560, 1.3, 0.8); cloud(c, 1420, 80, 0.8, 0.7);
    c.save(); c.globalAlpha = 0.85; c.fillStyle = '#ff4b4b';
    c.beginPath(); c.moveTo(0, 420); c.bezierCurveTo(140, 470, 220, 620, 120, 760); c.lineTo(0, 760); c.closePath(); c.fill(); c.restore();
    [[70, 90, 26, '#ffd23a'], [130, 150, 18, '#ffd23a'], [40, 220, 14, '#ffd23a']].forEach(([x, y, rr, col]) => { c.save(); c.translate(x, y); c.rotate(0.4); c.fillStyle = col; rrect(c, -rr * 0.3, -rr * 1.6, rr * 0.6, rr * 2.4, rr * 0.3); c.fill(); c.restore(); });
  } else if (theme === 'space') {
    g = c.createRadialGradient(600, 300, 50, 700, 400, 1200); g.addColorStop(0, '#7d62e6'); g.addColorStop(0.5, '#4a33a8'); g.addColorStop(1, '#241760');
    c.fillStyle = g; c.fillRect(0, 0, W, Hh);
    for (let i = 0; i < 140; i++) { c.globalAlpha = 0.4 + r() * 0.6; c.fillStyle = '#fff'; c.beginPath(); c.arc(r() * W, r() * Hh, r() * 2.6 + 0.6, 0, Math.PI * 2); c.fill(); }
    c.globalAlpha = 1;
    [[260, 320, 22], [880, 60, 18], [70, 420, 14], [1540, 330, 16]].forEach(([x, y, rr]) => twinkle(c, x, y, rr, '#fff3b0'));
    g = c.createLinearGradient(0, 560, 0, Hh); g.addColorStop(0, '#d9ccff'); g.addColorStop(1, '#f3eeff');
    c.fillStyle = g; c.beginPath(); c.moveTo(0, 700); c.bezierCurveTo(400, 600, 900, 640, W, 560); c.lineTo(W, Hh); c.lineTo(0, Hh); c.closePath(); c.fill();
    c.fillStyle = 'rgba(160,140,230,.5)'; [[1050, 690, 50, 14], [1380, 640, 36, 10], [700, 700, 40, 11]].forEach(([x, y, rx, ry]) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); });
    /* planet */
    c.save(); c.translate(90, 600);
    c.fillStyle = '#c7b5ff'; c.beginPath(); c.arc(0, 0, 54, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#ede6ff'; c.lineWidth = 8; c.beginPath(); c.ellipse(0, 0, 96, 22, -0.25, 0, Math.PI * 2); c.stroke(); c.restore();
    /* rocket */
    c.save(); c.translate(150, 130); c.rotate(0.75);
    const fl = c.createLinearGradient(0, 60, 0, 170); fl.addColorStop(0, '#ffe05a'); fl.addColorStop(1, 'rgba(255,120,40,0)');
    c.fillStyle = fl; c.beginPath(); c.moveTo(-22, 58); c.quadraticCurveTo(0, 190, 22, 58); c.fill();
    c.fillStyle = '#ff4b5c'; c.beginPath(); c.moveTo(-30, 20); c.lineTo(-56, 64); c.lineTo(-24, 54); c.fill(); c.beginPath(); c.moveTo(30, 20); c.lineTo(56, 64); c.lineTo(24, 54); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(0, -80); c.bezierCurveTo(44, -40, 34, 40, 26, 60); c.lineTo(-26, 60); c.bezierCurveTo(-34, 40, -44, -40, 0, -80); c.fill();
    c.fillStyle = '#ff4b5c'; c.beginPath(); c.moveTo(0, -80); c.bezierCurveTo(18, -64, 26, -50, 30, -40); c.lineTo(-30, -40); c.bezierCurveTo(-26, -50, -18, -64, 0, -80); c.fill();
    c.fillStyle = '#5fb8ff'; c.strokeStyle = '#d7e3ff'; c.lineWidth = 6; c.beginPath(); c.arc(0, -6, 15, 0, Math.PI * 2); c.fill(); c.stroke();
    c.restore();
  } else if (theme === 'forest') {
    g = c.createLinearGradient(0, 0, W, Hh); g.addColorStop(0, '#a8df8e'); g.addColorStop(0.5, '#dff5c7'); g.addColorStop(1, '#f4fbe6');
    c.fillStyle = g; c.fillRect(0, 0, W, Hh);
    for (let i = 0; i < 26; i++) { c.globalAlpha = 0.15 + r() * 0.3; c.fillStyle = r() < 0.5 ? '#ffffff' : '#fff7c0'; c.beginPath(); c.arc(r() * W, r() * Hh * 0.8, 10 + r() * 40, 0, Math.PI * 2); c.fill(); }
    c.globalAlpha = 1;
    c.fillStyle = '#8a6a44'; c.beginPath(); c.moveTo(40, 0); c.bezierCurveTo(70, 200, 20, 400, 60, 720); c.lineTo(0, 720); c.lineTo(0, 0); c.fill();
    const leaf = (x, y, s, a, col) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 44 * s, 18 * s, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-40 * s, 0); c.lineTo(40 * s, 0); c.stroke(); c.restore(); };
    for (let i = 0; i < 16; i++) leaf(r() * 260, r() * 160, 0.8 + r() * 0.8, r() * 3, ['#3d9a3d', '#5cb84a', '#2f7f35'][i % 3]);
    for (let i = 0; i < 14; i++) leaf(W - r() * 240, r() * 140, 0.8 + r() * 0.8, r() * 3, ['#3d9a3d', '#5cb84a', '#2f7f35'][i % 3]);
    for (let i = 0; i < 10; i++) leaf(W - r() * 200, Hh - 160 - r() * 120, 0.7 + r() * 0.6, r() * 3, ['#5cb84a', '#7ccf5a'][i % 2]);
    [[300, 220, 22], [1520, 300, 18], [900, 120, 16]].forEach(([x, y, rr]) => twinkle(c, x, y, rr, '#ffffff'));
  } else if (theme === 'art') {
    g = c.createLinearGradient(0, 0, W, Hh); g.addColorStop(0, '#ffe0ec'); g.addColorStop(0.5, '#efe4ff'); g.addColorStop(1, '#fff2dc');
    c.fillStyle = g; c.fillRect(0, 0, W, Hh);
    const blob = (x, y, s, col) => { c.save(); c.globalAlpha = 0.45; c.fillStyle = col; c.beginPath(); for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI * 2, rr = s * (0.75 + 0.25 * Math.sin(i * 2.7 + x)); c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); c.restore(); };
    blob(80, 120, 120, '#ffc0d6'); blob(1500, 120, 110, '#c9d8ff'); blob(1450, 620, 130, '#ffe1a8'); blob(60, 700, 110, '#c6f0e0'); blob(880, 60, 60, '#ffd2f0');
    const stroke = (x, y, w, a, col) => { c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = 0.55; c.strokeStyle = col; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(w / 2, -30, w, 0); c.stroke(); c.restore(); };
    stroke(40, 360, 180, -0.4, '#ff8fb8'); stroke(1380, 420, 170, 0.5, '#8fb8ff'); stroke(1300, 560, 140, -0.3, '#ffcf4a');
    for (let i = 0; i < 18; i++) { c.globalAlpha = 0.6; c.fillStyle = ['#ff8fb8', '#8fb8ff', '#ffcf4a', '#7fe0c0'][i % 4]; c.beginPath(); c.arc(r() * W, r() * Hh * 0.75, 4 + r() * 8, 0, Math.PI * 2); c.fill(); }
    c.globalAlpha = 1;
  } else {
    g = c.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#84cdfb'); g.addColorStop(1, '#e8f6ff');
    c.fillStyle = g; c.fillRect(0, 0, W, Hh);
    cloud(c, 1100, 90, 0.9, 0.85); cloud(c, 560, 60, 0.7, 0.7); cloud(c, 1420, 200, 0.6, 0.6);
    /* stadium */
    c.fillStyle = 'rgba(120,150,190,.35)'; c.beginPath(); c.moveTo(0, 470); c.quadraticCurveTo(800, 400, W, 470); c.lineTo(W, 560); c.lineTo(0, 560); c.fill();
    [[60, 120], [1560, 160]].forEach(([x, y]) => {
      c.fillStyle = '#9fb3c8'; c.fillRect(x - 5, y, 10, 420);
      c.fillStyle = '#eef6ff'; rrect(c, x - 44, y - 40, 88, 50, 8); c.fill();
      c.fillStyle = '#fffbd6'; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { c.beginPath(); c.arc(x - 26 + i * 26, y - 26 + j * 22, 8, 0, Math.PI * 2); c.fill(); }
      c.save(); c.globalAlpha = 0.25; const lg = c.createRadialGradient(x, y - 15, 10, x, y - 15, 160); lg.addColorStop(0, '#fff'); lg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = lg; c.beginPath(); c.arc(x, y - 15, 160, 0, Math.PI * 2); c.fill(); c.restore();
    });
    g = c.createLinearGradient(0, 540, 0, Hh); g.addColorStop(0, '#7fd35a'); g.addColorStop(1, '#4fb33d');
    c.fillStyle = g; c.fillRect(0, 540, W, Hh - 540);
    c.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(i * 220, 540); c.lineTo(i * 220 + 110, 540); c.lineTo(i * 260 + 130 - 200, Hh); c.lineTo(i * 260 - 200, Hh); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 6; c.beginPath(); c.ellipse(800, 700, 260, 60, 0, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(0, 600); c.lineTo(W, 600); c.stroke();
  }
  /* soft white wash behind the text so it reads on every theme */
  const wash = c.createRadialGradient(RC, 380, 60, RC, 380, 520);
  wash.addColorStop(0, theme === 'space' ? 'rgba(255,255,255,.5)' : 'rgba(255,255,255,.6)'); wash.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = wash; c.fillRect(0, 0, W, Hh);
}

/* ---------- the child's photo ---------- */
/* resize a picked photo before it goes on the certificate: big enough to stay sharp up to 2x zoom of the photo area
   (960 x 900), never bigger (phone photos can be 4000 px and more), and never enlarged */
const CERT_MAX_ZOOM = 2;
function fitPhotoToCert(img) {
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  if (!iw || !ih) return null;
  const k = Math.min(1, Math.max(PH_W / iw, PH_H / ih) * CERT_MAX_ZOOM);
  const tw = Math.max(1, Math.round(iw * k)), th = Math.max(1, Math.round(ih * k));
  /* shrink in halves for a smoother result than one big step */
  let src = img, sw = iw, sh = ih;
  while (sw / 2 >= tw && sh / 2 >= th) {
    const half = document.createElement('canvas'); half.width = Math.round(sw / 2); half.height = Math.round(sh / 2);
    const hc = half.getContext('2d'); hc.imageSmoothingQuality = 'high'; hc.drawImage(src, 0, 0, half.width, half.height);
    src = half; sw = half.width; sh = half.height;
  }
  const out = document.createElement('canvas'); out.width = tw; out.height = th;
  const oc = out.getContext('2d'); oc.imageSmoothingQuality = 'high'; oc.drawImage(src, 0, 0, tw, th);
  return out;
}
/* the cropped part of the photo at the exact size of the photo area (PH_W x PH_H) */
function bakePhoto() {
  if (!cert.img) { cert.photo = null; return; }
  const img = cert.img, iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  const cr = cert.crop || { zoom: 1, ox: 0, oy: 0 };
  const sc = Math.max(PH_W / iw, PH_H / ih) * cr.zoom;
  const out = document.createElement('canvas'); out.width = PH_W; out.height = PH_H;
  const o = out.getContext('2d'); o.imageSmoothingQuality = 'high';
  o.fillStyle = '#fff'; o.fillRect(0, 0, PH_W, PH_H);
  o.drawImage(img, PH_W / 2 - iw * sc / 2 + cr.ox * PH_W, PH_H / 2 - ih * sc / 2 + cr.oy * PH_W, iw * sc, ih * sc);
  cert.photo = out;
}
function drawPhoto(c, pics) {
  const off = document.createElement('canvas'); off.width = PH_W; off.height = PH_H;
  const o = off.getContext('2d');
  if (cert.photo) {
    o.drawImage(cert.photo, 0, 0);
  } else {
    /* no photo yet: a big happy tooth stands in */
    o.fillStyle = 'rgba(255,255,255,.75)'; o.beginPath(); o.arc(450, 430, 290, 0, Math.PI * 2); o.fill();
    o.strokeStyle = 'rgba(255,255,255,.95)'; o.lineWidth = 14; o.setLineDash([26, 20]); o.stroke(); o.setLineDash([]);
    if (pics.tooth) o.drawImage(pics.tooth, 450 - 200, 430 - 230, 400, 455);
  }
  /* fade the right edge into the background */
  o.globalCompositeOperation = 'destination-in';
  const g = o.createLinearGradient(0, 0, PH_W, 0);
  g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.66, 'rgba(0,0,0,1)'); g.addColorStop(0.9, 'rgba(0,0,0,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  o.fillStyle = g; o.fillRect(0, 0, PH_W, PH_H);
  c.drawImage(off, PH_X, PH_Y);
}

/* ---------- the whole certificate ---------- */
function certDisplayName() {
  const n = cert.name.trim().replace(/\s+/g, ' ');
  if (!n) return 'น้องคนเก่ง';
  return /^น้อง/.test(n) ? n : 'น้อง' + n;
}
function drawCert(c, pics) {
  const W = CERT_W, Hh = CERT_H, th = CERT_THEMES[cert.theme];
  c.save();
  c.clearRect(0, 0, W, Hh);
  rrect(c, 0, 0, W, Hh, 46); c.clip();
  drawBackground(c, cert.theme);
  drawPhoto(c, pics);
  c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';

  /* ribbon: เกียรติบัตรแห่งความภูมิใจ */
  const ry = 92, rh = 84, half = 300;
  [-1, 1].forEach(side => {
    const inner = RC + side * (half - 20), outer = RC + side * (half + 46);
    c.fillStyle = '#4a2196';
    c.beginPath(); c.moveTo(inner, ry + 24); c.lineTo(outer, ry + 24); c.lineTo(outer - side * 24, ry + 24 + 46); c.lineTo(outer, ry + 24 + 92); c.lineTo(inner, ry + 24 + 92); c.closePath(); c.fill();
    c.fillStyle = '#2f1170'; c.beginPath(); c.moveTo(RC + side * (half - 20), ry + rh); c.lineTo(RC + side * half, ry + rh); c.lineTo(RC + side * (half - 20), ry + rh + 30); c.closePath(); c.fill();
    laurelAt(c, RC + side * (half + 62), ry + 50, 1.05, side);
  });
  const rg = c.createLinearGradient(0, ry, 0, ry + rh); rg.addColorStop(0, '#8d4ee0'); rg.addColorStop(1, '#5b27b8');
  rrect(c, RC - half, ry, half * 2, rh, 16); c.fillStyle = rg; c.fill();
  c.lineWidth = 5; c.strokeStyle = '#ffd75e'; c.stroke();
  c.fillStyle = '#fff'; fitText(c, 'เกียรติบัตรแห่งความภูมิใจ', half * 2 - 60, 52, 600, MITR);
  c.shadowColor = 'rgba(40,10,90,.45)'; c.shadowOffsetY = 3; c.fillText('เกียรติบัตรแห่งความภูมิใจ', RC, ry + 60); c.shadowColor = 'transparent'; c.shadowOffsetY = 0;
  crownAt(c, RC, ry - 26, 84);

  /* มอบให้กับ... */
  c.font = `700 30px ${MALI}`; c.fillStyle = '#5b27b8';
  const gt = 'มอบให้กับเจ้าของรอยยิ้มคนเก่ง', gw = c.measureText(gt).width;
  c.fillText(gt, RC, 230);
  c.strokeStyle = '#ff4f9a'; c.lineWidth = 5; c.lineCap = 'round';
  [-1, 1].forEach(side => { const x = RC + side * (gw / 2 + 22); [[-12, -10], [0, -14], [12, -10]].forEach(([dy, l], i) => { c.beginPath(); c.moveTo(x, 220 + dy); c.lineTo(x + side * (i === 1 ? 16 : 12), 220 + dy + (i - 1) * 4 - 4); c.stroke(); }); });

  /* name plate */
  const ny = 256, nh = 124, nw = 600;
  c.save(); c.shadowColor = 'rgba(200,140,20,.35)'; c.shadowBlur = 18; c.shadowOffsetY = 6;
  rrect(c, RC - nw / 2, ny, nw, nh, 44); c.fillStyle = '#fff'; c.fill(); c.restore();
  const ng = c.createLinearGradient(0, ny, 0, ny + nh); ng.addColorStop(0, '#fffbd8'); ng.addColorStop(1, '#ffe27d');
  rrect(c, RC - nw / 2 + 8, ny + 8, nw - 16, nh - 16, 38); c.fillStyle = ng; c.fill(); c.lineWidth = 4; c.strokeStyle = '#f5c443'; c.stroke();
  const nm = certDisplayName();
  c.fillStyle = '#1f2c8f'; fitText(c, nm, nw - 70, 88, 600, MITR, 36);
  c.fillText(nm, RC, ny + nh / 2 + 30);
  crownAt(c, RC + nw / 2 - 16, ny - 2, 58, 0.32);

  /* headline */
  const head = (cert.head || th.head).trim() || th.head;
  const hs = fitText(c, head, 700, 116, 600, MITR, 40);
  const hy = 520;
  const hg = c.createLinearGradient(0, hy - hs * 0.9, 0, hy + hs * 0.1);
  th.grad.forEach((col, i) => hg.addColorStop(i / (th.grad.length - 1), col));
  c.save(); c.shadowColor = 'rgba(42,27,94,.25)'; c.shadowOffsetY = 7; c.shadowBlur = 6;
  c.lineWidth = hs * 0.2; c.strokeStyle = '#fff'; c.strokeText(head, RC, hy); c.restore();
  c.fillStyle = hg; c.fillText(head, RC, hy);

  /* second line */
  const sub = (cert.sub || '').trim();
  if (sub) {
    const ss = fitText(c, sub, 680, 52, 700, MALI, 26);
    c.lineWidth = ss * 0.26; c.strokeStyle = '#fff'; c.strokeText(sub, RC, 600);
    c.fillStyle = '#1f2c8f'; c.fillText(sub, RC, 600);
  }
  /* swoosh and star */
  const sw = c.createLinearGradient(RC - 290, 0, RC + 260, 0); sw.addColorStop(0, '#ffd84a'); sw.addColorStop(1, '#ffa526');
  c.strokeStyle = sw; c.lineWidth = 11; c.lineCap = 'round';
  c.beginPath(); c.moveTo(RC - 290, 660); c.quadraticCurveTo(RC, 624, RC + 250, 640); c.stroke();
  starAt(c, RC + 290, 638, 28); c.fillStyle = '#ffcf2e'; c.fill();
  [[RC - 360, 470, 20], [RC + 380, 360, 18], [RC + 360, 560, 14], [RC - 330, 300, 14]].forEach(([x, y, rr]) => twinkle(c, x, y, rr, '#fff6c4'));

  /* the superhero tooth */
  if (pics.hero) {
    const mh = 256, mw = mh * pics.hero.width / pics.hero.height;
    c.drawImage(pics.hero, 160 - mw / 2, 738 - mh, mw, mh);
  }

  /* bottom bar */
  const by = 734, bh = 148, bx = 22, bw = W - 44;
  c.save(); c.shadowColor = 'rgba(42,27,94,.18)'; c.shadowBlur = 20; c.shadowOffsetY = 6;
  rrect(c, bx, by, bw, bh, 40); c.fillStyle = 'rgba(255,255,255,.95)'; c.fill(); c.restore();
  const cy = by + bh / 2;
  /* logo */
  if (pics.logo) {
    const lh = 142, lw = lh * pics.logo.width / pics.logo.height;
    c.drawImage(pics.logo, 135 - lw / 2, cy - lh / 2, lw, lh);
  }
  /* four tips */
  const px0 = 248, pw = 246, pg = 16, ph = 104, py = cy - ph / 2;
  CERT_TIPS.forEach((t, i) => {
    const x = px0 + i * (pw + pg);
    rrect(c, x, py, pw, ph, 26); c.fillStyle = t.bg; c.fill(); c.lineWidth = 2.5; c.strokeStyle = 'rgba(42,27,94,.12)'; c.stroke();
    if (pics.tips[i]) c.drawImage(pics.tips[i], x + 8, py + 14, 76, 76);
    c.fillStyle = '#1f2c8f'; c.textAlign = 'center';
    const tx = x + 88 + (pw - 96) / 2;
    if (t.lines.length > 2) {
      fitText(c, t.lines[0], pw - 104, 25, 600, MITR, 16); c.fillText(t.lines[0], tx, py + 34);
      fitText(c, t.lines[1], pw - 104, 25, 600, MITR, 16); c.fillText(t.lines[1], tx, py + 64);
      c.fillStyle = '#3a3f8f'; fitText(c, t.lines[2], pw - 104, 19, 500, MITR, 14); c.fillText(t.lines[2], tx, py + 91);
    } else {
      fitText(c, t.lines[0], pw - 104, 27, 600, MITR, 18); c.fillText(t.lines[0], tx, py + 46);
      c.fillStyle = '#3a3f8f'; fitText(c, t.lines[1], pw - 104, 22, 500, MITR, 16); c.fillText(t.lines[1], tx, py + 80);
    }
  });
  /* divider + LINE */
  const lx = px0 + 4 * (pw + pg) + 4;
  c.strokeStyle = 'rgba(42,27,94,.18)'; c.lineWidth = 3; c.beginPath(); c.moveTo(lx, py + 10); c.lineTo(lx, py + ph - 10); c.stroke();
  const lcx = (lx + bx + bw) / 2;
  c.textAlign = 'center';
  c.font = `600 26px ${MITR}`;
  const handle = '@21fundeeplus', hw = c.measureText(handle).width;
  const pillW = hw + 36, badge = 26, total = badge * 2 + 10 + pillW, sx = lcx - total / 2;
  c.fillStyle = '#06c755'; c.beginPath(); c.arc(sx + badge, cy - 26, badge, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#fff'; c.font = `600 15px ${MITR}`; c.fillText('LINE', sx + badge, cy - 21);
  rrect(c, sx + badge * 2 + 10, cy - 48, pillW, 44, 22); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#06c755'; c.stroke();
  c.fillStyle = '#05a548'; c.font = `600 26px ${MITR}`; c.fillText(handle, sx + badge * 2 + 10 + pillW / 2, cy - 16);
  c.fillStyle = '#1f2c8f'; fitText(c, 'ชวนกันฟันดีทุกวัน', (bx + bw - lx) - 70, 27, 700, MALI, 18);
  const ct = 'ชวนกันฟันดีทุกวัน', ctw = c.measureText(ct).width;
  c.fillText(ct, lcx, cy + 38);
  c.strokeStyle = '#ff4f9a'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(lcx - ctw / 2, cy + 50); c.quadraticCurveTo(lcx, cy + 44, lcx + ctw / 2, cy + 50); c.stroke();
  c.restore();
}

/* ---------- photo: pick, camera, crop (kept in memory only) ---------- */
const CertPhoto = {
  pickFile(capture = false) {
    return new Promise(res => {
      const input = h('input', { type: 'file', accept: 'image/*', style: 'position:fixed;left:-9999px;top:0;opacity:0' });
      if (capture) input.setAttribute('capture', 'user');
      let done = false;
      const finish = f => { if (done) return; done = true; input.remove(); res(f || null); };
      input.addEventListener('change', () => finish(input.files && input.files[0]));
      input.addEventListener('cancel', () => finish(null));
      document.body.append(input);
      input.click();
    });
  },
  loadImage(src) {
    return new Promise(res => { const img = new Image(); img.onload = () => res(img); img.onerror = () => res(null); img.src = src; });
  },
  async fromFile(file) {
    if (!file) return null;
    if (file.type && !/^image\//.test(file.type)) { toast('ไฟล์นี้ไม่ใช่รูปภาพ', 'bad'); return null; }
    let url = '';
    try { url = URL.createObjectURL(file); } catch (e) { return null; }
    const img = await this.loadImage(url);
    if (!img) { toast('เปิดรูปนี้ไม่ได้ ลองรูปอื่นนะ', 'bad'); try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ } return null; }
    return img;
  },
  canLiveCamera() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && window.isSecureContext !== false; },
  /* the camera opens inside the page on phones and computers alike: handing over to the phone's camera app
     fails in LINE / Facebook browsers, on phones that ignore the request, and when Android closes the page to free memory */
  async camera() {
    if (!this.canLiveCamera()) return this.fromFile(await this.pickFile(true));
    let facing = 'user', stream = null;
    const video = h('video', { playsinline: true, autoplay: true, muted: true });
    video.muted = true;
    const box = h('div', { class: 'camera' }, video);
    const stop = () => { if (stream) stream.getTracks().forEach(t => { try { t.stop(); } catch (e) { /* ignore */ } }); stream = null; };
    const start = async () => {
      stop();
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
        video.srcObject = stream; box.classList.toggle('back', facing !== 'user');
        await video.play().catch(() => { });
        return true;
      } catch (e) { return false; }
    };
    return new Promise(async res => {
      let done = false;
      const finish = v => { if (done) return; done = true; stop(); closeSheet(); res(v); };
      openSheet([
        h('h2', { text: 'ถ่ายรูปน้อง' }),
        h('p', { class: 'muted', text: 'ให้หน้าน้องอยู่กลางภาพ แล้วกดถ่ายรูป' }),
        box,
        h('div', { class: 'row' },
          btn('ยกเลิก', 'white small', () => finish(null)),
          btn('สลับกล้อง', 'white small', async () => { facing = facing === 'user' ? 'environment' : 'user'; await start(); }, 'swap'),
          btn('ถ่ายรูป', 'berry', async () => {
            if (!video.videoWidth) { toast('กล้องยังไม่พร้อม', 'info'); return; }
            SFX.shutter();
            const cv = document.createElement('canvas'); cv.width = video.videoWidth; cv.height = video.videoHeight;
            const c = cv.getContext('2d');
            if (facing === 'user') { c.translate(cv.width, 0); c.scale(-1, 1); }
            c.drawImage(video, 0, 0);
            finish(await this.loadImage(cv.toDataURL('image/jpeg', 0.92)));
          }, 'camera'))
      ], { modal: true, onClose: () => { if (!done) { done = true; stop(); res(null); } } });
      const ok = await start();
      if (!ok && !done) {
        done = true; stop();
        res(await this.fallback());
      }
    });
  },
  /* the in-page camera could not start (permission refused, no camera, browser without support):
     browsers open the file picker only straight after a tap, so ask for one more tap */
  fallback() {
    return new Promise(res => {
      let done = false;
      const finish = v => { if (done) return; done = true; closeSheet(); res(v); };
      openSheet([
        h('h2', { text: 'เปิดกล้องในหน้านี้ไม่ได้' }),
        h('p', { class: 'muted', text: 'กดปุ่มด้านล่างเพื่อใช้กล้องของเครื่อง หรือเลือกรูปที่มีอยู่แล้ว ถ้าเปิดลิงก์จาก LINE หรือ Facebook ลองเปิดใน Chrome หรือ Safari แล้วอนุญาตให้ใช้กล้องนะ' }),
        h('div', { class: 'row' },
          btn('ยกเลิก', 'white small', () => finish(null)),
          btn('ใช้กล้องของเครื่อง', 'berry', async () => {
            const picked = this.pickFile(true);   // must open in this tap
            const img = await this.fromFile(await picked);
            if (img) finish(img);
          }, 'camera'))
      ], { modal: true, onClose: () => { if (!done) { done = true; res(null); } } });
    });
  },
  /* drag to move, slider / wheel / pinch to zoom; resolves with { zoom, ox, oy } (ox, oy as parts of the photo width) or null */
  crop(img, init) {
    return new Promise(res => {
      const SW = 480, SH = Math.round(SW * PH_H / PH_W);
      const cv = h('canvas', { width: SW * 2, height: SH * 2 });
      const c = cv.getContext('2d');
      const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
      const base = Math.max(SW / iw, SH / ih);
      let zoom = init ? init.zoom : 1, ox = init ? init.ox * SW : 0, oy = init ? init.oy * SW : 0;
      const clampPos = () => { const sc = base * zoom, w = iw * sc, hh = ih * sc; ox = clamp(ox, -(w - SW) / 2, (w - SW) / 2); oy = clamp(oy, -(hh - SH) / 2, (hh - SH) / 2); };
      const draw = () => {
        clampPos();
        const sc = base * zoom;
        c.setTransform(2, 0, 0, 2, 0, 0); c.fillStyle = '#eee'; c.fillRect(0, 0, SW, SH);
        c.drawImage(img, SW / 2 - iw * sc / 2 + ox, SH / 2 - ih * sc / 2 + oy, iw * sc, ih * sc);
        /* show where the photo fades out */
        const g = c.createLinearGradient(SW * 0.66, 0, SW, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.85)');
        c.fillStyle = g; c.fillRect(SW * 0.66, 0, SW * 0.34, SH);
        c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(0, SH * 0.82, SW, SH * 0.18);
      };
      draw();
      const wrap = h('div', { class: 'crop' }, cv);
      const slider = h('input', { type: 'range', min: '1', max: '3', step: '0.01', value: String(zoom), 'aria-label': 'ขยายรูป' });
      slider.addEventListener('input', () => { zoom = +slider.value; draw(); });
      const pts = new Map(); let pinch0 = 0, zoom0 = 1;
      wrap.addEventListener('pointerdown', e => { e.preventDefault(); try { wrap.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ } pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); zoom0 = zoom; } });
      wrap.addEventListener('pointermove', e => {
        if (!pts.has(e.pointerId)) return;
        const prev = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
        const r = wrap.getBoundingClientRect(), k = SW / r.width;
        if (pts.size === 1) { ox += (e.clientX - prev[0]) * k; oy += (e.clientY - prev[1]) * k; draw(); }
        else if (pts.size === 2 && pinch0) { const [a, b] = [...pts.values()]; zoom = clamp(zoom0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch0, 1, 3); slider.value = zoom; draw(); }
      });
      const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch0 = 0; };
      wrap.addEventListener('pointerup', up); wrap.addEventListener('pointercancel', up);
      wrap.addEventListener('wheel', e => { e.preventDefault(); zoom = clamp(zoom * (e.deltaY < 0 ? 1.08 : 0.93), 1, 3); slider.value = zoom; draw(); }, { passive: false });
      let done = false;
      const finish = v => { if (done) return; done = true; closeSheet(); res(v); };
      openSheet([
        h('h2', { text: 'จัดรูปให้พอดี' }),
        h('p', { class: 'muted', text: 'ลากรูปให้หน้าน้องอยู่ทางซ้ายหรือกลางภาพ ส่วนที่เป็นสีขาวจะจางหรือถูกแถบด้านล่างบัง' }),
        wrap,
        h('div', { class: 'zoom' }, h('span', { text: 'เล็ก' }), slider, h('span', { text: 'ใหญ่' })),
        h('div', { class: 'row' },
          btn('ยกเลิก', 'white', () => finish(null)),
          btn('ใช้รูปนี้', 'mint', () => { clampPos(); finish({ zoom, ox: ox / SW, oy: oy / SW }); }, 'check'))
      ], { modal: true, onClose: () => { if (!done) { done = true; res(null); } } });
    });
  }
};

/* ---------- saving the picture ---------- */
function certHostDownloads() {
  try { if (window.claude && typeof window.claude.use === 'function') return Promise.resolve(window.claude.use('downloads')).catch(() => null); } catch (e) { /* not available */ }
  return Promise.resolve(null);
}
function certBlob(cv) { return new Promise(res => { try { cv.toBlob(b => res(b), 'image/png'); } catch (e) { res(null); } }); }
/* phones: a downloaded file goes to Downloads / the Files app, not the photo album, and the browsers inside LINE / Facebook / Instagram can't download.
   Long-press on the picture works on iPhone; on Android it doesn't (in-app browsers show no menu, and Chrome doesn't reliably offer one for a
   generated picture), so Android gets a tap button that downloads the file, and in-app browsers get a button that reopens the page in the real browser. */
function certUA() { return navigator.userAgent || ''; }
function certIsAndroid() { return /Android/i.test(certUA()); }
function certIsIOS() { const ua = certUA(); return /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1); }
function certIsPhone() { return certIsAndroid() || certIsIOS(); }
function certIsLine() { return /\bLine\//i.test(certUA()); }
function certInAppBrowser() { return /\bLine\/|FBAN|FBAV|FB_IAB|Instagram|TikTok|musical_ly|; wv\)/i.test(certUA()); }
function certFileName() { return `เกียรติบัตร-${certDisplayName().replace(/[\\/:*?"<>|]+/g, '')}.png`; }
function certDownload(url) {
  const a = h('a', { href: url, download: certFileName(), style: 'display:none' });
  document.body.append(a); a.click(); a.remove();
}
/* name, design and texts travel in ?c= so they survive reopening the page in another browser (the photo can't: it stays on this device) */
function certStateParam() {
  const s = { n: cert.name, t: cert.theme };
  if (cert.editedHead) s.h = cert.head;
  if (cert.editedSub) s.s = cert.sub;
  try { return btoa(unescape(encodeURIComponent(JSON.stringify(s)))); } catch (e) { return ''; }
}
function certRestoreState() {
  let u;
  try { u = new URL(location.href); } catch (e) { return; }
  const p = u.searchParams.get('c');
  if (p) {
    try {
      const s = JSON.parse(decodeURIComponent(escape(atob(p))));
      if (typeof s.n === 'string') cert.name = s.n.slice(0, 24);
      if (s.t && CERT_THEMES[s.t]) { cert.theme = s.t; cert.head = CERT_THEMES[s.t].head; cert.sub = CERT_THEMES[s.t].sub; }
      if (typeof s.h === 'string') { cert.head = s.h.slice(0, 28); cert.editedHead = true; }
      if (typeof s.s === 'string') { cert.sub = s.s.slice(0, 40); cert.editedSub = true; }
    } catch (e) { /* ignore a broken link */ }
  }
  if (p || u.searchParams.has('openExternalBrowser')) {
    u.searchParams.delete('c'); u.searchParams.delete('openExternalBrowser');
    try { history.replaceState(history.state, '', u.href); } catch (e) { /* ignore */ }
  }
}
function certExternalUrl() {
  const u = new URL(location.href);
  const st = certStateParam(); if (st) u.searchParams.set('c', st);
  if (certIsLine()) { u.searchParams.set('openExternalBrowser', '1'); return u.href; }   // LINE opens this in the phone's own browser
  if (certIsAndroid()) {
    return 'intent://' + u.host + u.pathname + u.search + u.hash + '#Intent;scheme=' + u.protocol.replace(':', '') +
      ';package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(u.href) + ';end';
  }
  return null;
}
function showForLongPress(cv, downloaded) {
  certBlob(cv).then(blob => { if (blob) certSaveSheet(blob, 'longpress', downloaded); });
}
/* mode: 'longpress' (iPhone, or inside a frame), 'android' (file already downloaded), 'inapp' (LINE / Facebook / ... browsers) */
function certSaveSheet(blob, mode, downloaded) {
  let url = '';
  try { url = URL.createObjectURL(blob); } catch (e) { return; }
  const pic = h('img', { src: url, alt: 'เกียรติบัตรของ' + certDisplayName(),
    style: 'width:100%;border-radius:14px;border:3px solid #2a1b5e;-webkit-touch-callout:default;-webkit-user-select:auto;user-select:auto' });
  const close = btn('ปิด', 'white', closeSheet);
  let kids;
  if (mode === 'android') {
    kids = [
      h('h2', { text: 'บันทึกรูปแล้ว' }),
      h('p', { class: 'muted', style: 'margin:0 0 10px', text: 'รูปอยู่ในโฟลเดอร์ "Download" ของเครื่อง เปิดดูได้ในแอปแกลเลอรี (อัลบั้ม Download) หรือแอปไฟล์ ถ้ายังไม่เห็นรูป กดปุ่ม "บันทึก"' }),
      pic,
      h('div', { class: 'row' }, close, btn('บันทึก', 'mint', () => { certDownload(url); toast('กำลังบันทึกรูป…', 'good'); }, 'save'))
    ];
  } else if (mode === 'inapp') {
    const ext = certExternalUrl();
    kids = [
      h('h2', { text: 'เปิดในเบราว์เซอร์เพื่อบันทึกรูป' }),
      h('p', { class: 'muted', style: 'margin:0 0 10px', text: 'แอปที่เปิดหน้านี้อยู่ (เช่น LINE หรือ Facebook) บันทึกรูปไม่ได้ ' +
        (ext ? 'กดปุ่ม "เปิดในเบราว์เซอร์" ด้านล่าง' : 'กดปุ่ม ⋯ หรือ ⋮ ที่มุมขวาบน แล้วเลือก "เปิดในเบราว์เซอร์" (หรือ "เปิดใน Safari")') +
        ' แล้วกด "บันทึกรูปลงเครื่อง" อีกครั้ง' + (ext ? ' ชื่อและข้อความจะติดไปด้วย' : '') + (cert.photo ? ' แต่ต้องใส่รูปน้องใหม่อีกครั้ง' : '') }),
      pic,
      h('div', { class: 'row' }, close, ext ? btn('เปิดในเบราว์เซอร์', 'mint', () => { location.href = ext; }, 'next') : null)
    ];
  } else {
    kids = [
      h('h2', { text: 'กดค้างที่รูปเพื่อบันทึก' }),
      h('p', { class: 'muted', style: 'margin:0 0 10px', text: 'กดนิ้วค้างไว้ที่รูปด้านล่าง แล้วเลือก "บันทึกรูปภาพ" รูปจะไปอยู่ในแอปรูปภาพของเครื่อง' + (downloaded ? ' ส่วนไฟล์ที่ดาวน์โหลดไว้แล้วอยู่ในแอปไฟล์ (โฟลเดอร์ดาวน์โหลด)' : '') }),
      pic,
      h('div', { class: 'row' }, close)
    ];
  }
  openSheet(kids, { onClose: () => setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ } }, 1000) });
}

views.cert = {
  title: 'ทำเกียรติบัตร', music: null,
  enter(root) {
    root.className = 'page cert-page';
    const life = L;
    certRestoreState();
    const cv = h('canvas', { width: CERT_W, height: CERT_H, role: 'img', 'aria-label': 'ตัวอย่างเกียรติบัตร' });
    const c = cv.getContext('2d');
    let pics = null, queued = false;
    const redraw = () => {
      if (queued) return; queued = true;
      requestAnimationFrame(() => { queued = false; if (pics && life.alive) { try { drawCert(c, pics); } catch (e) { console.error(e); } } });
    };
    Promise.all([certPictures(), certFonts()]).then(([p]) => { pics = p; redraw(); });

    /* photo buttons */
    const photoRow = h('div', { class: 'row' });
    const setPhoto = async img => {
      if (!img) return;
      const fitted = fitPhotoToCert(img);
      if (/^blob:/.test(img.src || '')) try { URL.revokeObjectURL(img.src); } catch (e) { /* ignore */ }
      if (!fitted) { toast('เปิดรูปนี้ไม่ได้ ลองรูปอื่นนะ', 'bad'); return; }
      const crop = await CertPhoto.crop(fitted, null);
      if (!crop) return;
      cert.img = fitted; cert.crop = crop; bakePhoto();
      SFX.sparkle(); toast('ใส่รูปเรียบร้อย', 'good');
      syncPhoto(); redraw();
    };
    const syncPhoto = () => {
      photoRow.innerHTML = '';
      put(photoRow,
        btn(cert.img ? 'เปลี่ยนรูป' : 'เลือกรูปจากเครื่อง', 'sky small', async () => setPhoto(await CertPhoto.fromFile(await CertPhoto.pickFile(false))), 'image'),
        btn('ถ่ายรูป', 'white small', async () => setPhoto(await CertPhoto.camera()), 'camera'),
        cert.img ? btn('จัดรูปใหม่', 'white small', async () => { const cr = await CertPhoto.crop(cert.img, cert.crop); if (cr) { cert.crop = cr; bakePhoto(); redraw(); } }, 'move') : null,
        cert.img ? btn('เอารูปออก', 'white small', () => { cert.img = null; cert.crop = null; bakePhoto(); syncPhoto(); redraw(); }, 'trash') : null);
    };
    syncPhoto();
    /* for automated checks: put a picture in without the file picker */
    window.__fdpCertPhoto = img => { cert.img = fitPhotoToCert(img); cert.crop = { zoom: 1, ox: 0, oy: 0 }; bakePhoto(); syncPhoto(); redraw(); return [cert.img.width, cert.img.height, cert.photo.width, cert.photo.height]; };

    /* a note in brackets after the label stays on one line and reads lighter than the label */
    const fieldLabel = label => { const m = /^(.*?) (\(.*\))$/.exec(label); return m ? h('span', {}, m[1] + ' ', h('span', { text: m[2], style: 'white-space:nowrap;font-weight:400;opacity:.75' })) : h('span', { text: label }); };
    const field = (label, input, note) => h('label', { class: 'field' }, fieldLabel(label), input, note ? h('small', { class: 'muted', text: note }) : null);
    const nameIn = h('input', { type: 'text', maxlength: '24', placeholder: 'ชื่อเล่น เช่น ต้นกล้า', autocomplete: 'off', enterkeyhint: 'done' });
    nameIn.value = cert.name;
    nameIn.addEventListener('input', () => { cert.name = nameIn.value; redraw(); });
    const headIn = h('input', { type: 'text', maxlength: '28', autocomplete: 'off' });
    const subIn = h('input', { type: 'text', maxlength: '40', autocomplete: 'off' });
    headIn.value = cert.head; subIn.value = cert.sub;
    headIn.addEventListener('input', () => { cert.head = headIn.value; cert.editedHead = true; redraw(); });
    subIn.addEventListener('input', () => { cert.sub = subIn.value; cert.editedSub = true; redraw(); });

    const seg = h('div', { class: 'seg themes' });
    Object.entries(CERT_THEMES).forEach(([k, t]) => {
      const b = h('button', {
        type: 'button', 'aria-pressed': String(cert.theme === k), text: t.label,
        onclick: () => {
          SFX.click(); cert.theme = k;
          $$('button', seg).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
          if (!cert.editedHead) { cert.head = t.head; headIn.value = t.head; }
          if (!cert.editedSub) { cert.sub = t.sub; subIn.value = t.sub; }
          redraw();
        }
      });
      seg.append(b);
    });
    const resetText = h('button', {
      class: 'parent-link', type: 'button', text: '*กลับไปใช้คำเริ่มต้นของแบบนี้',
      onclick: () => { SFX.click(); const t = CERT_THEMES[cert.theme]; cert.head = t.head; cert.sub = t.sub; cert.editedHead = cert.editedSub = false; headIn.value = t.head; subIn.value = t.sub; redraw(); }
    });

    let hostDl = null;
    certHostDownloads().then(d => { if (d && life.alive) hostDl = d; });
    const saveBtn = btn('บันทึกรูปลงเครื่อง', 'mint', async () => {
      if (!pics) return;
      drawCert(c, pics);
      const blob = await certBlob(cv);
      if (!blob) { toast('บันทึกรูปไม่สำเร็จ ลองใหม่อีกครั้งนะ', 'bad'); return; }
      if (hostDl) {
        hostDl.save({ filename: certFileName(), data: blob }).then(
          () => toast('บันทึกรูปแล้ว', 'good'),
          err => { if (!(err && err.code === 'declined')) certSaveSheet(blob, 'longpress'); });
        return;
      }
      FX.confetti(60); SFX.win();
      if (!CERT_FRAMED && certInAppBrowser()) { certSaveSheet(blob, 'inapp'); return; }   // these browsers can't download
      const url = URL.createObjectURL(blob);
      certDownload(url);
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ } }, 4000);
      if (CERT_FRAMED) certSaveSheet(blob, 'longpress');            // downloads may be blocked inside a frame
      else if (certIsAndroid()) certSaveSheet(blob, 'android');
      else if (certIsIOS()) certSaveSheet(blob, 'longpress', true);  // the file went to the Files app: long-press puts it in Photos
      else toast('บันทึกรูปแล้ว', 'good');
    }, 'save');

    root.append(
      h('div', { class: 'cert-preview' }, cv),
      h('div', { class: 'card' },
        h('h2', { text: 'รูปและชื่อของน้อง' }),
        photoRow,
        field('ชื่อน้อง', nameIn, 'ไม่ต้องพิมพ์คำว่า "น้อง" ระบบใส่ให้เอง')),
      h('div', { class: 'card' },
        h('h2', { text: 'เลือกแบบ' }),
        seg,
        field('คำชม (สามารถพิมพ์ข้อความอื่นได้นะ)', headIn),
        field('ข้อความบรรทัดล่าง (สามารถพิมพ์ข้อความอื่นได้นะ)', subIn),
        h('div', { class: 'links', style: 'justify-content:flex-start' }, resetText)),
      h('p', { class: 'muted cert-note', text: 'รูปและชื่ออยู่ในหน้านี้เท่านั้น ไม่ได้ส่งไปที่ใด และไม่ได้เก็บไว้ในเครื่อง เมื่อปิดหน้านี้จะหายไป' }),
      h('div', { class: 'row center cert-actions', style: 'margin:6px 0 22px' }, saveBtn));   // save comes last, after the name and wording are set
    redraw();
  }
};
