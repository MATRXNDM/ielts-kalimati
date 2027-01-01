/* Works without internet. The page is always asked from the network first, so an update shows up right away. */
const C='kalimati-1',OWN=['./','manifest.json','icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(OWN)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('kalimati-')&&x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const keep=(k,r)=>{if(r&&r.ok){const x=r.clone();caches.open(C).then(c=>c.put(k,x))}return r};
self.addEventListener('fetch',e=>{
 const q=e.request,u=new URL(q.url);if(q.method!='GET')return;
 if(q.mode=='navigate'){if(u.origin!=location.origin)return;
  /* a very slow connection falls back to the saved copy */
  e.respondWith((async()=>{const old=await caches.match('./'),net=fetch(q).then(r=>keep('./',r));e.waitUntil(net.catch(()=>{}));
   if(!old)return net;return Promise.race([net.catch(()=>old),new Promise(z=>setTimeout(()=>z(old),6000))])})());return}
 if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)||u.origin==location.origin&&/\.(png|json)$/.test(u.pathname))
  e.respondWith(caches.match(q).then(o=>o||fetch(q).then(r=>keep(q,r))));
});
