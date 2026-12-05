/* Dashboard presentation only. Raw data and permission checks stay in dashboard.js. */
(function(root){
'use strict';
const state=new WeakMap();
const months=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'],short=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'],
 palette=['#187f72','#2f68aa','#d38923','#a94344','#7358a1','#377e4c'], fmt=n=>Number.isFinite(n)?n.toLocaleString('th-TH',{maximumFractionDigits:2}):'—',
 pad=n=>String(n).padStart(2,'0'), sum=a=>a.reduce((s,v)=>s+(Number.isFinite(v)?v:0),0),
 esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const kpi=(label,value,unit,c)=>'<div class="kpi" style="--tone:'+c+'">'+esc(label)+'<strong>'+fmt(value)+' <small>'+esc(unit)+'</small></strong></div>';
const panel=(label,sub,body)=>'<article class="panel"><h3>'+esc(label)+'</h3><p class="sub">'+esc(sub)+'</p>'+body+'</article>';
function svgChart(series,labels,unit,{bar=false,chosen=-1}={}){
 const vals=series.flatMap(s=>s.v.filter(Number.isFinite));if(!vals.length)return '<p class="sub">ไม่มีข้อมูล</p>';
 const peak=Math.max(1,...vals.map(Math.abs)), order=10**Math.floor(Math.log10(peak)), step=order/(peak/order<2?4:2), hi=Math.ceil(Math.max(0,...vals)/step)*step,lo=Math.floor(Math.min(0,...vals)/step)*step,top=hi===lo?hi+step:hi;
 const left=55,right=347,base=122,x=i=>left+(i+.5)*(right-left)/labels.length,y=v=>base-(v-lo)/(top-lo)*106;
 let out='<svg class="chart" role="img" aria-label="'+esc(series.map(s=>s.n).join(' และ ')+' ('+unit+')')+'" viewBox="0 0 359 147">';
 if(chosen>=0)out+='<rect width="'+(right-left)/labels.length+'" height="108" x="'+(x(chosen)-(right-left)/labels.length/2)+'" y="15" fill="#eaf1f9"/>';
 for(let i=0;i<=4;i++){const v=lo+(top-lo)*i/4,yy=y(v);out+='<line class="grid" x1="'+left+'" x2="'+right+'" y1="'+yy+'" y2="'+yy+'"/><text x="'+(left-5)+'" y="'+(yy+4)+'" text-anchor="end">'+fmt(v)+'</text>'}
 out+='<line class="zero" x1="'+left+'" x2="'+right+'" y1="'+y(0)+'" y2="'+y(0)+'"/>';
 labels.forEach((l,i)=>out+='<text transform="translate('+x(i)+' 141)" text-anchor="middle" style="font-size:'+ (labels.length>8?10:12)+'px">'+esc(l)+'</text>');
 for(const s of series){let path='',prior=false; s.v.forEach((v,i)=>{if(!Number.isFinite(v)){prior=false;return}path+=(prior?' L':' M')+x(i)+','+y(v);prior=true});
 if(!bar)out+='<path d="'+path+'" fill="none" stroke="'+s.c+'" stroke-width="2.2"/>';
 s.v.forEach((v,i)=>{if(!Number.isFinite(v))return;const title='<title>'+esc(s.n+' '+labels[i]+': '+fmt(v)+' '+unit)+'</title>';out+=bar?'<rect x="'+(x(i)-7)+'" y="'+Math.min(y(v),y(0))+'" width="14" height="'+Math.max(0,Math.abs(y(v)-y(0)))+'" fill="'+(v<0?'#a94344':s.c)+'">'+title+'</rect>':'<circle cx="'+x(i)+'" cy="'+y(v)+'" r="3" fill="'+s.c+'">'+title+'</circle>'})}
 return out+'</svg><div class="key">'+series.map(s=>'<span><i style="--clr:'+s.c+'"></i>'+esc(s.n)+'</span>').join('')+'</div>';
}
function coverage(w){
  const yes=w.filter(x=>Number.isFinite(x.value)).length;
  const fraction=(100*yes/w.length).toFixed(1);
  return '<div class="ring-wrap"><div class="ring" role="img" aria-label="มีตัวเลข '+yes+' จาก '+w.length+' ประเภท" style="--gradient:conic-gradient(#187f72 0 '+fraction+'%, #dce4ec '+fraction+'% 100%)"><strong>'+yes+' / '+w.length+'</strong></div><div class="legend"><div><span><i style="--clr:#187f72"></i>มีตัวเลข</span><b>'+yes+' ประเภท</b></div><div><span><i style="--clr:#dce4ec"></i>ยังไม่มีตัวเลข</span><b>'+(w.length-yes)+' ประเภท</b></div></div></div>';
}
function categories(w){const max=Math.max(1,...w.map(v=>v.value||0));return '<div class="bars">'+w.map((p,i)=>'<div class="bar-row"><span>'+esc(p.label)+'</span><div class="bar-track"><b style="width:'+(100*(p.value||0)/max)+'%;--tone:'+palette[i]+'"></b></div><strong class="bar-num">'+fmt(p.value)+'</strong></div>').join('')+'</div>'}

function render(R,month,graph,rollingMonths){
 const mi=+month.slice(5)-1,y=+month.slice(0,4);
 if(!state.has(R)){
  state.set(R,'sale');
  R.addEventListener('click',event=>{
   const button=event.target.closest('button[data-bank],button[data-section]');
   if(!button||!R.contains(button))return;
   if(button.dataset.section){R.ownerDocument.getElementById(button.dataset.section)?.scrollIntoView({block:'start'});return;}
   const stored=state.get(R),key=button.dataset.bank;
   if(!['sale','purchase','profit'].includes(key))return;
   stored.bankMode=key;
   render(R,stored.month,stored.graph,stored.rollingMonths);
   R.querySelector('button[data-bank="'+key+'"]')?.focus({preventScroll:true});
  });
 }
 const old=state.get(R),bankMode=old.bankMode||'sale',detailOpen=!!R.querySelector('details[open]');
 state.set(R,{month,graph,bankMode,rollingMonths});
 const {model,annual,income,production}=graph,w=model.waste,b=annual.rows[mi];
 const peak=Number.isFinite(annual.highest)?'เดือนที่กำไรสูงสุด: '+annual.bestMonths.map(m=>months[+m.slice(5)-1]).join(', ')+' · '+fmt(annual.highest)+' บาท'+(annual.coverage<12?' (เทียบเฉพาะ '+annual.coverage+' เดือนที่มีข้อมูล)':''):'ยังไม่มีข้อมูลกำไรรายเดือน';
 const bankLabel={sale:'ยอดขาย',purchase:'เงินรับซื้อ',profit:'กำไร'}[bankMode];
 const controls='<div class="bank-controls" aria-label="ตัวเลขธนาคารขยะ">'+Object.entries({sale:'ยอดขาย',purchase:'เงินรับซื้อ',profit:'กำไร'}).map(([key,n])=>'<button type="button" data-bank="'+key+'" aria-pressed="'+(key===bankMode)+'">'+n+'</button>').join('')+'</div>';
 const nav='<nav class="rail" aria-label="ส่วนของแดชบอร์ด">'+[['mu-dash-overview','ภาพรวมผู้บริหาร','#2463aa'],['mu-dash-humus','ฮิวมัสและรายได้','#ba6316'],['mu-dash-bank','ธนาคารขยะ','#24784b'],['mu-dash-detail','ข้อมูลรายเดือน','#694e9b'],['frames','แผนที่ต้นไม้','#24784b']].map(([id,t,c])=>'<button type="button" data-section="'+id+'" style="--c:'+c+'">'+t+'</button>').join('')+'</nav>';
 R.innerHTML=nav+'<div class="chart-body">'+'<section id="mu-dash-overview" style="--c:#245990"><h2 class="strip">1. ภาพรวมผู้บริหาร · '+months[mi]+' '+(y+543)+'</h2><div class="kpis main-kpis">'+w.map((p,i)=>kpi(p.label,p.value,'กก.',palette[i])).join('')+'</div><div class="tiles">'+
 panel('แนวโน้มธนาคารขยะ','ยอดขายและเงินรับซื้อ · บาท',svgChart([{n:'ยอดขาย',c:'#24784b',v:annual.rows.map(p=>p.sale)},{n:'เงินรับซื้อ',c:'#2463aa',v:annual.rows.map(p=>p.purchase)}],short,'บาท',{chosen:mi}))+
 panel('เปรียบเทียบขยะแต่ละประเภท','กก. · เดือนที่เลือก',categories(w))+
 panel('ข้อมูลที่แสดงในเดือนนี้','จำนวนประเภทที่มีตัวเลข ไม่ใช่สัดส่วนน้ำหนัก',coverage(w))+'</div></section>'+
 '<div class="bottom"><section id="mu-dash-humus" style="--c:#a95612"><h2 class="strip">2. การผลิตฮิวมัสและรายได้จากการขาย</h2><div class="kpis">'+kpi('ปริมาณผลิต',model.production.value,'กก.','#057c70')+kpi('รายได้จากการขายฮิวมัส',model.income.value,'บาท','#a95612')+kpi('ตรวจคุณภาพ',model.quality.value,'รายการ','#694e9b')+'</div><div class="panels">'+
 panel('รายได้จากการขายฮิวมัส','12 เดือนถึงเดือนที่เลือก · บาท',svgChart([{n:'รายได้',c:'#ba6316',v:income.map(p=>p.value)}],rollingMonths(month).map(m=>short[+m.slice(5)-1]),'บาท',{bar:true,chosen:11}))+
 panel('ปริมาณผลิตเทียบปีก่อน','ม.ค.–ธ.ค. · กก.',svgChart(production.map((p,i)=>({n:'พ.ศ. '+(p.year+543),v:p.values,c:i?'#6488ad':'#057c70'})),short,'กก.',{chosen:mi}))+'</div></section>'+
 '<section id="mu-dash-bank" style="--c:#256741"><h2 class="strip">3. ธนาคารขยะรีไซเคิล</h2><div class="kpis">'+kpi('เงินรับซื้อ',b.purchase,'บาท','#2463aa')+kpi('ยอดขาย',b.sale,'บาท','#24784b')+kpi('กำไร',b.profit,'บาท',b.profit<0?'#a94344':'#057c70')+'</div>'+
 panel('ผลประกอบการรายเดือน','พ.ศ. '+(y+543)+' · บาท',controls+svgChart([{n:bankLabel,c:'#24784b',v:annual.rows.map(p=>p[bankMode])}],short,'บาท',{bar:true,chosen:mi})+'<p class="sub">กำไร = ยอดขาย − เงินรับซื้อ ไม่รวมค่าใช้จ่ายอื่นและต้นทุนสินค้าคงเหลือ</p><p class="sub">'+esc(peak)+'</p>')+'</section></div>'+
 '<section id="mu-dash-detail" style="--c:#694e9b"><h2 class="strip">4. รายละเอียดข้อมูล</h2><details class="detail"><summary>ดูน้ำหนักรายประเภทและหมายเหตุ</summary><div class="table-scroll"><table><thead><tr><th>ประเภท</th><th>หมายเหตุ</th><th>น้ำหนัก (กก.)</th></tr></thead><tbody>'+w.map(p=>'<tr><th scope="row">'+esc(p.label)+'</th><td>'+esc(p.note)+'</td><td>'+fmt(p.value)+'</td></tr>').join('')+'</tbody></table></div></details></section><p class="sub">— หมายถึงไม่มีข้อมูล ไม่ใช่ศูนย์</p></div>';

 if(detailOpen)R.querySelector('details').open=true;
}
root.HubDashboardExecutive={render,reset:target=>{const entry=state.get(target);if(entry&&typeof entry==='object')entry.bankMode='sale';}};
})(window);
