(() => {
'use strict';
const $=id=>document.getElementById(id), {tz,live:liveMode}=window.TODAY_CONFIG, live=liveMode===true||!!window.google?.script?.run;
let rows=[], loading=false, lastMonth='', limit=25, waiting=false;
const add=(tag,parent,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;parent.append(e);return e};
const fmt=(date,options)=>new Intl.DateTimeFormat('th-TH',{timeZone:tz,...options}).format(new Date(date));
const key=(date=new Date())=>new Intl.DateTimeFormat('sv-SE',{timeZone:tz,dateStyle:'short'}).format(date);
const wide=window.matchMedia('(min-width: 1080px)');
function render(){
 const photoRows=rows.filter(r=>r.photos.length), textRows=rows.filter(r=>!r.photos.length);
 const tiles=photoRows.flatMap(row=>row.photos.map(photo=>({...row,photos:[photo],photoSequence:row.photos.length>1})));
 $('feed').replaceChildren();$('plainFeed').replaceChildren();
 const view=wide.matches?tiles:rows;
 $('plain').hidden=!wide.matches||!textRows.length;
 $('more').hidden=Math.max(view.length,wide.matches?textRows.length:0)<=limit;
 for(const [row,target] of [...view.slice(0,limit).map(row=>[row,$('feed')]),...(wide.matches?textRows.slice(0,limit).map(row=>[row,$('plainFeed')]):[])]){
  const card=add('article',target);
  if(row.photos.length){const gal=add('div',card,'',row.photos.length>1?'gallery multi':'gallery');
   for(const photo of row.photos){
    const a=add('a',gal);a.href=photo.href;a.target='_blank';a.rel='noopener noreferrer';
    const img=add('img',a);img.alt=photo.label;img.loading='lazy';img.referrerPolicy='no-referrer';
    const cap=add('span',a,photo.label,row.photos.length===1?(row.photoSequence?'single-caption photo-sequence':'single-caption'):'');
    const fallback=()=>{img.remove();cap.classList.add('unavailable');cap.textContent=photo.label+' · แสดงตัวอย่างไม่ได้ แตะเปิดใน Drive';};
    img.addEventListener('error',fallback,{once:true});
    if(live&&photo.previewKey&&'IntersectionObserver' in window){
      const observer=new IntersectionObserver(entries=>{
        if(!entries.some(e=>e.isIntersecting))return;
        observer.disconnect(); queueImage(photo, img, fallback);
      },{rootMargin:'180px'});
      observer.observe(img);
    }else img.src=photo.src;
   }
  }
  const body=add('div',card,'','body'),meta=add('div',body,'','meta');
  add('span',meta,row.type);add('time',meta,fmt(row.at,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})).dateTime=row.at;
  if(row.title&&row.title!==row.type)add('h2',body,row.title);
  if(row.details.length){const list=add('dl',body);for(const [label,value] of row.details){const line=add('div',list);add('dt',line,label);add('dd',line,value);}}
 }
}
const photoQueue=[], photoCache=new Map();let photoActive=0;
function queueImage(photo,img,fallback){
  const cached=photoCache.get(photo.previewKey);if(cached){img.src=cached;return;}
  if(!window.google?.script?.run){img.src=photo.src;return;}
  photoQueue.push({photo,img,fallback});pumpImages();
}
function pumpImages(){
  while(photoActive<3&&photoQueue.length){
    const item=photoQueue.shift();if(!item.img.isConnected)continue;
    photoActive++;
    google.script.run.withSuccessHandler(data=>{
      if(data){photoCache.set(item.photo.previewKey,data);if(photoCache.size>45)photoCache.delete(photoCache.keys().next().value);}
      if(item.img.isConnected)item.img.src=data||item.photo.src;
      photoActive--;pumpImages();
    }).withFailureHandler(()=>{if(item.img.isConnected)item.img.src=item.photo.src;photoActive--;pumpImages();}).readPhoto(item.photo.previewKey);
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
function fetchFeed(month,day){
 if(!live)return Promise.resolve(demo(month,day));
 return new Promise((ok,fail)=>google.script.run.withSuccessHandler(ok).withFailureHandler(fail).readMonth(month,day));
}
const selected=()=>{const day=$('monthMode').checked?'':$('day').value||key();return [day?day.slice(0,7):$('month').value||key().slice(0,7),day];};
function syncNav(){
 const [month,day]=selected(), today=key();$('day').max=today;$('month').max=today.slice(0,7);
 $('nextDay').disabled=day?day>=today:month>=today.slice(0,7);
}
function stepPeriod(delta){
 const [month,day]=selected();const d=new Date((day||month+'-01')+'T12:00:00Z');
 if(day){d.setUTCDate(d.getUTCDate()+delta);const next=d.toISOString().slice(0,10);$('day').value=next>key()?key():next;}
 else{d.setUTCMonth(d.getUTCMonth()+delta);const next=d.toISOString().slice(0,7);$('month').value=next>key().slice(0,7)?key().slice(0,7):next;}
 refresh();
}
async function refresh(){
 syncNav();
 if(loading){waiting=true;return;}loading=true;$('retry').hidden=true;
 const [month,day]=selected(), period=day||month;
 if(lastMonth!==period){rows=[];limit=25;render();}
 if(!rows.length)$('status').textContent='กำลังโหลดกิจกรรม…';
 try{
  const result=await fetchFeed(month,day);
  if((selected()[1]||selected()[0])!==period)return;
  if(result.month!==month)throw Error('Month changed');
  lastMonth=period;rows=result.rows;
  const notices=[];
  if(!rows.length)notices.push('ยังไม่มีรายงานใน'+(day?'วันที่เลือก':'เดือนที่เลือก'));
  if(result.warnings.length)notices.push('บางชีทยังอ่านไม่ได้: '+result.warnings.join(' · '));
  $('status').textContent=notices.join(' · ');render();
 }catch(e){$('status').textContent=/permission|insufficient|สิทธิ์|authorization|scope/i.test(String(e?.message||e))?'เปิดข้อมูลไม่ได้ด้วยสิทธิ์บัญชีนี้':'โหลดรายงานไม่สำเร็จ ลองใหม่อีกครั้ง';$('retry').hidden=false;}
 finally{loading=false;if(waiting){waiting=false;refresh();}}
}
$('demo').hidden=live;$('day').value=key();$('month').value=key().slice(0,7);
$('day').addEventListener('change',refresh);$('month').addEventListener('change',refresh);
$('monthMode').addEventListener('change',()=>{const on=$('monthMode').checked;$('day').hidden=on;$('month').hidden=!on;if(on&&$('day').value)$('month').value=$('day').value.slice(0,7);refresh();});$('retry').addEventListener('click',refresh);
$('more').addEventListener('click',()=>{limit+=25;render();});
$('prevDay').onclick=()=>stepPeriod(-1);$('nextDay').onclick=()=>stepPeriod(1);$('backToday').onclick=()=>{$('monthMode').checked=false;$('month').hidden=true;$('day').hidden=false;$('day').value=key();$('month').value=key().slice(0,7);refresh();};
wide.addEventListener('change',render);
if(live){setInterval(()=>{if(!document.hidden&&selected()[0]===key().slice(0,7))refresh();},60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});}
refresh();
})();