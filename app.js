/* App shell starts independently of report, dashboard, and PA assets. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const assets = Array.from(document.querySelectorAll('script[data-app-feature]'), node => ({
    groups: node.dataset.appFeature.split(','), src: node.dataset.appSrc,
  }));
  const scriptLoads = new Map(), groupLoads = new Map();
  // Same-origin files are discovered in the static page. async=false runs them in
  // insertion order, while downloads in the same group can run in parallel.
  function loadScript(src) {
    if (scriptLoads.has(src)) return scriptLoads.get(src);
    const tag = document.createElement('script');
    tag.async = false;
    tag.src = src;
    const loaded = new Promise((resolve, reject) => {
      tag.onload = resolve;
      tag.onerror = () => {
        scriptLoads.delete(src);
        tag.remove();
        reject(new Error('Feature asset unavailable'));
      };
    });
    scriptLoads.set(src, loaded);
    document.head.append(tag);
    return loaded;
  }
  function loadGroup(key) {
    if (groupLoads.has(key)) return groupLoads.get(key);
    // Prevent an optional group from evaluating if one of its dependencies fails.
    const files = assets.filter(a => a.groups.includes(key));
    const loaded = (async () => {
      if (['dashboard','report','landscape'].includes(key)) await loadGroup('data');
      // On a failed file, waiting for earlier assets to settle keeps retry order
      // deterministic. Built-in load/error still works on slow connections.
      const outcomes = await Promise.allSettled(files.map(a => loadScript(a.src)));
      if (outcomes.some(x => x.status === 'rejected')) throw new Error('Feature assets unavailable');
    })().catch(error => {groupLoads.delete(key);throw error;});
    groupLoads.set(key, loaded);
    return loaded;
  }
  // Put the new route on screen before heavy rendering or a data read.
  function afterPaint(run) {
    if (document.hidden || !window.requestAnimationFrame) return setTimeout(run,0);
    requestAnimationFrame(()=>requestAnimationFrame(run));
  }
  window.HubEnsurePaPdf = () => loadGroup('data');
  let report, host, mountedDashboard = false;
  const preparing = new Map();
  const specs = {
    '#report': ['report', 'report-view', 'import-status'],
    '#report-landscape': ['landscape', 'landscape-report-view', null],
    '#pa-online': ['pa', 'pa-online-view', 'pa-template-status'],
  };
  const separated = window.HubReportHost?.create({
    signatory:'นายมนัสชาย ประเดิมชัย',
    loadAreas: async () => {
      await loadScript('modules/contractor-landscape/work-options.js');
      return (window.LandscapeWorkOptions?.areas || []).map(([code,label])=>[String(code),String(label)]);
    }
  }) || {enabled:false,hasData:()=>false,reset(){},profileChanged(){},dataChanged(){}};
  window.addEventListener('mu:data-changed', separated.dataChanged);
  window.addEventListener('mu:profile-changed', separated.profileChanged);
  function area() {
    if ($('dashboard-overview') && !$('dashboard-overview').hidden) {
      return ['dashboard','dashboard-overview','dashboard-status'];
    }
    if (separated.enabled && ['#report','#report-landscape'].includes(location.hash)) return null;
    const result = specs[location.hash];
    return result && !$(result[1])?.hidden ? result : null;
  }
  function prepare() {
    const requested = area();
    if (!requested) return;
    const [key, sectionId, statusId] = requested;
    // Mounted features already have their ordinary navigation listeners.
    if (preparing.has(key)) return;
    const section = $(sectionId), status = statusId && $(statusId);
    const placeholder = status ? null : document.createElement('p');
    if (placeholder) {
      placeholder.setAttribute('role','status');
      section.append(placeholder);
    }
    const notice = status || placeholder;
    const previousText = notice.textContent, previousHidden = notice.hidden;
    notice.hidden = false;
    notice.textContent = 'กำลังเปิดส่วนนี้…';
    const controls = (key === 'pa' ? ['pa-layout-name','pa-layout-period']
      : key === 'dashboard' ? ['dashboard-month-choice','dashboard-year-choice','dashboard-refresh']
      : []).map(id => $(id)).filter(x => x && !x.disabled);
    controls.forEach(x => {x.disabled = true;});
    function restore() {
      controls.forEach(x => {x.disabled = false;});
      // Keep any newer status that the feature itself already painted.
      if (notice.textContent === 'กำลังเปิดส่วนนี้…') {
        notice.textContent = previousText;
        notice.hidden = previousHidden;
      }
      placeholder?.remove();
    }
    const task = new Promise(resolve=>afterPaint(resolve)).then(()=>loadGroup(key)).then(() => {
      restore();
      const active = area()?.[0] === key;
      if (key === 'report') {
        report = window.HubReportController.create();
        if (active) report.enter();
      } else if (key === 'landscape' && active) {
        window.HubLandscapeReport.enter();
      } else if (key === 'dashboard' && active && !mountedDashboard) {
        window.HubDashboard.mount();
        mountedDashboard = true;
      }
    }).catch(() => {
      restore();
      preparing.delete(key);
      if (area()?.[0] !== key) return;
      const retry = document.createElement('button');
      retry.type = 'button'; retry.className = 'button'; retry.textContent = 'ลองโหลดหน้านี้อีกครั้ง';
      retry.addEventListener('click', () => {retry.remove();prepare();},{once:true});
      section.prepend(retry);
    });
    preparing.set(key, task);
  }
  const reportBridge = {enter: () => report?.enter(), hasData: () => Boolean(report?.hasData()) || separated.hasData()};
  const profile = HubProfileController.create({
    hasWork: () => host.hasDrafts() || reportBridge.hasData() || window.HubPaEntry?.hasDraft(),
    resetWork: () => {
      host.reset();
      window.HubPaEntry?.reset();
      report?.reset();
      window.HubLandscapeReport?.reset();
      window.HubDashboard?.reset?.();
      separated.reset();
    },
    onChange: (reset) => {
      if (reset) location.hash = 'overview';
      else host.broadcastProfile();
      host.route();
      window.dispatchEvent(new Event('mu:profile-changed'));
      showRequested();
    },
  });
  host = HubModuleHost.create({
    report: reportBridge,
    separated,
    getName: profile.getName,
    openProfile: profile.open,
    afterPaint,
  });
  function showRequested() {
    if (area()?.[0] === 'dashboard' && window.HubDashboard?.mount && !mountedDashboard) {
      afterPaint(()=>{
        if (area()?.[0]!=='dashboard'||mountedDashboard)return;
        window.HubDashboard.mount();
        mountedDashboard = true;
      });
    } else prepare();
  }
  window.addEventListener('hashchange', showRequested);
  window.matchMedia?.('(min-width: 900px)')?.addEventListener('change',showRequested);
  host.route();
  window.dispatchEvent(new Event('mu:profile-changed'));
  showRequested();
  const api=window.HubConfig?.api;
  if (!api?.webAppUrl || !api?.spreadsheetId) {
    const notice=$('profile-storage-status');
    notice.textContent='โหมดดูหน้าเว็บ: ยังไม่เชื่อมฐานข้อมูล ตั้ง Web App URL และรหัสฐานใน config/app-config.js ก่อนใช้งานจริง';
    notice.hidden=false;
    document.body.classList.remove('profile-required');
  } else if (!profile.getName()) profile.open();
})();
