/* Native picker on the home card; selection automatically archives/imports. */
(function(root){
'use strict';
// ผูกปุ่มเลือก Excel กับตัวนำเข้ากลาง ใช้ busy กันการแนบซ้ำระหว่างรอผล
function bankImportTimeText(result){
 const value=result&&result.firstImportedAt;
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/.test(value))return '';
 const date=new Date(value);if(!Number.isFinite(date.getTime()))return '';
 return ' · เวลานำเข้าครั้งแรก '+new Intl.DateTimeFormat('th-TH',{timeZone:'Asia/Bangkok',year:'numeric',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).format(date)+' (เวลาไทย)';
}
function setup(){
 const doc=root.document, input=doc.getElementById('bank-excel-file'), button=doc.getElementById('bank-direct-open'), status=doc.getElementById('bank-direct-status');
 if(!input||!button||!status)return;
 let busy=false;
 const say=text=>{status.textContent=text;};
 const profile=()=>root.HubSelectedProfile?.get();
 // เปิดตัวเลือกไฟล์ในหน้าแอปทันทีเมื่อมีโปรไฟล์ ไม่เปิดแท็บ Apps Script
 function choose(event){
  event.preventDefault();if(event.stopPropagation)event.stopPropagation();
  location.hash='bank-import';
  if(busy)return;
  if(!profile()?.name){
   say('เข้าสู่ระบบด้วยชื่อของคุณก่อน แล้วกดแนบไฟล์อีกครั้ง');
   doc.getElementById('profile-chip')?.click();
   return;
  }
  input.value='';input.click();
 }
 button.addEventListener('click',choose);
 doc.addEventListener('click',event=>{
  const card=event.target.closest && event.target.closest('#bank-import-card');
  if(card&&!event.defaultPrevented)choose(event);
 });
 input.addEventListener('change',async()=>{
  const file=input.files && input.files[0];if(!file||busy)return;
  const selected=profile();
  if(!selected?.name){input.value='';say('เข้าสู่ระบบด้วยชื่อของคุณก่อน แล้วกดแนบไฟล์อีกครั้ง');return;}
  busy=true;button.disabled=true;input.disabled=true;location.hash='bank-import';
  say('กำลังตรวจไฟล์ '+file.name+'…');
  try{
   if(!/\.xls$/i.test(file.name)||file.size<512||file.size>1024*1024)throw Error('ใช้ไฟล์ .xls ที่ส่งออกจากธนาคารขยะ ขนาดไม่เกิน 1 MB');
   if(!root.WasteBankParser)throw Error('โหลดตัวอ่าน Excel ไม่สำเร็จ กรุณารีเฟรชหน้า');
   const parsed=root.WasteBankParser.parseWasteBankReport(await file.arrayBuffer());
   const current=profile();
   if(!current||current.name!==selected.name||current.email!==selected.email||current.source!==selected.source)throw Error('ชื่อโปรไฟล์เปลี่ยนแล้ว กรุณาเลือกไฟล์ใหม่');
   say('กำลังบันทึกลงชีทและรอยืนยันผล…');
   const result=await root.UnifiedApi.importExcel(file);
   if(!result||!result.id||result.storage!=='sheet-only'||result.spreadsheetId!==root.HubConfig?.api?.spreadsheetId||result.month!==parsed.period?.month||!Array.isArray(parsed.rows)||result.rowCount!==parsed.rows.length||result.rowCount<1)throw Error('ยังยืนยันผลนำเข้าไม่ได้ กรุณาลองไฟล์เดิมอีกครั้ง ระบบตรวจรายการซ้ำให้');
   say((result.restored?'นำเข้ารายการที่ลบกลับแล้ว':(result.duplicate?'ไฟล์นี้นำเข้าแล้ว ไม่บันทึกซ้ำ':'นำเข้าสำเร็จ'))+' · '+result.rowCount+' รายการ · เดือน '+result.month+(result.duplicate?' · คงเวลานำเข้าเดิม':result.restored?' · เติมเฉพาะรายการที่หาย โดยคงเวลานำเข้าเดิม':' · ข้อมูลเข้าชีทแล้ว')+bankImportTimeText(result));

   root.dispatchEvent(new Event('mu:data-changed'));
  }catch(e){say(e.code==='OUTCOME_UNCERTAIN'?'ยังไม่ได้รับผลยืนยันจากชีท ให้ลองแนบไฟล์เดิมอีกครั้ง ระบบจะตรวจไม่ให้บันทึกซ้ำ':e.message||'นำเข้าไม่สำเร็จ');}
  finally{busy=false;button.disabled=false;input.disabled=false;input.value='';}
 });
}
root.HubBankDirectOpen={setup};
if(root.document)root.document.addEventListener('DOMContentLoaded',setup);
if(typeof module!=='undefined')module.exports={setup};
})(typeof window==='undefined'?globalThis:window);
