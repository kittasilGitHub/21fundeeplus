/* ================= game cover (one game per page), list of links (index.html), settings ================= */

/* ---------- cover: the first screen of a game page ---------- */
views.cover = {
  title: BRAND, music: 'day',
  enter(root) {
    root.className = 'page cover';
    const id = GAME, info = GAME_INFO[id], grp = GROUPS[GROUP];
    put(root,
      h('div', { class: 'card cover-card' },
        h('div', { class: 'pic', html: PIC[id]() }),
        h('div', { class: 'txt' },
          h('span', { class: 'tag' + (GROUP === '36' ? ' mint' : ''), text: `${grp.name} ${grp.label}` }),
          h('h1', { text: info.title }),
          h('p', { class: 'muted', text: grp.who }),
          h('ol', { class: 'steps-list' }, info.how.map(t => h('li', {}, h('span', { text: t })))))),
      put(h('div', { class: 'cover-side' }),
        btn('เริ่มเล่น', 'big-act', () => go(id), 'play'),
        h('div', { class: 'links' },
          h('button', { class: 'parent-link', type: 'button', text: 'คู่มือผู้ปกครอง', onclick: () => { SFX.click(); go('guide'); } }),
          h('button', { class: 'parent-link', type: 'button', text: 'ตั้งค่า', onclick: () => { SFX.click(); go('setup'); } }))));
  }
};

/* ---------- hub: index.html lists the eight game pages; every game has its own file = its own link ---------- */
views.hub = {
  title: BRAND, music: null,
  enter(root) {
    root.className = 'page hub';
    const tile = id => h('a', { class: 'tile', href: PAGES[id].file, 'aria-label': `${PAGES[id].no} ${PAGES[id].label} ${GAME_INFO[id].title}` },
      h('span', { class: 'no', text: PAGES[id].no }),
      h('div', { class: 'pic', html: PIC[id]() }),
      h('b', { text: GAME_INFO[id].short }),
      h('small', { text: GAME_INFO[id].title }),
      h('code', { text: PAGES[id].file }),
      state.done[id] ? h('span', { class: 'done', html: ICON.check }) : null);
    const group = (g, n) => [
      h('div', { class: 'sec' }, h('h2', { text: `${n}. เด็กอายุ ${GROUPS[g].label}` }), h('span', { text: GROUPS[g].who })),
      h('div', { class: 'tiles t3' }, GAMES[g].map(tile))];
    root.append(
      h('div', { class: 'brand' },
        h('div', { class: 'logo', html: appIconSVG(84) }),
        h('div', {}, h('h1', { text: BRAND }), h('p', { text: 'เกมฝึกดูแลฟันสำหรับเด็ก เกมละหน้า เกมละลิงก์ แตะรูปเพื่อเปิดเกม' }))),
      ...group('03', 1), ...group('36', 2),
      h('div', { class: 'card hub-cert' },
        h('div', {}, h('h2', { text: 'เกียรติบัตรแห่งความภูมิใจ' }), h('p', { text: 'ใส่รูปและชื่อของลูก แล้วบันทึกเป็นรูปเก็บไว้หรือแชร์ได้' })),
        h('a', { class: 'btn mint', href: 'certificate.html', html: ICON.star + '<span>ทำเกียรติบัตร</span>' })),
      h('div', { class: 'card' },
        h('h2', { text: 'ลิงก์ของแต่ละเกม' }),
        h('p', { text: 'แต่ละเกมเป็นไฟล์ของตัวเอง เมื่อนำโฟลเดอร์นี้ขึ้นเว็บ ลิงก์ของเกมคือที่อยู่เว็บตามด้วยชื่อไฟล์ใต้รูป เช่น …/1-1-brush.html ส่งลิงก์ให้เล่นทีละเกมได้เลย' })),
      h('div', { class: 'links' }, h('button', { class: 'parent-link', type: 'button', text: 'คู่มือผู้ปกครอง', onclick: () => go('guide') })));
  }
};

/* ---------- settings ---------- */
views.setup = {
  title: 'ตั้งค่า', music: null,
  enter(root) {
    root.className = 'page';
    const sw = (label, on, onToggle, note) => {
      const b = h('button', { type: 'button', 'aria-pressed': String(on), 'aria-label': label });
      b.addEventListener('click', () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(v)); onToggle(v); SFX.click(); });
      return h('div', { class: 'switch' }, h('div', {}, h('div', { text: label }), note ? h('div', { class: 'muted', text: note }) : null), b);
    };
    const voiceNote = Voice.available() ? 'เครื่องนี้มีเสียงภาษาไทย' : 'ไม่พบเสียงภาษาไทยในเครื่องนี้ ผู้ปกครองอ่านข้อความในกรอบคำพูดให้ลูกฟังแทนได้';
    root.append(
      h('div', { class: 'card' },
        h('h2', { text: 'เสียง' }),
        sw('เสียงพากย์', state.voice, v => { state.voice = v; save(); if (v) Voice.say('สวัสดีจ้ะ'); else Voice.stop(); }, voiceNote),
        sw('เสียงประกอบ', state.sfx, v => { Sound.unlock(); Sound.setSfx(v); syncTop(); }),
        sw('เพลง', state.music, v => { Sound.setMusic(v); syncTop(); })),
      h('div', { class: 'card' },
        h('h2', { text: 'ข้อมูลในเครื่อง' }),
        h('p', { text: storageOK ? 'ผลการเล่นและการตั้งค่าเสียงบันทึกไว้ในเบราว์เซอร์ของเครื่องนี้ เกมไม่ขอชื่อหรือรูปของลูก' : 'เบราว์เซอร์นี้ไม่ยอมให้บันทึกข้อมูล ผลการเล่นจะหายเมื่อปิดหน้า' }),
        h('div', { class: 'row' }, btn('เริ่มใหม่ทั้งหมด', 'berry', async () => {
          const ok = await confirmSheet('เริ่มใหม่ทั้งหมด?', 'ผลการเล่นในเครื่องนี้จะถูกลบ', 'เริ่มใหม่', 'ยกเลิก');
          if (ok) { resetState(); toast('เริ่มใหม่แล้ว', 'good'); go('home'); }
        }, 'again')))
    );
  }
};
