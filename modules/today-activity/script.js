(() => {
'use strict';
const $=id=>document.getElementById(id), {tz,live:liveMode}=window.TODAY_CONFIG, live=liveMode===true||!!window.google?.script?.run;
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
function showDetail(row,photo,trigger){
 const box=$('detailContent');box.replaceChildren();openedFrom=trigger;dialog.scrollTop=0;
 $('detailTitle').textContent=row.type;
 $('detailDate').textContent=fmt(row.at,{dateStyle:'long',timeStyle:'short'})+' น.';
 const content=add('div',box,'','detail-inner');
 if(photo){
  const media=add('figure',content,'','detail-media'),pic=add('img',media,'','detail-photo');pic.alt=photo.label;pic.referrerPolicy='no-referrer';
  pic.addEventListener('error',()=>{pic.remove();add('p',media,'แสดงตัวอย่างรูปไม่ได้','photo-error');},{once:true});
  if(live&&photo.previewKey)queueImage(photo,pic);else pic.src=photo.src;
 }
 const values=(row.title&&row.title!==row.type)?row.title.split(' · '):[],labels=titleLabels[row.type]||[];
 const meta=values.map((v,i)=>[labels.length===values.length?labels[i]:'ข้อมูลรายงาน',v]);
 if(meta.length||row.details.length){
  const panel=add('section',content,'','detail-panel');add('h3',panel,'รายละเอียดงาน');
  const list=add('dl',panel);
  for(const [label,value] of [...meta,...row.details]){
   const line=add('div',list);add('dt',line,label);
   const description=add('dd',line), parts=(/สถานที่/.test(label)?String(value).split(/\s+\|\s+|\n+/):[value]);
   if(parts.length>1){const places=add('ol',description);for(const v of parts)add('li',places,v.replace(/^\d+\.\s*/,''));}
   else description.textContent=value;
  }
 }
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
const liveSlides='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)carousels.add(e.target);else carousels.delete(e.target);})):null;
setInterval(()=>{if(document.hidden||dialog.open||reduced.matches)return;for(const el of carousels)if(!el.matches(':hover, :focus-within')&&Date.now()>(el.waitUntil||0))el.advance?.(1,false);},4500);
function render(){
 const photoRows=rows.filter(row=>row.photos.length),textRows=rows.filter(row=>!row.photos.length);
 priorityPhoto=true;
 liveSlides?.disconnect();carousels.clear();$('feed').replaceChildren();$('plainFeed').replaceChildren();
 $('plain').hidden=!textRows.length;$('plainCount').textContent='('+textRows.length+')';
 $('more').hidden=Math.max(photoRows.length,textRows.length)<=limit;
 for(const row of photoRows.slice(0,limit)){
  const card=add('article',$('feed')), frame=add('div',card,'','carousel'), track=add('div',frame,'','carousel-track'), slides=[], starters=[];
  let active=0,down=null,ignoreTap=0;
  for(const photo of row.photos){
   const button=add('button',track,'','photo-tile');button.type='button';
   button.setAttribute('aria-label','ดูรายละเอียด: '+row.type+' · '+photo.label);slides.push(button);
   const pic=add('img',button);pic.loading='lazy';pic.alt=photo.label;pic.referrerPolicy='no-referrer';
   pic.addEventListener('error',()=>{pic.remove();add('span',button,'แสดงรูปไม่ได้','photo-placeholder');},{once:true});
   button.onclick=()=>{if(Date.now()>ignoreTap)showDetail(row,photo,button);};
   let started=false;starters.push(()=>{if(started)return;started=true;if(live&&photo.previewKey)queueImage(photo,pic);else pic.src=photo.src;});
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
   frame.advance=(change,user)=>{
     const idx=(active+change+slides.length)%slides.length;starters[idx]();
     const image=slides[idx].querySelector('img');
     if(!user&&image&&(!image.complete||!image.naturalWidth)&&!slides[idx].querySelector('.photo-placeholder'))return;
     const hadFocus=slides[active]===document.activeElement;active=idx;if(user)frame.waitUntil=Date.now()+9000;update();
     if(hadFocus&&user)slides[active].focus();
   };
   frame.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();frame.advance(e.key==='ArrowLeft'?-1:1,true);}});
   frame.addEventListener('touchstart',e=>{const t=e.touches[0];down=[t.clientX,t.clientY];},{passive:true});
   frame.addEventListener('touchend',e=>{if(!down)return;const t=e.changedTouches[0],dx=t.clientX-down[0],dy=t.clientY-down[1];down=null;if(Math.abs(dx)>38&&Math.abs(dx)>Math.abs(dy)*1.25){ignoreTap=Date.now()+350;frame.advance(dx<0?1:-1,true);}},{passive:true});
   update();if(liveSlides)liveSlides.observe(frame);else carousels.add(frame);
  }
 }
 for(const row of textRows.slice(0,limit)){
  const item=add('button',$('plainFeed'),caption(row),'report-tile');item.type='button';item.onclick=()=>showDetail(row,null,item);
 }
}
const requests=new Map(),photoCache=new Map();let photoTimer=0,photoBatches=0;
function queueImage(photo,img){
 const key=photo.previewKey,cached=photoCache.get(key);if(cached){img.src=cached;return;}
 if(!window.google?.script?.run){img.src=photo.src;return;}
 if(requests.has(key)){requests.get(key).targets.add(img);return;}
 requests.set(key,{photo,targets:new Set([img]),pending:false});
 if(!photoTimer)photoTimer=setTimeout(pumpImages,24);
}
function pumpImages(){
 photoTimer=0;
 while(photoBatches<2){
  const batch=[];
  for(const [key,item] of requests){
   if(item.pending)continue;
   if(![...item.targets].some(e=>e.isConnected)){requests.delete(key);continue;}
   item.pending=true;batch.push([key,item]);if(batch.length===(priorityPhoto?1:5))break;
  }
  if(!batch.length)return;
  priorityPhoto=false;photoBatches++;
  const finish=data=>{
   for(const [key,item] of batch){
    const imgData=data?.[key];
    if(imgData){photoCache.set(key,imgData);if(photoCache.size>50)photoCache.delete(photoCache.keys().next().value);}
    for(const img of item.targets)if(img.isConnected)img.src=imgData||item.photo.src;
    requests.delete(key);
   }
   photoBatches--;pumpImages();
  };
  google.script.run.withSuccessHandler(finish).withFailureHandler(()=>finish(null)).readPhotos(batch.map(([key])=>key));
 }
}
function demo(month,day){
 const oldest=new Date(Date.now()-6*86400000);
 if((day&&(day>key()||day<key(oldest)))||(!day&&(month>key().slice(0,7)||month<key(oldest).slice(0,7))))return {month,loadedAt:new Date().toISOString(),warnings:[],rows:[]};
 const chosen=day||(month===key().slice(0,7)?key():month+'-25');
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
const months=new Map(),monthlyJobs=new Map();
const HIST_TTL=480000, CURRENT_TTL=120000;
const shiftDate=(day,n)=>{const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
const selected=()=>{const day=$('monthMode').checked?'':$('day').value||key();return [day?day.slice(0,7):$('month').value||key().slice(0,7),day];};
let paintEpoch=0,shown=null,preloadEpoch=0,warmTimer=0,warmBusy=false;
function cachePhoto(k,data){if(!k||!data)return;photoCache.delete(k);photoCache.set(k,data);while(photoCache.size>65)photoCache.delete(photoCache.keys().next().value);}
function monthlyData(month,force=false){
 const entry=months.get(month), fresh=month===key().slice(0,7)?CURRENT_TTL:HIST_TTL;
 if(!force&&entry&&Date.now()-entry.at<fresh)return Promise.resolve(entry);
 if(monthlyJobs.has(month))return monthlyJobs.get(month);
 const request=live?new Promise((ok,fail)=>google.script.run.withSuccessHandler(ok).withFailureHandler(fail).readMonth(month,'',!entry)):Promise.resolve(demo(month,''));
 const job=request.then(result=>{
  if(result.month!==month||!Array.isArray(result.rows))throw Error('Month changed');
  const byDay=new Map();
  for(const row of result.rows){
   const d=key(new Date(row.at));if(!byDay.has(d))byDay.set(d,[]);byDay.get(d).push(row);
  }
  if(result.cover)cachePhoto(result.cover.key,result.cover.data);
  const data={at:Date.now(),rows:result.rows,byDay,warnings:result.warnings||[]};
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
function scheduleWarm(month,day){
 clearTimeout(warmTimer);const epoch=++preloadEpoch;
 if(!live||document.hidden||!day)return;
 const run=()=>warmMonth(month,day,epoch);
 warmTimer=setTimeout(run,750);
}
function warmMonth(month,day,epoch){
 if(epoch!==preloadEpoch||document.hidden)return;
 if(warmBusy||photoBatches||requests.size){warmTimer=setTimeout(()=>warmMonth(month,day,epoch),550);return;}
 const entry=months.get(month);if(!entry)return;
 const closest=[shiftDate(day,-1),shiftDate(day,1),shiftDate(day,-2),shiftDate(day,2)].filter(d=>d.startsWith(month)&&d<=key());
 const nearby=closest.flatMap(d=>(entry.byDay.get(d)||[]).filter(r=>r.photos.length).slice(0,5).map(r=>r.photos[0].previewKey));
 const other=[...entry.byDay].sort(([a],[b])=>Math.abs(Date.parse(a)-Date.parse(day))-Math.abs(Date.parse(b)-Date.parse(day))).map(([,rs])=>rs.find(r=>r.photos.length)?.photos[0]?.previewKey);
 const keys=[...new Set([...nearby,...other].filter(k=>k&&!photoCache.has(k)&&!warmFailures.has(k)))].slice(0,5);
 if(!keys.length)return;
 warmBusy=true;const done=data=>{
  for(const k of keys){if(data?.[k])cachePhoto(k,data[k]);else warmFailures.add(k);}
  warmBusy=false;
  if(epoch===preloadEpoch)warmTimer=setTimeout(()=>warmMonth(month,day,epoch),400);
 };
 google.script.run.withSuccessHandler(done).withFailureHandler(()=>done(null)).readPhotos(keys);
}
const warmFailures=new Set();
function showPeriod(entry,month,day){
 const period=day||month, next=day?(entry.byDay.get(day)||[]):entry.rows;
 if(lastMonth!==period){limit=25;lastMonth=period;}
 const changed=shown!==next, notices=[];
 if(!next.length)notices.push('ยังไม่มีรายงานใน'+(day?'วันที่เลือก':'เดือนที่เลือก'));
 if(entry.warnings.length)notices.push('บางชีทยังอ่านไม่ได้: '+entry.warnings.join(' · '));
 $('status').textContent=notices.join(' · ');
 if(changed){rows=next;shown=next;render();}
 scheduleWarm(month,day);
}
async function refresh(options){
 syncNav();const id=++paintEpoch;const [month,day]=selected(),period=day||month,force=options===true;
 const cached=months.get(month);$('retry').hidden=true;
 if(cached){showPeriod(cached,month,day);if(!force)return;}
 else{clearTimeout(warmTimer);preloadEpoch++;rows=[];shown=null;render();$('status').textContent='กำลังเตรียมข้อมูลของเดือนนี้…';}
 try{
  const data=await monthlyData(month,force);
  if(id!==paintEpoch||(selected()[1]||selected()[0])!==period)return;
  showPeriod(data,month,day);
 }catch(e){if(id!==paintEpoch)return;$('status').textContent=/permission|insufficient|สิทธิ์|authorization|scope/i.test(String(e?.message||e))?'เปิดข้อมูลไม่ได้ด้วยสิทธิ์บัญชีนี้':'โหลดรายงานไม่สำเร็จ ลองใหม่อีกครั้ง';$('retry').hidden=false;}
}
$('demo').hidden=live;$('day').value=key();$('month').value=key().slice(0,7);
$('day').addEventListener('change',refresh);$('month').addEventListener('change',refresh);
$('monthMode').addEventListener('change',()=>{const on=$('monthMode').checked;$('day').hidden=on;$('month').hidden=!on;if(on&&$('day').value)$('month').value=$('day').value.slice(0,7);refresh();});$('retry').addEventListener('click',()=>refresh(true));
$('more').addEventListener('click',()=>{limit+=25;render();});
$('prevDay').onclick=()=>stepPeriod(-1);$('nextDay').onclick=()=>stepPeriod(1);$('backToday').onclick=()=>{$('monthMode').checked=false;$('month').hidden=true;$('day').hidden=false;$('day').value=key();$('month').value=key().slice(0,7);refresh();};
if(live){setInterval(()=>{const [m,d]=selected();if(!document.hidden&&m===key().slice(0,7)&&(!d||d===key()))refresh(true);},120000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});}
refresh();
})();