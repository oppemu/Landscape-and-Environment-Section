(() => {
'use strict';
const $=id=>document.getElementById(id), {tz,live:liveMode}=window.TODAY_CONFIG;
const embedded=new URLSearchParams(location.search).get('embed')==='1';
const hub=(()=>{try{return embedded&&parent!==window&&parent.location.origin===location.origin?parent:null;}catch(_){return null;}})();
const live=embedded||liveMode===true||!!window.google?.script?.run;
const isHidden=()=>document.hidden||(!!hub&&hub.location.hash!=='#today-activity');
function readActivity(method,...args){
 if(embedded){
  const transport=hub?.TodayActivityData;
  if(!transport||typeof transport[method]!=='function'){
   return Promise.reject(Object.assign(new Error('ยังไม่ได้เชื่อมข้อมูลกิจกรรมจริงกับหน้าในแอป'),{code:'GALLERY_SOURCE_UNAVAILABLE'}));
  }
  return Promise.resolve().then(()=>transport[method](...args));
 }
 return new Promise((resolve,reject)=>{
  const rpc=window.google?.script?.run;
  if(!rpc){reject(new Error('ยังไม่ได้เชื่อมข้อมูลกิจกรรม'));return;}
  rpc.withSuccessHandler(resolve).withFailureHandler(reject)[method](...args);
 });
}
let rows=[], loading=false, lastMonth='', limit=25, waiting=false;
const add=(tag,parent,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;parent.append(e);return e};
const fmt=(date,options)=>new Intl.DateTimeFormat('th-TH',{timeZone:tz,...options}).format(new Date(date));
const key=(date=new Date())=>new Intl.DateTimeFormat('sv-SE',{timeZone:tz,dateStyle:'short'}).format(date);
const dialog=$('detailDialog');
let priorityPhoto=true;
let openedFrom=null;
function caption(row){
 const specific=row.details.find(([label])=>/^(ผลการทำความสะอาด|รายละเอียดงาน(?: 1)?|ประเภทพืชสด|ชนิดปุ๋ย|ชนิดขยะ)$/.test(label))?.[1]?.trim();
 return specific&&specific!==row.type?row.type+' · '+specific.slice(0,72):row.type;
}
const titleLabels={
 'เก็บเศษอาหาร':['ผู้บันทึก','สถานที่'],
 'รับพืชสด':['ผู้บันทึก','หน่วยงาน'],
 'ผลิตฮิวมัส':['ผู้ตรวจ'],
 'ขยะทั่วไป':['ผู้รายงาน'],
 'จำหน่ายปุ๋ย':['ผู้บันทึก'],
 'ขยะอันตรายแยก':['หน่วยงาน / อาคาร'],
 'ขยะกำพร้า':['ส่วนงาน'],
 'รายงานประจำวันภูมิทัศน์':['ผู้ปฏิบัติงาน','สถานที่'],
 'ทำความสะอาดจุดพักขยะ':['จุดพักขยะ','ผู้ปฏิบัติงาน'],
 'ตรวจจุดพักขยะ':['จุดพักขยะ','ผู้ตรวจ'],
 'คัดแยกขยะกิจกรรมพิเศษ':['ชื่องาน','จุดคัดแยก'],
 'หลักฐานคำขอคลัง':['คำสั่ง'],
 'ธนาคารขยะรายเดือน':['ประเภทขยะ']
};
function summarizeActivity(row){
 const details=Object.fromEntries(row.details);
 const values=(row.title&&row.title!==row.type)?row.title.split(' · '):[], labels=titleLabels[row.type]||[];
 const titles=row.titleFields||Object.fromEntries(labels.length===values.length?values.map((v,i)=>[labels[i],v]):[]);
 const val=(...keys)=>keys.map(k=>String(details[k]??titles[k]??'').trim()).find(v=>v&&v!=='-'&&v!=='–')||'';
 const many=(arr,n=3)=>{const a=[...new Set(arr.filter(Boolean))];return a.length>n?a.slice(0,n).join(', ')+' และอีก '+(a.length-n)+' รายการ':a.join(', ');};
 const clean=val('ผู้ปฏิบัติงาน','ชื่อผู้ปฏิบัติงาน','ผู้ตรวจ','ผู้ตรวจหรือผู้ปฏิบัติงาน','ผู้บันทึก','ชื่อผู้บันทึก','ผู้รายงาน');
 const detailedWork=[...Array.from({length:5},(_,i)=>val('รายละเอียดงาน '+(i+1))),val('รายละเอียดงาน (ผู้ควบคุมงาน)')];
 const team=val('ผู้ปฏิบัติงานร่วม')||many(detailedWork.flatMap(w=>[...w.matchAll(/\(\s*ร่วม\s*:\s*([^)]*)\)/g)].map(m=>m[1])),5),lead=val('ชื่อผู้ควบคุมงาน');
 const who=[clean,team&&('ผู้ร่วมงาน: '+team),lead&&('ผู้ควบคุม: '+lead)].filter(Boolean).join(' · ')||'ไม่ระบุผู้ปฏิบัติงาน';
 const rawPlaces=[val('สถานที่','จุดพักขยะ','หน่วยงาน / อาคาร','หน่วยงาน','ส่วนงาน','ชื่อส่วนงาน','จุดคัดแยก'),...Array.from({length:5},(_,i)=>val('สถานที่ '+(i+1))),val('สถานที่ (ผู้ควบคุมงาน)')].filter(Boolean);
 const places=[...new Set(rawPlaces.flatMap(v=>v.split(/\s*\|\s*|\n+/).map(s=>s.replace(/^\s*\d+\.\s*/,'').replace(/\s*\([^)]*(?:กก\.|กิโลกรัม|ถัง)[^)]*\)\s*$/,'').trim()).filter(Boolean)))];
 const where=places.join('\n')||'ไม่ระบุสถานที่';
 const d=val('วันที่ปฏิบัติงาน','วันที่เก็บ','วันที่รับ','วันที่ตรวจ','วันที่เข้าเก็บ','วันที่แจ้ง','วัน/เดือน/ปี','วันที่จัดกิจกรรม','วันที่รายการ','วันที่')||val('เริ่มตรวจ','ตรวจเสร็จ').match(/^(?:\d{1,2}\/\d{1,2}\/\d{4}|\d{4}-\d\d-\d\d)/)?.[0]||'';
 const clock=(...keys)=>val(...keys).match(/\b(?:[01]?\d|2[0-3]):[0-5]\d\b/)?.[0]||'';
 const from=clock('เริ่มตรวจ','เวลาเริ่ม','เวลาเข้า'),to=clock('ตรวจเสร็จ','เวลาเสร็จ','เวลาออก'),exact=clock('เวลาเก็บ','เวลาปฏิบัติงาน');
 const reported=fmt(row.at,{dateStyle:'long',timeStyle:'short'})+' น.';
 const clockText=from&&to?from+'–'+to:from?'เริ่ม '+from:to?'เสร็จ '+to:exact;
 const when=d||clockText?[d||('วันที่บันทึก '+fmt(row.at,{dateStyle:'long'})),clockText?clockText+' น.':'ไม่ระบุเวลาทำงาน'].join(' · '):'บันทึกเมื่อ '+reported+' (ไม่ระบุเวลาทำงาน)';
 const num=(v,u)=>v?(/^[\d.,]+$/.test(v)?v+' '+u:v):'';
 let what=row.type, how=[];
 switch(row.type){
  case 'เก็บเศษอาหาร': {
   const a=num(val('จำนวนถัง'),'ถัง'),b=num(val('น้ำหนัก (กิโลกรัม)','น้ำหนัก'),'กก.');
   if(a||b)how.push('เก็บได้ '+[a,b&&'น้ำหนักรวม '+b].filter(Boolean).join(' '));
   if(val('ปัญหาที่พบ'))how.push('ปัญหาที่บันทึก: '+val('ปัญหาที่พบ'));break;
  }
  case 'ทำความสะอาดจุดพักขยะ': {
   const a=val('ผลการทำความสะอาด'),b=val('เทศบาลมาเก็บไหม');if(a)how.push(a);
   if(b)how.push('สถานะการเก็บขยะของเทศบาล: '+b);
   if(val('คราบน้ำขยะหรือน้ำขัง'))how.push('ผลดูคราบและน้ำขัง: '+val('คราบน้ำขยะหรือน้ำขัง'));break;
  }
  case 'ตรวจจุดพักขยะ': {
   const a=val('ความสะอาดพื้นและรอบจุด','ความสะอาด');if(a)how.push('พื้นและรอบจุด'+a);
   const findings=[['กลิ่นเหม็น','มีกลิ่นเหม็น'],['ขยะตกค้าง','มีขยะตกค้าง'],['มีน้ำขัง','มีน้ำขัง'],['น้ำขัง','มีน้ำขัง'],['มีน้ำไหลลงดินหรือถนน','มีน้ำไหลลงดินหรือถนน'],['ของมีคมหรือสิ่งกีดขวางทางเข้า','พบของมีคมหรือทางเข้ามีสิ่งกีดขวาง']];
   const positives=findings.filter(([k])=>val(k)==='มี').map(([,v])=>v),negatives=findings.filter(([k])=>val(k)==='ไม่มี').map(([k])=>k.replace(/^มี/,''));
   if(positives.length)how.push(many(positives,6));
   if(negatives.length)how.push('ไม่พบ'+many(negatives,6));break;
  }
  case 'รายงานประจำวันภูมิทัศน์': {
   const work=detailedWork.map(w=>w.replace(/\s*\(\s*ร่วม\s*:[^)]*\)/g,'').trim());
   what=many(work,3)||'ปฏิบัติงานภูมิทัศน์';const qty=num(val('จำนวนกระถาง'),'กระถาง');
   if(qty)how.push('ใช้ต้นไม้ '+qty+(val('ชนิดต้นไม้ที่ใช้ประดับ')?' ('+val('ชนิดต้นไม้ที่ใช้ประดับ')+')':''));
   if(val('อื่น ๆ'))how.push(val('อื่น ๆ'));break;
  }
  case 'ขยะทั่วไป': {
   what='เก็บขยะทั่วไป';for(const [k,t] of [['น้ำหนักก่อนเก็บ (กิโลกรัม)','น้ำหนักก่อนเก็บ '],['น้ำหนักหลังเก็บ (กิโลกรัม)','หลังเก็บ '],['ส่วนต่าง (กิโลกรัม)','ส่วนต่าง ']])if(val(k))how.push(t+num(val(k),'กก.'));break;
  }
  case 'รับพืชสด': {
   if(val('ประเภทพืชสด'))what='รับพืชสดประเภท '+val('ประเภทพืชสด');if(val('น้ำหนัก (กิโลกรัม)'))how.push('รับเข้า '+num(val('น้ำหนัก (กิโลกรัม)'),'กก.'));break;
  }
  case 'ผลิตฮิวมัส': {
   what='ตรวจคุณภาพฮิวมัส';if(val('ปริมาณที่ตรวจ'))how.push('ปริมาณที่ตรวจ '+val('ปริมาณที่ตรวจ'));
   if(val('ความชื้น'))how.push('ความชื้น '+val('ความชื้น'));if(val('กลิ่น'))how.push('ผลตรวจกลิ่น: '+val('กลิ่น'));break;
  }
  case 'จำหน่ายปุ๋ย': {
   if(val('ชนิดปุ๋ย'))what='จำหน่าย'+val('ชนิดปุ๋ย');if(val('จำนวนถุง'))how.push('จำนวน '+num(val('จำนวนถุง'),'ถุง'));if(val('น้ำหนัก (กก.)'))how.push('น้ำหนัก '+num(val('น้ำหนัก (กก.)'),'กก.'));break;
  }
  case 'ขยะอันตรายแยก':case 'ขยะกำพร้า':case 'คัดแยกขยะกิจกรรมพิเศษ':{
   const kind=val('ชนิดขยะ','ประเภทขยะ','ขยะ'),amount=val('น้ำหนักรวมรายการ (กิโลกรัม)','น้ำหนักขยะกำพร้ารวม (กิโลกรัม)','น้ำหนักรวม (กก.)','น้ำหนัก');
   if(kind)how.push('รายการขยะ: '+kind);if(amount)how.push('น้ำหนักที่รายงาน '+num(amount,'กก.'));if(val('หมายเหตุ'))how.push(val('หมายเหตุ'));break;
  }
  case 'หลักฐานคำขอคลัง':if(val('คำสั่ง'))what='ดำเนินการคลัง: '+val('คำสั่ง');break;
  case 'ภาพงาน PA':what=val('รายละเอียดงาน')||row.type;break;
  case 'ธนาคารขยะรายเดือน':if(val('ประเภทขยะ'))what='รายงานธนาคารขยะ: '+val('ประเภทขยะ');if(val('ปริมาณรับซื้อ'))how.push('รับซื้อ '+val('ปริมาณรับซื้อ')+' '+val('หน่วย'));break;
 }
 return [['วันที่ / เมื่อไร',when],['ใคร',who],['ทำอะไร',what],['ที่ไหน',where],['อย่างไร',how.join(' · ')||'ไม่ระบุวิธีหรือผลเพิ่มเติม']];
}
function reportSentence(row){
 const result=Object.fromEntries(summarizeActivity(row));
 const when=result['วันที่ / เมื่อไร'], who=result['ใคร'], action=result['ทำอะไร'], where=result['ที่ไหน'], how=result['อย่างไร'];
 const dateValue=when.replace(/^วันที่บันทึก\s+/,'').split(' · ')[0];
 const numeric=dateValue.match(/^(?:(\d{1,2})\/(\d{1,2})\/(\d{4})|(\d{4})-(\d\d)-(\d\d))$/);
 let date=dateValue.replace(/พ\.\s*ศ\.\s*/g,'');
 if(numeric){
   const year=Number(numeric[3]||numeric[4]),month=Number(numeric[2]||numeric[5]),day=Number(numeric[1]||numeric[6]);
   if(month>=1&&month<=12&&day>=1&&day<=31)date=fmt(Date.UTC(year>2400?year-543:year,month-1,day,5),{day:'numeric',month:'long',year:'numeric'}).replace(/พ\.\s*ศ\.\s*/g,'');
 }
 const recordedOnly=when.startsWith('บันทึกเมื่อ ')||when.startsWith('วันที่บันทึก ');
 const header=when.startsWith('บันทึกเมื่อ ')?when.replace(/^บันทึกเมื่อ /,'บันทึกวันที่ ').replace(/พ\.\s*ศ\.\s*/g,'').replace(/\s*\([^)]*\)\s*$/,''):(recordedOnly?'บันทึกวันที่ ':'วันที่ ')+date;
 const timePart=when.split(' · ')[1]||'';
 const time=!recordedOnly&&/\d:\d/.test(timePart)?' เวลา '+timePart:'';
 const members=who.split(' · '),person=members[0]?.match(/^(?:ไม่ระบุ|ผู้ร่วมงาน:|ผู้ควบคุม:)/)?'':members.shift();
 const personText=person?person+' ':'มีรายงานว่า ';
 const locations=where.split('\n').filter(Boolean);
 const place=where.startsWith('ไม่ระบุ')?'':locations.length>1?' ที่ '+locations.length+' จุด ได้แก่ '+locations.join(', '):' ที่ '+where;
 const actionText=/^(?:รายงานประจำวันภูมิทัศน์|ภาพงาน PA)$/.test(action)?'ปฏิบัติงานตามรายงาน':action;
 const detail=how.startsWith('ไม่ระบุ')?'':' โดย'+how.replaceAll(' · ','; ');
 const tails=members.filter(v=>/^(?:ผู้ร่วมงาน:|ผู้ควบคุม:)/.test(v)).join(' ');
 return [header+time+' '+personText+actionText+place+detail,tails].filter(Boolean).join(' ');
}
function showDetail(row,photo,trigger){
 const box=$('detailContent');box.replaceChildren();openedFrom=trigger;dialog.scrollTop=0;
 $('detailTitle').textContent=row.type;
 $('detailDate').textContent='รายงานเหตุการณ์';
 const content=add('div',box,'','detail-inner');
 if(photo){
  const media=add('figure',content,'','detail-media'),pic=add('img',media,'','detail-photo');pic.alt=photo.label;pic.referrerPolicy='no-referrer';
  pic.addEventListener('error',()=>{pic.remove();add('p',media,'แสดงตัวอย่างรูปไม่ได้','photo-error');},{once:true});
  if(live&&photo.previewKey)queueImage(photo,pic);else pic.src=photo.src;
 }
 const panel=add('section',content,'','event-report');
 add('p',panel,reportSentence(row),'event-sentence');
 if(photo){
  const footer=add('footer',content,'','detail-footer'),link=add('a',footer,'เปิดรูปต้นฉบับ ↗','original');
  link.href=photo.href;link.target='_blank';link.rel='noopener noreferrer';
 }
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;$('closeDetail').focus({preventScroll:true});
}
$('closeDetail').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();}});
dialog.addEventListener('close',()=>{const previous=openedFrom;openedFrom=null;if(previous?.isConnected)previous.focus();$('detailContent').replaceChildren();});
const carousels=new Set(),reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const liveSlides='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){carousels.add(e.target);e.target.prefetch?.();}else carousels.delete(e.target);})):null;
setInterval(()=>{if(isHidden()||dialog.open||reduced.matches)return;for(const el of carousels)if(Date.now()>=(el.waitUntil||0))el.advance?.(1,false);},800);
function render(){
 const photoRows=rows.filter(row=>row.photos.length),textRows=rows.filter(row=>!row.photos.length);
 priorityPhoto=true;
 liveSlides?.disconnect();carousels.clear();$('feed').replaceChildren();
 const entries=[...photoRows,...textRows];$('more').hidden=entries.length<=limit;
 for(const row of entries.slice(0,limit)){
  if(!row.photos.length){
   const empty=add('article',$('feed')), b=add('button',empty,'','photo-tile');b.type='button';
   b.setAttribute('aria-label','ดูรายละเอียด: '+row.type+' · ไม่มีภาพ');
   add('span',b,'ไม่มีภาพ','photo-placeholder no-image');add('p',empty,caption(row),'tile-caption');
   b.onclick=()=>showDetail(row,null,b);continue;
  }
  const card=add('article',$('feed')), frame=add('div',card,'','carousel'), track=add('div',frame,'','carousel-track'), slides=[], starters=[];
  let active=0,down=null,ignoreTap=0;
  for(const photo of row.photos){
   const button=add('button',track,'','photo-tile');button.type='button';
   button.setAttribute('aria-label','ดูรายละเอียด: '+row.type+' · '+photo.label);slides.push(button);
   const k=photo.previewKey||photo.src;
   const hadPrepared=photo===row.photos[0]&&preparedCovers.has(k), readyCover=hadPrepared?preparedCovers.get(k):null;
   if(hadPrepared&&!readyCover){add('span',button,'แสดงรูปไม่ได้','photo-placeholder');button.onclick=()=>showDetail(row,photo,button);starters.push(()=>{});continue;}
   const pic=readyCover?readyCover.cloneNode():add('img',button);if(readyCover)button.append(pic);pic.loading='eager';pic.alt=photo.label;pic.referrerPolicy='no-referrer';
   pic.addEventListener('load',()=>{if(slides[active]===button&&carousels.has(frame))frame.prefetch?.();});
   pic.addEventListener('error',()=>{pic.remove();add('span',button,'แสดงรูปไม่ได้','photo-placeholder');},{once:true});
   button.onclick=()=>{if(Date.now()>ignoreTap)showDetail(row,photo,button);};
   let started=!!readyCover;starters.push(()=>{if(started)return;started=true;if(live&&photo.previewKey)queueImage(photo,pic);else pic.src=photo.src;});
  }
  if('IntersectionObserver' in window){
   const first=new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting))return;first.disconnect();starters[active]();},{rootMargin:'240px'});first.observe(frame);
  }else starters[active]();
  add('p',card,caption(row),'tile-caption');
  if(slides.length>1){
   const count=add('span',frame,'','carousel-count');
   const update=()=>{
    track.style.transform='translateX(-'+(active*100)+'%)';frame.dataset.active=String(active+1);
    slides.forEach((el,i)=>{el.tabIndex=i===active?0:-1;el.setAttribute('aria-hidden',String(i!==active));});
    count.textContent=(active+1)+' / '+slides.length;
   };
   const ready=i=>{const image=slides[i].querySelector('img');return !!(image?.complete&&image.naturalWidth);};
   frame.prefetch=()=>{if(ready(active))starters[(active+1)%slides.length]();};
   frame.advance=(change,user)=>{
     let idx=(active+change+slides.length)%slides.length;starters[idx]();
     if(!user&&!ready(idx)){
       const others=Array.from({length:slides.length-1},(_,n)=>(active+n+1)%slides.length);
       const available=others.find(i=>ready(i));
       if(available==null){if(slides[idx].querySelector('.photo-placeholder')||!ready(active))others.slice(0,2).forEach(i=>starters[i]());frame.waitUntil=Date.now()+1000;return;}
       idx=available;
     }
     const hadFocus=slides[active]===document.activeElement;active=idx;frame.waitUntil=Date.now()+(user?8500:4000);update();frame.prefetch();
     if(hadFocus)slides[active].focus({preventScroll:true});
   };
   frame.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();frame.advance(e.key==='ArrowLeft'?-1:1,true);}});
   frame.addEventListener('touchstart',e=>{const t=e.touches[0];down=[t.clientX,t.clientY];},{passive:true});
   frame.addEventListener('touchend',e=>{if(!down)return;const t=e.changedTouches[0],dx=t.clientX-down[0],dy=t.clientY-down[1];down=null;if(Math.abs(dx)>38&&Math.abs(dx)>Math.abs(dy)*1.25){ignoreTap=Date.now()+350;frame.advance(dx<0?1:-1,true);}},{passive:true});
   frame.waitUntil=Date.now()+4000;update();if(liveSlides)liveSlides.observe(frame);else carousels.add(frame);
  }
 }

}
const requests=new Map(),photoCache=new Map();let photoTimer=0,photoBatches=0,warmBatches=0;
let preparedCovers=new Map();
function lookupPhoto(photo, img, warm=false){
 const key=photo.previewKey,cached=photoCache.get(key);
 if(cached){if(img)img.src=cached;return;}
 if(!live){if(img)img.src=photo.src;return;}
 let job=requests.get(key);
 if(!job){job={photo,targets:new Set(),pending:false,warm:false,waiters:[]};requests.set(key,job);}
 if(img)job.targets.add(img);if(warm)job.warm=true;
 if(!photoTimer)photoTimer=setTimeout(pumpImages,20);
}
function queueImage(photo,img){lookupPhoto(photo,img);}
function prepareCover(photo,epoch){
 const key=photo.previewKey, cached=photoCache.get(key);
 const decode=src=>new Promise(resolve=>{
  if(!src){resolve(null);return;}
  const img=new Image();
  const timeout=setTimeout(()=>finish(null),6500);
  const finish=result=>{clearTimeout(timeout);img.onload=img.onerror=null;resolve(result);};
  img.onload=()=>finish(img);img.onerror=()=>finish(null);img.src=src;
 });
 if(cached)return decode(cached);
 if(!key)return decode(photo.src);
 return new Promise(resolve=>{
  lookupPhoto(photo,null,true);
  const job=requests.get(key);
  if(!job){resolve(photoCache.get(key)||null);return;}
  job.waiters.push({epoch,resolve});
 }).then(src=>epoch===paintEpoch?decode(src||photo.src):null);
}
function pumpImages(){
 photoTimer=0;
 if(isHidden()&&!photoBatches)return;
 for(const [key,item] of requests)if(!item.pending&&!item.warm&&![...item.targets].some(e=>e.isConnected)&&!item.waiters.some(w=>w.epoch===paintEpoch))requests.delete(key);
 while(photoBatches<3){
  const candidates=[...requests].filter(([,item])=>!item.pending);
  const front=candidates.filter(([,item])=>[...item.targets].some(e=>e.isConnected)||item.waiters.some(w=>w.epoch===paintEpoch));
  const warm=front.length===0;if(warm&&(warmBatches>=2||isHidden()))return;
  const batch=(warm?candidates.filter(([,item])=>item.warm):front).slice(0,warm?5:priorityPhoto&&!front.some(([,item])=>item.waiters.some(w=>w.epoch===paintEpoch))?1:5);
  if(!batch.length)return;
  for(const [,item] of batch)item.pending=true;
  if(!warm)priorityPhoto=false;photoBatches++;if(warm)warmBatches++;
  const finish=data=>{
   for(const [key,item] of batch){
    const imgData=data?.[key];
    if(imgData)cachePhoto(key,imgData);else if(item.warm)warmFailures.set(key,Date.now()+120000);
    for(const img of item.targets)if(img.isConnected)img.src=imgData||item.photo.src;
    for(const w of item.waiters)w.resolve(imgData||null);
    requests.delete(key);
   }
   photoBatches--;if(warm)warmBatches--;markWarmState();pumpImages();
  };
  readActivity('readPhotos',batch.map(([key])=>key)).then(finish,()=>finish(null));
 }
}
function demo(month,day){
 if(!day){
  const today=key();
  const rows=Array.from({length:7},(_,i)=>shiftDate(today,-i))
   .filter(d=>d.slice(0,7)===month).flatMap(d=>demo(month,d).rows);
  return {month,loadedAt:new Date().toISOString(),warnings:[],rows};
 }
 const oldest=new Date(Date.now()-6*86400000);
 if(day>key()||day<key(oldest)||day.slice(0,7)!==month)return {month,loadedAt:new Date().toISOString(),warnings:[],rows:[]};
 const chosen=day;
 const now=chosen===key()?Date.now():Date.parse(chosen+'T11:25:00+07:00'), photo=label=>({label,src:'demo-photo.svg',href:'demo-photo.svg'});
 return {month,loadedAt:new Date(now).toISOString(),warnings:[],rows:[
  {type:'ตรวจจุดพักขยะ',title:'จุดพักขยะตัวอย่าง A · ผู้ตรวจตัวอย่าง',at:new Date(now-120000).toISOString(),details:[['ความสะอาด','สะอาด'],['กลิ่นเหม็น','ไม่มี'],['น้ำขัง','ไม่มี']],photos:[photo('รูปผลตรวจ (ตัวอย่าง)')]},
  {type:'ทำความสะอาดจุดพักขยะ',title:'จุดพักขยะตัวอย่าง A',at:new Date(now-180000).toISOString(),details:[['ผลการทำความสะอาด','ล้างทำความสะอาดแล้ว']],photos:[photo('ก่อนทำ'),photo('หลังทำ')]},
  {type:'เก็บเศษอาหาร',title:'พื้นที่ตัวอย่าง B',at:new Date(now-240000).toISOString(),details:[['จำนวนถัง','2'],['น้ำหนัก','18 กก.']],photos:[photo('ภาพการเก็บ (ตัวอย่าง)')]},
  {type:'รายงานประจำวันภูมิทัศน์',title:'ทางเดินตัวอย่าง C',at:new Date(now-300000).toISOString(),details:[['งานที่ทำ','เก็บกวาดทางเดิน']],photos:[photo('ภาพการปฏิบัติงาน (ตัวอย่าง)')]},
  {type:'คัดแยกขยะกิจกรรมพิเศษ',title:'งานตัวอย่าง D',at:new Date(now-360000).toISOString(),details:[['งานที่ทำ','บันทึกผลคัดแยก']],photos:[]}
 ].map(r=>({...r,at:new Intl.DateTimeFormat('sv-SE',{timeZone:tz,dateStyle:'short'}).format(new Date(r.at))===chosen?r.at:new Date(now).toISOString()}))};
}
// Read the selected month once, then switch dates from a local index.
const months=new Map(),monthlyJobs=new Map(),emptyReports=[];
const HIST_TTL=480000, CURRENT_TTL=120000;
const shiftDate=(day,n)=>{const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
const selected=()=>{const day=$('monthMode').checked?'':$('day').value||key();return [day?day.slice(0,7):$('month').value||key().slice(0,7),day];};
let paintEpoch=0,shown=null,preloadEpoch=0,warmTimer=0;
function cachePhoto(k,data){
 if(!k||!data)return;
 const old=photoCache.get(k);if(old)photoCacheChars-=old.length;
 photoCache.delete(k);photoCache.set(k,data);photoCacheChars+=data.length;
 while(photoCacheChars>40*1024*1024||photoCache.size>900){
  let evict;for(const candidate of photoCache.keys())if(!protectedCovers.has(candidate)&&candidate!==k){evict=candidate;break;}
  if(!evict)evict=photoCache.keys().next().value;
  photoCacheChars-=photoCache.get(evict).length;photoCache.delete(evict);
 }
}
function sameReports(a,b){return a.length===b.length&&a.every((row,i)=>JSON.stringify(row)===JSON.stringify(b[i]));}
function monthlyData(month,force=false,checkOnly=false){
 const entry=months.get(month), fresh=month===key().slice(0,7)?CURRENT_TTL:HIST_TTL;
 if(!force&&!checkOnly&&entry&&Date.now()-entry.at<fresh)return Promise.resolve(entry);
 if(monthlyJobs.has(month))return monthlyJobs.get(month);
 const request=live?readActivity('readMonth',month,'',!entry,checkOnly&&entry?.version!=null?entry.version:null):Promise.resolve(demo(month,''));
 const job=request.then(result=>{
  if(result.month===month&&result.unchanged===true&&entry){entry.at=Date.now();return entry;}
  if(result.month!==month||!Array.isArray(result.rows))throw Error('Month changed');
  const byDay=new Map();
  for(const row of result.rows){
   const d=key(new Date(row.at));if(!byDay.has(d))byDay.set(d,[]);byDay.get(d).push(row);
  }
  if(result.cover)cachePhoto(result.cover.key,result.cover.data);
  for(const [d,list] of byDay){const prior=entry?.byDay.get(d);if(prior&&sameReports(prior,list))byDay.set(d,prior);}
  const data={at:Date.now(),rows:entry&&sameReports(entry.rows,result.rows)?entry.rows:result.rows,byDay,warnings:result.warnings||[],version:result.version??null};
  months.delete(month);months.set(month,data);while(months.size>3)months.delete(months.keys().next().value);
  return data;
 }).finally(()=>monthlyJobs.delete(month));
 monthlyJobs.set(month,job);return job;
}
function syncNav(){
 const [month,day]=selected(), today=key();$('day').max=today;$('month').max=today.slice(0,7);
 $('nextDay').disabled=day?day>=today:month>=today.slice(0,7);
}
function stepPeriod(delta){
 const [month,day]=selected(), d=new Date((day||month+'-01')+'T12:00:00Z');
 if(day){const next=shiftDate(day,delta);$('day').value=next>key()?key():next;}
 else{d.setUTCMonth(d.getUTCMonth()+delta);const next=d.toISOString().slice(0,7);$('month').value=next>key().slice(0,7)?key().slice(0,7):next;}
 refresh();
}
const warmFailures=new Map(); let protectedCovers=new Set(),photoCacheChars=0;
let warmTargets={back:[],next:[]};
function markWarmState(){
 for(const [btn,keys] of [['prevDay',warmTargets.back],['nextDay',warmTargets.next]]){
  const el=$(btn);if(!keys.length){delete el.dataset.photoReady;el.removeAttribute('title');continue;}
  const ready=keys.every(k=>photoCache.has(k));
  el.dataset.photoReady=String(ready);el.title=ready?'รูปแถวแรกพร้อมแล้ว':'กำลังเตรียมรูปของวันนี้';
 }
}
function scheduleWarm(month,day){
 clearTimeout(warmTimer);const epoch=++preloadEpoch;
 if(!live||isHidden()){warmTargets={back:[],next:[]};markWarmState();return;}
 const entry=months.get(month);if(!entry)return;
 const anchor=day||[...entry.byDay.keys()].sort().at(-1)||month+'-01';
 const dateNum=d=>Number(d.slice(-2));
 const dates=[...entry.byDay.keys()].filter(d=>d.startsWith(month)&&d<=key()).sort((a,b)=>Math.abs(dateNum(a)-dateNum(anchor))-Math.abs(dateNum(b)-dateNum(anchor))||b.localeCompare(a));
 const covers=new Map(dates.map(d=>[d,(entry.byDay.get(d)||[]).flatMap(r=>r.photos.slice(0,1)).filter(p=>p.previewKey)]));
 const forDay=d=>covers.get(d)||[];
 warmTargets={back:day?forDay(shiftDate(day,-1)).slice(0,5).map(p=>p.previewKey):[],next:day?forDay(shiftDate(day,1)).slice(0,5).map(p=>p.previewKey):[]};
 protectedCovers=new Set(dates.flatMap(d=>forDay(d).slice(0,5).map(p=>p.previewKey)));markWarmState();
 warmTimer=setTimeout(()=>{
   if(epoch!==preloadEpoch||isHidden())return;
   const visibleDays=dates.filter(d=>d!==day);
   const priority=[...dates.flatMap(d=>forDay(d).slice(0,5)),...visibleDays.flatMap(d=>forDay(d).slice(5,25)),...dates.flatMap(d=>forDay(d).slice(d===day?5:25))];
   const wanted=new Map(priority.map(p=>[p.previewKey,p]));
   for(const [k,item] of requests)if(!item.pending&&item.warm){item.warm=false;if(![...item.targets].some(e=>e.isConnected)&&!item.waiters.some(w=>w.epoch===paintEpoch))requests.delete(k);}
   for(const [k,photo] of wanted)if(!photoCache.has(k)&&(warmFailures.get(k)||0)<Date.now())lookupPhoto(photo,null,true);
   pumpImages();
 },65);
}
async function showPeriod(entry,month,day,id){
 const period=day||month, next=day?(entry.byDay.get(day)||emptyReports):entry.rows;
 const switching=shown!==null&&lastMonth!==period;
 const changed=shown!==next, notices=[];
 if(!next.length)notices.push('ยังไม่มีรายงานใน'+(day?'วันที่เลือก':'เดือนที่เลือก'));
 if(entry.warnings.length)notices.push('บางชีทยังอ่านไม่ได้: '+entry.warnings.join(' · '));
 scheduleWarm(month,day);
 let prepared=new Map();
 if(live&&switching&&next.length){
  const first=next.filter(row=>row.photos.length).slice(0,25).map(row=>row.photos[0]);
  if(first.length){
   $('status').textContent='กำลังเตรียมรูปของวันที่เลือก ระหว่างนี้ยังแสดงรายการเดิม';
   const jobs=first.map(async photo=>[photo.previewKey||photo.src,await prepareCover(photo,id)]);
   let timer;
   const results=new Map();
   jobs.forEach(job=>job.then(([k,img])=>results.set(k,img)));
   await Promise.race([Promise.all(jobs),new Promise(resolve=>{timer=setTimeout(resolve,18000);})]);
   clearTimeout(timer);
   if(id!==paintEpoch)return;
   if(results.size!==new Set(first.map(p=>p.previewKey||p.src)).size){
    $('status').textContent='รูปของวันที่เลือกยังเตรียมไม่ครบ ลองอีกครั้งได้ โดยยังแสดงรายการเดิม';
    $('retry').hidden=false;return;
   }
   prepared=results;
  }
 }
 if(id!==paintEpoch)return;
 if(lastMonth!==period){limit=25;lastMonth=period;}
 $('status').textContent=notices.join(' · ');
 if(changed){rows=next;shown=next;preparedCovers=prepared;render();}
}
async function refresh(options){
 syncNav();const id=++paintEpoch;const [month,day]=selected(),period=day||month,force=options===true;
 const cached=months.get(month);$('retry').hidden=true;
 try{
  if(cached&&(!force||shown===null||lastMonth!==period)){await showPeriod(cached,month,day,id);if(!force||id!==paintEpoch||$('retry').hidden===false)return;}
  if(!cached){$('status').textContent=shown?'กำลังเตรียมข้อมูลเดือนที่เลือก ระหว่างนี้ยังแสดงรายการเดิม':'กำลังเตรียมข้อมูลของเดือนนี้…';}
  const data=await monthlyData(month,force);
  if(id!==paintEpoch||(selected()[1]||selected()[0])!==period)return;
  await showPeriod(data,month,day,id);
 }catch(e){if(id!==paintEpoch)return;$('status').textContent=e?.code==='GALLERY_SIGN_IN'?'เปิดรายงานจริงไม่ได้ กรุณาใช้บัญชีมหิดลที่มีสิทธิ์ แล้วกดลองใหม่':/permission|insufficient|สิทธิ์|authorization|scope/i.test(String(e?.message||e))?'เปิดข้อมูลไม่ได้ด้วยสิทธิ์บัญชีนี้':(e?.code==='GALLERY_SOURCE_UNAVAILABLE'?'ยังไม่ได้เชื่อมข้อมูลจริงในแอป':'โหลดรายงานไม่สำเร็จ ลองใหม่อีกครั้ง');$('retry').hidden=false;}
}
$('demo').hidden=live;$('day').value=key();$('month').value=key().slice(0,7);
$('day').addEventListener('change',refresh);$('month').addEventListener('change',refresh);
$('monthMode').addEventListener('change',()=>{const on=$('monthMode').checked;$('day').hidden=on;$('month').hidden=!on;if(on&&$('day').value)$('month').value=$('day').value.slice(0,7);refresh();});$('retry').addEventListener('click',()=>refresh(true));
$('more').addEventListener('click',()=>{limit+=25;render();});
$('prevDay').onclick=()=>stepPeriod(-1);$('nextDay').onclick=()=>stepPeriod(1);$('backToday').onclick=()=>{$('monthMode').checked=false;$('month').hidden=true;$('day').hidden=false;$('day').value=key();$('month').value=key().slice(0,7);refresh();};
let checkingReports=false,lastFullRead=Date.now();
async function checkReports(){
 if(isHidden()||checkingReports||dialog.open)return;
 const [month,day]=selected(),period=day||month,id=paintEpoch;
 if(shown===null||lastMonth!==period||monthlyJobs.has(month))return;
 checkingReports=true;
 try{
  const reconcile=Date.now()-lastFullRead>=120000,old=months.get(month);
  const fresh=await monthlyData(month,reconcile,!reconcile);
  if(reconcile)lastFullRead=Date.now();
  if(id!==paintEpoch||lastMonth!==period||isHidden()||dialog.open)return;
  const next=day?(fresh.byDay.get(day)||emptyReports):fresh.rows;
  if(next!==shown||fresh.warnings.join(' · ')!==(old?.warnings||[]).join(' · '))await showPeriod(fresh,month,day,id);
 }catch(_){/* Leave current reports available; retry on the next check. */}
 finally{checkingReports=false;}
}
if(live){setInterval(checkReports,12000);document.addEventListener('visibilitychange',()=>{if(!isHidden()){if(shown===null)refresh();else checkReports();}});}
refresh();
})();