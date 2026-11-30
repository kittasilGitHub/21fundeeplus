/* ================= the child's photo: from the gallery or the camera, cropped round, kept on this device ================= */
const Photo = {
  /* open the gallery (or the camera app on phones when capture = true); resolves with a File or null */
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
    return new Promise(res => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => res(null);
      img.src = src;
    });
  },
  async fromFile(file) {
    if (!file) return null;
    if (file.type && !/^image\//.test(file.type)) { toast('ไฟล์นี้ไม่ใช่รูปภาพ', 'bad'); return null; }
    let url = '';
    try { url = URL.createObjectURL(file); } catch (e) { return null; }
    const img = await this.loadImage(url);
    if (!img) { toast('เปิดรูปนี้ไม่ได้ ลองรูปอื่นนะ', 'bad'); try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ } return null; }
    img._url = url;
    return img;
  },
  canLiveCamera() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && window.isSecureContext !== false; },
  coarse() { try { return matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } },
  /* live camera in a sheet (computers, tablets); falls back to the phone's camera app */
  async camera() {
    if (this.coarse() || !this.canLiveCamera()) return this.fromFile(await this.pickFile(true));
    let facing = 'user', stream = null;
    const video = h('video', { playsinline: true, autoplay: true, muted: true });
    video.muted = true;
    const box = h('div', { class: 'camera' }, video, h('div', { class: 'ring' }));
    const stop = () => { if (stream) stream.getTracks().forEach(t => { try { t.stop(); } catch (e) { /* ignore */ } }); stream = null; };
    const start = async () => {
      stop();
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 960 }, height: { ideal: 1280 } }, audio: false });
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
        h('p', { class: 'muted', text: 'ให้หน้าน้องอยู่ในวงกลม แล้วกดถ่ายรูป' }),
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
            const img = await this.loadImage(cv.toDataURL('image/jpeg', 0.9));
            finish(img);
          }, 'camera'))
      ], { modal: true, onClose: () => { if (!done) { done = true; stop(); res(null); } } });
      const ok = await start();
      if (!ok && !done) {
        done = true; stop(); closeSheet();
        toast('เปิดกล้องไม่ได้ เลือกรูปจากเครื่องแทนนะ', 'info', 2600);
        res(await this.fromFile(await this.pickFile(true)));
      }
    });
  },
  /* round crop: drag to move, slider / wheel / pinch to zoom; resolves with a jpeg data url or null */
  crop(img) {
    return new Promise(res => {
      const S = 300, OUT = 480;
      const cv = h('canvas', { width: S * 2, height: S * 2 });
      const c = cv.getContext('2d');
      const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
      const base = Math.max(S / iw, S / ih);
      let zoom = 1, ox = 0, oy = 0;
      const clampPos = () => {
        const sc = base * zoom, w = iw * sc, hh = ih * sc;
        ox = clamp(ox, -(w - S) / 2, (w - S) / 2); oy = clamp(oy, -(hh - S) / 2, (hh - S) / 2);
      };
      const draw = () => {
        clampPos();
        const sc = base * zoom;
        c.setTransform(2, 0, 0, 2, 0, 0); c.fillStyle = '#eee'; c.fillRect(0, 0, S, S);
        c.drawImage(img, S / 2 - iw * sc / 2 + ox, S / 2 - ih * sc / 2 + oy, iw * sc, ih * sc);
      };
      draw();
      const wrap = h('div', { class: 'crop' }, cv);
      const slider = h('input', { type: 'range', min: '1', max: '3', step: '0.01', value: '1', 'aria-label': 'ขยายรูป' });
      slider.addEventListener('input', () => { zoom = +slider.value; draw(); });
      const pts = new Map(); let pinch0 = 0, zoom0 = 1;
      wrap.addEventListener('pointerdown', e => { e.preventDefault(); try { wrap.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ } pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); zoom0 = zoom; } });
      wrap.addEventListener('pointermove', e => {
        if (!pts.has(e.pointerId)) return;
        const prev = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
        const r = wrap.getBoundingClientRect(), k = S / r.width;
        if (pts.size === 1) { ox += (e.clientX - prev[0]) * k; oy += (e.clientY - prev[1]) * k; draw(); }
        else if (pts.size === 2 && pinch0) { const [a, b] = [...pts.values()]; zoom = clamp(zoom0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch0, 1, 3); slider.value = zoom; draw(); }
      });
      const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch0 = 0; };
      wrap.addEventListener('pointerup', up); wrap.addEventListener('pointercancel', up);
      wrap.addEventListener('wheel', e => { e.preventDefault(); zoom = clamp(zoom * (e.deltaY < 0 ? 1.08 : 0.93), 1, 3); slider.value = zoom; draw(); }, { passive: false });
      let done = false;
      const finish = v => { if (done) return; done = true; if (img._url) try { URL.revokeObjectURL(img._url); } catch (e) { /* ignore */ } closeSheet(); res(v); };
      openSheet([
        h('h2', { text: 'จัดรูปให้พอดี' }),
        h('p', { class: 'muted', text: 'เลื่อนรูปให้หน้าน้องอยู่กลางวงกลม' }),
        wrap,
        h('div', { class: 'zoom' }, h('span', { text: 'เล็ก' }), slider, h('span', { text: 'ใหญ่' })),
        h('div', { class: 'row' },
          btn('ยกเลิก', 'white', () => finish(null)),
          btn('ใช้รูปนี้', 'mint', () => {
            const o = document.createElement('canvas'); o.width = OUT; o.height = OUT;
            const oc = o.getContext('2d'), sc = base * zoom * OUT / S;
            oc.fillStyle = '#fff'; oc.fillRect(0, 0, OUT, OUT);
            oc.drawImage(img, OUT / 2 - iw * sc / 2 + ox * OUT / S, OUT / 2 - ih * sc / 2 + oy * OUT / S, iw * sc, ih * sc);
            let url = '';
            try { url = o.toDataURL('image/jpeg', 0.86); } catch (e) { url = ''; }
            finish(url || null);
          }, 'check'))
      ], { modal: true, onClose: () => { if (!done) { done = true; res(null); } } });
    });
  },
  /* the whole flow: source -> crop -> save */
  async choose(source) {
    Sound.unlock();
    const img = source === 'camera' ? await this.camera() : await this.fromFile(await this.pickFile(false));
    if (!img) return false;
    const url = await this.crop(img);
    if (!url) return false;
    state.photo = url;
    /* when the browser cannot keep it, the photo still works until this page is closed */
    if (save()) toast('ใส่รูปเรียบร้อย', 'good');
    else toast('ใส่รูปแล้ว แต่เครื่องนี้เก็บรูปไว้ไม่ได้ รูปจะอยู่ถึงตอนปิดหน้านี้', 'info', 3600);
    SFX.sparkle();
    return true;
  }
};
function avatarEl(cls = '') {
  const el = h('div', { class: 'avatar ' + cls });
  if (state.photo) el.append(h('img', { src: state.photo, alt: 'รูปของ' + kid() }));
  else el.innerHTML = `<svg viewBox="-110 -130 220 250" aria-hidden="true">${toothBuddySVG()}</svg>`;
  return el;
}
