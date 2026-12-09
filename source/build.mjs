// Build: หน้าเกมแยก 8 ไฟล์ (เกมละลิงก์) + index.html (หน้ารวมลิงก์) + ไฟล์ PWA ลงโฟลเดอร์ dist/
// ใช้: npm i  แล้ว  node build.mjs
// - รายชื่อหน้าเกม ชื่อไฟล์ และไฟล์โค้ดของแต่ละเกม อยู่ใน src/pages.json
// - ทุกหน้าเป็นไฟล์ .html ไฟล์เดียวจบ (ฝังฟอนต์ ภาพ เสียง) ย้ายไปวางที่ไหนก็เปิดได้
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.dirname(fileURLToPath(import.meta.url));
/* อ่านไฟล์ข้อความ (ปรับขึ้นบรรทัดแบบ Windows ให้เป็นแบบเดียวกัน ผลลัพธ์จะได้เหมือนกันทุกเครื่อง) */
const rd = p => fs.readFileSync(path.join(root, p), 'utf8').replace(/\r\n/g, '\n');

function fontFaces(pkg, family, weights) {
  let out = '';
  for (const w of weights) {
    const css = rd(`node_modules/@fontsource/${pkg}/${w}.css`);
    const re = /\/\*\s*([a-z]+-(thai|latin)-\d+-normal)\s*\*\/\s*@font-face\s*\{([^}]*)\}/g;
    let m;
    while ((m = re.exec(css))) {
      const ur = /unicode-range:\s*([^;]+);/.exec(m[3]);
      const file = path.join(root, `node_modules/@fontsource/${pkg}/files/${m[1]}.woff2`);
      const b64 = fs.readFileSync(file).toString('base64');
      out += `@font-face{font-family:'${family}';font-style:normal;font-display:swap;font-weight:${w};src:url(data:font/woff2;base64,${b64}) format('woff2');${ur ? 'unicode-range:' + ur[1].trim() + ';' : ''}}\n`;
    }
  }
  return out;
}

const BRAND = '21 วันฟันดี Plus';
const fonts = fontFaces('mitr', 'Mitr', [500, 600]) + fontFaces('mali', 'Mali', [600, 700]);
const css = rd('src/style.css');
const body = rd('src/body.html');
const PAGES = JSON.parse(rd('src/pages.json'));
/* โค้ดที่ทุกหน้าใช้ร่วมกัน ส่วนไฟล์เกมของแต่ละหน้าระบุใน src/pages.json ("js") */
const LIB = ['00-core', '10-audio', '15-stage', '20-art', '30-content', '40-home', '85-guide', '90-boot'];
const ageOf = id => (id.endsWith('03') ? '0–3 ปี' : '3–6 ปี');

/* ---- เกมอุดฟันตัวเดิมจาก little-dentist: โค้ดต้นฉบับใน src/ld/ ครอบเป็นโมดูล LDFill ----
   รายการข้างล่างคือทุกจุดที่เปลี่ยนจากต้นฉบับ (ถ้าไฟล์ใน src/ld ถูกแก้จนหาข้อความไม่เจอ build จะหยุดและบอกจุดที่หาไม่เจอ) */
function ldModule() {
  const P = f => rd('src/ld/' + f);
  const rep = (src, from, to, n = 1) => {
    const parts = src.split(from);
    if (parts.length - 1 !== n) throw new Error(`src/ld: ต้องพบ ${n} ตำแหน่ง แต่พบ ${parts.length - 1} ตำแหน่ง: ${from.slice(0, 80)}`);
    return parts.join(to);
  };
  let core = P('00-core.js'), fill = P('60-filling.js'), ldcss = P('style.css');
  /* หน้าจอเกมอยู่ใน shadow root ของโมดูล ไม่ใช่ทั้งหน้าเว็บ */
  core = rep(core, 'const $ = (s, r = document) => r.querySelector(s);', 'const $ = (s, r = LD_ROOT) => r.querySelector(s);');
  core = rep(core, "document.body.classList.toggle('portrait', ", "LD_BODY.classList.toggle('portrait', ");
  core = rep(core, "document.body.classList.remove('tool-cursor');", "LD_BODY.classList.remove('tool-cursor');");
  core = rep(core, 'document.body.dataset.scene = name;', 'LD_BODY.dataset.scene = name;');
  fill = rep(fill, "document.body.classList.toggle('tool-cursor', ", "LD_BODY.classList.toggle('tool-cursor', ");
  fill = rep(fill, "document.body.classList.remove('tool-cursor');", "LD_BODY.classList.remove('tool-cursor');");
  /* กันเมนูคลิกขวาเฉพาะบนเวทีของเกม ไม่ใช่ทั้งหน้า */
  core = rep(core, "addEventListener('contextmenu', e => e.preventDefault());", "stage.addEventListener('contextmenu', e => e.preventDefault());");
  /* ที่อยู่ (#...) เป็นของหน้าใหม่ */
  core = rep(core, 'function setRoute(name) {', 'function setRoute(name) {\n  return; /* the host page owns the address bar */');
  core = rep(core, "addEventListener('hashchange', () => {", "if (false) addEventListener('hashchange', () => {");
  /* ค่าที่เก็บในเครื่องแยกจากของ little-dentist */
  core = rep(core, "'ld_' + k", "'fdpld_' + k", 2);
  /* วนลูปวาดภาพเฉพาะตอนเกมแสดงอยู่ (+ ตัวคูณเวลาสำหรับการทดสอบอัตโนมัติ) */
  core = rep(core, 'const dt = Math.min(0.05, Math.max(0, (now - lastT) / 1000));', 'const dt = Math.min(0.05, Math.max(0, (now - lastT) / 1000)) * (window.__fdpSpeed || 1);');
  core = rep(core, '  requestAnimationFrame(frame);\n}', '  if (LD_RUN) LD_RAF = requestAnimationFrame(frame);\n}');
  /* เล่นจบ: แจ้งหน้าใหม่ และปุ่ม "กลับเมนู" เป็น "กลับหน้าแรก" (หน้านี้ไม่มีเมนูรวมเกม จึงกลับไปหน้าปกของเกม) */
  fill = rep(fill, "saveBest('filling', stars);", "saveBest('filling', stars); LD_HOST.done(stars);");
  fill = rep(fill, "btn('กลับเมนู', 'white', () => go('menu'), 'home')", "btn('กลับหน้าแรก', 'white', () => go('menu'), 'home')");
  /* ใช้คำว่า แบคทีเรีย แทน เชื้อโรค (รุ่น 1 ธ.ค. 2569) */
  fill = rep(fill, "'เชื้อโรคในคราบจุลินทรีย์กินน้ำตาลและแป้ง แล้วปล่อยกรดออกมากัดฟันจนเป็นรู'", "'แบคทีเรียในคราบจุลินทรีย์กินน้ำตาลและแป้ง แล้วปล่อยกรดออกมากัดฟันจนเป็นรู'");
  /* CSS: body ของเกมเดิม = กล่อง .ldbody เต็มจอใน shadow root */
  ldcss = rep(ldcss, ':root{', ':host{');
  ldcss = rep(ldcss, 'html,body{height:100%;margin:0}\n', '');
  ldcss = rep(ldcss, 'body{\n  background:', '.ldbody{\n  position:fixed;inset:0;\n  background:');
  ldcss = rep(ldcss, 'body.tool-cursor #cv', '.ldbody.tool-cursor #cv');
  ldcss = rep(ldcss, 'body[data-scene="menu"] #btn-home', '.ldbody[data-scene="menu"] #btn-home');
  ldcss = rep(ldcss, 'body.can-install #btn-install', '.ldbody.can-install #btn-install');
  ldcss = rep(ldcss, 'body.portrait:not(.portrait-ok) #rotate', '.ldbody.portrait:not(.portrait-ok) #rotate');
  if (/(^|[\s,}])body[\s.{\[:,]/.test(ldcss) || /(^|[\s,}])html[\s.{\[:,]/.test(ldcss)) throw new Error('src/ld/style.css: ยังมีตัวเลือก html/body ที่ไม่ได้แปลง');
  const markup = '<style>:host{all:initial;display:block}\n' + ldcss + '</style><div class="ldbody" data-scene="filling">' + P('body.html') + '</div>';
  if (/<\/script/i.test(markup)) throw new Error('src/ld: markup must not contain </script');
  return [
    P('_embed-head.js').replace('__LD_MARKUP__', () => JSON.stringify(markup)),
    '/* ---- ld/00-core.js ---- */', core,
    '/* ---- ld/10-audio.js ---- */', P('10-audio.js'),
    '/* ---- ld/20-art.js ---- */', P('20-art.js'),
    "const HIT = document.createElement('canvas').getContext('2d');   /* อยู่ใน 50-brush.js ของเกมเดิม */",
    '/* ---- ld/60-filling.js ---- */', fill,
    P('_embed-tail.js')
  ].join('\n');
}

/* ข้อความ '__IMG:ชื่อไฟล์__' ในโค้ด จะถูกแทนด้วยไฟล์ PNG จาก src/img แบบฝังในหน้า */
const imgData = f => 'data:image/png;base64,' + fs.readFileSync(path.join(root, 'src/img', f)).toString('base64');
/* ข้อความ '__MP3:โฟลเดอร์/ไฟล์__' จะถูกแทนด้วยไฟล์เสียงจาก src/voice แบบฝังในหน้า */
const mp3Data = f => 'data:audio/mpeg;base64,' + fs.readFileSync(path.join(root, 'src/voice', f)).toString('base64');
const srcOf = name => (name === 'ld' ? ldModule() : rd(`src/js/${name}.js`)
  .replace(/__IMG:([\w.-]+)__/g, (_, f) => imgData(f))
  .replace(/__MP3:([\w./-]+)__/g, (_, f) => mp3Data(f)));
const orderKey = name => (name === 'ld' ? '64-ld' : name);
function bundle(extra) {
  const names = [...new Set([...LIB, ...extra])].sort((a, b) => (orderKey(a) < orderKey(b) ? -1 : 1));
  const pagesConst = 'const PAGES = ' + JSON.stringify(Object.fromEntries(PAGES.map(p => [p.id, { no: p.no, file: p.file, label: p.label }]))) + ';';
  return { names, js: ["'use strict';", '/* ---- src/pages.json ---- */\n' + pagesConst, ...names.map(n => `/* ---- ${n}.js ---- */\n` + srcOf(n))].join('\n') };
}

const iconPath = f => path.join(root, 'icons', f);
const favicon = fs.existsSync(iconPath('icon-64.png'))
  ? 'data:image/png;base64,' + fs.readFileSync(iconPath('icon-64.png')).toString('base64')
  : 'icons/icon-192.png';

function html({ title, desc, game, js, hub, page = '' }) {
  return `<!DOCTYPE html>
<html lang="th">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#8fdcff">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="ฟันดี Plus">
<link rel="icon" type="image/png" href="${favicon}">${hub ? `
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">` : ''}
<style>
${fonts}
${css}
</style>
</head>
<body data-game="${game}" data-page="${page}" data-group="${game ? game.slice(-2) : ''}" data-view="${game ? 'cover' : page || 'hub'}">
${body}
<script>
(function () {
${js}
})();
</script>
</body>
</html>
`;
}

const dist = path.join(root, 'dist');
fs.mkdirSync(path.join(dist, 'icons'), { recursive: true });
fs.mkdirSync(path.join(dist, 'licenses'), { recursive: true });

const report = [];
for (const p of PAGES) {
  const b = bundle(p.js);
  const out = html({
    title: `${p.no} ${p.label} (${ageOf(p.id)}) – ${BRAND}`,
    desc: `${BRAND}: ${p.label} สำหรับเด็ก ${ageOf(p.id)}`,
    game: p.id, js: b.js
  });
  fs.writeFileSync(path.join(dist, p.file), out);
  report.push(`${p.file.padEnd(16)} ${p.no} ${p.label} (${ageOf(p.id)})  ${(Buffer.byteLength(out) / 1024).toFixed(0)} KB`);
}
const hubDesc = 'เกมฝึกดูแลฟันสำหรับเด็ก แยกช่วงอายุ 0–3 ปี และ 3–6 ปี เกมละลิงก์: แปรงฟัน เลือกอาหาร เลิกขวดนม อุดฟัน ไหมขัดฟัน';
const hubOut = html({ title: BRAND, desc: hubDesc, game: '', js: bundle([]).js, hub: true });
fs.writeFileSync(path.join(dist, 'index.html'), hubOut);
report.push(`${'index.html'.padEnd(16)} หน้ารวมลิงก์ทั้ง 8 เกม  ${(Buffer.byteLength(hubOut) / 1024).toFixed(0)} KB`);
/* certificate.html: the grown-up adds the child's photo and name to a certificate picture (nothing is saved or sent) */
const certOut = html({ title: `เกียรติบัตรแห่งความภูมิใจ – ${BRAND}`, desc: `${BRAND}: ทำเกียรติบัตรใส่รูปและชื่อของลูก`, game: '', page: 'cert', js: bundle(['80-cert']).js });
fs.writeFileSync(path.join(dist, 'certificate.html'), certOut);
report.push(`${'certificate.html'.padEnd(16)} ทำเกียรติบัตร  ${(Buffer.byteLength(certOut) / 1024).toFixed(0)} KB`);

// icons: pre-rendered PNGs live in source/icons (tools/make_icons.py regenerates them)
for (const f of ['icon-192.png', 'icon-512.png', 'maskable-512.png', 'apple-touch-icon.png']) {
  if (fs.existsSync(iconPath(f))) fs.copyFileSync(iconPath(f), path.join(dist, 'icons', f));
}
// font licences (SIL Open Font License)
fs.copyFileSync(path.join(root, 'node_modules/@fontsource/mitr/LICENSE'), path.join(dist, 'licenses/OFL-Mitr.txt'));
fs.copyFileSync(path.join(root, 'node_modules/@fontsource/mali/LICENSE'), path.join(dist, 'licenses/OFL-Mali.txt'));

const manifest = {
  name: BRAND,
  short_name: 'ฟันดี Plus',
  description: hubDesc,
  lang: 'th',
  id: './',
  start_url: './',
  scope: './',
  display: 'standalone',
  orientation: 'any',
  background_color: '#8fdcff',
  theme_color: '#8fdcff',
  categories: ['education', 'health', 'kids'],
  icons: [
    { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
  ]
};
fs.writeFileSync(path.join(dist, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2));

const version = 'v' + new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '');
const assets = ['./', './index.html', ...PAGES.map(p => './' + p.file), './certificate.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png'];
const sw = `// Offline cache for ${BRAND} (${version})
const CACHE = 'fundee-plus-${version}';
const ASSETS = ${JSON.stringify(assets)};
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('fundee-plus-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => {
    const net = fetch(e.request).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => hit || caches.match('./index.html'));
    return hit || net;
  }));
});
`;
fs.writeFileSync(path.join(dist, 'sw.js'), sw);
console.log('built into dist/\n' + report.join('\n'));
