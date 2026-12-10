/* Prepare image checks locally on selection. Submission still owns validation and transport. */
(function (root) {
  'use strict';
  const jpegPng={types:['image/jpeg','image/png']};
  const pa={types:['image/jpeg','image/png','image/heic'],maxInput:25000000};
  const rules={
    general:{selector:'#beforePhotos, #afterPhotos',options:jpegPng,max:1},
    food:{selector:'#foodPhoto',max:3},
    'waste-point-cleaning':{selector:'input[name^="photo-"]',max:1},
    fresh:{selector:'#plantImage',max:1},
    humusquality:{selector:'#qualityPhoto',max:1},
    sale:{selector:'#receiptImage',max:1},
    'landscape-daily':{selector:'input[id^="photo"]',options:{maxInput:10*1024*1024},max:1},
    incident:{selector:'#photos',max:3},
    inventory:{selector:'#inventory-photo',max:3},
    'pa-work-report':{selector:'#pa-work-photos',options:pa,max:1},
  };
  const documents=new WeakSet(),latest=new WeakMap(),queue=[];
  const LIMIT=2, MAX_QUEUE=12;
  let running=0;
  function pump(){
    while(running<LIMIT&&queue.length){
      const job=queue.shift();
      if(!job.keep())continue;
      running++;
      Promise.resolve().then(()=>job.read(job.file,job.options)).catch(()=>{}).finally(()=>{running--;pump();});
    }
  }
  function attach(frame,id){
    const rule=Object.hasOwn(rules,id)?rules[id]:null;
    if(!rule)return;
    try{
      const page=frame.contentDocument, win=frame.contentWindow;
      if(!page||!win||page.location.origin!==root.location.origin||documents.has(page))return;
      documents.add(page);
      // Use capture because the incident form copies selected files then clears its input.
      page.addEventListener('change',e=>{
        const input=e.target;
        if(input?.type!=='file'||!input.matches(rule.selector))return;
        const selected=Object.freeze(Array.from(input.files||[]).slice(0,rule.max));
        latest.set(input,selected);
        const read=win.HubFormPhoto?.read;
        if(typeof read!=='function')return;
        for(const file of selected){
          if(queue.length>=MAX_QUEUE)break;
          queue.push({file,options:rule.options,read,keep:()=>latest.get(input)===selected&&frame.contentDocument===page&&input.isConnected});
        }
        pump();
      },true);
    }catch(_){/* Ignore unrelated or detached frames. */}
  }
  root.HubPhotoWarmup=Object.freeze({attach});
})(window);
