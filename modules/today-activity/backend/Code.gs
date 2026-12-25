
const TZ='Asia/Bangkok';
const SOURCES=[
 {
  "id": 2451000,
  "label": "เก็บเศษอาหาร",
  "at": 1,
  "title": [
   2,
   5
  ],
  "details": [
   3,
   4,
   6,
   7,
   8,
   9
  ],
  "photos": [
   10
  ],
  "headers": {
   "1": "วันเวลาบันทึก",
   "2": "ชื่อผู้บันทึก",
   "3": "วันที่เก็บ",
   "4": "เวลาเก็บ",
   "5": "สถานที่",
   "6": "จำนวนถัง",
   "7": "น้ำหนัก (กิโลกรัม)",
   "8": "ปัญหาที่พบ",
   "9": "ผู้ปฏิบัติงานร่วม",
   "10": "รูปภาพที่ 1"
  }
 },
 {
  "id": 2451001,
  "label": "รับพืชสด",
  "at": 1,
  "title": [
   2,
   6
  ],
  "details": [
   3,
   4,
   7,
   8
  ],
  "photos": [
   9
  ],
  "headers": {
   "1": "วันเวลาบันทึก",
   "2": "ชื่อผู้บันทึก",
   "3": "วันที่รับ",
   "4": "ประเภทผู้นำส่ง",
   "6": "หน่วยงาน",
   "7": "ประเภทพืชสด",
   "8": "น้ำหนัก (กิโลกรัม)",
   "9": "รูปภาพ"
  }
 },
 {
  "id": 2451003,
  "label": "ผลิตฮิวมัส",
  "at": 1,
  "title": [
   4
  ],
  "details": [
   3,
   5,
   6,
   7,
   8,
   9,
   10,
   11
  ],
  "photos": [
   12
  ],
  "headers": {
   "1": "วันเวลาบันทึก",
   "3": "วันที่ตรวจ",
   "4": "ผู้ตรวจ",
   "5": "ขนาด",
   "6": "หิน",
   "7": "สิ่งแปลกปลอม",
   "8": "ค่าความเป็นกรดด่าง",
   "9": "ความชื้น",
   "10": "กลิ่น",
   "11": "ปริมาณที่ตรวจ",
   "12": "รูปภาพ"
  }
 },
 {
  "id": 2451006,
  "label": "ขยะทั่วไป",
  "at": 1,
  "title": [
   2
  ],
  "details": [
   3,
   4,
   5,
   6,
   7,
   8
  ],
  "photos": [
   9,
   10
  ],
  "headers": {
   "1": "เวลาที่บันทึก",
   "2": "ผู้รายงาน",
   "3": "วันที่เข้าเก็บ",
   "4": "เวลาเข้า",
   "5": "เวลาออก",
   "6": "น้ำหนักก่อนเก็บ (กิโลกรัม)",
   "7": "น้ำหนักหลังเก็บ (กิโลกรัม)",
   "8": "ส่วนต่าง (กิโลกรัม)",
   "9": "รูปภาพน้ำหนักก่อนเก็บ",
   "10": "รูปภาพน้ำหนักหลังเก็บ"
  }
 },
 {
  "id": 2451010,
  "label": "จำหน่ายปุ๋ย",
  "at": 1,
  "title": [
   3
  ],
  "details": [
   2,
   4,
   5,
   6,
   7,
   8,
   9,
   10
  ],
  "photos": [
   11
  ],
  "headers": {
   "1": "timestamp",
   "2": "วันที่",
   "3": "ผู้บันทึก",
   "4": "ชนิดปุ๋ย",
   "5": "แบบปุ๋ย",
   "6": "ขนาดถุง",
   "7": "จำนวนถุง",
   "8": "น้ำหนัก (กก.)",
   "9": "ปริมาตร (ลิตร)",
   "10": "เงิน (บาท)",
   "11": "รูป 1"
  }
 },
 {
  "id": 2452001,
  "label": "ขยะอันตรายแยก",
  "at": 3,
  "title": [
   6
  ],
  "details": [
   5,
   9,
   10,
   11,
   12,
   14
  ],
  "photos": [
   13
  ],
  "headers": {
   "3": "วันเวลาบันทึก",
   "5": "วันที่แจ้ง",
   "6": "หน่วยงาน / อาคาร",
   "9": "ชนิดขยะ",
   "10": "จำนวน",
   "11": "หน่วย",
   "12": "น้ำหนักรวมรายการ (กิโลกรัม)",
   "13": "รูปภาพ",
   "14": "น้ำหนักชนิดขยะ (กิโลกรัม)"
  }
 },
 {
  "id": 2452003,
  "label": "ขยะกำพร้า",
  "at": 1,
  "title": [
   4
  ],
  "details": [
   2,
   5,
   7,
   8
  ],
  "photos": [
   9
  ],
  "headers": {
   "1": "ประทับเวลา",
   "2": "วัน/เดือน/ปี",
   "4": "ชื่อส่วนงาน",
   "5": "ขยะ",
   "7": "น้ำหนักขยะกำพร้ารวม (กิโลกรัม)",
   "8": "หมายเหตุ",
   "9": "รูปภาพขยะกำพร้า"
  }
 },
 {
  "id": 2452015,
  "label": "รายงานประจำวันภูมิทัศน์",
  "at": 1,
  "title": [
   3,
   6
  ],
  "details": [
   2,
   4,
   5,
   8,
   9,
   11,
   12,
   14,
   15,
   17,
   18,
   20,
   21,
   22,
   23,
   24,
   25,
   26
  ],
  "photos": [
   7,
   10,
   13,
   16,
   19
  ],
  "headers": {
   "1": "เวลาบันทึก",
   "2": "วันที่ปฏิบัติงาน",
   "3": "ชื่อผู้ปฏิบัติงาน",
   "4": "ชื่อผู้ควบคุมงาน",
   "5": "รายละเอียดงาน 1",
   "6": "สถานที่ 1",
   "7": "ลิงก์รูป 1",
   "8": "รายละเอียดงาน 2",
   "9": "สถานที่ 2",
   "10": "ลิงก์รูป 2",
   "11": "รายละเอียดงาน 3",
   "12": "สถานที่ 3",
   "13": "ลิงก์รูป 3",
   "14": "รายละเอียดงาน 4",
   "15": "สถานที่ 4",
   "16": "ลิงก์รูป 4",
   "17": "รายละเอียดงาน 5",
   "18": "สถานที่ 5",
   "19": "ลิงก์รูป 5",
   "20": "รายละเอียดงาน (ผู้ควบคุมงาน)",
   "21": "สถานที่ (ผู้ควบคุมงาน)",
   "22": "ชนิดต้นไม้ที่ใช้ประดับ",
   "23": "จำนวนกระถาง",
   "24": "เวลาเริ่ม",
   "25": "เวลาเสร็จ",
   "26": "อื่น ๆ"
  }
 },
 {
  "id": 2452027,
  "label": "ทำความสะอาดจุดพักขยะ",
  "at": 1,
  "title": [
   2,
   5
  ],
  "details": [
   3,
   4,
   6,
   7,
   8,
   9,
   10,
   11
  ],
  "photos": [
   12,
   13
  ],
  "headers": {
   "1": "วันเวลาบันทึก",
   "2": "จุดพักขยะ",
   "3": "วันที่ปฏิบัติงาน",
   "4": "เวลาปฏิบัติงาน",
   "5": "ผู้ตรวจหรือผู้ปฏิบัติงาน",
   "6": "ผู้ปฏิบัติงานร่วม",
   "7": "เทศบาลมาเก็บไหม",
   "8": "ขยะล้นหรือมีขยะตกค้าง",
   "9": "คราบน้ำขยะหรือน้ำขัง",
   "10": "กลิ่นหรือสัตว์พาหะ",
   "11": "ผลการทำความสะอาด",
   "12": "รูปภาพก่อนทำ",
   "13": "รูปภาพหลังทำ"
  }
 },
 {
  "id": 904001791,
  "label": "ตรวจจุดพักขยะ",
  "at": 1,
  "title": [
   2,
   3
  ],
  "details": [
   4,
   5,
   6,
   7,
   8,
   9,
   10,
   11
  ],
  "photos": [
   12,
   13,
   14
  ],
  "headers": {
   "1": "เวลาบันทึก",
   "2": "จุดพักขยะ",
   "3": "ผู้ตรวจ",
   "4": "เริ่มตรวจ",
   "5": "ตรวจเสร็จ",
   "6": "ความสะอาดพื้นและรอบจุด",
   "7": "กลิ่นผิดปกติ",
   "8": "ขยะตกค้าง",
   "9": "มีน้ำขัง",
   "10": "มีน้ำไหลลงดินหรือถนน",
   "11": "ของมีคมหรือสิ่งกีดขวางทางเข้า",
   "12": "รูปตรวจ 1",
   "13": "รูปตรวจ 2",
   "14": "รูปตรวจ 3"
  }
 },
 {
  "id": 2452030,
  "label": "คัดแยกขยะกิจกรรมพิเศษ",
  "at": 1,
  "title": [
   3,
   4
  ],
  "details": [
   2,
   5,
   6,
   7,
   8,
   9,
   10,
   11
  ],
  "photos": [],
  "headers": {
   "1": "วันเวลาบันทึก",
   "2": "วันที่จัดกิจกรรม",
   "3": "ชื่องาน",
   "4": "จุดคัดแยก",
   "5": "หน่วยงาน",
   "6": "ประเภทขยะ",
   "7": "น้ำหนักรวม (กก.)",
   "8": "จุดพักขยะปลายทาง",
   "9": "เหตุ SOS",
   "10": "จำนวนอุปกรณ์",
   "11": "หมายเหตุ"
  }
 },
 {
  "id": 2451012,
  "label": "หลักฐานคำขอคลัง",
  "at": 6,
  "title": [
   5
  ],
  "details": [
   6
  ],
  "photos": [
   7,
   8,
   9
  ],
  "headers": {
   "5": "คำสั่ง",
   "6": "วันที่รายการ",
   "7": "รูปที่ 1",
   "8": "รูปที่ 2",
   "9": "รูปที่ 3"
  }
 },
 {
  "id": 385620093,
  "label": "ภาพงาน PA",
  "at": 1,
  "title": [],
  "details": [
   2,
   4
  ],
  "photos": [
   5
  ],
  "headers": {
   "1": "วันเวลาบันทึก",
   "2": "วันที่ปฏิบัติงาน",
   "4": "รายละเอียดงาน",
   "5": "รหัสไฟล์ภาพหลักฐาน"
  }
 }
,{"id":2451007,"label":"ธนาคารขยะรายเดือน","at":13,"title":[6],"details":[2,7,8,9,10,11],"photos":[],"headers":{"2":"เดือนรายงาน","6":"ประเภทขยะ","7":"หน่วย","8":"ปริมาณรับซื้อ","9":"จำนวนเงินรับซื้อ (บาท)","10":"จำนวนเงินขาย (บาท)","11":"กำไรจากการขาย (บาท)","13":"วันเวลานำเข้า"}}
];
function doGet(){
  requireViewer_();
  return HtmlService.createTemplateFromFile('Index').evaluate().setTitle('กิจกรรมวันนี้')
    .addMetaTag('viewport','width=device-width, initial-scale=1');
}
function include_(name){return HtmlService.createHtmlOutputFromFile(name).getContent();}
function requireViewer_(){
  const active=Session.getActiveUser().getEmail().toLowerCase();
  const effective=Session.getEffectiveUser().getEmail().toLowerCase();
  if(!active.endsWith('@mahidol.ac.th')||active!==effective)throw Error('กรุณาเปิดด้วยบัญชีมหิดลที่มีสิทธิ์ดูชีท');
}
function timestamp_(value){
  if(value instanceof Date)return Number.isFinite(value.getTime())?value:null;
  let s=String(value).trim();
  const thai=s.match(/^(\d{1,2})\s+(\S+)\s+(?:พ\.\s*ศ\.\s*)?(\d{4})(?:\s+(?:เวลา\s+)?(\d{1,2}:\d{2}(?::\d{2})?)(?:\s*น\.?)?)?$/);
  if(thai){
    const month=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'].indexOf(thai[2])+1;
    if(!month)return null;
    s=thai[1]+'/'+month+'/'+thai[3]+' '+(thai[4]||'00:00');
  }
  if(/^(?:\d{1,2}[\/.-]\d{1,2}[\/.-]\d{4}|\d{4}-\d\d-\d\d)$/.test(s))s+=' 00:00';
  if(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}.*(?:Z|[+-]\d\d:?\d\d)$/.test(s)){
    const d=new Date(s);return Number.isFinite(d.getTime())?d:null;
  }
  let p=s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})[ ,]+(\d{1,2}):(\d\d)(?::(\d\d))?$/);
  let y,m,d,h,min,sec;
  if(p){d=+p[1];m=+p[2];y=+p[3];h=+p[4];min=+p[5];sec=+(p[6]||0);}
  else{
    p=s.match(/^(\d{4})-(\d\d)-(\d\d)[ T](\d\d):(\d\d)(?::(\d\d))?$/);
    if(!p)return null;
    y=+p[1];m=+p[2];d=+p[3];h=+p[4];min=+p[5];sec=+(p[6]||0);
  }
  if(y>2400)y-=543;
  if(y<2000||y>2250||m<1||m>12||d<1||d>31||h>23||min>59||sec>59)return null;
  const local=new Date(Date.UTC(y,m-1,d,h,min,sec));
  if(local.getUTCDate()!==d)return null;
  return new Date(local.getTime()-7*3600000);
}
function drivePhoto_(raw,label){
  if(/^[\w-]{15,}$/.test(String(raw).trim()))raw='https://drive.google.com/file/d/'+String(raw).trim()+'/view';
  const m=String(raw).trim().match(/^https:\/\/drive\.google\.com\/(?:file\/d\/([\w-]{15,})(?:\/[^?# ]*)?|(?:open|uc|thumbnail)\?(?:[^# ]*&)?id=([\w-]{15,}))(?:[?&#].*)?$/i);
  if(!m)return null;const id=m[1]||m[2];
  const rk=String(raw).match(/[?&]resourcekey=([\w-]+)/i)?.[1];
  return {label,previewKey:id,resourceKey:rk||'',src:'https://drive.google.com/thumbnail?id='+id+'&sz=w480'+(rk?'&resourcekey='+rk:''),
    href:'https://drive.google.com/file/d/'+id+'/view'+(rk?'?resourcekey='+rk:'')};
}
function readMonth(month,day){
  if(!/^(?:20\d{2})-(?:0[1-9]|1[0-2])$/.test(String(month)))throw Error('เดือนที่เลือกไม่ถูกต้อง');
  requireViewer_();
  const sheetId=PropertiesService.getScriptProperties().getProperty('SOURCE_SPREADSHEET_ID');
  if(!sheetId)throw Error('ยังไม่ได้ตั้งค่าฐานข้อมูล');
  const book=SpreadsheetApp.openById(sheetId), sheetMap=new Map(book.getSheets().map(s=>[s.getSheetId(),s]));
  const [y,m]=month.split('-').map(Number);
  let start=Date.UTC(y,m-1,1)-7*3600000,end=Date.UTC(y,m,1)-7*3600000;
  if(day){
    if(typeof day!=='string'||!/^\d{4}-\d\d-\d\d$/.test(day)||day.slice(0,7)!==month)throw Error('วันที่เลือกไม่ถูกต้อง');
    const d=timestamp_(day);if(!d)throw Error('วันที่เลือกไม่ถูกต้อง'); start=d.getTime();end=start+86400000;
  }
  const out=[],warnings=[], allowedPhotos={};
  for(const src of SOURCES){
    try{
      const sheet=sheetMap.get(src.id);if(!sheet)throw Error('sheet');
      const width=Math.max(...Object.keys(src.headers).map(Number));
      const head=sheet.getRange(1,1,1,width).getDisplayValues()[0];
      if(Object.entries(src.headers).some(([idx,label])=>head[idx-1].trim()!==label))throw Error('schema');
      const count=sheet.getLastRow()-1;if(count<=0)continue;
      const stamps=sheet.getRange(2,src.at,count,1).getValues();
      const n=[];
      for(let i=0;i<stamps.length;i++){
        const stamp=timestamp_(stamps[i][0]), ms=stamp?.getTime();
        if(ms>=start&&ms<end)n.push({i:i+2,at:stamp.toISOString()});
      }
      for(let from=0;from<n.length;){
        let next=from+1;while(next<n.length&&n[next].i===n[next-1].i+1&&next-from<150)next++;
        const range=sheet.getRange(n[from].i,1,next-from,width),data=range.getDisplayValues();
        const rich=src.photos.length?range.getRichTextValues():[], formulas=src.photos.length?range.getFormulas():[];
        data.forEach((row,i)=>{
          const cell=j=>String(row[j-1]??'').trim();
          if(row.some(value=>/^TEST(?:-|_|\b)/i.test(String(value).trim())))return;
          const details=src.details.filter(j=>cell(j)).map(j=>[src.headers[j]==='กลิ่นผิดปกติ'?'กลิ่นเหม็น':src.headers[j],cell(j).slice(0,600)]);
          const photos=src.photos.flatMap(j=>{
            const r=rich[i]?.[j-1], f=formulas[i]?.[j-1]||'';
            const sources=[...cell(j).split(/\r?\n|\s*,\s*/),r?.getLinkUrl(),...(r?.getRuns()||[]).map(run=>run.getLinkUrl()),f.match(/^=HYPERLINK\("([^"]+)"/i)?.[1]];
            return [...new Map(sources.filter(Boolean).map(s=>drivePhoto_(s,src.headers[j])).filter(Boolean).map(p=>{
              allowedPhotos['photo:'+p.previewKey]=p.resourceKey||'-';
              const {resourceKey,...photo}=p;return [photo.previewKey,photo];
            })).values()];
          });
          out.push({type:src.label,title:src.title.map(cell).filter(Boolean).join(' · ').slice(0,220),at:n[from+i].at,details,photos});
        });
        from=next;
      }
    }catch(err){warnings.push(src.label);}
  }
  out.sort((a,b)=>b.at.localeCompare(a.at));
  const cache=CacheService.getUserCache(), entries=Object.entries(allowedPhotos);
  try{for(let k=0;k<entries.length;k+=100)cache.putAll(Object.fromEntries(entries.slice(k,k+100)),600);}catch(_){}
  return {month,loadedAt:new Date().toISOString(),rows:out,warnings};
}

function readPhoto(key){
  requireViewer_();
  if(typeof key!=='string'||!/^[\w-]{15,160}$/.test(key))return null;
  const proof=CacheService.getUserCache().get('photo:'+key);
  if(!proof)return null;
  try{
    const f=proof==='-'?DriveApp.getFileById(key):DriveApp.getFileByIdAndResourceKey(key,proof);
    if(!/^image\//i.test(f.getMimeType()))return null;
    const img=f.getThumbnail()||(f.getSize()<=1200000?f.getBlob():null);
    if(!img||!/^image\/(jpeg|png|gif|webp)$/i.test(img.getContentType()))return null;
    const bytes=img.getBytes();if(!bytes.length||bytes.length>1200000)return null;
    return 'data:'+img.getContentType()+';base64,'+Utilities.base64Encode(bytes);
  }catch(_){return null;}
}
