const CACHE = 'mahkama-v125-fix-root';
const FILES = [
  "./",
  "./index.html",
  "./app.html",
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

const DELETED = ['select-daira.html', 'exit.html', 'select-daira', 'exit', 'app.js', 'd32_auto_backup.js'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(async cache => {
      for (const f of FILES) {
        try { await cache.add(f); } catch(err) { console.log('skip missing', f); }
      }
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('message', e=>{
  if(e.data && e.data.type==='SKIP_WAITING'){
    self.skipWaiting();
  }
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
  if (url.includes('script.google.com') || url.includes('googleusercontent')) { return; }

  for (const d of DELETED) {
    if (url.toLowerCase().includes(d.toLowerCase())) {
      e.respondWith(caches.match('./app.html').then(c => c || caches.match('./index.html').then(x=> x || fetch('./index.html'))));
      return;
    }
  }

  // أهم إصلاح: أي طلب navigation أو رابط ينتهي بـ / أو mahkama أو mahkama- يرجع index.html فوراً
  const isNavigate = req.mode === 'navigate' || req.destination === 'document';
  const urlObj = (()=>{ try{ return new URL(url); }catch{ return null; } })();
  const pathname = urlObj ? urlObj.pathname.toLowerCase() : '';
  const isRoot = pathname === '/' || pathname === '/mahkama/' || pathname === '/mahkama-/' || pathname === '/mahkama-' || pathname.endsWith('/mahkama/') || pathname.endsWith('/mahkama-/') || pathname.endsWith('/mahkama-');

  if (isRoot && isNavigate) {
    e.respondWith(
      (async()=>{
        try{
          let net = await fetch('./index.html', {cache:'no-store'});
          if(net.ok){
            let cache = await caches.open(CACHE);
            cache.put('./index.html', net.clone());
            cache.put('./', net.clone());
            return net;
          }
        }catch{}
        let c = await caches.match('./index.html');
        if(c) return c;
        c = await caches.match('./');
        if(c) return c;
        return caches.match('./app.html');
      })()
    );
    return;
  }

  // ملفات حساسة دايماً من النت
  if (url.includes('app.html') || url.includes('index.html') || url.includes('manifest.json') || url.includes('version.json') || url.includes('daira-core.js')) {
    e.respondWith(
      fetch(req, {cache:'no-store'}).then(res => {
        if (res.ok && req.method === 'GET') {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(req, clone));
        }
        return res;
      }).catch(async () => {
        let c = await caches.match(req, {ignoreSearch:true});
        if(c) return c;
        if(url.includes('daira-core.js')) return new Response('// fallback empty', {headers:{'Content-Type':'application/javascript'}});
        return caches.match('./index.html') || caches.match('./app.html');
      })
    );
    return;
  }

  // باقي الملفات: كاش أولاً ثم نت
  e.respondWith(
    (async () => {
      // لا تستخدم includes("") أبداً - ده كان السبب
      let cached = await caches.match(req, {ignoreSearch: true});
      if (cached) return cached;

      // لا تعمل بحث fuzzy لو اسم الملف فاضي
      const baseName = urlObj ? urlObj.pathname.split('/').pop().split('?')[0].trim() : '';
      if (baseName && baseName.length > 2 && baseName.includes('.')) {
        try {
          let cleanUrl = urlObj.origin + urlObj.pathname;
          let c2 = await caches.match(cleanUrl);
          if (c2) return c2;
        } catch {}
      }

      try {
        let res = await fetch(req);
        if (res.ok && req.method === 'GET' && url.startsWith(self.location.origin)) {
          let cache = await caches.open(CACHE);
          cache.put(req, res.clone());
        }
        if (res.status === 404 && isNavigate) {
          let fb = await caches.match('./index.html');
          if (fb) return fb;
        }
        return res;
      } catch(err) {
        if (isNavigate) {
          let fb = await caches.match('./index.html');
          if (fb) return fb;
          fb = await caches.match('./app.html');
          if (fb) return fb;
        }
        let fallback = await caches.match(req, {ignoreSearch: true});
        if (fallback) return fallback;
        return caches.match('./index.html') || caches.match('./app.html');
      }
    })()
  );
});
