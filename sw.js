const CACHE = 'mahkama-v127-offline-fix-select';
const FILES = [
  "./",
  "./index.html",
  "./app.html",
  "./select-daira.html",
  "./manifest.json",
  "./version.json",
  "./daira-core.js",
  "./pwa-install.js",
  "./Mahgouza-Hokm.html",
  "./SANAWAT-QADAIYA.html",
  "./admin-dairat.html",
  "./admin.html",
  "./ahkam.html",
  "./appeals-list.html",
  "./backup.html",
  "./create-daira.html",
  "./daira-config.html",
  "./debug-password.html",
  "./drive-sync.html",
  "./ealan.html",
  "./edkhal.html",
  "./ehsaiat.html",
  "./eltemasat.html",
  "./emergency-login.html",
  "./estelam.html",
  "./forgot.html",
  "./galasat.html",
  "./hifz.html",
  "./kashf.html",
  "./khobara.html",
  "./kitaba.html",
  "./mahdar.html",
  "./mahgouz.html",
  "./mofradat.html",
  "./natiga.html",
  "./rolat.html",
  "./saraky.html",
  "./taalia.html",
  "./tadeil.html",
  "./tajdid_taagel.html",
  "./takrer.html",
  "./tasleem_ahkam.html",
  "./test-daira32.html",
  "./warradat-mofradat.html",
  "./ehsaia-esbaia.html",
  "./Ketabet-Ahkam.html"
];

const DELETED = ['exit.html', 'app.js', 'd32_auto_backup.js'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(async cache => {
      for (const f of FILES) {
        try { await cache.add(f); } catch(err) {}
      }
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE).map(k => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = e.request.url;
  const req = e.request;
  if (url.includes('script.google.com') || url.includes('googleusercontent')) return;

  const isNavigate = req.mode === 'navigate' || req.destination === 'document';

  if (isNavigate) {
    e.respondWith(
      (async()=>{
        try{
          const net = await fetch(req, {cache:'no-store'});
          if(net.ok){
            const cache = await caches.open(CACHE);
            cache.put(req, net.clone());
          }
          return net;
        }catch{
          let c = await caches.match(req, {ignoreSearch:true});
          if(c) return c;
          c = await caches.match('./select-daira.html');
          if(c) return c;
          c = await caches.match('./app.html');
          if(c) return c;
          c = await caches.match('./index.html');
          if(c) return c;
          return new Response('<!DOCTYPE html><html dir=rtl><meta charset=utf-8><body style=font-family:Tahoma;text-align:center;padding:30px><h2>📴 انت اوفلاين</h2><p>افتح التطبيق مرة واحدة بالنت ليتم حفظه</p></body></html>', {headers:{'Content-Type':'text/html'}});
        }
      })()
    );
    return;
  }

  e.respondWith(
    (async () => {
      let cached = await caches.match(req, {ignoreSearch: true});
      if (cached) return cached;
      try {
        let res = await fetch(req);
        if (res.ok && req.method === 'GET' && url.startsWith(self.location.origin)) {
          let cache = await caches.open(CACHE);
          cache.put(req, res.clone());
        }
        return res;
      } catch{
        return caches.match('./select-daira.html') || caches.match('./app.html') || caches.match('./index.html');
      }
    })()
  );
});
