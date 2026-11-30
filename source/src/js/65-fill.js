/* ================= 3–6: อุดฟัน — เกมตัวเดิมจาก little-dentist =================
   ตัวเกม (ฉาก เครื่องมือ ขั้นตอน เสียง) คือโค้ดต้นฉบับใน src/ld/ ที่ build.mjs ประกอบเป็นโมดูล LDFill
   ไฟล์นี้มีแค่หน้าที่วางเกมลงในหน้า และรับผลตอนเล่นจบ */
views.fill36 = {
  title: 'อุดฟัน', child: true, music: null,
  enter(root) {
    root.className = 'ld-view';
    LDFill.mount(root, {
      sfxOn: state.sfx, musicOn: state.music,
      home: () => go('home'),
      done: stars => { markDone('fill36', stars); },
      sfx: on => { Sound.setSfx(on); syncTop(); },
      music: on => { Sound.setMusic(on); syncTop(); }
    });
  },
  exit() { LDFill.unmount(); },
  debug: () => LDFill.debug()
};
