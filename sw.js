/* 전시장 와이파이가 끊겨도 앱이 다시 열리게: 네트워크 우선, 실패하면 저장해 둔 파일 */
const C='expo26-shell-v1';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  const ok=u.origin===location.origin||/gstatic\.com$|googleapis\.com$/.test(u.hostname)&&/firebasejs|css2|\/s\//.test(u.pathname);
  if(!ok||/firestore|identitytoolkit|securetoken/.test(u.hostname))return;
  e.respondWith(fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp)).catch(()=>{})}return res})
    .catch(()=>caches.match(r,{ignoreSearch:u.origin===location.origin&&u.pathname.endsWith('/')}).then(m=>m||caches.match(r,{ignoreSearch:true}))))});
