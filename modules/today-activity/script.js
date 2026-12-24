(() => {
'use strict';
const $=id=>document.getElementById(id), {tz}=window.TODAY_CONFIG, live=!!window.google?.script?.run;
let current='all', rows=[], loading=false, lastMonth='', limit=24, waiting=false;
const add=(tag,parent,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;parent.append(e);return e};
const fmt=(date,options)=>new Intl.DateTimeFormat('th-TH',{timeZone:tz,...options}).format(new Date(date));
const key=(date=new Date())=>new Intl.DateTimeFormat('sv-SE',{timeZone:tz,dateStyle:'short'}).format(date);
function render(){
 const visibleRows=$('onlyPhotos').checked?rows.filter(r=>r.photos.length):rows;
 const types=[...new Set(visibleRows.map(r=>r.type))];if(!types.includes(current))current='all';
 $('filters').replaceChildren();
 for(const type of ['all',...types]){const b=add('button',$('filters'),type==='all'?'ทั้งหมด':type);b.type='button';b.setAttribute('aria-pressed',String(type===current));b.onclick=()=>{current=type;limit=24;render();$('filters').querySelector('[aria-pressed=true]')?.focus();};}
 $('feed').replaceChildren();
 const view=visibleRows.filter(r=>current==='all'||r.type===current);
 $('total').textContent=view.length;$('more').hidden=view.length<=limit;
 for(const row of view.slice(0,limit)){
  const card=add('article',$('feed')), meta=add('div',card,'','meta');add('span',meta,row.type,'type');add('time',meta,fmt(row.at,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})).dateTime=row.at;
  add('h2',card,row.title||row.type);
  const list=add('dl',card);for(const [label,value] of row.details){const line=add('div',list);add('dt',line,label);add('dd',line,value);}
  if(row.photos.length){const gal=add('div',card,'','gallery');
   for(const photo of row.photos){
    const a=add('a',gal);a.href=photo.href;a.target='_blank';a.rel='noopener noreferrer';
    const img=add('img',a);img.alt=photo.label;img.loading='lazy';img.referrerPolicy='no-referrer';
    const cap=add('span',a,photo.label);
    const fallback=()=>{img.remove();cap.textContent=photo.label+' · เปิดรูปต้นฉบับ';};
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
 }
}
const photoQueue=[];let photoActive=0;
function queueImage(photo,img,fallback){
  photoQueue.push({photo,img,fallback});pumpImages();
}
function pumpImages(){
  while(photoActive<3&&photoQueue.length){
    const item=photoQueue.shift();if(!item.img.isConnected)continue;
    photoActive++;
    google.script.run.withSuccessHandler(data=>{
      if(item.img.isConnected)item.img.src=data||item.photo.src;
      photoActive--;pumpImages();
    }).withFailureHandler(()=>{if(item.img.isConnected)item.img.src=item.photo.src;photoActive--;pumpImages();}).readPhoto(item.photo.previewKey);
  }
}
function demo(month){
 if(month!==key().slice(0,7))return {month,loadedAt:new Date().toISOString(),warnings:[],rows:[]};
 const now=Date.now(), photo=label=>({label,src:'demo-photo.svg',href:'demo-photo.svg'});
 return {month,loadedAt:new Date(now).toISOString(),warnings:[],rows:[
  {type:'ตรวจจุดพักขยะ',title:'จุดพักขยะตัวอย่าง A · ผู้ตรวจตัวอย่าง',at:new Date(now-120000).toISOString(),details:[['ความสะอาด','สะอาด'],['กลิ่นเหม็น','ไม่มี'],['น้ำขัง','ไม่มี']],photos:[photo('รูปผลตรวจ (ตัวอย่าง)')]},
  {type:'ทำความสะอาดจุดพักขยะ',title:'จุดพักขยะตัวอย่าง A',at:new Date(now-180000).toISOString(),details:[['ผลการทำความสะอาด','ล้างทำความสะอาดแล้ว']],photos:[photo('ก่อนทำ'),photo('หลังทำ')]},
  {type:'เก็บเศษอาหาร',title:'พื้นที่ตัวอย่าง B',at:new Date(now-240000).toISOString(),details:[['จำนวนถัง','2'],['น้ำหนัก','18 กก.']],photos:[]}
 ].map(r=>({...r,at:new Intl.DateTimeFormat('sv-SE',{timeZone:tz,dateStyle:'short'}).format(new Date(r.at))===key()?r.at:new Date(now).toISOString()}))};
}
function fetchFeed(month){
 if(!live)return Promise.resolve(demo(month));
 return new Promise((ok,fail)=>google.script.run.withSuccessHandler(ok).withFailureHandler(fail).readMonth(month));
}
async function refresh(){
 if(loading){waiting=true;return;}loading=true;$('reload').disabled=true;
 const month=$('month').value||key().slice(0,7);if(lastMonth!==month){rows=[];limit=24;$('updated').textContent='';render();}
 $('date').textContent=fmt(month+'-01T00:00:00Z',{month:'long',year:'numeric'});$('status').textContent='กำลังโหลดกิจกรรม…';
 try{
  const result=await fetchFeed(month);
  if($('month').value!==month)return;
  if(result.month!==month)throw Error('Month changed');
  lastMonth=result.month;rows=result.rows;
  $('updated').textContent='อัปเดต '+fmt(result.loadedAt,{hour:'2-digit',minute:'2-digit',second:'2-digit'});
  $('status').textContent=result.warnings.length?'บางแหล่งยังอ่านไม่ได้: '+result.warnings.join(' · '):rows.length?'':'ยังไม่มีรายงานในเดือนที่เลือก';
  render();
 }catch(e){$('status').textContent='ยังอ่านกิจกรรมล่าสุดไม่ได้ ตรวจสิทธิ์เข้าถึงชีทหรือกดรีเฟรชอีกครั้ง';}
 finally{loading=false;$('reload').disabled=false;if(waiting){waiting=false;refresh();}}
}
$('demo').hidden=live;$('month').value=key().slice(0,7);$('month').addEventListener('change',refresh);$('onlyPhotos').addEventListener('change',()=>{limit=24;render();});$('more').addEventListener('click',()=>{limit+=24;render();});$('reload').addEventListener('click',refresh);
if(live){setInterval(()=>{if(!document.hidden&&$('month').value===key().slice(0,7))refresh();},60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});}
refresh();
})();