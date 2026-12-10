(() => {
const HOME='https://oppemu.github.io/Landscape-and-Environment-Section/';
function bytes(s) {
 if(!/^[A-Za-z0-9_-]+$/.test(s))throw Error('encoding');
 return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
}
async function readName(fragment,nonce,jwk,now=Date.now()){
 if(!/^[a-f0-9]{64}$/.test(nonce||'')||fragment.length>1300)throw Error('state');
 const m=/^#mu-profile=([\w-]+)\.([\w-]+)$/.exec(fragment);
 if(!m)throw Error('format');
 const [,p,s]=m,alg={name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'};
 const key=await crypto.subtle.importKey('jwk',jwk,alg,false,['verify']);
 if(!await crypto.subtle.verify(alg,key,bytes(s),new TextEncoder().encode(p)))throw Error('signature');
 const v=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes(p)));
 if(v.v!==1||v.aud!==HOME||v.nonce!==nonce||!Number.isSafeInteger(v.exp)||v.exp<=now||v.exp>now+125000||
   typeof v.name!=='string'||!v.name||v.name.length>60||/[<>\x00-\x1f]/.test(v.name)||/^[=+@-]/.test(v.name))throw Error('claim');
 return v.name;
}

const SLOT='oppe.profile.pending.v1', PREFIX='#mu-profile=', LIMIT=600000;
const onHub = h => [HOME, HOME+"index.html"].includes(h.location.origin+h.location.pathname);
const route = s => typeof s==='string' && /^#[a-z][a-z0-9-]{0,63}$/.test(s) && !s.startsWith(PREFIX) ? s : '';
const urlAllowed = u => u.origin==='https://script.google.com' &&
  /^\/a\/macros\/mahidol\.ac\.th\/s\/[\w-]+\/exec$/.test(u.pathname) &&
  !u.search && !u.hash && !u.username && !u.password;
function beginProfile(endpoint,key,h=window){
  if(!onHub(h)||h.location.hash.startsWith(PREFIX)) throw Error('bad-context');
  const u=new URL(endpoint);
  if(!urlAllowed(u)) throw Error('bad-endpoint');
  const nonce=Array.from(h.crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
  h.sessionStorage.setItem(SLOT,JSON.stringify({nonce,started:Date.now(),route:route(h.location.hash)}));
  u.searchParams.set('state',nonce);
  const iframe=h.document.createElement('iframe');
  iframe.hidden=true; iframe.setAttribute('aria-hidden','true'); iframe.tabIndex=-1;
  iframe.referrerPolicy='no-referrer'; iframe.title='ตรวจสอบบัญชีมหิดล';
  const inlineURL=new URL(u.href); inlineURL.searchParams.set('mode','inline');
  iframe.src=inlineURL.href;
  return new Promise((resolve,reject) => {
    let timeout, verifying=false, done=false;
    function cleanup(){
      h.removeEventListener('message',receive); h.clearTimeout(timeout); iframe.remove();
    }
    function sameTab(){
      if(done)return; done=true; cleanup();
      try { h.location.assign(u.href); resolve(null); }
      catch (e) {h.sessionStorage.removeItem(SLOT); reject(e);}
    }
    async function receive(event){
      if(done||verifying||!/^https:\/\/(?:script\.google\.com|(?:[a-z0-9-]+-)?script\.googleusercontent\.com)$/.test(event.origin))return;
      try {if(!iframe.contentWindow||(event.source!==iframe.contentWindow&&!event.source))return;} catch (_) {return;}
      if(event.data?.type!=='oppe-mahidol-profile-v1'||typeof event.data.proof!=='string')return;
      verifying=true;
      try {
        const selected=await readName(event.data.proof,nonce,key);
        if(!done) {done=true; cleanup(); h.sessionStorage.removeItem(SLOT); resolve(selected);}
      } catch (_) {verifying=false;}
    }
    h.addEventListener('message',receive);
    timeout=h.setTimeout(sameTab,4500);
    try {h.document.body.append(iframe);} catch (_) {sameTab();}
  });
}
async function finishProfile(jwk,h=window){
  const hash=h.location.hash;
  if(!hash.startsWith(PREFIX))return null;
  if(!onHub(h))throw Error('bad-context');
  let state;
  try {
    const raw=h.sessionStorage.getItem(SLOT);
    h.sessionStorage.removeItem(SLOT);
    if(raw) state=JSON.parse(raw);
  } finally {
    h.history.replaceState(h.history.state,'',HOME+route(state?.route));
  }
  const now=Date.now(), age=now-(state?.started||0);
  if(age<0||age>LIMIT)throw Error('login-expired');
  return readName(hash,state.nonce,jwk,now);
}

  const endpoint="https://script.google.com/a/macros/mahidol.ac.th/s/AKfycbzmhFB9_79CQb2-fYjAgmI1nViOMKyVGynDIkoUeZkqXdHVfIXaZwDCu1OPLVEgeFaiSg/exec";
  const key=Object.freeze({"kty":"RSA","n":"qiJ9_ifOyv2dr3GpZUy9gBT2LA7q-ZP2PXOPQHqwo-Im56tlpyUD4NnuBspWYXEGJhakUSE8z98lJnfAUQV71BPw_h1QZE0nlKJiOi8uWhuii0YwWQx495AbpVt8W3HMblLZ0g91Ibd9hGCE3yGHXIwhKeSE8PG24yte0rTPcqM6JOlNkJU_-8ShhdVV_w19wEKnFW1ymdByB4tD2PdjMCqtuzsYfO_4nFsMo5HieeXaPSHEto6DaVlL9B9peqalvFu66gaqQEg16r7UHGS8jnACTFxQHoyag5eALo2px4fed6f1vwj2rZLzVUb7cxhK9khY4YrnTlpjqfKm7PgjlQ","e":"AQAB"});
  const enabled = !!window.crypto?.subtle && onHub(window);
  const result=enabled?finishProfile(key).then(name=>name?{name}:null,()=>({name:null})):Promise.resolve(null);
  window.OppeMahidolName=Object.freeze({enabled,begin:()=>beginProfile(endpoint,key),result});
})();
