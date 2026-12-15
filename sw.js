const CACHE = 'mahkama-v128-fix-blank-pages';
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
  const isHTML = req.destination === 'document' || url.endsWith('.html') || url.includes('.html?') || url.includes('.html?safe=');

  // أي صفحة HTML - من النت الأول دايما، الكاش احتياطي بس لو النت قطع
  if (isNavigate || isHTML) {
    e.respondWith(
      (async()=>{
        try{
          const net = await fetch(req, {cache:'no-store'});
          if(net.ok){
            const cache = await caches.open(CACHE);
            try{ await cache.put(req, net.clone()); }catch(err){}
            return net;
          }
          // لو النت رجع صفحة مش سليمة، جرب الكاش
          let c = await caches.match(req, {ignoreSearch:false});
          if(c) return c;
          c = await caches.match('./app.html');
          if(c) return c;
          return net;
        }catch{
          let c = await caches.match(req, {ignoreSearch:false});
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

  // الملفات الثابتة - لو فيها ?v= جديد، جيب من النت الأول، متجيبش من الكاش بالعافية
  e.respondWith(
    (async () => {
      const hasVersion = url.includes('?v=') || url.includes('&v=');
      if(hasVersion){
        try{
          let res = await fetch(req, {cache:'no-store'});
          if(res.ok && req.method === 'GET' && url.startsWith(self.location.origin)){
            let cache = await caches.open(CACHE);
            try{ await cache.put(req, res.clone()); }catch(err){}
          }
          if(res.ok) return res;
        }catch(err){}
      }
      let cached = await caches.match(req, {ignoreSearch: false});
      if (cached) return cached;
      try {
        let res = await fetch(req);
        if (res.ok && req.method === 'GET' && url.startsWith(self.location.origin)) {
          let cache = await caches.open(CACHE);
          try{ await cache.put(req, res.clone()); }catch(err){}
        }
        return res;
      } catch{
        return caches.match('./app.html') || caches.match('./index.html');
      }
    })()
  );
});
