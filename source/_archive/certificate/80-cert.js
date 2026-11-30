/* ================= certificate (21fundeeplus): one per game, with the child's name and photo, saved as a picture on this device ================= */
function svgImage(markup) {
  return new Promise(res => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(markup);
  });
}
const withNS = (svg, w, hh) => svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${hh}" `);
async function makeCertificate(id) {
  const W = 1080, Hh = 1350, g = groupOf(id);
  try { await Promise.all([document.fonts.load('600 80px Mitr'), document.fonts.load('700 40px Mali')]); } catch (e) { /* fonts optional */ }
  const photo = state.photo ? await Photo.loadImage(state.photo) : null;
  const buddy = await svgImage(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-110 -130 220 250" width="300" height="340">${toothBuddySVG()}</svg>`);
  const bearF = await svgImage(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="60 36 280 236" width="360" height="303">${bearFaceMarkup()}</svg>`);
  const icon = await svgImage(withNS(PIC[id](), 240, 240));
  const draw = withPics => {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = Hh;
    const c = cv.getContext('2d');
    const rr2 = (x, y, w, hh, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + hh, r); c.arcTo(x + w, y + hh, x, y + hh, r); c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
    const fit = (txt, x, y, maxW, size, weight, family) => { let s = size; c.font = `${weight} ${s}px ${family}`; while (c.measureText(txt).width > maxW && s > 26) { s -= 4; c.font = `${weight} ${s}px ${family}`; } c.fillText(txt, x, y); };
    const MITR = "Mitr, 'Leelawadee UI', Tahoma, sans-serif", MALI = "Mali, 'Leelawadee UI', Tahoma, sans-serif";
    const field = g === '03' ? '#ffe08a' : '#9ff0dc', dash = g === '03' ? '#ff9f43' : '#35d6bd';
    c.fillStyle = field; c.fillRect(0, 0, W, Hh);
    c.fillStyle = 'rgba(255,255,255,.45)';
    for (let y = 30; y < Hh; y += 72) for (let x = (y / 72) % 2 ? 66 : 30; x < W; x += 72) { c.beginPath(); c.arc(x, y, 7, 0, Math.PI * 2); c.fill(); }
    rr2(56, 56, W - 112, Hh - 112, 64); c.fillStyle = '#fffdf7'; c.fill(); c.lineWidth = 12; c.strokeStyle = INK; c.stroke();
    c.setLineDash([22, 16]); c.lineWidth = 7; c.strokeStyle = dash; rr2(96, 96, W - 192, Hh - 192, 46); c.stroke(); c.setLineDash([]);
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.fillStyle = INK; c.font = `600 112px ${MITR}`; c.fillText(CERT_TEXT.title, W / 2, 232);
    /* brand ribbon */
    c.font = `600 40px ${MITR}`;
    const bw = c.measureText(BRAND).width + 90;
    c.fillStyle = '#ff6b8b'; c.strokeStyle = INK; c.lineWidth = 6;
    c.beginPath(); c.moveTo(W / 2 - bw / 2 - 40, 262); c.lineTo(W / 2 - bw / 2, 262); c.lineTo(W / 2 - bw / 2, 330); c.lineTo(W / 2 - bw / 2 - 40, 330); c.lineTo(W / 2 - bw / 2 - 18, 296); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(W / 2 + bw / 2 + 40, 262); c.lineTo(W / 2 + bw / 2, 262); c.lineTo(W / 2 + bw / 2, 330); c.lineTo(W / 2 + bw / 2 + 40, 330); c.lineTo(W / 2 + bw / 2 + 18, 296); c.closePath(); c.fill(); c.stroke();
    rr2(W / 2 - bw / 2, 254, bw, 84, 18); c.fillStyle = '#ff8fa6'; c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.fillText(BRAND, W / 2, 312);
    c.fillStyle = INK; c.font = `700 44px ${MALI}`; c.fillText(CERT_TEXT.give, W / 2, 404);
    /* photo */
    const pcx = W / 2, pcy = 600, pr = 168;
    c.beginPath(); c.arc(pcx, pcy, pr + 22, 0, Math.PI * 2); c.fillStyle = dash; c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
    c.save(); c.beginPath(); c.arc(pcx, pcy, pr, 0, Math.PI * 2); c.fillStyle = g === '03' ? '#ffe9b0' : '#c9f7ee'; c.fill(); c.clip();
    if (withPics && photo) {
      const iw = photo.naturalWidth || photo.width, ih = photo.naturalHeight || photo.height, s = Math.max(2 * pr / iw, 2 * pr / ih);
      c.drawImage(photo, pcx - iw * s / 2, pcy - ih * s / 2, iw * s, ih * s);
    } else if (withPics && g === '03' && bearF) c.drawImage(bearF, pcx - 150, pcy - 120, 300, 252);
    else if (withPics && buddy) c.drawImage(buddy, pcx - 120, pcy - 150, 240, 272);
    c.restore();
    c.beginPath(); c.arc(pcx, pcy, pr, 0, Math.PI * 2); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
    /* stars around the photo */
    const star = (x, y, r, col) => { c.beginPath(); for (let i = 0; i < 10; i++) { const rr3 = i % 2 ? r * 0.45 : r, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(x + Math.cos(a) * rr3, y + Math.sin(a) * rr3); } c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); };
    star(pcx - pr - 70, pcy - 90, 34, '#ffcf4a'); star(pcx + pr + 74, pcy - 60, 26, '#ff6b8b'); star(pcx + pr + 52, pcy + 104, 34, '#ffcf4a'); star(pcx - pr - 50, pcy + 112, 24, '#4fb8ff');
    /* name and lines */
    c.fillStyle = '#e2384f'; fit(kid() === 'หนู' ? 'หนูน้อยคนเก่ง' : kid(), W / 2, 878, 860, 104, 600, MITR);
    c.fillStyle = INK; c.font = `600 56px ${MITR}`; c.fillText(`${CERT_TEXT.badge} วัย ${GROUPS[g].label}`, W / 2, 954);
    c.font = `700 38px ${MALI}`; fit(GAME_INFO[id].cert, W / 2, 1008, 860, 38, 700, MALI);
    if (withPics && icon) c.drawImage(icon, W / 2 - 62, 1028, 124, 124);
    c.fillStyle = '#4b3d86'; c.font = `700 36px ${MALI}`; c.fillText(thaiDateFromKey(state.done[id]) || thaiDate(), W / 2, 1192);
    c.fillStyle = INK; c.font = `600 34px ${MITR}`; c.fillText(CERT_TEXT.sign, W / 2, 1236);
    return cv;
  };
  let cv = null;
  try { cv = draw(true); cv.toDataURL('image/png'); } catch (e) { try { cv = draw(false); } catch (e2) { cv = null; } }
  if (!cv) return null;
  let url = '';
  try { url = cv.toDataURL('image/png'); } catch (e) { return null; }
  const blob = await new Promise(res => { try { cv.toBlob(b => res(b), 'image/png'); } catch (e) { res(null); } });
  return { url, blob };
}
/* inside a claude.ai artifact a page cannot start a download itself: the host page offers a "downloads" helper instead
   (resolves null everywhere else, e.g. when the file is opened directly or sits on a website) */
function hostDownloads() {
  try {
    if (window.claude && typeof window.claude.use === 'function') return Promise.resolve(window.claude.use('downloads')).catch(() => null);
  } catch (e) { /* not available */ }
  return Promise.resolve(null);
}
async function shareCert(cert, fname) {
  try {
    if (cert.blob && navigator.canShare) {
      const file = new File([cert.blob], fname, { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: CERT_TEXT.title + ' ' + BRAND }); return true; }
    }
  } catch (e) { if (e && e.name === 'AbortError') return true; }
  toast(FRAMED ? 'แชร์จากหน้านี้ไม่ได้ กดค้างที่รูปแล้วบันทึกรูปแทนนะ' : 'เครื่องนี้แชร์ไม่ได้ ใช้ปุ่มบันทึกรูปแทนนะ', 'info', 2800);
  return false;
}

views.cert = {
  title: 'เกียรติบัตร', music: 'day',
  enter(root) {
    root.className = 'page';
    const life = L;
    const id = GAME, info = GAME_INFO[id];
    if (!state.done[id]) {
      root.append(h('div', { class: 'card', style: 'text-align:center' },
        h('div', { class: 'pic', html: PIC.cert(), style: 'width:120px;margin:0 auto' }),
        h('h2', { text: 'เล่นให้จบก่อนนะ' }),
        h('p', { text: `เล่น "${info.title}" ให้จบ แล้วรับเกียรติบัตรที่มีชื่อและรูปของ${kid()}` }),
        h('div', { class: 'row center' }, btn('เริ่มเล่น', 'mint', () => go(id), 'play'))),
        h('div', { class: 'row center' }, btn('กลับหน้าแรก', 'white', () => go('home'), 'home')));
      return;
    }
    const box = h('div', { class: 'card cert-wrap' }, h('h2', { text: 'เกียรติบัตรของ' + kid() }), h('p', { text: 'กำลังสร้างรูป...' }));
    root.append(box);
    const needs = !nick() || !state.photo;
    const fname = `เกียรติบัตร-${nick() || 'ฟันดี'}-${info.short}-${GROUP === '03' ? '0-3' : '3-6'}ปี.png`;
    makeCertificate(id).then(cert => {
      if (!life.alive) return;
      box.innerHTML = '';
      box.append(h('h2', { text: 'เกียรติบัตรของ' + kid() }));
      if (!cert) { box.append(h('p', { text: 'เบราว์เซอร์นี้สร้างรูปเกียรติบัตรไม่ได้ ลองเปิดด้วย Chrome หรือ Safari' })); return; }
      box.append(h('img', { src: cert.url, alt: `เกียรติบัตร ${BRAND} มอบให้ ${kid()} ${info.cert}` }));
      let hostDl = null;
      const shareBtn = btn('แชร์', 'white', () => shareCert(cert, fname), 'share');
      const onSave = e => {
        SFX.click();
        if (hostDl && cert.blob) {
          e.preventDefault();
          hostDl.save({ filename: fname, data: cert.blob }).then(
            () => toast('บันทึกรูปแล้ว', 'good'),
            err => { if (!(err && err.code === 'declined')) toast('บันทึกจากหน้านี้ไม่ได้ กดค้างที่รูปแล้วเลือกบันทึกรูปนะ', 'info', 3400); });
        } else if (FRAMED) toast('ถ้ารูปไม่ลงเครื่อง ให้กดค้างที่รูปแล้วเลือกบันทึกรูปนะ', 'info', 3200);
        else toast('บันทึกรูปแล้ว', 'good');
      };
      box.append(h('div', { class: 'row center' },
        h('a', { class: 'btn mint', href: cert.url, download: fname, html: ICON.save + '<span>บันทึกรูปลงเครื่อง</span>', onclick: onSave }),
        shareBtn));
      /* in a claude.ai artifact the save button goes through the host (which also covers sharing on phones) */
      hostDownloads().then(d => { if (d && life.alive) { hostDl = d; shareBtn.style.display = 'none'; } });
      box.append(h('p', { class: 'muted', style: 'text-align:center;margin:0', text: 'ถ้าบันทึกไม่ได้ ให้กดค้างที่รูปแล้วเลือกบันทึกรูป หรือแคปหน้าจอ' }));
      if (needs) box.append(h('div', { class: 'tip' }, h('b', { text: 'ใส่ชื่อหรือรูปของน้องได้ ' }), h('span', { text: 'เกียรติบัตรจะเปลี่ยนตามทันที' }), h('div', { class: 'row', style: 'margin-top:8px' }, btn('ใส่ชื่อและรูป', 'white small', () => go('profile', { next: 'cert' }), 'camera'))));
      else box.append(h('div', { class: 'row center' }, btn('เปลี่ยนชื่อหรือรูป', 'white small', () => go('profile', { next: 'cert' }), 'camera')));
      FX.confetti(70); SFX.win();
    });
    root.append(h('div', { class: 'row center' }, btn('เล่นอีกครั้ง', 'white', () => go(id), 'again'), btn('กลับหน้าแรก', 'white', () => go('home'), 'home')));
  }
};
