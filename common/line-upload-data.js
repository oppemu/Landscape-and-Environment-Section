/* Uploader transport for the private Apps Script endpoint. */
(function (root) {
  'use strict';
  const entry = 'https://script.google.com/a/macros/mahidol.ac.th/s/AKfycbxJmzJpBUzWy32vICeiN4sA-473L0w_APcPJx5xIQwmc3h5ShkEwnUTanjL6NZXmAvb/exec';
  const route = '#line-photo', channel = 'oppe-line-upload-v1';
  let session = null, sequence = 0;
  const pending = new Map();
  function close() {
    const old = session;
    session = null;
    if (old) {
      clearTimeout(old.timer);
      old.frame.remove();
      old.reject(new Error('ปิดฟอร์มแล้ว'));
    }
    for (const job of pending.values()) {
      clearTimeout(job.timer);
      job.reject(new Error('ปิดฟอร์มแล้ว'));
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
      if (m.error) job.reject(new Error('บันทึกไม่สำเร็จ กรุณาลองส่งรายการเดิมอีกครั้ง'));
      else job.resolve(m.value);
    }
  });
  root.addEventListener('hashchange', () => {
    if (root.location.hash !== route && pending.size===0) close();
  });
  function open() {
    if (!entry.startsWith('https://script.google.com/')) throw Error('ยังไม่ได้เปิดใช้งานฟอร์ม');
    if (session) return session;
    const frame = document.createElement('iframe');
    frame.hidden = true;
    frame.title = 'ตัวเชื่อมบันทึกรูปจาก LINE';
    frame.referrerPolicy = 'no-referrer';
    frame.sandbox = 'allow-scripts allow-same-origin';
    const nonce = Array.from(root.crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2,'0')).join('');
    const current = {frame, nonce};
    current.ready = new Promise((resolve, reject) => { current.resolve = resolve; current.reject = reject; });
    current.timer = setTimeout(() => {
      current.reject(Object.assign(new Error('กรุณาเปิดสิทธิ์การบันทึก แล้วลองใหม่'),{code:'LINE_AUTH'}));
      if (session === current) close();
    }, 18000);
    session = current;
    const url = new URL(entry);
    url.searchParams.set('mode', 'line-upload-v1');
    url.searchParams.set('nonce', nonce);
    frame.src = url.href;
    document.body.append(frame);
    return current;
  }
  async function send(type, payload) {
    if (root.location.hash !== route) throw new Error('ฟอร์มไม่ได้เปิดอยู่');
    const s = open();
    await s.ready;
    if (session !== s || root.location.hash !== route) throw new Error('ปิดฟอร์มแล้ว');
    return new Promise((resolve, reject) => {
      const id = ++sequence;
      const timer = setTimeout(() => {pending.delete(id);reject(new Error('ยังยืนยันการบันทึกไม่ได้ กรุณากดบันทึกรายการเดิมอีกครั้ง'));}, 90000);
      pending.set(id,{resolve,reject,timer});
      s.source.postMessage({channel,nonce:s.nonce,id,type,payload},s.origin);
    });
  }
  root.LineUploadData=Object.freeze({
    entry,
    check:()=>send('check',null),
    save:payload=>send('save',payload)
  });
})(window);
