/* Private, read-only Apps Script transport. The endpoint executes as the viewer. */
(function (root) {
  'use strict';
  const entry = 'https://script.google.com/a/macros/mahidol.ac.th/s/AKfycbxXOk635dbwKHwpdfZR0fPbzBaEaEYSrEx9Ylb8Ch20aibkx_N15HUtHUYTqvVvv7A1/exec';
  const route = '#today-activity', channel = 'oppe-today-v1';
  let session = null, sequence = 0;
  const pending = new Map();
  function close() {
    const old = session;
    session = null;
    if (old) {
      clearTimeout(old.timer);
      old.frame.remove();
      old.reject(new Error('ปิดหน้ากิจกรรมแล้ว'));
    }
    for (const job of pending.values()) {
      clearTimeout(job.timer);
      job.reject(new Error('ปิดหน้ากิจกรรมแล้ว'));
    }
    pending.clear();
  }
  function inside(frame, target, depth = 0) {
    if (!frame || !target || depth > 4) return false;
    if (frame === target) return true;
    try {
      for (let i = 0; i < Math.min(frame.length, 12); i++) {
        if (inside(frame[i], target, depth + 1)) return true;
      }
    } catch (_) {}
    return false;
  }
  root.addEventListener('message', ev => {
    const m = ev.data, s = session;
    if (!s || !m || m.channel !== channel || m.nonce !== s.nonce ||
        !/^https:\/\/[a-z0-9-]+-script\.googleusercontent\.com$/.test(ev.origin)) return;
    if (m.type === 'ready' && !s.source && inside(s.frame.contentWindow, ev.source)) {
      s.source = ev.source;
      s.origin = ev.origin;
      clearTimeout(s.timer);
      s.resolve();
    } else if (m.type === 'result' && ev.source === s.source && ev.origin === s.origin) {
      const job = pending.get(m.id);
      if (!job) return;
      pending.delete(m.id);
      clearTimeout(job.timer);
      if (m.error) job.reject(new Error('เปิดรายงานไม่ได้ด้วยสิทธิ์บัญชีนี้'));
      else job.resolve(m.value);
    }
  });
  root.addEventListener('hashchange', () => {
    if (root.location.hash !== route) close();
  });
  function open() {
    if (session) return session;
    const frame = document.createElement('iframe');
    frame.hidden = true;
    frame.title = 'ตัวเชื่อมรายงานแบบอ่านอย่างเดียว';
    frame.referrerPolicy = 'no-referrer';
    frame.sandbox = 'allow-scripts allow-same-origin';
    const nonce = Array.from(root.crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2,'0')).join('');
    const current = {frame, nonce};
    current.ready = new Promise((resolve, reject) => { current.resolve = resolve; current.reject = reject; });
    current.timer = setTimeout(() => {
      current.reject(Object.assign(new Error('กรุณาเข้าสู่บัญชีมหิดลที่มีสิทธิ์ แล้วลองใหม่'),{code:'GALLERY_SIGN_IN'}));
      if (session === current) close();
    }, 18000);
    session = current;
    const url = new URL(entry);
    url.searchParams.set('bridge', 'activity-v1');
    url.searchParams.set('nonce', nonce);
    frame.src = url.href;
    document.body.append(frame);
    return current;
  }
  async function read(method, args) {
    if (root.location.hash !== route) throw new Error('หน้ากิจกรรมไม่ได้เปิดอยู่');
    const s = open();
    await s.ready;
    if (session !== s || root.location.hash !== route) throw new Error('ปิดหน้ากิจกรรมแล้ว');
    return new Promise((resolve, reject) => {
      const id = ++sequence;
      const timer = setTimeout(() => {pending.delete(id);reject(new Error('โหลดรายงานไม่สำเร็จ'));}, 45000);
      pending.set(id,{resolve,reject,timer});
      s.source.postMessage({channel,nonce:s.nonce,id,method,args},s.origin);
    });
  }
  root.TodayActivityData = Object.freeze({
    readMonth(month, day, cover, version) {
      if (!/^20\d\d-(0[1-9]|1[0-2])$/.test(month)) return Promise.reject(new Error('เดือนที่เลือกไม่ถูกต้อง'));
      return read('readMonth',[month,'',cover===true,Number.isSafeInteger(version)?version:null]);
    },
    readPhotos(keys) {
      if(!Array.isArray(keys)||keys.length>5||keys.some(k=>typeof k!=='string'||!/^[-\w]{15,160}$/.test(k)))return Promise.reject(new Error('รายการรูปไม่ถูกต้อง'));
      return keys.length?read('readPhotos',[[...new Set(keys)]]):Promise.resolve({});
    }
  });
})(window);
