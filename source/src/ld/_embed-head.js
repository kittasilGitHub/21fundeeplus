/* ===== เกมอุดฟันตัวเดิมจาก little-dentist =====
   00-core.js, 10-audio.js, 20-art.js, 60-filling.js, style.css, body.html ในโฟลเดอร์ src/ld คัดลอกมาจาก
   little-dentist/source/src โดยไม่ได้แก้ build.mjs (ldModule) ครอบทั้งหมดไว้ในโมดูล LDFill และเปลี่ยนเฉพาะ
   จุดที่ต่อกับหน้าใหม่ หน้าจอของเกมอยู่ใน shadow root จึงไม่ปนกับ CSS ของหน้าอื่น */
const LDFill = (function () {
'use strict';
let LD_HOST = { home() { }, done() { }, sfx() { }, music() { } };
let LD_RUN = false, LD_RAF = 0;
const LD_EL = document.createElement('div');
LD_EL.className = 'ld-host';
const LD_ROOT = LD_EL.attachShadow({ mode: 'open' });
LD_ROOT.innerHTML = __LD_MARKUP__;
const LD_BODY = LD_ROOT.querySelector('.ldbody');
