/* 말을 해: 저장해 둔 파일로 인터넷 없이 열기. speak5 파일만 다룬다 */
const C='speak5-v7';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('speak5-')&&n!=C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin||!/\/speak5[^/]*(\/|$)/.test(u.pathname))return;
 const key=u.pathname.split('/').pop();
 if(u.pathname.includes('/speak5-audio/'))return e.respondWith((async()=>{const r=await caches.match(u.pathname);if(!r)return fetch(e.request);const g=/bytes=(\d+)-(\d*)/.exec(e.request.headers.get('range')||'');if(!g)return r;const b=await r.arrayBuffer(),s=+g[1],t=g[2]?Math.min(+g[2],b.byteLength-1):b.byteLength-1;return new Response(b.slice(s,t+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Range':`bytes ${s}-${t}/${b.byteLength}`,'Content-Length':t-s+1,'Accept-Ranges':'bytes'}})})());
 e.respondWith(fetch(e.request).catch(async()=>await caches.match(e.request,{ignoreSearch:true})||(e.request.mode=='navigate'?caches.match('speak5.html',{ignoreSearch:true}):Response.error())))});
