(() => {
'use strict';
const $=id=>document.getElementById(id), {tz,live:liveMode}=window.TODAY_CONFIG, live=liveMode===true||!!window.google?.script?.run;
let rows=[], loading=false, lastMonth='', limit=25, waiting=false;
const add=(tag,parent,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;parent.append(e);return e};
const fmt=(date,options)=>new Intl.DateTimeFormat('th-TH',{timeZone:tz,...options}).format(new Date(date));
const key=(date=new Date())=>new Intl.DateTimeFormat('sv-SE',{timeZone:tz,dateStyle:'short'}).format(date);
const dialog=$('detailDialog');
let openedFrom=null;
function caption(row){
 const specific=row.details.find(([label])=>/^(ผลการทำความสะอาด|รายละเอียดงาน(?: 1)?|ประเภทพืชสด|ชนิดปุ๋ย|ชนิดขยะ)$/.test(label))?.[1]?.trim();
 return specific&&specific!==row.type?row.type+' · '+specific.slice(0,72):row.type;
}
function showDetail(row,photo,trigger){
 const box=$('detailContent');box.replaceChildren();openedFrom=trigger;
 $('detailTitle').textContent=row.type;
 if(photo){
  const pic=add('img',box,'','detail-photo');pic.alt=photo.label;pic.referrerPolicy='no-referrer';
  pic.addEventListener('error',()=>{pic.remove();add('p',box,'แสดงตัวอย่างรูปไม่ได้','hint');},{once:true});
  if(live&&photo.previewKey)queueImage(photo,pic);else pic.src=photo.src;
  const link=add('a',box,'เปิดรูปต้นฉบับ','original');link.href=photo.href;link.target='_blank';link.rel='noopener noreferrer';
 }
 add('p',box,fmt(row.at,{dateStyle:'long',timeStyle:'short'}),'hint detail-date');
 if(row.title&&row.title!==row.type)add('h3',box,row.title);
 if(row.details.length){const list=add('dl',box);for(const [label,value] of row.details){const line=add('div',list);add('dt',line,label);add('dd',line,value);}}
 if(!dialog.open)dialog.showModal();$('closeDetail').focus();
}
$('closeDetail').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();}});
dialog.addEventListener('close',()=>{const previous=openedFrom;openedFrom=null;if(previous?.isConnected)previous.focus();$('detailContent').replaceChildren();});
function render(){
 const tiles=rows.flatMap(row=>row.photos.map(photo=>({row,photo}))),textRows=rows.filter(r=>!r.photos.length);
 $('feed').replaceChildren();$('plainFeed').replaceChildren();
 $('plain').hidden=!textRows.length;$('plainCount').textContent='('+textRows.length+')';
 $('more').hidden=Math.max(tiles.length,textRows.length)<=limit;
 for(const {row,photo} of tiles.slice(0,limit)){
  const card=add('article',$('feed')), button=add('button',card,'','photo-tile');
  button.type='button';button.setAttribute('aria-label','ดูรายละเอียด: '+row.type+' · '+photo.label);
  const pic=add('img',button);pic.loading='lazy';pic.alt=photo.label;pic.referrerPolicy='no-referrer';
  const failure=()=>{pic.remove();const msg=add('span',button,'แสดงรูปไม่ได้','photo-placeholder');button.prepend(msg);};
  pic.addEventListener('error',failure,{once:true});
  add('span',button,caption(row),'tile-caption');
  button.onclick=()=>showDetail(row,photo,button);
  if(live&&photo.previewKey&&'IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{if(!entries.some(e=>e.isIntersecting))return;observer.disconnect();queueImage(photo,pic);},{rootMargin:'180px'});observer.observe(pic);
  }else pic.src=photo.src;
 }
 for(const row of textRows.slice(0,limit)){
  const item=add('button',$('plainFeed'),caption(row),'report-tile');item.type='button';item.onclick=()=>showDetail(row,null,item);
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
if(live){setInterval(()=>{if(!document.hidden&&selected()[0]===key().slice(0,7))refresh();},60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});}
refresh();
})();