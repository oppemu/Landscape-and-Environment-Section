(function (root) {
  'use strict';
  const LANDSCAPE='report-landscape', WASTE='report';
  const routes=Object.freeze({
    [WASTE]:{path:'/oppe-waste-report/',title:'รายงานการจัดการขยะ'},
    [LANDSCAPE]:{path:'/oppe-landscape-report/',title:'รายงานการจัดการภูมิทัศน์และพื้นที่สีเขียว'}
  });
  const own=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
  const validMonth=value=>typeof value==='string' && /^(19\d\d|2[0-3]\d\d)-(0[1-9]|1[0-2])$/.test(value);
  function normalize(route,input) {
    if(!input || typeof input!=='object' || Array.isArray(input))return null;
    const action=input.action;
    if(route===WASTE){
      if(action==='reportData'||action==='municipalRead')return {action};
      if(action==='environmentDashboardRead'&&input.period?.type==='month'&&validMonth(input.period.value))return {action,period:{type:'month',value:input.period.value}};
      if(action==='wasteReportMonthlyRollup'&&validMonth(input.month)&&input.includeNearby===true)return {action,month:input.month,includeNearby:true};
    }
    if(route===LANDSCAPE){
      if(action==='treeReportsDashboardRead')return {action};
      if(action==='listRecords'&&['contractor-landscape','incident'].includes(input.module))return {action,module:input.module};
    }
    return null;
  }
  function create({loadAreas=async()=>[], signatory='' }={}) {
    const container=root.document.getElementById('separate-report-view'), pages=new Map();
    const enabled=!!container&&/^https?:$/.test(root.location.protocol)&&new URLSearchParams(root.location.search).get('originalReport')!=='1';
    let active='', scopeEpoch=0, scopeFingerprint;
    const reportError=(code,message)=>Object.assign(new Error(message),{code});
    function verify(source, route, activeOnly=true) {
      if(!enabled||!own(routes,route)||(activeOnly&&active!==route))return null;
      const item=pages.get(route); if(!item||item.frame.contentWindow!==source||!item.frame.isConnected)return null;
      try {
        const href=source.location;
        if(href.origin!==root.location.origin||![routes[route].path,routes[route].path+'index.html'].includes(href.pathname))return null;
        return item;
      } catch(_){return null;}
    }
    function currentScope(){
      const profile=root.HubSelectedProfile?.get();
      let endpoint='';
      try { endpoint=root.UnifiedApi?.endpoint()||''; } catch(_){}
      const identity=JSON.stringify([endpoint,profile?.name||'',profile?.source||'',profile?.email||'']);
      if(identity!==scopeFingerprint){scopeFingerprint=identity;scopeEpoch++;}
      return {endpoint,profile,epoch:scopeEpoch};
    }
    async function request(source,route,input){
      if(!verify(source,route))throw reportError('REPORT_NOT_ACTIVE','กรุณาเปิดรายงานจากเมนูเดิม');
      const payload=normalize(route,input);
      if(!payload)throw reportError('ACTION_DENIED','รายงานนี้อ่านได้เฉพาะข้อมูลที่กำหนด');
      const snapshot=currentScope();
      const value=await root.UnifiedApi.request(payload,snapshot.endpoint||undefined,payload.action==='wasteReportMonthlyRollup'?4000:undefined);
      if(!verify(source,route,false)||snapshot.epoch!==currentScope().epoch)throw reportError('REPORT_SCOPE_CHANGED','สิทธิ์หรือหน้ารายงานเปลี่ยนแล้ว');
      return value;
    }
    function scope(source,route){
      if(!verify(source,route,false))return null;
      const current=currentScope();
      return current.profile&&current.endpoint?'report-scope-'+current.epoch:null;
    }
    async function presentation(source,route){
      if(!verify(source,route))return {};
      if(route===WASTE)return {signatory};
      if(route!==LANDSCAPE)return {};
      const areas=await loadAreas();
      return verify(source,route)?{signatory:signatory?'('+signatory+')':'',areas}: {};
    }
    function letterDefaults(source,route){return verify(source,route)&&route===WASTE?{signatory}:{};}
    function child(item){if(!item)return null;try{return verify(item.frame.contentWindow,item.route,false)?item.frame.contentWindow.HubSeparatedReportPage:null;}catch(_){return null;}}
    function invoke(item,name){
      try{
        const result=child(item)?.[name]?.();
        if(result&&typeof result.catch==='function')result.catch(()=>{});
        return result;
      }catch(_){return null;}
    }
    function resize(source,route,height){
      const item=verify(source,route);
      if(!item||!Number.isFinite(height)||height<0)return;
      const next=Math.max(480, Math.min(30000,Math.ceil(height)+8))+'px';
      if(item.frame.style.height!==next)item.frame.style.height=next;
    }
    function stopWait(item){root.clearTimeout(item.timer);}
    function mounted(item){
      if(!item.section.isConnected)return;
      const api=child(item);
      if(!api)return;
      stopWait(item);item.notice.hidden=true;item.retry.hidden=true;
      if(active===item.route&&invoke(item,'enter')===false){item.notice.hidden=false;item.notice.textContent='เปิดหน้ารายงานใหม่ไม่สำเร็จ';item.retry.hidden=false;}
      if(item.resizeObserver)return;
      try {
        const content=item.frame.contentDocument.querySelector('main')||item.frame.contentDocument.getElementById('report-view')||item.frame.contentDocument.getElementById('landscape-report-view');
        if(!content)return;
        const measure=()=>{const box=content.getBoundingClientRect();resize(item.frame.contentWindow,item.route,box.bottom);};
        const observer=new root.ResizeObserver(measure);item.measure=measure;item.resizeObserver=observer;observer.observe(content);measure();
      } catch(_){}
    }
    function mount(route){
      const spec=routes[route], section=root.document.createElement('section'),frame=root.document.createElement('iframe');
      const notice=root.document.createElement('p'),retry=root.document.createElement('a');
      notice.setAttribute('role','status');notice.textContent='กำลังเปิด'+spec.title+'…';
      retry.href='?originalReport=1#'+route;retry.textContent='เปิดหน้ารายงานเดิม';retry.hidden=true;
      frame.title=spec.title;frame.setAttribute('sandbox','allow-same-origin allow-scripts allow-downloads allow-modals allow-popups allow-popups-to-escape-sandbox');frame.style.cssText='display:block;width:100%;height:calc(100dvh - 112px);min-height:480px;border:0';
      section.append(notice,retry,frame);
      container.append(section);const item={section,frame,route,notice,retry};pages.set(route,item);
      function failed(){if(child(item)||!item.section.isConnected)return;notice.textContent='ยังเปิดหน้ารายงานใหม่ไม่สำเร็จ';retry.hidden=false;}
      frame.addEventListener('load',()=>{mounted(item);if(!verify(frame.contentWindow,route,false))failed();});
      item.timer=root.setTimeout(failed,12000);
      frame.src=new URL(spec.path,root.location.origin).href;
      return item;
    }
    function ready(source,route){const item=verify(source,route,false);if(item)mounted(item);}
    if(enabled) root.HubSeparatedReports=Object.freeze({request,scope,presentation,letterDefaults,resize,ready});
    function route(id) {
      if(!enabled)return;
      const next=own(routes,id)?id:'';
      const changed=next!==active;
      if(changed)invoke(pages.get(active),'leave');
      active=next;
      container.hidden=!active;
      if(active&&!pages.has(active)) mount(active);
      for(const item of pages.values())item.section.hidden=item.route!==active;
      if(active&&changed){const item=pages.get(active);invoke(item,'enter');item.measure?.();}
    }
    return {enabled,route,hasData:()=>[...pages.values()].some(item=>Boolean(invoke(item,'hasData'))),
      reset(){scopeEpoch++;for(const item of pages.values()){stopWait(item);item.resizeObserver?.disconnect();item.section.remove();}pages.clear();},
      profileChanged(){for(const item of pages.values())invoke(item,'profileChanged');},
      dataChanged(){for(const item of pages.values())invoke(item,'dataChanged');}};
  }
  root.HubReportHost={create,normalize};
  if(typeof module!=='undefined')module.exports=root.HubReportHost;
})(typeof window==='undefined'?globalThis:window);
