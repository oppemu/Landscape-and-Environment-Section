(() => {
 'use strict';
 const $=id=>document.getElementById(id), files=$('lineFiles'), detail=$('lineDetail'), form=$('lineForm'), status=$('lineStatus'), authorize=$('lineAuthorize'), submit=$('lineSubmit');
 const bridge=(()=>{try{return parent!==window&&parent.location.origin===location.origin?parent.LineUploadData:null;}catch(_){return null;}})();
 const CAP=460000, MAX=10;
 let busy=false, attempt=null;
 function say(text,error=false){status.textContent=text;status.dataset.error=String(error);}
 function clearAttempt(){attempt=null;authorize.hidden=true;}
 files.addEventListener('change',()=>{clearAttempt();$('lineCount').textContent=files.files.length?'เลือกแล้ว '+files.files.length+' รูป':'';say(files.files.length>MAX?'เลือกได้ไม่เกิน '+MAX+' รูปต่อรายงาน':'',files.files.length>MAX);});
 detail.addEventListener('input',clearAttempt);
 function localImage(file){
  return new Promise((resolve,reject)=>{
   const url=URL.createObjectURL(file), image=new Image();
   const release=()=>URL.revokeObjectURL(url);
   image.onload=()=>resolve({image,release});
   image.onerror=()=>{release();reject(Error('เปิดรูปหนึ่งไม่ได้ กรุณาเลือกเป็น JPG, PNG หรือ WebP'));};
   image.src=url;
  });
 }
 function toJpeg(canvas,quality){return new Promise((resolve,reject)=>canvas.toBlob(b=>b?.size&&b.type==='image/jpeg'?resolve(b):reject(Error('เตรียมรูปไม่สำเร็จ')),'image/jpeg',quality));}
 async function pack(file){
  if(!/^image\/(jpeg|png|webp)$/.test(file.type))throw Error('กรุณาเลือกไฟล์ JPG, PNG หรือ WebP');
  const {image,release}=await localImage(file);const canvas=document.createElement('canvas');
  try{
   const w=image.naturalWidth,h=image.naturalHeight,ctx=canvas.getContext('2d',{alpha:false});
   if(!w||!h||!ctx)throw Error('เปิดรูปไม่ได้');
   let edge=Math.min(1680,Math.max(w,h));
   for(let round=0;round<7;round++){
    canvas.width=Math.max(1,Math.round(w*edge/Math.max(w,h)));
    canvas.height=Math.max(1,Math.round(h*edge/Math.max(w,h)));
    ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(image,0,0,canvas.width,canvas.height);
    for(const quality of [.88,.74,.6]){
     const blob=await toJpeg(canvas,quality);
     if(blob.size>CAP)continue;
     return await new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onload=()=>resolve(String(reader.result).split(',')[1]);
      reader.onerror=()=>reject(Error('อ่านรูปไม่ได้'));
      reader.readAsDataURL(blob);
     });
    }
    edge*=.73;
   }
   throw Error('เตรียมรูปนี้ไม่สำเร็จ กรุณาลองเลือกไฟล์อื่น');
  }finally{release();canvas.width=canvas.height=1;}
 }
 form.addEventListener('submit',async ev=>{
  ev.preventDefault();if(busy)return;
  if(!bridge?.save){say('กรุณาเปิดจากเมนูแบบฟอร์มในแอปขยะ',true);return;}
  const selected=[...files.files], text=detail.value.trim();
  if(!selected.length||selected.length>MAX||!text){say('แนบรูป 1–'+MAX+' รูปและกรอกรายละเอียดก่อนบันทึก',true);return;}
  busy=true;files.disabled=detail.disabled=submit.disabled=true;authorize.hidden=true;
  try{
   if(!attempt){
    say('กำลังเตรียมรูป…');const photos=[];
    for(const file of selected)photos.push(await pack(file));
    attempt={id:[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join(''),detail:text,photos};
   }
   say('กำลังบันทึก…');
   const receipt=await bridge.save(attempt);
   if(receipt?.ok!==true||receipt.id!==attempt.id||receipt.count!==selected.length)throw Error('ยังยืนยันการบันทึกไม่ได้ กรุณากดบันทึกรายการเดิมอีกครั้ง');
   form.reset();clearAttempt();$('lineCount').textContent='';say('บันทึกแล้ว ดูได้ในกิจกรรมวันนี้');
  }catch(err){say(err.message||'บันทึกไม่สำเร็จ กรุณาลองใหม่',true);if(err.code==='LINE_AUTH'&&bridge.entry){authorize.href=bridge.entry;authorize.hidden=false;}}
  finally{busy=false;files.disabled=detail.disabled=submit.disabled=false;}
 });
})();
