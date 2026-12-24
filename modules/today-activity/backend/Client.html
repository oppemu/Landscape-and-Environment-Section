(() => {
'use strict';
const $=id=>document.getElementById(id), {tz}=window.TODAY_CONFIG, live=!!window.google?.script?.run;
let current='all', rows=[], loading=false, lastDate='';
const add=(tag,parent,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;parent.append(e);return e};
const fmt=(date,options)=>new Intl.DateTimeFormat('th-TH',{timeZone:tz,...options}).format(new Date(date));
const key=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:tz,dateStyle:'short'}).format();
function render(){
 const types=[...new Set(rows.map(r=>r.type))];if(!types.includes(current))current='all';
 $('filters').replaceChildren();
 for(const type of ['all',...types]){const b=add('button',$('filters'),type==='all'?'ทั้งหมด':type);b.type='button';b.setAttribute('aria-pressed',String(type===current));b.onclick=()=>{current=type;render();$('filters').querySelector('[aria-pressed=true]')?.focus();};}
 $('feed').replaceChildren();
 const view=rows.filter(r=>current==='all'||r.type===current);
 for(const row of view){
  const card=add('article',$('feed')), meta=add('div',card,'','meta');add('span',meta,row.type,'type');add('time',meta,fmt(row.at,{hour:'2-digit',minute:'2-digit'})).dateTime=row.at;
  add('h2',card,row.title||row.type);
  const list=add('dl',card);for(const [label,value] of row.details){const line=add('div',list);add('dt',line,label);add('dd',line,value);}
  if(row.photos.length){const gal=add('div',card,'','gallery');
   for(const photo of row.photos){
    const a=add('a',gal);a.href=photo.href;a.target='_blank';a.rel='noopener noreferrer';
    const img=add('img',a);img.alt=photo.label;img.loading='lazy';img.referrerPolicy='no-referrer';
    img.addEventListener('error',()=>{img.remove();cap.textContent=photo.label+' · เปิดรูปต้นฉบับ';});
    const cap=add('span',a,photo.label);img.src=photo.src;
   }
  }
 }
}
function demo(){
 const now=Date.now(), photo=label=>({label,src:'demo-photo.svg',href:'demo-photo.svg'});
 return {date:key(),loadedAt:new Date(now).toISOString(),warnings:[],rows:[
  {type:'ตรวจจุดพักขยะ',title:'จุดพักขยะตัวอย่าง A · ผู้ตรวจตัวอย่าง',at:new Date(now-120000).toISOString(),details:[['ความสะอาด','สะอาด'],['กลิ่นเหม็น','ไม่มี'],['น้ำขัง','ไม่มี']],photos:[photo('รูปผลตรวจ (ตัวอย่าง)')]},
  {type:'ทำความสะอาดจุดพักขยะ',title:'จุดพักขยะตัวอย่าง A',at:new Date(now-180000).toISOString(),details:[['ผลการทำความสะอาด','ล้างทำความสะอาดแล้ว']],photos:[photo('ก่อนทำ'),photo('หลังทำ')]},
  {type:'เก็บเศษอาหาร',title:'พื้นที่ตัวอย่าง B',at:new Date(now-240000).toISOString(),details:[['จำนวนถัง','2'],['น้ำหนัก','18 กก.']],photos:[]}
 ].map(r=>({...r,at:new Intl.DateTimeFormat('sv-SE',{timeZone:tz,dateStyle:'short'}).format(new Date(r.at))===key()?r.at:new Date(now).toISOString()}))};
}
function fetchFeed(){
 if(!live)return Promise.resolve(demo());
 return new Promise((ok,fail)=>google.script.run.withSuccessHandler(ok).withFailureHandler(fail).readToday());
}
async function refresh(){
 if(loading)return;loading=true;$('reload').disabled=true;
 const date=key();if(lastDate&&lastDate!==date){rows=[];$('total').textContent='–';$('updated').textContent='';render();}
 $('date').textContent=fmt(Date.now(),{dateStyle:'full'});$('status').textContent='กำลังโหลดกิจกรรม…';
 try{
  const result=await fetchFeed();
  if(result.date!==key())throw Error('Day changed');
  lastDate=result.date;rows=result.rows;$('total').textContent=rows.length;
  $('updated').textContent='อัปเดต '+fmt(result.loadedAt,{hour:'2-digit',minute:'2-digit',second:'2-digit'});
  $('status').textContent=result.warnings.length?'บางแหล่งยังอ่านไม่ได้: '+result.warnings.join(' · '):rows.length?'':'ยังไม่มีรายงานที่บันทึกวันนี้';
  render();
 }catch(e){$('status').textContent='ยังอ่านกิจกรรมล่าสุดไม่ได้ ตรวจสิทธิ์เข้าถึงชีทหรือกดรีเฟรชอีกครั้ง';}
 finally{loading=false;$('reload').disabled=false;}
}
$('demo').hidden=live;$('reload').addEventListener('click',refresh);
if(live){setInterval(()=>{if(!document.hidden)refresh();},60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});}
refresh();
})();