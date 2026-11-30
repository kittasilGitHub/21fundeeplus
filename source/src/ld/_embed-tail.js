/* ---- embed: the original top-bar buttons, then mount / unmount inside the new page ---- */
ICON.star = '<svg viewBox="0 0 24 24"><path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/></svg>';
scenes.menu = { enter() { LD_HOST.home(); } };
const ldSync = () => { $('#btn-sfx').classList.toggle('off', !Sound.sfxOn); $('#btn-music').classList.toggle('off', !Sound.musicOn); };
(() => {
  const homeBtn = $('#btn-home'), sfxBtn = $('#btn-sfx'), musBtn = $('#btn-music'), fullBtn = $('#btn-full');
  homeBtn.setAttribute('aria-label', 'กลับหน้าแรก'); homeBtn.title = 'กลับหน้าแรก';
  homeBtn.addEventListener('click', () => { Sound.unlock(); SFX.click(); LD_HOST.home(); });
  sfxBtn.addEventListener('click', () => { Sound.unlock(); Sound.setSfx(!Sound.sfxOn); ldSync(); SFX.click(); LD_HOST.sfx(Sound.sfxOn); });
  musBtn.addEventListener('click', () => { Sound.unlock(); Sound.setMusic(!Sound.musicOn); ldSync(); SFX.click(); LD_HOST.music(Sound.musicOn); });
  let standalone = false;
  try { standalone = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { /* ignore */ }
  const fsOK = document.fullscreenEnabled || document.webkitFullscreenEnabled;
  if (!fsOK || standalone) fullBtn.style.display = 'none';
  fullBtn.addEventListener('click', async () => {
    Sound.unlock(); SFX.click();
    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else {
        const el = document.documentElement;
        await (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
        try { await screen.orientation.lock('landscape'); } catch (e) { /* not supported */ }
      }
    } catch (e) { toast('เปิดเต็มจอในหน้านี้ไม่ได้', 'info'); }
  });
  document.addEventListener('fullscreenchange', () => setTimeout(fit, 80));
  $('#btn-portrait-ok').addEventListener('click', () => LD_BODY.classList.add('portrait-ok'));
  LD_BODY.addEventListener('pointerdown', () => Sound.unlock(), { capture: true });
})();
function mount(parent, host) {
  LD_HOST = host;
  Sound.sfxOn = !!host.sfxOn; Sound.musicOn = !!host.musicOn;
  if (Sound.ac) {
    Sound.sfx.gain.value = Sound.sfxOn ? 1 : 0; Sound.mus.gain.value = Sound.musicOn ? 0.5 : 0;
    if (Sound.ac.state === 'suspended') Sound.ac.resume().catch(() => { });
    if (Sound.musicOn) Music.start();
  }
  ldSync();
  parent.append(LD_EL);
  fit();
  cancelAnimationFrame(LD_RAF);
  LD_RUN = true; lastT = performance.now(); LD_RAF = requestAnimationFrame(frame);
  go('filling');
}
function unmount() {
  LD_RUN = false; cancelAnimationFrame(LD_RAF);
  try { if (scene && scene.exit) scene.exit(); } catch (e) { console.error(e); }
  Sound.stopLoops(); Music.stop();
  clearSceneUI(); FX.clear();
  scene = null; sceneName = ''; pointer.down = false;
  LD_EL.remove();
}
return { mount, unmount, el: LD_EL, root: LD_ROOT, scene: () => sceneName, debug: () => (scene && scene.debug ? scene.debug() : null) };
})();
