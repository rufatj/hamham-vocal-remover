// Modeli ve muherriki brauzerde saxlayir. Her cavaba coxnuveli rejim ucun lazim olan basliqlari elave edir.
const C='hamham-3',BIG=/\/(model|vendor|font)\//;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','stil.css','app.js','ayiran.js','mp3.js','dil.js'])))});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==C&&k.startsWith('hamham'))await caches.delete(k);await self.clients.claim();})()));
const wrap=r=>{if(!r||r.status===0)return r;const h=new Headers(r.headers);h.set('Cross-Origin-Opener-Policy','same-origin');h.set('Cross-Origin-Embedder-Policy','require-corp');h.set('Cross-Origin-Resource-Policy','same-origin');return new Response(r.body,{status:r.status,statusText:r.statusText,headers:h});};
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(C),big=BIG.test(u.pathname),hit=await c.match(e.request,{ignoreSearch:true});
    if(big&&hit)return wrap(hit);
    try{const r=await fetch(e.request);if(r.status===200)e.waitUntil(c.put(e.request,r.clone()).catch(()=>{}));return wrap(r);}
    catch(x){if(hit)return wrap(hit);throw x;}
  })());
});
