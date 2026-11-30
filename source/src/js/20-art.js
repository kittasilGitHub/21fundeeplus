/* ================= svg art: the bear ปุยฝ้าย and friends, cups, bottle, scenes, tile pictures ================= */
const C = {
  ink: '#2a1b5e', honey: '#f0a64e', honeyD: '#d98632', honeyL: '#ffd29a', cream: '#fff3dc', pink: '#ff9db4',
  berry: '#ff6b8b', sky: '#8fdcff', skyD: '#45b6ec', leaf: '#3fbf7f', leafD: '#2a9a63', sun: '#ffcf4a', mint: '#35d6bd'
};
function starPath(cx, cy, r, inner = 0.45) {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const rr2 = i % 2 ? r * inner : r, a = -Math.PI / 2 + i * Math.PI / 5;
    d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr2).toFixed(1) + ' ' + (cy + Math.sin(a) * rr2).toFixed(1);
  }
  return d + 'Z';
}
function heartPath(cx, cy, s) {
  return `M${cx} ${cy + s * 0.4}C${cx - s * 1.1} ${cy - s * 0.2} ${cx - s * 0.6} ${cy - s} ${cx} ${cy - s * 0.4}C${cx + s * 0.6} ${cy - s} ${cx + s * 1.1} ${cy - s * 0.2} ${cx} ${cy + s * 0.4}Z`;
}

/* ---------- cups: แก้วนม (open cup, two handles) and หลอดดูด (lid + straw) ---------- */
const CUP_COLORS = {
  sky: { base: '#4fb8ff', light: '#c6ecff', dark: '#2b86c9', pattern: 'dots' },
  sun: { base: '#ffc533', light: '#fff1b8', dark: '#d99a0c', pattern: 'stars' },
  berry: { base: '#ff7aa2', light: '#ffd6e3', dark: '#d94d7c', pattern: 'hearts' },
  leaf: { base: '#45c486', light: '#c9f3dd', dark: '#24945c', pattern: 'stripes' }
};
function cupPattern(kind, col) {
  if (kind === 'stars') return [[-22, -24], [12, -30], [26, 0], [-8, 4], [-26, 30], [10, 32]].map(([x, y]) => `<path d="${starPath(x, y, 9)}" fill="${col}"/>`).join('');
  if (kind === 'hearts') return [[-22, -24], [14, -28], [26, 4], [-6, 6], [-24, 34], [12, 34]].map(([x, y]) => `<path d="${heartPath(x, y, 8)}" fill="${col}"/>`).join('');
  if (kind === 'stripes') return `<rect x="-60" y="-30" width="120" height="10" fill="${col}"/><rect x="-60" y="-6" width="120" height="10" fill="${col}"/><rect x="-60" y="18" width="120" height="10" fill="${col}"/>`;
  return [[-24, -24], [4, -32], [24, -12], [-10, 2], [16, 14], [-24, 30], [4, 36], [28, 34]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.5" fill="${col}"/>`).join('');
}
const CUP_ANCHORS = [[-58, -7], [58, -7]];
function cupMarkup(type, colorId = 'sky', level = 1) {
  const col = CUP_COLORS[colorId] || CUP_COLORS.sky, ink = C.ink;
  const body = 'M-42 -46L42 -46L35 38Q33 50 21 50L-21 50Q-33 50 -35 38Z';
  const hL = 'M-38 -30C-72 -32 -74 18 -35 16', hR = 'M38 -30C72 -32 74 18 35 16';
  const cid = uid('cup');
  let s = '<g class="cup">';
  s += `<path d="${hL}" fill="none" stroke="${ink}" stroke-width="18" stroke-linecap="round"/><path d="${hR}" fill="none" stroke="${ink}" stroke-width="18" stroke-linecap="round"/>`;
  s += `<path d="${hL}" fill="none" stroke="${col.base}" stroke-width="8" stroke-linecap="round"/><path d="${hR}" fill="none" stroke="${col.base}" stroke-width="8" stroke-linecap="round"/>`;
  s += `<clipPath id="${cid}"><path d="${body}"/></clipPath>`;
  s += `<path d="${body}" fill="${col.base}"/>`;
  s += `<g clip-path="url(#${cid})">${cupPattern(col.pattern, col.light)}<path d="M-28 -36L-22 36" stroke="rgba(255,255,255,.5)" stroke-width="8" stroke-linecap="round"/></g>`;
  s += `<path d="${body}" fill="none" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>`;
  if (type === 'straw') {
    const st = 'M10 -58L13 -92Q14 -105 1 -107';
    s += `<rect x="-48" y="-63" width="96" height="21" rx="10" fill="${col.light}" stroke="${ink}" stroke-width="5"/>`;
    s += `<path d="${st}" fill="none" stroke="${ink}" stroke-width="16" stroke-linecap="round"/>`;
    s += `<path d="${st}" fill="none" stroke="#f4fbff" stroke-width="8" stroke-linecap="round"/>`;
    s += `<path class="cup-sip" d="${st}" fill="none" stroke="#fff6e6" stroke-width="8" stroke-linecap="round" pathLength="100" stroke-dasharray="100 100" stroke-dashoffset="100"/>`;
    s += `<path d="${st}" fill="none" stroke="${col.base}" stroke-width="8" stroke-dasharray="5 9" opacity=".6"/>`;
  } else {
    s += `<ellipse cx="0" cy="-46" rx="42" ry="9" fill="${col.dark}" stroke="${ink}" stroke-width="5"/>`;
    s += `<ellipse class="cup-liq" cx="0" cy="${(-44 + (1 - level) * 7).toFixed(1)}" rx="${(36 - (1 - level) * 4).toFixed(1)}" ry="6" fill="#ffffff" opacity="${level > 0.05 ? 1 : 0}"/>`;
  }
  return s + '</g>';
}
function cupIcon(type, colorId = 'sky', vb = 160) {
  const straw = type === 'straw', s = straw ? 0.9 : 1.08, y = straw ? 104 : 84;
  return `<svg viewBox="0 0 ${vb} ${vb}" aria-hidden="true"><ellipse cx="${vb / 2}" cy="${(y + 52 * s).toFixed(1)}" rx="50" ry="8" fill="rgba(42,27,94,.14)"/><g transform="translate(${vb / 2} ${y}) scale(${s})">${cupMarkup(type, colorId)}</g></svg>`;
}

/* ---------- the milk bottle with a teat (origin = middle of the bottle, teat up) ---------- */
const BOTTLE_TIP = [0, -70];
function bottleMarkup(i = 0) {
  const ring = ['#4fb8ff', '#ffc533', '#ff7aa2', '#45c486', '#c9a6ff', '#ff9f43'][i % 6], ink = C.ink;
  return `<g class="bottle-g"><path d="M-20 -22Q-20 -30 -14 -32H14Q20 -30 20 -22V40Q20 50 10 50H-10Q-20 50 -20 40Z" fill="#e9f7ff" stroke="${ink}" stroke-width="5"/>
  <path d="M-15 -2H15V38Q15 45 8 45H-8Q-15 45 -15 38Z" fill="#fff"/>
  <path d="M8 2h7M8 14h7M8 26h7" stroke="#9fc4dc" stroke-width="3"/>
  <rect x="-23" y="-44" width="46" height="15" rx="6" fill="${ring}" stroke="${ink}" stroke-width="5"/>
  <path d="M-12 -44Q-12 -58 -4 -64Q0 -72 4 -64Q12 -58 12 -44Z" fill="#ffd9a8" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/></g>`;
}
const BOTTLE_ANCHORS = [[-24, 14], [24, 14]];
function bottleIcon(vb = 160) {
  return `<svg viewBox="0 0 ${vb} ${vb}" aria-hidden="true"><g transform="translate(${vb / 2} ${vb / 2 + 8}) scale(1.15)">${bottleMarkup(0)}</g></svg>`;
}

/* ---------- the bear (ปุยฝ้าย) and friends: same body, other colours ---------- */
const BEARS = {
  puifai: { name: 'ปุยฝ้าย', fur: '#f0a64e', light: '#ffd29a', belly: '#fff3dc', shine: '#ffd6a3', ear: '#ff9db4' },
  koko: { name: 'โกโก้', fur: '#b9764a', light: '#e2b48a', belly: '#fbe6d0', shine: '#d99c72', ear: '#ffb3a8' },
  panpan: { name: 'แพนแพน', fur: '#fbfbff', light: '#ffffff', belly: '#ffffff', shine: '#ffffff', ear: '#4a4560', dark: '#4a4560', panda: true }
};
const BEAR_SH_L = [140, 294], BEAR_SH_R = [260, 294];
function bearMarkup(k = 'puifai') {
  const B = BEARS[k] || BEARS.puifai, ink = C.ink, H = B.fur, D = B.dark || H;
  return `<ellipse class="b-shadow" cx="200" cy="452" rx="128" ry="13" fill="rgba(42,27,94,.16)"/>
<g class="b-all">
  <g class="b-bodyg">
    <path d="M200 246C286 246 322 322 318 372C314 424 270 446 200 446C130 446 86 424 82 372C78 322 114 246 200 246Z" fill="${B.panda ? '#fbfbff' : H}" stroke="${ink}" stroke-width="6"/>
    ${B.panda ? `<path d="M96 330C120 290 150 270 200 268C250 270 280 290 304 330C290 316 250 300 200 300C150 300 110 316 96 330Z" fill="${D}"/>` : ''}
    <ellipse cx="200" cy="372" rx="74" ry="62" fill="${B.belly}"/>
    <ellipse cx="146" cy="432" rx="44" ry="26" fill="${D}" stroke="${ink}" stroke-width="6"/>
    <ellipse cx="254" cy="432" rx="44" ry="26" fill="${D}" stroke="${ink}" stroke-width="6"/>
    <ellipse cx="146" cy="436" rx="21" ry="12" fill="${B.panda ? '#8a84a6' : B.light}"/><ellipse cx="254" cy="436" rx="21" ry="12" fill="${B.panda ? '#8a84a6' : B.light}"/>
  </g>
  <g class="b-headg">
    <g class="b-earL"><circle cx="112" cy="86" r="40" fill="${D}" stroke="${ink}" stroke-width="6"/><circle cx="114" cy="90" r="21" fill="${B.panda ? '#6e6890' : B.ear}"/></g>
    <g class="b-earR"><circle cx="288" cy="86" r="40" fill="${D}" stroke="${ink}" stroke-width="6"/><circle cx="286" cy="90" r="21" fill="${B.panda ? '#6e6890' : B.ear}"/></g>
    <circle cx="200" cy="166" r="110" fill="${H}" stroke="${ink}" stroke-width="6"/>
    <path d="M120 118Q150 72 206 66" fill="none" stroke="${B.shine}" stroke-width="11" stroke-linecap="round" opacity=".85"/>
    ${B.panda ? `<ellipse cx="152" cy="160" rx="30" ry="36" transform="rotate(-24 152 160)" fill="${D}"/><ellipse cx="248" cy="160" rx="30" ry="36" transform="rotate(24 248 160)" fill="${D}"/>` : ''}
    <ellipse cx="200" cy="214" rx="58" ry="44" fill="${B.belly}" stroke="${ink}" stroke-width="5"/>
    <g class="b-cheeks"><ellipse cx="124" cy="204" rx="19" ry="12" fill="${C.pink}" opacity=".8"/><ellipse cx="276" cy="204" rx="19" ry="12" fill="${C.pink}" opacity=".8"/></g>
    <g class="b-eyes-open"><ellipse cx="156" cy="158" rx="13" ry="17" fill="${B.panda ? '#fff' : ink}"/><ellipse cx="156" cy="159" rx="${B.panda ? 9 : 13}" ry="${B.panda ? 12 : 17}" fill="${ink}"/><circle cx="161" cy="151" r="5" fill="#fff"/><ellipse cx="244" cy="158" rx="13" ry="17" fill="${B.panda ? '#fff' : ink}"/><ellipse cx="244" cy="159" rx="${B.panda ? 9 : 13}" ry="${B.panda ? 12 : 17}" fill="${ink}"/><circle cx="249" cy="151" r="5" fill="#fff"/></g>
    <g class="b-eyes-happy" fill="none" stroke="${B.panda ? '#fff' : ink}" stroke-width="6.5" stroke-linecap="round"><path d="M141 164Q156 144 171 164"/><path d="M229 164Q244 144 259 164"/></g>
    <g class="b-eyes-closed" fill="none" stroke="${B.panda ? '#fff' : ink}" stroke-width="6" stroke-linecap="round"><path d="M141 154Q156 170 171 154"/><path d="M229 154Q244 170 259 154"/></g>
    <g class="b-eyes-sad" fill="none" stroke="${B.panda ? '#fff' : ink}" stroke-width="6" stroke-linecap="round"><path d="M140 146Q154 140 170 134"/><path d="M260 146Q246 140 230 134"/><circle cx="157" cy="168" r="6" fill="${B.panda ? '#fff' : ink}" stroke="none"/><circle cx="243" cy="168" r="6" fill="${B.panda ? '#fff' : ink}" stroke="none"/></g>
    <path d="M200 202V214" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>
    <g class="b-m-smile"><path d="M178 214Q189 230 200 214Q211 230 222 214" fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>
    <g class="b-m-open"><path d="M178 213Q200 220 222 213Q217 247 200 249Q183 247 178 213Z" fill="#7a2140" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="200" cy="239" rx="11" ry="6.5" fill="#ff8fa6"/></g>
    <g class="b-m-o"><ellipse cx="200" cy="225" rx="8" ry="9" fill="#7a2140" stroke="${ink}" stroke-width="4"/></g>
    <g class="b-m-frown"><path d="M182 230Q200 216 218 230" fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round"/></g>
    <ellipse cx="200" cy="192" rx="17" ry="12" fill="${ink}"/><ellipse cx="194" cy="188" rx="6" ry="3.5" fill="#fff" opacity=".7"/>
    <path class="b-stache" d="M170 212Q184 198 200 207Q216 198 230 212Q228 224 214 220Q200 230 186 220Q172 224 170 212Z" fill="#fff" stroke="#d8d0ee" stroke-width="2" opacity="0"/>
  </g>
  <g class="b-arms">
    <path class="b-armL-o" fill="none" stroke="${ink}" stroke-width="36" stroke-linecap="round"/>
    <path class="b-armR-o" fill="none" stroke="${ink}" stroke-width="36" stroke-linecap="round"/>
    <path class="b-armL" fill="none" stroke="${D}" stroke-width="25" stroke-linecap="round"/>
    <path class="b-armR" fill="none" stroke="${D}" stroke-width="25" stroke-linecap="round"/>
  </g>
  <g class="b-prop"></g>
  <g class="b-paws"><circle class="b-pawL" r="18" fill="${D}" stroke="${ink}" stroke-width="5"/><circle class="b-pawR" r="18" fill="${D}" stroke="${ink}" stroke-width="5"/></g>
</g>`;
}
class Bear {
  constructor(g, kind = 'puifai') {
    this.g = g; this.kind = kind;
    g.innerHTML = bearMarkup(kind);
    const q = s => g.querySelector(s);
    this.el = {
      all: q('.b-all'), shadow: q('.b-shadow'), body: q('.b-bodyg'), head: q('.b-headg'),
      eyesO: q('.b-eyes-open'), eyesH: q('.b-eyes-happy'), eyesC: q('.b-eyes-closed'), eyesS: q('.b-eyes-sad'),
      mS: q('.b-m-smile'), mO: q('.b-m-open'), mSip: q('.b-m-o'), mF: q('.b-m-frown'), stache: q('.b-stache'), cheeks: q('.b-cheeks'),
      earL: q('.b-earL'), earR: q('.b-earR'), armLo: q('.b-armL-o'), armRo: q('.b-armR-o'), armL: q('.b-armL'), armR: q('.b-armR'),
      prop: q('.b-prop'), pawL: q('.b-pawL'), pawR: q('.b-pawR')
    };
    this.pose = { px: 200, py: 360, rot: 0, sc: 1, head: 0, bob: 0, shake: 0, pawL: null, pawR: null };
    this.anchors = [null, null];
    this.t = rand(0, 10); this.blinkIn = rand(1.5, 3.5); this.blinkT = 0; this.talkT = 0; this.chewT = 0;
    this.cheek = 0; this.stacheA = 0; this.earT = rand(2, 5); this.earK = 0;
    this.setMouth('smile'); this.setEyes('open');
    this.update(0);
  }
  setProp(markup, anchors) { this.el.prop.innerHTML = markup || ''; this.anchors = anchors || [null, null]; }
  setMouth(m) { this.mouth = m; this._mouth(m); }
  _mouth(m) {
    this.el.mS.style.display = m === 'smile' ? '' : 'none';
    this.el.mO.style.display = m === 'open' ? '' : 'none';
    this.el.mSip.style.display = m === 'o' ? '' : 'none';
    this.el.mF.style.display = m === 'frown' ? '' : 'none';
  }
  setEyes(e) {
    this.eyes = e;
    this.el.eyesO.style.display = e === 'open' ? '' : 'none';
    this.el.eyesH.style.display = e === 'happy' ? '' : 'none';
    this.el.eyesC.style.display = e === 'closed' ? '' : 'none';
    this.el.eyesS.style.display = e === 'sad' ? '' : 'none';
  }
  talk(sec) { this.talkT = Math.max(this.talkT, sec); }
  chew(sec) { this.chewT = Math.max(this.chewT, sec); }
  toClient(x, y) { const m = this.g.getScreenCTM(); if (!m) return [innerWidth / 2, innerHeight / 2]; return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; }
  propPoint(x, y) {
    const P = this.pose, r = P.rot * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
    return [P.px + (x * c - y * s) * P.sc, P.py + (x * s + y * c) * P.sc];
  }
  async hop(hgt = 16) {
    await tween(0.16, k => { this.pose.bob = -hgt * k; }, ease.out);
    await tween(0.3, k => { this.pose.bob = -hgt * (1 - k); }, ease.back);
  }
  async shakeHead() { await tween(0.6, k => { this.pose.shake = Math.sin(k * Math.PI * 4) * 9 * (1 - k); }, ease.lin); this.pose.shake = 0; }
  async to(target, sec = 0.4, ez = ease.inOut) {
    const P = this.pose, from = {};
    for (const k of Object.keys(target)) from[k] = P[k];
    await tween(sec, t => { for (const k of Object.keys(target)) P[k] = lerp(from[k], target[k], t); }, ez);
  }
  update(dt) {
    this.t += dt;
    const P = this.pose, E = this.el;
    let ey = 1;
    if (this.eyes === 'open') {
      this.blinkIn -= dt;
      if (this.blinkIn <= 0) { this.blinkT = 0.14; this.blinkIn = rand(2.2, 4.8); }
      if (this.blinkT > 0) { this.blinkT -= dt; ey = 0.1; }
    }
    E.eyesO.setAttribute('transform', ey === 1 ? 'translate(0 0)' : `translate(0 158) scale(1 ${ey}) translate(0 -158)`);
    if (this.talkT > 0) {
      this.talkT -= dt;
      this._mouth(Math.sin(this.t * 17) > -0.2 ? 'open' : 'smile');
      if (this.talkT <= 0) this._mouth(this.mouth);
    } else if (this.chewT > 0) {
      this.chewT -= dt;
      this._mouth(Math.sin(this.t * 14) > 0 ? 'o' : 'smile');
      this.cheek = 0.5 + Math.sin(this.t * 14) * 0.35;
      if (this.chewT <= 0) { this._mouth(this.mouth); this.cheek = 0; }
    }
    const br = Math.sin(this.t * 2.1);
    E.body.setAttribute('transform', `translate(200 446) scale(${(1 + br * 0.008).toFixed(4)} ${(1 + br * 0.014).toFixed(4)}) translate(-200 -446)`);
    this.earT -= dt;
    if (this.earT <= 0) { this.earK = 1; this.earT = rand(3, 7); }
    if (this.earK > 0) this.earK = Math.max(0, this.earK - dt * 2.5);
    const ew = Math.sin(this.earK * Math.PI * 3) * 9 * this.earK;
    E.earL.setAttribute('transform', `rotate(${(-ew).toFixed(2)} 132 112)`);
    E.earR.setAttribute('transform', `rotate(${ew.toFixed(2)} 268 112)`);
    E.head.setAttribute('transform', `translate(${(P.shake || 0).toFixed(2)} ${(br * 1.4).toFixed(2)}) rotate(${(P.head + (P.shake || 0) * 0.6).toFixed(2)} 200 270)`);
    E.all.setAttribute('transform', `translate(0 ${P.bob.toFixed(2)})`);
    E.shadow.setAttribute('transform', `translate(200 452) scale(${(1 + P.bob / 160).toFixed(3)} 1) translate(-200 -452)`);
    E.cheeks.setAttribute('transform', this.cheek > 0.01 ? `translate(200 204) scale(${(1 + this.cheek * 0.22).toFixed(3)}) translate(-200 -204)` : 'translate(0 0)');
    E.stache.setAttribute('opacity', this.stacheA.toFixed(2));
    E.prop.setAttribute('transform', `translate(${P.px.toFixed(1)} ${P.py.toFixed(1)}) rotate(${P.rot.toFixed(2)}) scale(${P.sc})`);
    const pl = P.pawL || (this.anchors[0] ? this.propPoint(this.anchors[0][0], this.anchors[0][1]) : [160, 372]);
    const pr = P.pawR || (this.anchors[1] ? this.propPoint(this.anchors[1][0], this.anchors[1][1]) : [240, 372]);
    this._arm(E.armLo, E.armL, E.pawL, BEAR_SH_L, pl, -1);
    this._arm(E.armRo, E.armR, E.pawR, BEAR_SH_R, pr, 1);
  }
  _arm(o, a, paw, sh, p, side) {
    const sx = sh[0], sy = sh[1], px = p[0], py = p[1];
    const dx = px - sx, dy = py - sy, len = Math.hypot(dx, dy) || 1;
    let nx = -dy / len, ny = dx / len;
    if ((side < 0 && nx > 0) || (side > 0 && nx < 0)) { nx = -nx; ny = -ny; }
    const bend = Math.min(22, len * 0.28);
    const cx = (sx + px) / 2 + nx * bend, cy = (sy + py) / 2 + ny * bend;
    const d = `M${sx} ${sy}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}`;
    o.setAttribute('d', d); a.setAttribute('d', d);
    paw.setAttribute('cx', px.toFixed(1)); paw.setAttribute('cy', py.toFixed(1));
  }
}
/* where props sit (bear coordinates) */
const CUP_POSE = {
  handles: { rest: { px: 200, py: 372, rot: 0, sc: 1.18, head: 0 }, drink: { px: 200, py: 270, rot: -10, sc: 1.18, head: -6 } },
  straw: { rest: { px: 200, py: 392, rot: 0, sc: 1.18, head: 0 }, drink: { px: 202, py: 347, rot: 0, sc: 1.18, head: 4 } }
};
const BOTTLE_POSE = {
  rest: { px: 200, py: 372, rot: 0, sc: 1.12, head: 0 },
  mouth: { px: 206, py: 300, rot: -8, sc: 1.12, head: -5 }
};
function bearHold(bear, what, color = 'sky') {
  if (what === 'bottle') { bear.setProp(bottleMarkup(0), BOTTLE_ANCHORS); Object.assign(bear.pose, BOTTLE_POSE.rest, { pawL: null, pawR: null }); }
  else if (what === 'handles' || what === 'straw') { bear.setProp(cupMarkup(what, color), CUP_ANCHORS); Object.assign(bear.pose, CUP_POSE[what].rest, { pawL: null, pawR: null }); }
  else { bear.setProp('', [null, null]); Object.assign(bear.pose, { pawL: null, pawR: null }); }
}
/* one sip from the cup: lift, drink, put down */
async function bearSip(bear, type, gulps = 2) {
  const straw = type === 'straw', P = CUP_POSE[straw ? 'straw' : 'handles'];
  bear.setEyes('open');
  await bear.to(P.drink, 0.38);
  if (straw) {
    bear.setMouth('o'); bear.cheek = 0;
    const sip = bear.el.prop.querySelector('.cup-sip');
    SFX.slurp();
    await tween(0.45, k => { if (sip) sip.setAttribute('stroke-dashoffset', (100 - 100 * k).toFixed(1)); bear.cheek = -0.3 * k; }, ease.out);
  } else bear.setMouth('smile');
  bear.setEyes('happy');
  for (let i = 0; i < gulps; i++) {
    SFX.gulp();
    await tween(0.16, k => { bear.cheek = Math.sin(k * Math.PI) * 0.9; }, ease.lin);
    await tween(0.1, () => { }, ease.lin);
  }
  if (straw) { const sip = bear.el.prop.querySelector('.cup-sip'); await tween(0.22, k => { if (sip) sip.setAttribute('stroke-dashoffset', (100 * k).toFixed(1)); }, ease.lin); }
  bear.cheek = 0; bear.setMouth('smile');
  await bear.to(P.rest, 0.34);
  if (!straw) { bear.stacheA = 1; tween(1.6, k => { bear.stacheA = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4; }, ease.lin); }
  bear.setEyes('open');
}

/* ---------- scenes (viewBox 0 0 400 520 unless noted; ground and sky reach past the edges) ---------- */
function cloudMarkup(s = 1) {
  return `<g transform="scale(${s})"><path d="M-46 14Q-58 -10 -32 -14Q-28 -38 -2 -32Q14 -50 34 -30Q60 -30 54 -6Q68 12 44 16Z" fill="#fff" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/></g>`;
}
function kitchenScene() {
  const p = uid('k');
  return `<defs>
  <pattern id="${p}w" width="40" height="40" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="3.2" fill="#ffe39a"/><circle cx="30" cy="30" r="3.2" fill="#ffe39a"/></pattern>
  <pattern id="${p}g" width="44" height="44" patternUnits="userSpaceOnUse"><rect width="44" height="44" fill="#fff"/><rect width="22" height="44" fill="#ffb3c4" opacity=".7"/><rect width="44" height="22" fill="#ffb3c4" opacity=".7"/></pattern></defs>
  <rect x="-900" y="-900" width="2200" height="1800" fill="#fff0c2"/><rect x="-900" y="-900" width="2200" height="1800" fill="url(#${p}w)"/>
  <g transform="translate(16 92)">
    <rect x="0" y="0" width="112" height="124" rx="18" fill="#8fdcff" stroke="${C.ink}" stroke-width="6"/>
    <circle cx="80" cy="38" r="19" fill="#ffcf4a"/>
    <path d="M10 98q14 -18 30 -6q14 -16 30 0q12 -8 22 4v20h-82z" fill="#fff"/>
    <path d="M56 0v124M0 62h112" stroke="${C.ink}" stroke-width="6"/>
    <rect x="-8" y="120" width="128" height="14" rx="7" fill="${C.honey}" stroke="${C.ink}" stroke-width="5"/>
  </g>
  <g transform="translate(288 150)">
    <rect x="-10" y="58" width="122" height="14" rx="7" fill="${C.honey}" stroke="${C.ink}" stroke-width="5"/>
    <path d="M14 58l4 -30h28l4 30z" fill="#ff6b8b" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M32 28c-14 -26 -30 -18 -26 -6M32 28c4 -30 22 -30 22 -14M32 28c18 -16 30 -4 24 4" fill="none" stroke="${C.leaf}" stroke-width="7" stroke-linecap="round"/>
    <rect x="66" y="20" width="34" height="38" rx="8" fill="#c6ecff" stroke="${C.ink}" stroke-width="5"/>
    <rect x="62" y="14" width="42" height="10" rx="5" fill="#ffcf4a" stroke="${C.ink}" stroke-width="5"/>
  </g>
  <g class="bear-slot" transform="translate(50 66) scale(.75)"></g>
  <rect x="-900" y="414" width="2200" height="900" fill="url(#${p}g)"/>
  <rect x="-900" y="406" width="2200" height="16" fill="#ff8fa6" stroke="${C.ink}" stroke-width="5"/>
  <g class="front"></g>`;
}
/* three friends on two benches for tall cards (viewBox 0 0 400 600) */
function benchScene2() {
  const p = uid('bm');
  const bench = y => `<rect x="-40" y="${y}" width="480" height="28" rx="12" fill="${C.honeyD}" stroke="${C.ink}" stroke-width="6"/><rect x="20" y="${y + 24}" width="20" height="40" rx="6" fill="${C.honeyD}" stroke="${C.ink}" stroke-width="5"/><rect x="360" y="${y + 24}" width="20" height="40" rx="6" fill="${C.honeyD}" stroke="${C.ink}" stroke-width="5"/>`;
  return `<defs><pattern id="${p}w" width="48" height="48" patternUnits="userSpaceOnUse"><path d="${starPath(12, 12, 5)}" fill="#bfe7ff"/><path d="${starPath(36, 36, 4)}" fill="#bfe7ff"/></pattern></defs>
  <rect x="-900" y="-900" width="2200" height="2400" fill="#e3f6ff"/><rect x="-900" y="-900" width="2200" height="2400" fill="url(#${p}w)"/>
  <g transform="translate(200 18)">${['#ff6b8b', '#ffcf4a', '#45c486', '#4fb8ff', '#c9a6ff', '#ff9f43'].map((c, i) => { const x = -230 + i * 80; return `<path d="M${x} -8L${x + 20} 26L${x + 40} -8" fill="${c}" stroke="${C.ink}" stroke-width="4" stroke-linejoin="round"/>`; }).join('')}<path d="M-260 -10H260" stroke="${C.ink}" stroke-width="4"/></g>
  ${bench(262)}
  <rect x="-900" y="560" width="2200" height="900" fill="#ffd9a0"/><path d="M-900 560H1300" stroke="${C.ink}" stroke-width="5"/>
  ${bench(530)}
  <g class="seat s0" transform="translate(-14 52) scale(.47)"></g>
  <g class="seat s1" transform="translate(226 52) scale(.47)"></g>
  <g class="seat s2" transform="translate(106 320) scale(.47)"></g>
  <g class="front"></g>`;
}
/* three friends on a long bench (viewBox 0 0 600 470) */
function benchScene() {
  const p = uid('bn');
  return `<defs><pattern id="${p}w" width="48" height="48" patternUnits="userSpaceOnUse"><path d="${starPath(12, 12, 5)}" fill="#bfe7ff"/><path d="${starPath(36, 36, 4)}" fill="#bfe7ff"/></pattern></defs>
  <rect x="-900" y="-900" width="2400" height="1800" fill="#e3f6ff"/><rect x="-900" y="-900" width="2400" height="1800" fill="url(#${p}w)"/>
  <g transform="translate(300 40)">${['#ff6b8b', '#ffcf4a', '#45c486', '#4fb8ff', '#c9a6ff', '#ff9f43', '#ff6b8b'].map((c, i) => { const x = -270 + i * 90; return `<path d="M${x} -8L${x + 22} 30L${x + 44} -8" fill="${c}" stroke="${C.ink}" stroke-width="4" stroke-linejoin="round"/>`; }).join('')}<path d="M-300 -10H330" stroke="${C.ink}" stroke-width="4"/></g>
  <rect x="-900" y="392" width="2400" height="900" fill="#ffd9a0"/><path d="M-900 392H1500" stroke="${C.ink}" stroke-width="5"/>
  <rect x="10" y="352" width="580" height="30" rx="12" fill="${C.honeyD}" stroke="${C.ink}" stroke-width="6"/>
  <rect x="40" y="378" width="22" height="56" rx="6" fill="${C.honeyD}" stroke="${C.ink}" stroke-width="5"/><rect x="538" y="378" width="22" height="56" rx="6" fill="${C.honeyD}" stroke="${C.ink}" stroke-width="5"/>
  <g class="seat s0" transform="translate(4 112) scale(.48)"></g>
  <g class="seat s1" transform="translate(204 112) scale(.48)"></g>
  <g class="seat s2" transform="translate(404 112) scale(.48)"></g>
  <g class="front"></g>`;
}
function heroScene() {
  return `<rect x="-900" y="-900" width="2200" height="1800" fill="#8fdcff"/>
  <g transform="translate(200 250)"><circle r="190" fill="#bfeeff"/><circle r="150" fill="#ffe48a"/>${Array.from({ length: 12 }, (_, i) => `<path d="M-12 -166H12L0 -204Z" transform="rotate(${i * 30})" fill="#ffe48a"/>`).join('')}</g>
  <g class="cloud1" transform="translate(26 318)">${cloudMarkup(0.62)}</g><g class="cloud2" transform="translate(376 236)">${cloudMarkup(0.5)}</g>
  <ellipse cx="200" cy="536" rx="1100" ry="112" fill="#62cf93" stroke="${C.ink}" stroke-width="5"/>
  <rect x="-900" y="560" width="2200" height="900" fill="#62cf93"/>
  <g class="bear-slot" transform="translate(50 92) scale(.75)"></g>`;
}
function driftClouds(svg, t) {
  const c1 = svg.querySelector('.cloud1'), c2 = svg.querySelector('.cloud2');
  if (c1) c1.setAttribute('transform', `translate(${(((t * 9) % 560) - 80).toFixed(1)} ${c1.dataset.y || (c1.dataset.y = c1.getAttribute('transform').match(/ ([\d.-]+)\)/)[1])})`);
  if (c2) c2.setAttribute('transform', `translate(${(((t * 6 + 300) % 560) - 80).toFixed(1)} ${c2.dataset.y || (c2.dataset.y = c2.getAttribute('transform').match(/ ([\d.-]+)\)/)[1])})`);
}
function sceneCard(markup, cls = '', vb = '0 0 400 520') {
  const card = h('div', { class: 'scene-card ' + cls });
  const svg = svgEl(markup, { class: 'scene', viewBox: vb, preserveAspectRatio: 'xMidYMid meet' });
  card.append(svg);
  return { card, svg };
}

/* ---------- the bear's face alone (tiles, icons) ---------- */
function bearFaceMarkup(k = 'puifai') {
  const B = BEARS[k] || BEARS.puifai, ink = C.ink, H = B.fur;
  return `<circle cx="112" cy="86" r="40" fill="${H}" stroke="${ink}" stroke-width="6"/><circle cx="114" cy="90" r="21" fill="${B.ear}"/>
  <circle cx="288" cy="86" r="40" fill="${H}" stroke="${ink}" stroke-width="6"/><circle cx="286" cy="90" r="21" fill="${B.ear}"/>
  <circle cx="200" cy="166" r="110" fill="${H}" stroke="${ink}" stroke-width="6"/>
  <path d="M120 118Q150 72 206 66" fill="none" stroke="${B.shine}" stroke-width="11" stroke-linecap="round" opacity=".85"/>
  <ellipse cx="200" cy="214" rx="58" ry="44" fill="${B.belly}" stroke="${ink}" stroke-width="5"/>
  <ellipse cx="124" cy="204" rx="19" ry="12" fill="${C.pink}" opacity=".8"/><ellipse cx="276" cy="204" rx="19" ry="12" fill="${C.pink}" opacity=".8"/>
  <g fill="none" stroke="${ink}" stroke-width="6.5" stroke-linecap="round"><path d="M141 164Q156 144 171 164"/><path d="M229 164Q244 144 259 164"/></g>
  <path d="M200 202V214" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>
  <path d="M178 213Q200 220 222 213Q217 247 200 249Q183 247 178 213Z" fill="#7a2140" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="200" cy="239" rx="11" ry="6.5" fill="#ff8fa6"/>
  <ellipse cx="200" cy="192" rx="17" ry="12" fill="${ink}"/><ellipse cx="194" cy="188" rx="6" ry="3.5" fill="#fff" opacity=".7"/>`;
}
/* a happy tooth (น้องฟันดี) as svg for tiles and the app icon */
function toothBuddySVG(extra = '') {
  return `<path d="M-72 -50C-76 -104 -26 -112 0 -88C26 -112 76 -104 72 -50C70 -10 64 30 50 70C42 96 22 100 18 78C14 56 8 44 0 44C-8 44 -14 56 -18 78C-22 100 -42 96 -50 70C-64 30 -70 -10 -72 -50Z" fill="#fff" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/>
  <path d="M-50 -66Q-58 -40 -52 -18" fill="none" stroke="#e8f4ff" stroke-width="9" stroke-linecap="round"/>
  <ellipse cx="-44" cy="-10" rx="10" ry="6" fill="#ff9db4" opacity=".8"/><ellipse cx="44" cy="-10" rx="10" ry="6" fill="#ff9db4" opacity=".8"/>
  <ellipse cx="-26" cy="-33" rx="9" ry="11" fill="${C.ink}"/><ellipse cx="26" cy="-33" rx="9" ry="11" fill="${C.ink}"/><circle cx="-29" cy="-37" r="3.5" fill="#fff"/><circle cx="23" cy="-37" r="3.5" fill="#fff"/>
  <path d="M-18 -14Q0 10 18 -14Z" fill="#8e2145" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>${extra}`;
}
function toothbrushSVG(color = '#35d6bd') {
  return `<g><rect x="12" y="-7" width="96" height="14" rx="7" fill="${color}" stroke="${C.ink}" stroke-width="5"/>
  <rect x="70" y="-3.5" width="26" height="7" rx="3.5" fill="#fff" opacity=".8"/>
  <rect x="-22" y="-9" width="40" height="18" rx="7" fill="#fff" stroke="${C.ink}" stroke-width="5"/>
  <rect x="-18" y="-25" width="32" height="17" rx="4" fill="#bfeaff" stroke="${C.ink}" stroke-width="4"/>
  <path d="M-11 -23v13M-3 -23v13M5 -23v13" stroke="#6fc3ee" stroke-width="3"/>
  <ellipse cx="-2" cy="-30" rx="13" ry="7" fill="#fff" stroke="#bfe2f5" stroke-width="2"/></g>`;
}

/* ---------- tile pictures (viewBox 0 0 160 160) ---------- */
const PIC = {
  brush03: () => `<svg viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="68" fill="#ffe9b0"/><g transform="translate(80 86) scale(.42) translate(-200 -170)">${bearFaceMarkup()}</g><g transform="translate(112 112) rotate(-35) scale(.62)">${toothbrushSVG('#ff6b8b')}</g></svg>`,
  food03: () => `<svg viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="68" fill="#d8f6e4"/><ellipse cx="80" cy="108" rx="58" ry="18" fill="#fff" stroke="${C.ink}" stroke-width="5"/>
    <g transform="translate(58 82) rotate(-18)"><path d="M-30 6C-20 26 24 26 32 -4C22 10 -10 14 -30 6Z" fill="#ffd93b" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/><path d="M30 -4l6 -6" stroke="#6b4a2b" stroke-width="5" stroke-linecap="round"/></g>
    <g transform="translate(104 86)"><ellipse cx="0" cy="0" rx="20" ry="25" fill="#fff" stroke="${C.ink}" stroke-width="5"/><circle cx="0" cy="5" r="11" fill="#ffc31f" stroke="${C.ink}" stroke-width="4"/></g></svg>`,
  cup03: () => `<svg viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="68" fill="#d9f1ff"/><g transform="translate(52 92) scale(.62) rotate(-14)">${bottleMarkup(1)}</g><path d="M74 80l14 0" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/><path d="M84 72l8 8-8 8" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(114 92) scale(.5)">${cupMarkup('handles', 'sky')}</g></svg>`,
  brush36: () => `<svg viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="68" fill="#d5fbf3"/><g transform="translate(74 84) scale(.56)">${toothBuddySVG()}</g><g transform="translate(116 106) rotate(-40) scale(.62)">${toothbrushSVG()}</g><g fill="#fff" stroke="#7fc7e8" stroke-width="3"><circle cx="32" cy="58" r="9"/><circle cx="40" cy="40" r="6"/><circle cx="126" cy="44" r="7"/></g></svg>`,
  fill36: () => `<svg viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="68" fill="#ffe1e8"/><g transform="translate(80 84) scale(.56)">${toothBuddySVG('<path d="M14 -64c10 -4 22 0 24 10" fill="none" stroke="#ffcf4a" stroke-width="10" stroke-linecap="round"/>')}</g><g transform="translate(118 40) rotate(40)"><rect x="-6" y="-4" width="56" height="13" rx="6" fill="#d9e0ee" stroke="${C.ink}" stroke-width="4"/><circle cx="-10" cy="2" r="13" fill="#bfe8ff" stroke="${C.ink}" stroke-width="4"/></g><path d="${starPath(34, 40, 12)}" fill="#ffcf4a" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/></svg>`,
  floss36: () => `<svg viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="68" fill="#efe9ff"/>
    <path d="M18 120Q80 100 142 120V150H18Z" fill="#ff93ac" stroke="${C.ink}" stroke-width="5"/>
    <path d="M28 116C22 80 26 50 52 48C68 47 74 56 78 64V118Z" fill="#fff" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M132 116C138 80 134 50 108 48C92 47 86 56 82 64V118Z" fill="#fff" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M70 92Q80 100 90 92" fill="none" stroke="#35d6bd" stroke-width="5" stroke-linecap="round"/>
    <g transform="translate(80 92)"><path d="M-14 -2V-34M14 -2V-34" stroke="${C.ink}" stroke-width="10" stroke-linecap="round"/><path d="M-14 -2V-34M14 -2V-34" stroke="#c9a6ff" stroke-width="5" stroke-linecap="round"/><path d="M-14 -34H14V-40Q0 -62 30 -80" fill="none" stroke="${C.ink}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M-14 -34H14V-40Q0 -62 30 -80" fill="none" stroke="#c9a6ff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`,
  food36: () => `<svg viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="68" fill="#fff3c4"/>
    <ellipse cx="52" cy="104" rx="34" ry="12" fill="#c9f5dd" stroke="${C.ink}" stroke-width="5"/><g transform="translate(52 84)"><circle cx="-10" cy="0" r="12" fill="#3fae49" stroke="${C.ink}" stroke-width="4"/><circle cx="8" cy="-6" r="13" fill="#3fae49" stroke="${C.ink}" stroke-width="4"/><path d="M0 4v18" stroke="${C.ink}" stroke-width="8" stroke-linecap="round"/><path d="M0 4v18" stroke="#9be36a" stroke-width="4" stroke-linecap="round"/></g>
    <rect x="88" y="78" width="46" height="38" rx="6" fill="#ffd3da" stroke="${C.ink}" stroke-width="5"/><g transform="translate(111 66) rotate(-14)"><ellipse cx="0" cy="0" rx="16" ry="12" fill="#ff4a6e" stroke="${C.ink}" stroke-width="4"/><path d="M-16 0l-10 -8v16zM16 0l10 -8v16z" fill="#ffc83d" stroke="${C.ink}" stroke-width="3.5" stroke-linejoin="round"/></g>
    <path d="M40 40l8 8 16 -18" fill="none" stroke="#1fb463" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M102 30l20 20M122 30l-20 20" stroke="#ff4f68" stroke-width="7" stroke-linecap="round"/></svg>`,
  cup36: () => `<svg viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="68" fill="#d9f1ff"/><g transform="translate(48 98) scale(.46)">${cupMarkup('handles', 'berry')}</g><g transform="translate(112 104) scale(.42)">${cupMarkup('straw', 'leaf')}</g><g transform="translate(80 46) scale(.42) rotate(-18)">${bottleMarkup(2)}</g><path d="M60 26l40 40M100 26L60 66" stroke="#ff4f68" stroke-width="7" stroke-linecap="round" opacity=".9"/></svg>`,
  guide: () => `<svg viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="68" fill="#eef6ff"/><path d="M26 50Q53 38 80 54Q107 38 134 50V124Q107 112 80 128Q53 112 26 124Z" fill="#fff" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/><path d="M80 54V128" stroke="${C.ink}" stroke-width="5"/><path d="M40 70q16 -6 30 2M40 88q16 -6 30 2M90 72q16 -8 30 -2M90 90q16 -8 30 -2" fill="none" stroke="#35d6bd" stroke-width="5" stroke-linecap="round"/></svg>`
};
/* the app icon: the tooth buddy and the bear's toothbrush on sky blue */
function appIconSVG(size = 512, maskable = false) {
  const k = maskable ? 0.76 : 1;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  ${maskable ? '<rect width="512" height="512" fill="#8fdcff"/>' : '<rect width="512" height="512" rx="112" fill="#8fdcff"/>'}
  <g transform="translate(256 256) scale(${k}) translate(-256 -256)">
  <circle cx="256" cy="256" r="206" fill="#ffe48a"/>
  <g transform="translate(236 262) scale(1.55)">${toothBuddySVG()}</g>
  <g transform="translate(372 352) rotate(-42) scale(1.5)">${toothbrushSVG('#ff6b8b')}</g>
  <g transform="translate(118 132)"><circle r="44" fill="#fff" stroke="${C.ink}" stroke-width="8"/><text x="0" y="17" text-anchor="middle" font-family="Mitr, sans-serif" font-weight="600" font-size="50" fill="${C.ink}">21</text></g>
  </g></svg>`;
}
