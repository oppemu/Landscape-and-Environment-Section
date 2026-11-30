(function(root){'use strict';
 const normalize=value=>String(value??'').normalize('NFKC').trim().replace(/\s+/gu,' ').toLowerCase();
 const selected=new Map(),limit=10;
 const $=id=>document.getElementById(id), input=$('foodCoworkerSearch'),options=$('foodCoworkerSuggestions'),status=$('foodCoworkerStatus'),chips=$('foodCoworkerSelected'),recorder=$('foodRecorder');
 let timer,generation=0;
 const say=text=>{status.textContent=text;};
 function button(label,handler){const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',handler);return b;}
 const getPrimary=()=>{let profile;try{profile=root.parent.HubSelectedProfile?.get?.()?.name;}catch(_){}return [normalize(recorder.value),normalize(profile)];};
 function render(){chips.replaceChildren();for(const [k,name] of selected){const b=button(name+' ×',()=>{selected.delete(k);render();input.focus();});b.setAttribute('aria-label','เอาชื่อ '+name+' ออก');chips.append(b);}}
 function resetSearch(){clearTimeout(timer);generation++;input.value='';options.hidden=true;options.replaceChildren();say('');}
 function pick(name){if(input.disabled)return;const key=normalize(name);if(getPrimary().includes(key)){say('ชื่อนี้เป็นผู้บันทึกอยู่แล้ว');return;}if(selected.size>=limit){say('เลือกได้ไม่เกิน 10 คน');return;}selected.set(key,name);resetSearch();render();input.focus();}
 async function search(query,turn){try{const found=await root.UnifiedApi.request({action:'foodCoworkerOptions',query});if(turn!==generation||input.disabled)return;
 if(found?.version!==1||!Array.isArray(found.names)||found.names.length>8||!found.names.every(n=>typeof n==='string'&&n.trim()&&n.length<=160))throw Error('invalid');
 const exclude=new Set([...getPrimary(),...selected.keys()]);const names=found.names.filter(n=>!exclude.has(normalize(n)));
 options.replaceChildren(...names.map(n=>button(n,()=>pick(n))));options.hidden=!names.length;say(names.length?'':'ไม่พบชื่อที่เลือกได้ ลองพิมพ์ชื่อหรือนามสกุล');
 }catch(_){if(turn===generation)say('ดึงรายชื่อไม่ได้ กรุณาใช้บัญชีมหิดล หรือลองใหม่');}}
 input.addEventListener('input',()=>{clearTimeout(timer);const turn=++generation,query=input.value.trim();options.hidden=true;options.replaceChildren();say('');if((query.match(/\p{L}/gu)||[]).length<2)return;timer=setTimeout(()=>search(query,turn),250);});
 input.addEventListener('keydown',event=>{if(event.key==='Enter')event.preventDefault();if(event.key==='Escape'){event.stopPropagation();resetSearch();}});
 root.HubFoodCoworkers=Object.freeze({value(){if([...selected.keys()].some(k=>getPrimary().includes(k)))throw Error('กรุณาเอาชื่อที่ซ้ำกับผู้บันทึกออก');return [...selected.values()];},clear(){selected.clear();resetSearch();render();}});
})(window);
