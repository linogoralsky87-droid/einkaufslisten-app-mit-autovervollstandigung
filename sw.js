// Sofort aus dem Zwischenspeicher starten, im Hintergrund aktualisieren.
const C='einkaufsliste-v14',FILES=['./','manifest.webmanifest','bilder.svg','gerichte.txt','symbol-180.png','symbol-192.png','symbol-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('einkaufsliste-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  // Manifest mit den eigenen Listen als Schnellzugriffen, falls die App eins abgelegt hat
  if(url.origin===location.origin&&url.pathname.endsWith('/manifest.webmanifest')&&!url.search){
    e.respondWith(caches.open('eigenes-manifest').then(c=>c.match('manifest.webmanifest')).then(m=>m||fetch(e.request)));return}
  // Nur eigene Dateien und Schriften zwischenspeichern; die Rezeptsuche geht direkt ins Internet
  if(url.origin!==location.origin&&!/^fonts\./.test(url.hostname))return;
  const key=e.request.mode==='navigate'?'./':e.request;
  const own=new URL(e.request.url).origin===location.origin;
  const net=fetch(e.request,own?{cache:'no-cache'}:undefined).then(async r=>{if(r.ok||r.type==='opaque'){const c=await caches.open(C);await c.put(key,r.clone())}return r});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(caches.match(key).then(hit=>hit||net));
});
