const CACHE_NAME = "bus-app-v2"; // 🔥 每次更新記得改版本

const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

// 🧱 安裝（cache 靜態資源）
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting(); // 🔥 立即啟用新版本
});

// 🧹 清舊 cache（避免爆 storage）
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.map(key => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      )
    )
  );
  self.clients.claim();
});

// 🌐 攔截請求（核心）
self.addEventListener("fetch", (event) => {
  const req = event.request;

  // ❗ API（唔 cache，確保 ETA 最新）
  if (req.url.includes("data.etabus.gov.hk")) {
    event.respondWith(fetch(req));
    return;
  }

  // 🖼️ 靜態資源：cache first（快）
  event.respondWith(
    caches.match(req).then(cached => {
      return (
        cached ||
        fetch(req).then(res => {
          return caches.open(CACHE_NAME).then(cache => {
            cache.put(req, res.clone());
            return res;
          });
        })
      );
    })
  );
});