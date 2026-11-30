(() => {
  'use strict';
  function start(){
    const home=document.getElementById('op-home');if(!home)return;
    const hero=home.querySelector('.op-hero'), motion=home.querySelector('#op-motion');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const fine=matchMedia('(hover: hover) and (pointer: fine)');
    let paused=false, frame=0, coords=null;
    const effective=()=>paused||reduced.matches;
    function displace(x=0,y=0){hero.style.setProperty('--op-x',x+'px');hero.style.setProperty('--op-y',y+'px');}
    function applyMotion(){
      home.classList.toggle('op-paused',effective());
      motion.disabled=reduced.matches;
      motion.setAttribute('aria-pressed',String(effective()));
      motion.textContent=reduced.matches?'ลดการเคลื่อนไหวตามเครื่อง':paused?'เปิดการเคลื่อนไหว':'หยุดการเคลื่อนไหว';
      if(effective())displace();
      home.dispatchEvent(new Event('op:motion'));
    }
    motion.addEventListener('click',()=>{paused=!paused;applyMotion();});
    reduced.addEventListener?.('change',applyMotion);
    applyMotion();
    home.addEventListener('click',event=>{
      const trigger=event.target.closest('[data-op-jump]');
      if(!trigger)return;
      const target=document.getElementById(trigger.dataset.opJump);
      if(!target||!home.contains(target))return;
      const label=target.querySelector('h1,h2');
      if(label){label.tabIndex=-1;label.focus({preventScroll:true});}
      target.scrollIntoView({block:'start',behavior:effective()?'auto':'smooth'});
    });
    hero.addEventListener('pointermove',event=>{
      if(effective()||!fine.matches||event.pointerType!=='mouse')return;
      coords={x:event.clientX,y:event.clientY};
      if(frame)return;
      frame=requestAnimationFrame(()=>{
        frame=0;if(effective()||!coords)return;
        const box=hero.getBoundingClientRect();if(!box.width||!box.height)return;
        displace(((coords.x-box.left)/box.width-.5)*28,((coords.y-box.top)/box.height-.5)*20);
      });
    },{passive:true});
    hero.addEventListener('pointerleave',()=>{coords=null;displace();},{passive:true});
    if(typeof IntersectionObserver==='function'){
      const io=new IntersectionObserver(entries=>{
        for(const e of entries)if(e.isIntersecting){e.target.classList.add('op-shown');io.unobserve(e.target);}
      },{threshold:.12});
      home.querySelectorAll('[data-op-reveal]').forEach(node=>io.observe(node));
      home.classList.add('op-observed');
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();