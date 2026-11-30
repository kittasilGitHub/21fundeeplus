/* ================= คู่มือผู้ปกครอง ================= */
views.guide = {
  title: 'คู่มือผู้ปกครอง', music: null,
  enter(root, opts = {}) {
    root.className = 'page';
    let g = GROUP || opts.g || '03';
    const section = s => h('div', { class: 'card' },
      h('h2', { text: s.h }),
      s.items ? h('ul', {}, s.items.map(t => h('li', { text: t }))) : null,
      s.steps ? h('ol', { class: 'steps-list' }, s.steps.map(t => h('li', {}, h('span', { text: t })))) : null);
    const pasteCard = () => h('div', { class: 'card' },
      h('h2', { text: 'ยาสีฟันผสมฟลูออไรด์ ใช้เท่าไร' }),
      h('table', { class: 'paste-table' },
        h('tr', {}, h('th', { text: 'อายุ' }), h('th', { text: 'ฟลูออไรด์' }), h('th', { text: 'ปริมาณ' })),
        PASTE_TABLE.map(r => h('tr', {}, r.map(t => h('td', { text: t }))))),
      h('p', { class: 'muted', text: 'ตามภาพในเอกสารโครงการ เด็กเล็กมากหรือเด็กที่ฟันผุง่าย ปรึกษาทันตแพทย์เรื่องความเข้มข้นที่เหมาะกับลูก' }));
    const body = h('div', { style: 'display:flex;flex-direction:column;gap:12px' });
    const draw = () => {
      body.innerHTML = '';
      const list = (g === '03' ? GUIDE_03 : GUIDE_36).slice();
      /* on a game page, the section about this game comes first */
      const topic = GAME ? GUIDE_TOPIC[GAME] : -1;
      const first = topic >= 0 ? list.splice(topic, 1) : [];
      const brushFirst = !GAME || topic === 0;
      first.forEach(s => body.append(section(s)));
      if (brushFirst) body.append(pasteCard());
      list.forEach(s => body.append(section(s)));
      if (!brushFirst) body.append(pasteCard());
      GUIDE_COMMON.forEach(s => body.append(section(s)));
      body.append(h('div', { class: 'card' },
        h('h2', { text: 'แหล่งอ้างอิง' }),
        h('ol', { class: 'refs' }, REFS.map(([t, u]) => h('li', {}, h('span', { text: t + ' ' }), u ? h('a', { href: u, target: '_blank', rel: 'noopener', text: u }) : null)))));
    };
    if (!GAME) {
      /* the list page covers both age groups */
      const seg = h('div', { class: 'seg' });
      [['03', 'ลูก 0–3 ปี'], ['36', 'ลูก 3–6 ปี']].forEach(([v, label]) => {
        const b = h('button', { type: 'button', 'aria-pressed': String(g === v), text: label, onclick: () => { SFX.click(); g = v; $$('button', seg).forEach(x => x.setAttribute('aria-pressed', String(x === b))); draw(); } });
        seg.append(b);
      });
      root.append(h('div', { class: 'card' }, h('h2', { text: 'สำหรับผู้ปกครอง' }), h('p', { text: 'เนื้อหาในเกมแยกตามช่วงอายุ เลือกดูได้' }), seg));
    }
    root.append(body, h('div', { class: 'row center' }, btn(GAME ? 'กลับหน้าแรก' : 'กลับหน้ารวมเกม', 'white', () => go('home'), 'home')));
    draw();
  }
};
