(function(root){
'use strict';

const field=document.getElementById('orphanPhoto');
const preview=document.getElementById('photoPreview');
// Allow this script to roll out safely if a tab still has the previous HTML cached.
const status=document.getElementById('photoStatus')||document.createElement('p');
const remove=document.getElementById('photoRemove')||document.createElement('button');
if(!status.isConnected){
 status.id='photoStatus';
 status.setAttribute('role','status');
 status.setAttribute('aria-live','polite');
 remove.id='photoRemove';
 remove.type='button';
 remove.textContent='เอารูปออก';
 remove.hidden=true;
 const help=document.getElementById('photoHelp');
 if(help)help.textContent='แนบรูป JPG หรือ PNG ได้ 1 รูป ฟอร์มจะย่อรูปขนาดใหญ่ให้อัตโนมัติก่อนบันทึก';
 preview.before(status,remove);
 field.setAttribute('aria-describedby','photoHelp photoStatus');
}
let sequence=0, rememberedFile=null, rememberedRead=null;

async function prepare(file){
 const photo=await root.HubFormPhoto.read(file,{types:['image/jpeg','image/png'],maxInput:25*1024*1024});
 return {mimeType:photo.mimeType,data:photo.base64};
}

function read(file){
 if(!file)return Promise.resolve(null);
 if(rememberedFile!==file){
  rememberedFile=file;
  rememberedRead=prepare(file);
 }
 return rememberedRead;
}

function clearPreview(){
 preview.hidden=true;
 preview.removeAttribute('src');
}

function clear(){
 sequence++;
 rememberedFile=null;
 rememberedRead=null;
 clearPreview();
 status.textContent='';
 remove.hidden=true;
}

field.addEventListener('change',async()=>{
 const n=++sequence,file=field.files[0];
 clearPreview();
 status.textContent=file?'กำลังเตรียมรูป กรุณารอสักครู่…':'';
 remove.hidden=!file;
 if(!file)return;
 try{
  const photo=await read(file);
  if(n!==sequence)return;
  preview.src='data:'+photo.mimeType+';base64,'+photo.data;
  preview.hidden=false;
  status.textContent=(photo.mimeType!==file.type||photo.data.length<Math.ceil(file.size/3)*4)?'ย่อรูปแล้ว พร้อมบันทึก':'รูปพร้อมบันทึก';
 }catch(e){
  if(n!==sequence)return;
  // Keep the failed selection so submit never silently discards an intended attachment.
  status.textContent=e.message;
 }
});
remove.addEventListener('click',()=>{
 if(field.disabled)return;
 field.value='';
 clear();
});
field.form.addEventListener('reset',clear);

root.OrphanPhoto={read,clear};
})(globalThis);
