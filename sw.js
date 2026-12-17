const CACHE="vocab-offline-v6";
const FILES=["./","index.html","manifest.json","icon-180.png","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("vocab-")&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
/* 저장해 둔 것을 먼저 보여주고, 인터넷이 되면 뒤에서 새로 받아 둬요 */
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=="GET"||!(u.origin===location.origin||/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)))return;
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(r,{ignoreSearch:r.mode==="navigate"});
    const net=fetch(r,r.mode==="navigate"?{cache:"no-cache"}:undefined).then(res=>{if(res.ok||res.type==="opaque")c.put(r,res.clone());return res});
    /* 화면 파일은 인터넷이 되면 새 것부터, 안 되거나 3초 넘게 걸리면 저장해 둔 것 */
    if(r.mode==="navigate"){
      e.waitUntil(net.catch(()=>{}));
      if(!hit)return net;
      return Promise.race([net.then(res=>res.ok?res:hit),new Promise(ok=>setTimeout(()=>ok(hit),3000))]).catch(()=>hit);
    }
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}
    return net;
  }));
});
