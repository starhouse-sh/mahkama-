const CACHE = 'mahkama-v129-offline';
const FILES = [
  "./",
  "./index.html",
  "./app.html",
  "./select-daira.html",
  "./manifest.json",
  "./version.json",
  "./daira-core.js",
  "./pwa-install.js",
  "./icon-192.png",
  "./icon-512.png",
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

async function precacheAll(){
  const cache = await caches.open(CACHE);
  for (const f of FILES) {
    try {
      const res = await fetch(f, {cache:'reload'});
      if (res.ok) await cache.put(f, res.clone());
    } catch(e) {}
  }
}

self.addEventListener('install', e => {
  e.waitUntil(precacheAll().then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', e => {
  if (e.data && e.data.type === 'CACHE_ALL') {
    e.waitUntil(precacheAll());
  }
});

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = req.url;
  if (req.method !== 'GET') return;
  if (url.includes('script.google.com') || url.includes('googleusercontent')) return;
  if (!url.startsWith(self.location.origin)) return;

  const isDoc = req.mode === 'navigate' || req.destination === 'document' || url.includes('.html');

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(req, {ignoreSearch:true});

    // أوفلاين أو أونلاين: افتح من الكاش الأول على طول عشان التطبيق يفتح من غير نت
    if (cached) {
      // حدث النسخة في الخلفية لو فيه نت، من غير ما يعطل الفتح
      fetch(req, {cache:'no-store'}).then(async res => {
        if (res && res.ok) {
          try { await cache.put(req, res.clone()); } catch(err) {}
        }
      }).catch(()=>{});
      return cached;
    }

    try {
      const net = await fetch(req, {cache:'no-store'});
      if (net && net.ok) {
        try { await cache.put(req, net.clone()); } catch(err) {}
      }
      return net;
    } catch(err) {
      if (isDoc) {
        return (await cache.match('./app.html', {ignoreSearch:true}))
            || (await cache.match('./index.html', {ignoreSearch:true}))
            || (await cache.match('./', {ignoreSearch:true}))
            || new Response('<!DOCTYPE html><html dir=rtl><meta charset=utf-8><body style=font-family:Tahoma;text-align:center;padding:30px><h2>📴 انت اوفلاين</h2><p>افتح التطبيق مرة واحدة بالنت ليتم حفظه</p></body></html>', {headers:{'Content-Type':'text/html'}});
      }
      return new Response('', {status:504});
    }
  })());
});
