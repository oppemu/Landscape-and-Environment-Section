/* Read-only gallery client. The server must authenticate each viewer and enforce file permissions. */
(function(root){
 'use strict';
 const route='#today-activity';
 function send(input){
   if(root.location.hash!==route)return Promise.reject(new Error('หน้ากิจกรรมไม่ได้เปิดอยู่'));
   if(!root.UnifiedApi?.request)return Promise.reject(new Error('ยังไม่พร้อมเชื่อมข้อมูล'));
   return root.UnifiedApi.request(input).catch(error=>{
     if(error?.code==='ACTION_DENIED')throw Object.assign(new Error('หลังบ้านยังไม่เปิดการอ่านกิจกรรม'),{code:'GALLERY_SOURCE_UNAVAILABLE'});
     throw error;
   });
 }
 root.TodayActivityData=Object.freeze({
  readMonth(month,day,wantCover,version){
   if(typeof month!=='string'||!/^20\d\d-(0[1-9]|1[0-2])$/.test(month))return Promise.reject(new Error('เดือนที่เลือกไม่ถูกต้อง'));
   return send({action:'todayActivityReadMonth',month,wantCover:wantCover===true,version:Number.isSafeInteger(version)&&version>0?version:null});
  },
  readPhotos(keys){
   if(!Array.isArray(keys)||keys.length>5||keys.some(k=>typeof k!=='string'||!/^[-\w]{15,160}$/.test(k)))return Promise.reject(new Error('รายการรูปไม่ถูกต้อง'));
   return keys.length?send({action:'todayActivityReadPhotos',keys:[...new Set(keys)]}):Promise.resolve({});
  }
 });
})(window);
